"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { sendEmailToUser } from "@/features/notifications/email";
import { getCurrentUser, requireUser } from "@/features/auth/queries";
import { catalogSearchParams } from "@/features/projects/catalog-search-params";

/**
 * Acciones de postulación (Server Actions).
 *
 * `applyToRole` inserta una postulación del usuario autenticado a un rol. La RLS
 * de M4/M73 (`applications_insert_own`) es la barrera real: exige que
 * `applicant_id` sea el propio usuario, que tenga el rol 'estudiante' y que el
 * rol pertenezca a un proyecto publicado. Aquí se validan las precondiciones
 * para dar mensajes claros (el chequeo de rol se adelanta para no depender del
 * mensaje genérico que da un rechazo de RLS).
 */

export type ApplyState = { error?: string };

// `projectId`/`roleId` comparten mensaje porque el chequeo original los
// trataba como una sola condición ("falta el rol").
const ApplyToRoleSchema = z.object({
  projectId: z.string().min(1, "Falta el rol al que postulas."),
  roleId: z.string().min(1, "Falta el rol al que postulas."),
  mensaje: z.string().trim().min(1, "Escribe un mensaje para tu postulación."),
  evidencia: z.string().trim(),
  disponibilidad: z.string().trim(),
});

export async function applyToRole(
  _prevState: ApplyState,
  formData: FormData,
): Promise<ApplyState> {
  const parsed = ApplyToRoleSchema.safeParse({
    projectId: String(formData.get("projectId") ?? ""),
    roleId: String(formData.get("roleId") ?? ""),
    mensaje: String(formData.get("mensaje") ?? ""),
    evidencia: String(formData.get("evidencia") ?? ""),
    disponibilidad: String(formData.get("disponibilidad") ?? ""),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { projectId, roleId, mensaje, evidencia, disponibilidad } = parsed.data;

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    // Sin sesión no se puede postular; se envía al ingreso.
    redirect(`/ingresar`);
  }
  if (!currentUser.esEstudiante) {
    return {
      error:
        "Solo cuentas de estudiante pueden postular. Tu cuenta no tiene ese rol.",
    };
  }

  const supabase = await createClient();

  // Regla de producto: a lo sumo una postulación activa por proyecto. Si ya hay
  // una `enviada` o `aceptada` en cualquier rol de este proyecto, no se permite
  // postular a otro. Un rechazo o un retiro previo no bloquean (no son activas).
  // El chequeo filtra por proyecto a través del rol (`!inner`).
  const { data: activa } = await supabase
    .from("applications")
    .select("id, project_roles!inner ( project_id )")
    .eq("applicant_id", currentUser.id)
    .eq("project_roles.project_id", projectId)
    .in("status", ["enviada", "aceptada"])
    .limit(1)
    .maybeSingle();

  if (activa) {
    return {
      error:
        "Ya tienes una postulación activa en este proyecto. Solo puedes postular a un rol por proyecto.",
    };
  }

  const { error } = await supabase.from("applications").insert({
    project_role_id: roleId,
    // El trigger `applications_set_project_id` (M66) recalcula esto siempre
    // desde `project_role_id` — lo que se manda acá es solo para satisfacer
    // el tipo generado (columna `not null` sin default de columna posible,
    // porque depende de otra columna de la misma fila).
    project_id: projectId,
    applicant_id: currentUser.id,
    mensaje,
    // Campos opcionales: se guardan solo si el estudiante los completó.
    evidencia: evidencia || null,
    disponibilidad: disponibilidad || null,
  });

  if (error) {
    // 23505 = violación de un unique. La consulta de arriba ya cubre el caso
    // normal (misma pestaña, sin carrera); esto solo se dispara con dos
    // postulaciones concurrentes que pasaron ese chequeo antes de que la
    // primera se escribiera. Se distingue por el nombre del índice/constraint
    // en el mensaje: `applications_un_activa_por_proyecto` es el índice único
    // parcial de M66 (un rol por proyecto); cualquier otro 23505 acá es el
    // unique(project_role_id, applicant_id) original (ya postuló a este rol).
    if (error.code === "23505") {
      const esCarreraPorProyecto = error.message.includes(
        "applications_un_activa_por_proyecto",
      );
      return {
        error: esCarreraPorProyecto
          ? "Ya tienes una postulación activa en este proyecto. Solo puedes postular a un rol por proyecto."
          : "Ya postulaste a este rol.",
      };
    }
    console.error("[applyToRole]", error.message);
    return { error: "No se pudo enviar la postulación. Inténtalo de nuevo." };
  }

  // Correo a quien gestiona la organización (M43). El mismo evento ya generó
  // una notificación in-app vía el trigger `notify_postulacion_recibida`
  // (M39) — acá se rearma el mismo texto a mano porque no hay `pg_net` para
  // disparar el correo desde el propio trigger.
  const { data: roleInfo } = await supabase
    .from("project_roles")
    .select("project:projects ( id, titulo, org_id )")
    .eq("id", roleId)
    .maybeSingle();

  if (roleInfo?.project) {
    const { data: perfil } = await supabase
      .from("profiles")
      .select("nombre")
      .eq("id", currentUser.id)
      .maybeSingle();
    const { data: destinatarios } = await supabase.rpc("org_recipient_ids", {
      _org_id: roleInfo.project.org_id,
    });
    const texto = `${perfil?.nombre ?? "Un estudiante"} postuló a "${roleInfo.project.titulo}".`;
    const link = `/mis-proyectos/${roleInfo.project.id}/postulaciones`;
    // `after` deja que la respuesta al estudiante salga sin esperar el
    // roundtrip a Brevo (y a la API de admin de Supabase por cada
    // destinatario) — el correo ya tolera fallar en silencio, así que no hay
    // razón para bloquear la redirección por eso.
    after(() =>
      Promise.all(
        (destinatarios ?? []).map((id) =>
          sendEmailToUser(id, "postulacion_recibida", texto, link),
        ),
      ),
    );
  }

  revalidatePath(`/proyectos/${projectId}`);
  const search = catalogSearchParams(
    new URLSearchParams(String(formData.get("catalogSearch") ?? "")),
  );
  search.set("postulado", "1");
  redirect(`/proyectos/${projectId}?${search}`);
}

/**
 * Retira una postulación propia (estado → `retirada`). Solo transiciona desde
 * `enviada`: no permite deshacer una decisión ya tomada por el gestor. La RLS
 * garantiza que solo el autor pueda tocar su fila; el filtro por `status` y
 * `applicant_id` acota la operación en el propio update.
 */
export type WithdrawApplicationState = { error?: string; ok?: boolean };

export async function withdrawApplication(
  _prevState: WithdrawApplicationState,
  formData: FormData,
): Promise<WithdrawApplicationState> {
  const applicationId = String(formData.get("applicationId") ?? "");
  if (!applicationId) return { error: "Falta la postulación." };

  const supabase = await createClient();
  const user = await requireUser(supabase);

  const { error } = await supabase
    .from("applications")
    .update({ status: "retirada" })
    .eq("id", applicationId)
    .eq("applicant_id", user.id)
    .eq("status", "enviada");

  if (error) {
    console.error("[withdrawApplication]", error.message);
    return { error: "No se pudo retirar la postulación. Inténtalo de nuevo." };
  }

  revalidatePath("/mis-postulaciones");
  return { ok: true };
}

/**
 * Resuelve una postulación (hoy, solo el camino de rechazo — ver
 * `rejectApplication` más abajo; aceptar tiene su propia lógica en
 * `acceptApplication`, con el chequeo de cupos). Solo actúa sobre
 * postulaciones `enviada` (no revierte una retirada). La RLS
 * `applications_update_manager` (M12) exige gestionar el rol; el filtro por
 * `status` acota la transición.
 */
async function resolveApplication(
  formData: FormData,
  nuevoEstado: "aceptada" | "rechazada",
): Promise<{ error?: string }> {
  const applicationId = String(formData.get("applicationId") ?? "");
  const projectId = String(formData.get("projectId") ?? "");
  if (!applicationId) return { error: "Falta la postulación." };

  const supabase = await createClient();

  // Se lee antes del update (no con `.update().select()`, mismo cuidado que
  // en `addToProjectTeam`): hace falta el nombre del proyecto y a quién
  // avisar por correo (M43), y solo si la transición realmente ocurre.
  const { data: solicitud } = await supabase
    .from("applications")
    .select("applicant_id, role:project_roles ( project:projects ( titulo ) )")
    .eq("id", applicationId)
    .eq("status", "enviada")
    .maybeSingle();

  const { error, count } = await supabase
    .from("applications")
    .update({ status: nuevoEstado }, { count: "exact" })
    .eq("id", applicationId)
    .eq("status", "enviada");

  revalidatePath(`/mis-proyectos/${projectId}/postulaciones`);

  if (error) {
    console.error("[resolveApplication]", error.message);
    return { error: "No se pudo rechazar la postulación. Inténtalo de nuevo." };
  }
  if (!count) {
    return { error: "Esta postulación ya fue procesada." };
  }

  if (solicitud && nuevoEstado === "rechazada") {
    const titulo = solicitud.role?.project?.titulo ?? "un proyecto";
    after(() =>
      sendEmailToUser(
        solicitud.applicant_id,
        "postulacion_rechazada",
        `Tu postulación a "${titulo}" fue rechazada.`,
        "/mis-postulaciones",
      ),
    );
  }

  return {};
}

export type AcceptApplicationState = { error?: string };

/**
 * Acepta una postulación. El cupo, el cambio de estado y el alta en el
 * equipo del proyecto ocurren atómicamente en `accept_application` (M84,
 * `security definer`) — una sola transacción en Postgres, no una secuencia
 * de consultas desde la app: eso es lo que evita que dos aceptaciones
 * concurrentes al mismo rol pasen ambas el chequeo de cupo, y lo que
 * garantiza que nunca quede una postulación `aceptada` sin su fila en
 * `team_members` si algo falla a mitad de camino.
 */
export async function acceptApplication(
  _prevState: AcceptApplicationState,
  formData: FormData,
): Promise<AcceptApplicationState> {
  const applicationId = String(formData.get("applicationId") ?? "");
  const projectId = String(formData.get("projectId") ?? "");
  if (!applicationId) return { error: "Falta la postulación." };

  const supabase = await createClient();

  const { data: resultado, error } = await supabase.rpc("accept_application", {
    _application_id: applicationId,
  });

  if (error) {
    console.error("[acceptApplication]", error.message);
    return { error: "No se pudo aceptar la postulación. Inténtalo de nuevo." };
  }

  revalidatePath(`/mis-proyectos/${projectId}/postulaciones`);

  if (resultado === "sin_cupos") {
    return { error: "Ya no quedan cupos para este rol — alguien más lo aceptó primero." };
  }
  if (resultado === "ya_procesada") {
    return { error: "Esta postulación ya fue procesada." };
  }
  if (resultado === "no_encontrada") {
    return { error: "No se encontró la postulación." };
  }

  // 'ok': correo al estudiante (M43). Se resuelve el título del proyecto
  // acá (no lo devuelve la función SQL, que solo confirma el resultado).
  const { data: app } = await supabase
    .from("applications")
    .select("applicant_id, role:project_roles ( project:projects ( titulo ) )")
    .eq("id", applicationId)
    .maybeSingle();
  if (app) {
    const titulo = app.role?.project?.titulo ?? "un proyecto";
    after(() =>
      sendEmailToUser(
        app.applicant_id,
        "postulacion_aceptada",
        `Tu postulación a "${titulo}" fue aceptada.`,
        "/mis-postulaciones",
      ),
    );
  }

  return {};
}

export type RejectApplicationState = { error?: string };

export async function rejectApplication(
  _prevState: RejectApplicationState,
  formData: FormData,
): Promise<RejectApplicationState> {
  return resolveApplication(formData, "rechazada");
}

export type ConfirmTeamState = { error?: string };

/**
 * Cierra la selección de equipo (`seleccion → activo`, M29): la hace el gestor
 * una vez que ya aceptó a quienes quiere en el proyecto. Exige al menos un
 * integrante — no tiene sentido "confirmar" un equipo vacío. El trigger
 * `projects_guard_status` es la barrera real de la transición.
 */
export async function confirmTeam(
  _prevState: ConfirmTeamState,
  formData: FormData,
): Promise<ConfirmTeamState> {
  const projectId = String(formData.get("projectId") ?? "");
  if (!projectId) return { error: "Falta el proyecto." };

  const supabase = await createClient();

  const { data: team } = await supabase
    .from("teams")
    .select("id, team_members ( id )")
    .eq("project_id", projectId)
    .maybeSingle();

  if (!team || (team.team_members ?? []).length === 0) {
    return { error: "Selecciona al menos un integrante antes de confirmar el equipo." };
  }

  const { data, error } = await supabase
    .from("projects")
    .update({ status: "activo" })
    .eq("id", projectId)
    .eq("status", "seleccion")
    .select("id");

  if (error) {
    console.error("[confirmTeam]", error.message);
    return { error: "No se pudo confirmar el equipo." };
  }
  if (!data || data.length === 0) {
    return { error: "No se pudo confirmar (¿el proyecto ya no está en selección?)." };
  }

  revalidatePath(`/mis-proyectos/${projectId}/postulaciones`);
  revalidatePath("/mis-proyectos");
  return {};
}

export type RemoveTeamMemberState = { error?: string };

/**
 * Saca a alguien del equipo ya confirmado (M76). Antes de esto no existía
 * ningún camino para hacerlo salvo borrar el rol completo — lo que además
 * destruía su postulación entera por el `ON DELETE CASCADE` de
 * `applications.project_role_id`. Acá la postulación se conserva: pasa de
 * 'aceptada' a 'removida' (distinta de 'rechazada' — sí llegó a estar en el
 * equipo) y el cupo del rol queda libre para alguien más. La RLS
 * `team_members_write_manager` (M4) es la barrera real de quién puede hacerlo.
 */
export async function removeTeamMember(
  _prevState: RemoveTeamMemberState,
  formData: FormData,
): Promise<RemoveTeamMemberState> {
  const teamMemberId = String(formData.get("teamMemberId") ?? "");
  const projectId = String(formData.get("projectId") ?? "");
  if (!teamMemberId) return { error: "Falta el integrante." };

  const supabase = await createClient();

  const { data: miembro } = await supabase
    .from("team_members")
    .select("user_id, project_role_id")
    .eq("id", teamMemberId)
    .maybeSingle();

  if (!miembro) {
    return { error: "No se encontró a ese integrante." };
  }

  const { error } = await supabase
    .from("team_members")
    .delete()
    .eq("id", teamMemberId);

  if (error) {
    console.error("[removeTeamMember]", error.message);
    return { error: "No se pudo quitar al integrante. Inténtalo de nuevo." };
  }

  if (miembro.project_role_id) {
    const { error: appError } = await supabase
      .from("applications")
      .update({ status: "removida" })
      .eq("project_role_id", miembro.project_role_id)
      .eq("applicant_id", miembro.user_id)
      .eq("status", "aceptada");
    if (appError) {
      console.error("[removeTeamMember] application", appError.message);
    }

    // Correo al estudiante (M43): mismo criterio que aceptar/rechazar. El
    // aviso in-app ya lo genera el trigger `notify_postulacion_estado` (M76)
    // al detectar el cambio de estado, así que acá solo va el correo.
    const { data: proyecto } = await supabase
      .from("projects")
      .select("titulo")
      .eq("id", projectId)
      .maybeSingle();
    after(() =>
      sendEmailToUser(
        miembro.user_id,
        "postulacion_removida",
        `Ya no formas parte del equipo de "${proyecto?.titulo ?? "un proyecto"}".`,
        "/mis-postulaciones",
      ),
    );
  }

  revalidatePath(`/mis-proyectos/${projectId}/postulaciones`);
  return {};
}
