import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getCurrentUser } from "@/features/auth/queries";
import {
  getMyProfile,
  getMyProfileCompletion,
  getAvatarPresets,
  getMyProfileSkills,
  type ProfileLinks,
  type AvatarPreset,
} from "@/features/profile/queries";
import { setProfileVisibility } from "@/features/profile/actions";
import { VisibilityToggle } from "@/features/profile/components/visibility-toggle";
import { ProfileCompletionStatus } from "@/features/profile/components/profile-completion-bar";
import { ProfileMissingChips } from "@/features/profile/components/profile-missing-chips";
import { AvatarPicker } from "@/features/profile/components/avatar-picker";
import { PerfilIconSvg, type PerfilIcon } from "@/features/profile/components/profile-icons";
import { getActiveSkills } from "@/features/skills/queries";
import { getMyPortfolioItems } from "@/features/portfolio/queries";
import { getMyTeams } from "@/features/teams/queries";
import { EditProfileDialog } from "@/features/profile/components/edit-profile-dialog";
import { EditSponsorProfileDialog } from "@/features/profile/components/edit-sponsor-profile-dialog";
import { EditAccountNameDialog } from "@/features/profile/components/edit-account-name-dialog";
import { ChangePasswordDialog } from "@/features/auth/components/change-password-dialog";
import { ChangeEmailDialog } from "@/features/auth/components/change-email-dialog";
import { ProfileSkillsEditor } from "@/features/profile/components/profile-skills-editor";
import { PortfolioEditor } from "@/features/portfolio/components/portfolio-editor";
import { DeleteAccountDialog } from "@/features/profile/components/delete-account-dialog";

export const metadata: Metadata = {
  title: "Mi perfil · Vardelab",
};

// Etiquetas legibles de los enlaces del perfil.
const ENLACE_LABEL: Record<keyof ProfileLinks, string> = {
  github: "GitHub",
  linkedin: "LinkedIn",
  sitio: "Sitio",
};

// Iniciales para el avatar: primeras letras de hasta dos palabras del nombre.
function iniciales(nombre: string | null): string {
  const partes = (nombre ?? "").trim().split(/\s+/).slice(0, 2);
  return partes.map((p) => p[0]?.toUpperCase() ?? "").join("") || "?";
}

// URL abreviada para mostrar: sin protocolo, sin "www." y sin "/" final
// ("https://www.github.com/ana/" -> "github.com/ana"). El href sigue siendo la
// URL completa; esto es solo el texto visible. Si no parsea como URL, se
// muestra tal cual.
function urlCorta(url: string): string {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    const ruta = u.pathname === "/" ? "" : u.pathname.replace(/\/$/, "");
    return host + ruta;
  } catch {
    return url;
  }
}

// Campo de solo lectura: ícono en círculo + etiqueta + valor (o un guion si
// falta), en fila. Antes era una lista de definición pelada — el ícono le da
// una referencia visual a cada campo, igual que las tarjetas KPI de /inicio.
function Campo({
  icon,
  label,
  valor,
}: {
  icon: PerfilIcon;
  label: string;
  valor: string | null;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-surface text-muted">
        <PerfilIconSvg name={icon} />
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-medium uppercase tracking-wide text-muted">
          {label}
        </dt>
        <dd className="mt-0.5 text-sm text-ink">
          {valor?.trim() ? valor : <span className="text-muted">—</span>}
        </dd>
      </div>
    </div>
  );
}

// Título de sección con el mismo ícono-en-círculo que Campo, para que las
// tarjetas de la derecha (Habilidades, Portafolio) no queden como simples
// encabezados pelados.
function SectionTitle({
  icon,
  titulo,
  descripcion,
}: {
  icon: PerfilIcon;
  titulo: string;
  descripcion: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-surface text-muted">
        <PerfilIconSvg name={icon} />
      </span>
      <div>
        <h2 className="text-lg font-semibold text-ink">{titulo}</h2>
        <p className="mt-1 text-sm text-muted">{descripcion}</p>
      </div>
    </div>
  );
}

type PageProps = { searchParams: Promise<{ guardado?: string }> };

/** Edición del perfil propio, distribuida en tarjetas. Requiere sesión. */
export default async function PerfilPage({ searchParams }: PageProps) {
  const { guardado } = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/ingresar?next=/perfil");

  // Ninguna cuenta sin rol de estudiante tiene carrera, habilidades ni
  // portafolio — antes todas (patrocinador, y también admin/moderador/mentor)
  // caían en el editor de estudiante completo, con el "% de perfil completo"
  // pidiéndoles Carrera/Semestre/Habilidades que no les servían de nada.
  if (!user.esEstudiante) {
    const avatarPresets = await getAvatarPresets();

    // El patrocinador administra la identidad de su ORGANIZACIÓN desde ahí
    // (S-01 del Figma), no acá — pero sí tiene una identidad PERSONAL propia
    // (cargo, bio, enlaces) que la ficha pública de su organización muestra
    // como "Quién está detrás" si la hace pública (M89).
    if (user.esPatrocinador) {
      const profile = await getMyProfile();
      if (!profile) redirect("/ingresar?next=/perfil");
      return (
        <PerfilPatrocinador
          nombre={user.nombre}
          email={user.email}
          avatarUrl={user.avatarUrl}
          avatarPresets={avatarPresets}
          contrasenaActualizada={guardado === "contrasena"}
          profileId={profile.id}
          cargo={profile.cargo}
          bio={profile.bio}
          enlaces={(profile.enlaces ?? {}) as ProfileLinks}
          esPublico={profile.visibility === "publico"}
        />
      );
    }

    // Admin, moderador, mentor (o una cuenta sin rol todavía): cuenta
    // operativa sin identidad pública ni organización propia — solo nombre,
    // rol y seguridad.
    return (
      <PerfilOperativo
        nombre={user.nombre}
        email={user.email}
        avatarUrl={user.avatarUrl}
        roles={user.roles}
        avatarPresets={avatarPresets}
        contrasenaActualizada={guardado === "contrasena"}
      />
    );
  }

  const profile = await getMyProfile();
  if (!profile) redirect("/ingresar?next=/perfil");

  const [profileSkills, catalog, portfolio, teams, completion, avatarPresets] =
    await Promise.all([
      getMyProfileSkills(),
      getActiveSkills(),
      getMyPortfolioItems(),
      getMyTeams(),
      getMyProfileCompletion(),
      getAvatarPresets(),
    ]);
  const pct = completion?.pct ?? 100;
  const faltan = completion?.faltan ?? [];

  // Proyectos que integró: opciones para ligar una evidencia (la hacen verificable).
  const projectOptions = teams
    .filter((t) => t.projectId)
    .map((t) => ({ id: t.projectId!, titulo: t.projectTitulo }));

  const esPublico = profile.visibility === "publico";
  const enlaces = (profile.enlaces ?? {}) as ProfileLinks;
  const enlacesList = (Object.keys(ENLACE_LABEL) as (keyof ProfileLinks)[])
    .map((k) => ({ k, url: enlaces[k] }))
    .filter((e) => e.url);

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-8 lg:py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-ink">
          Hola, {profile.nombre?.split(/\s+/)[0] || "estudiante"}.
        </h1>
        <p className="text-sm text-muted">
          Información que ven los patrocinadores al revisar tus postulaciones.
        </p>
      </header>

      {/* Tarjeta de identidad: resumen, completitud y visibilidad juntos —
          antes eran dos tarjetas blancas casi idénticas una sobre otra. */}
      <section className="mt-6 rounded-2xl border border-border bg-white p-6">
        <div className="flex flex-wrap items-start gap-4">
          <div id="foto-perfil">
            <AvatarPicker
              avatarUrl={profile.avatar_url}
              iniciales={iniciales(profile.nombre)}
              presets={avatarPresets}
            />
          </div>
          <div className="min-w-0 flex-1">
            {/* El botón de editar va junto al nombre, no anclado en la
                esquina de la tarjeta: antes dejaba un vacío enorme en el
                medio en pantallas anchas. */}
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate text-xl font-bold text-ink">
                {profile.nombre || "Sin nombre"}
              </p>
              <EditProfileDialog profile={profile} />
            </div>
            {(profile.carrera || profile.semestre) && (
              <p className="text-sm text-muted">
                {profile.carrera}
                {profile.carrera && profile.semestre != null && " · "}
                {profile.semestre != null && `${profile.semestre}° semestre`}
              </p>
            )}
            <ProfileCompletionStatus pct={pct} esPublico={esPublico} />
          </div>
        </div>

        {pct < 100 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium uppercase tracking-wide text-muted">
              Te falta
            </span>
            <ProfileMissingChips faltan={faltan} />
          </div>
        )}

        {/* Visibilidad: un ajuste, no un panel — una línea de texto y un
            switch, sin ícono, sin botón de texto ni caja aparte. Minimalista
            a propósito: es una preferencia que se prende o apaga, no una
            acción que necesite tanto peso visual. */}
        {/* `flex-col sm:flex-row`: en columnas angostas, forzar el texto y
            el grupo del switch a compartir una sola fila hacía que "Ver
            perfil público" (un link de 3 palabras) se partiera en 2 líneas
            contra el switch. Apilado en mobile, fila desde `sm:`. */}
        <div className="mt-5 flex flex-col items-start gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <p className="text-sm text-muted">
            {esPublico
              ? "Tu perfil es visible para cualquiera con el enlace."
              : "Tu perfil es privado; solo tú lo ves."}
          </p>
          <div className="flex items-center gap-4">
            <Link
              href={`/u/${profile.id}`}
              className="text-sm font-medium text-electric hover:underline"
            >
              {esPublico ? "Ver perfil público" : "Vista previa de tu perfil"}
            </Link>
            <VisibilityToggle checked={esPublico} action={setProfileVisibility} />
          </div>
        </div>
      </section>

      {/* Dos bloques: izquierda los datos (un solo form), derecha lo demás. */}
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
        {/* Bloque izquierdo: datos en solo lectura (se editan con "Editar perfil"). */}
        <section className="rounded-2xl border border-border bg-white p-6">
          <h2 className="text-lg font-semibold text-ink">Tus datos</h2>
          <dl className="mt-4 flex flex-col gap-4">
            <Campo icon="cargo" label="Cargo" valor={profile.cargo} />
            <Campo icon="bio" label="Presentación" valor={profile.bio} />
            <Campo
              icon="intereses"
              label="Preferencias de proyectos"
              valor={profile.intereses}
            />
            <Campo
              icon="disponibilidad"
              label="Disponibilidad"
              valor={profile.disponibilidad}
            />
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-surface text-muted">
                <PerfilIconSvg name="enlaces" />
              </span>
              <div className="min-w-0">
                <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                  Enlaces
                </dt>
                <dd className="mt-0.5">
                  {enlacesList.length > 0 ? (
                    <ul className="flex flex-col gap-1 text-sm">
                      {enlacesList.map((e) => (
                        <li key={e.k}>
                          <a
                            href={e.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-electric hover:underline"
                          >
                            {ENLACE_LABEL[e.k]}
                          </a>
                          <span className="break-all text-muted"> · {urlCorta(e.url!)}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-sm text-muted">Sin enlaces</span>
                  )}
                </dd>
              </div>
            </div>
          </dl>
        </section>

        {/* Bloque derecho: habilidades y portafolio apilados. */}
        <div className="flex flex-col gap-4">
          <section
            id="habilidades"
            className="scroll-mt-6 rounded-2xl border border-border bg-white p-6"
          >
            <SectionTitle
              icon="habilidades"
              titulo="Habilidades"
              descripcion="Lo que sabes hacer y tu nivel: ayuda a que te encuentren."
            />
            <div className="mt-4">
              <ProfileSkillsEditor skills={profileSkills} catalog={catalog} />
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-white p-6">
            <SectionTitle
              icon="portafolio"
              titulo="Portafolio"
              descripcion="Reúne tus evidencias y decide cuáles mostrar. Ligar una evidencia a un proyecto que integraste la vuelve verificable."
            />
            <div className="mt-4">
              <PortfolioEditor items={portfolio} projects={projectOptions} />
            </div>
          </section>
        </div>
      </div>

      {/* Cuenta: seguridad y eliminar, en una fila propia al final. Antes
          iban al fondo de la columna derecha, debajo del portafolio (que
          puede ser largo): en móvil quedaban muy lejos y en escritorio
          mezcladas con el contenido del perfil, siendo ajustes de cuenta. */}
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-white p-6">
          <SectionTitle
            icon="seguridad"
            titulo="Seguridad"
            descripcion="Cambia la contraseña o el correo con el que ingresas a tu cuenta."
          />
          <div className="mt-4 flex flex-wrap gap-2">
            <ChangePasswordDialog />
            <ChangeEmailDialog currentEmail={user.email} />
          </div>
        </section>

        <DeleteAccountDialog rol="estudiante" />
      </div>
    </div>
  );
}

/**
 * Perfil de una cuenta de patrocinador: identidad de cuenta (nombre, correo,
 * avatar) más una identidad PERSONAL pública opcional (cargo, bio, enlaces) —
 * distinta de la identidad de la ORGANIZACIÓN, que se administra aparte
 * (S-01 del Figma). Sin carrera/habilidades/portafolio ni el medidor de "%
 * completo" — nada de eso aplica. La identidad personal es opcional y
 * privada por defecto (M89): solo se muestra en la ficha pública de la
 * organización si el patrocinador la hace pública acá.
 */
function PerfilPatrocinador({
  nombre,
  email,
  avatarUrl,
  avatarPresets,
  contrasenaActualizada,
  profileId,
  cargo,
  bio,
  enlaces,
  esPublico,
}: {
  nombre: string;
  email: string;
  avatarUrl: string | null;
  avatarPresets: AvatarPreset[];
  contrasenaActualizada: boolean;
  profileId: string;
  cargo: string | null;
  bio: string | null;
  enlaces: ProfileLinks;
  esPublico: boolean;
}) {
  const enlacesList = (["linkedin", "sitio"] as const)
    .map((k) => ({ k, url: enlaces[k] }))
    .filter((e) => e.url);

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-8 lg:py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-ink">
          Hola, {nombre.split(/\s+/)[0] || "patrocinador"}.
        </h1>
        <p className="text-sm text-muted">Tu información de cuenta en Vardelab.</p>
      </header>

      {contrasenaActualizada && (
        <div className="mt-6 rounded-lg border border-sprout/30 bg-sprout/10 px-4 py-3 text-sm text-ink">
          Contraseña actualizada.
        </div>
      )}

      {/* El nombre se edita desde "Editar perfil público" (abajo), no con un
          diálogo aparte acá — antes era un botón chico junto al nombre, poco
          visible para lo que es. Esta tarjeta queda solo de resumen. */}
      <section className="mt-6 rounded-2xl border border-border bg-white p-7">
        <div className="flex flex-wrap items-center gap-4">
          <AvatarPicker
            avatarUrl={avatarUrl}
            iniciales={iniciales(nombre)}
            presets={avatarPresets}
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xl font-bold text-ink">{nombre}</p>
            <p className="mt-1 text-sm text-muted">{email}</p>
          </div>
        </div>
      </section>

      {/* Dos columnas asimétricas: izquierda (más ancha) el formulario de
          perfil público, que es lo que de verdad se edita acá; derecha (más
          angosta) organización + seguridad apiladas, son solo enlaces a
          otro lado o acciones puntuales, no necesitan tanto ancho. */}
      <div className="mt-5 grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
      <section className="rounded-2xl border border-border bg-white p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-ink">Tu perfil público</h2>
          <EditSponsorProfileDialog nombre={nombre} cargo={cargo} bio={bio} enlaces={enlaces} />
        </div>
        <p className="mt-1 text-sm text-muted">
          Se muestra en la ficha pública de tu organización, para que los estudiantes
          sepan quién está detrás antes de postular.
        </p>

        <dl className="mt-4 flex flex-col gap-4">
          <Campo icon="cargo" label="Cargo" valor={cargo} />
          <Campo icon="bio" label="Presentación" valor={bio} />
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-surface text-muted">
              <PerfilIconSvg name="enlaces" />
            </span>
            <div className="min-w-0">
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">Enlaces</dt>
              <dd className="mt-0.5">
                {enlacesList.length > 0 ? (
                  <ul className="flex flex-col gap-1 text-sm">
                    {enlacesList.map((e) => (
                      <li key={e.k}>
                        <a
                          href={e.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-electric hover:underline"
                        >
                          {e.k === "linkedin" ? "LinkedIn" : "Sitio"}
                        </a>
                        <span className="text-muted"> · {e.url}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-sm text-muted">Sin enlaces</span>
                )}
              </dd>
            </div>
          </div>
        </dl>

        {/* `flex-col sm:flex-row`: mismo motivo que el bloque de arriba. */}
        <div className="mt-5 flex flex-col items-start gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <p className="text-sm text-muted">
            {esPublico
              ? "Tu perfil es visible para cualquiera con el enlace."
              : "Tu perfil es privado; solo tú lo ves."}
          </p>
          <div className="flex items-center gap-4">
            <Link
              href={`/u/${profileId}`}
              className="text-sm font-medium text-electric hover:underline"
            >
              {esPublico ? "Ver perfil público" : "Ver mi perfil"}
            </Link>
            <VisibilityToggle checked={esPublico} action={setProfileVisibility} />
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-4">
        <section className="rounded-2xl border border-border bg-white p-7 transition-all hover:border-electric/30 hover:shadow-sm">
          <div className="flex items-start gap-4">
            <span className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-full bg-electric/10 text-electric">
              <IconBuilding className="size-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-ink">Tu organización</h2>
              <p className="mt-1 text-sm text-muted">
                El nombre, la descripción y los datos de contacto que ven los
                estudiantes al revisar tus proyectos se administran desde tu
                organización, no desde acá.
              </p>
              <Link
                href="/mis-organizaciones"
                className={cn(buttonClasses({ variant: "outline", size: "sm" }), "mt-4")}
              >
                Ir a mis organizaciones
              </Link>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-white p-7 transition-all hover:border-electric/30 hover:shadow-sm">
          <div className="flex items-start gap-4">
            <span className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-full bg-electric/10 text-electric">
              <IconCandado className="size-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-ink">Seguridad</h2>
              <p className="mt-1 text-sm text-muted">
                Cambia la contraseña o el correo con el que ingresas a tu cuenta.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <ChangePasswordDialog />
                <ChangeEmailDialog currentEmail={email} />
              </div>
            </div>
          </div>
        </section>

        <DeleteAccountDialog rol="patrocinador" />
      </div>
      </div>
    </div>
  );
}

const ROL_LABEL_OPERATIVO: Record<string, string> = {
  admin: "Administrador",
  moderador: "Moderador",
  mentor: "Mentor",
};

const ROL_TONE_OPERATIVO: Record<string, "danger" | "success" | "brand"> = {
  admin: "danger",
  moderador: "success",
  mentor: "brand",
};

/** El rol "más alto" de la lista, para mostrar uno solo junto al nombre. */
function rolPrincipalOperativo(roles: string[]): { label: string; tone: "danger" | "success" | "brand" | "neutral" } {
  for (const r of ["admin", "moderador", "mentor"] as const) {
    if (roles.includes(r)) return { label: ROL_LABEL_OPERATIVO[r], tone: ROL_TONE_OPERATIVO[r] };
  }
  return { label: "Sin rol asignado", tone: "neutral" };
}

/**
 * Versión mínima del perfil para admin, moderador o mentor: igual que
 * `PerfilPatrocinador` (identidad + seguridad, sin carrera/habilidades/
 * portafolio), pero sin la tarjeta "Tu organización" — ninguno de estos roles
 * administra una organización. Sin identidad pública tampoco: a diferencia
 * del estudiante o el patrocinador, nadie externo necesita ver este perfil.
 */
function PerfilOperativo({
  nombre,
  email,
  avatarUrl,
  roles,
  avatarPresets,
  contrasenaActualizada,
}: {
  nombre: string;
  email: string;
  avatarUrl: string | null;
  roles: string[];
  avatarPresets: AvatarPreset[];
  contrasenaActualizada: boolean;
}) {
  const rol = rolPrincipalOperativo(roles);

  return (
    <div className="mx-auto w-full max-w-2xl px-6 py-8 lg:py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-ink">
          Hola, {nombre.split(/\s+/)[0] || "usuario"}.
        </h1>
        <p className="text-sm text-muted">Tu información de cuenta en Vardelab.</p>
      </header>

      {contrasenaActualizada && (
        <div className="mt-6 rounded-lg border border-sprout/30 bg-sprout/10 px-4 py-3 text-sm text-ink">
          Contraseña actualizada.
        </div>
      )}

      <section className="mt-6 rounded-2xl border border-border bg-white p-7">
        <div className="flex flex-wrap items-center gap-4">
          <AvatarPicker
            avatarUrl={avatarUrl}
            iniciales={iniciales(nombre)}
            presets={avatarPresets}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate text-xl font-bold text-ink">{nombre}</p>
              <EditAccountNameDialog nombre={nombre} />
            </div>
            <p className="mt-1 text-sm text-muted">{email}</p>
            <div className="mt-2">
              <Badge tone={rol.tone}>{rol.label}</Badge>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-5 flex flex-col gap-4">
        <section className="rounded-2xl border border-border bg-white p-7 transition-all hover:border-electric/30 hover:shadow-sm">
          <div className="flex items-start gap-4">
            <span className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-full bg-electric/10 text-electric">
              <IconCandado className="size-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-ink">Seguridad</h2>
              <p className="mt-1 text-sm text-muted">
                Cambia la contraseña o el correo con el que ingresas a tu cuenta.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <ChangePasswordDialog />
                <ChangeEmailDialog currentEmail={email} />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function IconBuilding({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 21V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v16" />
      <path d="M13 21V9a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v12" />
      <path d="M9 8h.01M9 12h.01M9 16h.01" />
    </svg>
  );
}

function IconCandado({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}
