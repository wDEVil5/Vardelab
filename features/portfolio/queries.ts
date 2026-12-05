import { createClient } from "@/lib/supabase/server";

/**
 * Capa de datos del portafolio. Cada estudiante arma sus evidencias
 * (`portfolio_items`, M6): título, descripción, enlace y, opcionalmente, el
 * proyecto real al que corresponde. La visibilidad (`publico`/`privado`) la
 * controla el dueño; la RLS `portfolio_items_select_public_or_own` deja ver las
 * públicas a cualquiera y las propias al dueño.
 */

/**
 * Evidencias del portafolio del usuario actual (públicas y privadas), para el
 * editor en `/perfil`. Incluye el proyecto ligado si lo hay (embed normal:
 * `project_id` referencia `projects`, no `auth.users`).
 */
export async function getMyPortfolioItems() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("portfolio_items")
    .select(
      "id, titulo, descripcion, url, visibility, project:projects ( id, titulo, autoriza_divulgacion )",
    )
    .eq("profile_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[getMyPortfolioItems]", error.message);
    return [];
  }

  return data;
}

export type PortfolioItem = Awaited<
  ReturnType<typeof getMyPortfolioItems>
>[number];

/**
 * Perfil de un estudiante + sus evidencias, para la página `/u/[id]`. `null`
 * si quien mira no tiene ningún motivo para verlo → la página traduce eso a
 * 404.
 *
 * La página `/u/[id]` es el contexto público, por lo que acá se filtran las
 * evidencias a `visibility = 'publico'`. La RLS también permite que un gestor
 * vea evidencias privadas de sus postulantes para evaluación interna, pero esa
 * excepción no debe filtrarse a esta vista pública.
 * `profiles_select_public_or_own` (M1) ya cubre público/propio, pero además
 * están `profiles_select_managed_applicant` (M13, el gestor de un proyecto al
 * que esa persona postuló), `profiles_select_teammate` (M14, comparte equipo)
 * y `profiles_select_project_partner` (M50, participa del mismo proyecto).
 * El perfil y las habilidades siguen usando las excepciones de acceso
 * correspondientes para que el gestor pueda evaluar a sus postulantes; el
 * portafolio público, en cambio, no mezcla datos privados con los públicos.
 */
export async function getPublicProfile(profileId: string) {
  const supabase = await createClient();

  const [{ data: profile, error }, { data: esPatrocinador }] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "id, nombre, cargo, carrera, semestre, bio, intereses, enlaces, avatar_url, created_at",
      )
      .eq("id", profileId)
      .maybeSingle(),
    // `has_role` (M1) es la única forma pública de saber el rol de OTRA
    // cuenta: `user_roles` no es de lectura pública (solo la propia o admin),
    // pero esta función sí lo es, no revela nada que un visitante no pudiera
    // ya inferir por el resto de la página. Decide qué mostrar acá: un
    // patrocinador no tiene portafolio/habilidades/"proyectos completados",
    // eso es de estudiante — ver la página `/u/[id]`.
    supabase.rpc("has_role", { _user_id: profileId, _role: "patrocinador" }),
  ]);

  if (error) {
    console.error("[getPublicProfile]", error.message);
    return null;
  }
  if (!profile) return null;

  if (esPatrocinador) {
    return { profile, items: [], skills: [], proyectosCompletados: 0, esPatrocinador: true };
  }

  const [{ data: items }, { data: skills }, { data: completados }] = await Promise.all([
    supabase
      .from("portfolio_items")
      .select(
        "id, titulo, descripcion, url, visibility, oculto_por_moderacion, oculto_motivo, project:projects ( id, titulo, status )",
      )
      .eq("profile_id", profileId)
      .eq("visibility", "publico")
      .order("created_at", { ascending: false }),
    supabase
      .from("profile_skills")
      .select("skill_id, nivel, skill:skills ( id, nombre )")
      .eq("profile_id", profileId),
    // Proyectos completados (M54): un valor de resumen para quien visita el
    // perfil, no la lista de proyectos en sí — la RLS de `projects` no deja
    // leer proyectos ya cerrados desde fuera, por eso es una función aparte.
    supabase.rpc("completed_projects_count", { _profile_id: profileId }),
  ]);

  return {
    profile,
    items: items ?? [],
    skills: skills ?? [],
    proyectosCompletados: completados ?? 0,
    esPatrocinador: false,
  };
}

export type PublicProfile = NonNullable<
  Awaited<ReturnType<typeof getPublicProfile>>
>;

export const PORTFOLIO_MODERATION_PAGE_SIZE = 20;

/**
 * Página de la cola de moderación de portafolio (M115): fichas públicas,
 * ocultas por moderación primero, con búsqueda por título o nombre del
 * estudiante resuelta en SQL (`portfolio_moderation_queue_page`) — mismo
 * patrón que `getProjectsForReviewPage` (M81). Reemplaza el único camino que
 * había antes para encontrar una ficha a ocultar/reactivar: visitarla a mano
 * en `/u/[id]`.
 */
export async function getPortfolioModerationQueuePage(page: number, filters: { q?: string }) {
  const supabase = await createClient();
  const offset = Math.max(page - 1, 0) * PORTFOLIO_MODERATION_PAGE_SIZE;

  const { data: matches, error: matchError } = await supabase.rpc(
    "portfolio_moderation_queue_page",
    {
      _q: filters.q?.trim() || undefined,
      _limit: PORTFOLIO_MODERATION_PAGE_SIZE,
      _offset: offset,
    },
  );

  if (matchError) {
    console.error("[portfolio_moderation_queue_page]", matchError.message);
    return { items: [], total: 0, pageSize: PORTFOLIO_MODERATION_PAGE_SIZE };
  }

  const orderedIds = (matches ?? []).map((m) => m.id);
  if (orderedIds.length === 0) {
    if (offset > 0) {
      const { data: primera } = await supabase.rpc("portfolio_moderation_queue_page", {
        _q: filters.q?.trim() || undefined,
        _limit: 1,
        _offset: 0,
      });
      return {
        items: [],
        total: primera?.[0] ? Number(primera[0].total_count) : 0,
        pageSize: PORTFOLIO_MODERATION_PAGE_SIZE,
      };
    }
    return { items: [], total: 0, pageSize: PORTFOLIO_MODERATION_PAGE_SIZE };
  }

  const total = Number(matches?.[0]?.total_count ?? 0);

  const { data, error } = await supabase
    .from("portfolio_items")
    .select(
      "id, titulo, url, oculto_por_moderacion, oculto_motivo, profile_id, profile:profiles ( id, nombre )",
    )
    .in("id", orderedIds);

  if (error) {
    console.error("[getPortfolioModerationQueuePage]", error.message);
    return { items: [], total: 0, pageSize: PORTFOLIO_MODERATION_PAGE_SIZE };
  }

  const porId = new Map((data ?? []).map((i) => [i.id, i]));
  const items = orderedIds
    .map((id) => porId.get(id))
    .filter((i): i is NonNullable<typeof i> => Boolean(i));

  return { items, total, pageSize: PORTFOLIO_MODERATION_PAGE_SIZE };
}

export type PortfolioModerationRow = Awaited<
  ReturnType<typeof getPortfolioModerationQueuePage>
>["items"][number];
