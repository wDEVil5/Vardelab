"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { SignOutForm } from "@/components/sign-out-form";
import { NotificationBell } from "@/features/notifications/components/notification-bell";

export type AppNavItem = { href: string; label: string; icon: IconName };

type IconName =
  | "inicio"
  | "explorar"
  | "proyecto"
  | "organizacion"
  | "invitaciones"
  | "postulaciones"
  | "moderacion"
  | "leads"
  | "reportes"
  | "portafolio"
  | "admin"
  | "catalogos"
  | "usuarios"
  | "auditoria"
  | "configuracion"
  | "perfil";

// Iconos lineales del sidebar (se resuelven por nombre para pasar props serializables).
const ICONS: Record<IconName, ReactNode> = {
  inicio: (
    <>
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="3" width="8" height="8" rx="2" />
      <rect x="3" y="13" width="8" height="8" rx="2" />
      <rect x="13" y="13" width="8" height="8" rx="2" />
    </>
  ),
  explorar: <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></>,
  proyecto: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
      <path d="M9 4.5v15M15 4.5v15" />
    </>
  ),
  organizacion: (
    <>
      <path d="M3 21h18M5 21V7l7-4 7 4v14" />
      <path d="M9 9h.01M15 9h.01M9 13h.01M15 13h.01M10 21v-4h4v4" />
    </>
  ),
  invitaciones: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </>
  ),
  postulaciones: (
    <>
      <rect x="6" y="4" width="12" height="17" rx="2" />
      <path d="M9 4V3.5a1 1 0 011-1h4a1 1 0 011 1V4" />
      <path d="M9 12.5l2 2 4-4.5" />
    </>
  ),
  moderacion: <path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3z" />,
  leads: (
    <>
      <path d="M4 6h16v12H4z" />
      <path d="M4 7l8 6 8-6" />
    </>
  ),
  reportes: (
    <>
      <path d="M12 9v4M12 16.5h.01" />
      <path d="M10.3 3.9L2.9 17a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
    </>
  ),
  admin: (
    <>
      <path d="M4 6h16M4 12h16M4 18h16" />
      <circle cx="17" cy="6" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="9" cy="12" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="14" cy="18" r="1.6" fill="currentColor" stroke="none" />
    </>
  ),
  catalogos: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M10 4v16" />
    </>
  ),
  usuarios: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M2.5 20c0-3.3 2.9-6 6.5-6s6.5 2.7 6.5 6" />
      <path d="M16.5 4.5a3 3 0 0 1 0 6" />
      <path d="M18 14c2.2.5 3.8 2 4.5 6" />
    </>
  ),
  auditoria: (
    <>
      <path d="M4 4h13l3 3v13H4z" />
      <path d="M8 10h8M8 14h8M8 18h5" />
    </>
  ),
  configuracion: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.04 1.56V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 9 19.35a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.65 15a1.7 1.7 0 0 0-1.56-1.04H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.65 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.65a1.7 1.7 0 0 0 1.04-1.56V3a2 2 0 1 1 4 0v.09A1.7 1.7 0 0 0 15 4.65a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.35 9a1.7 1.7 0 0 0 1.56 1.04H21a2 2 0 1 1 0 4h-.09A1.7 1.7 0 0 0 19.4 15z" />
    </>
  ),
  perfil: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>,
  portafolio: (
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
  ),
};

function Icon({ name }: { name: IconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {ICONS[name]}
    </svg>
  );
}

const CLAVE_COLAPSADO = "vardelab:sidebar-colapsado";

/**
 * Sidebar del área autenticada (route group `(app)`). En desktop es fijo y
 * colapsable: un riel de íconos que se despliega a etiquetas con el botón
 * superior; la preferencia se recuerda en localStorage. En móvil se reemplaza por
 * una barra superior con un panel lateral (drawer). Los enlaces resaltan la
 * sección activa. El cierre de sesión usa `SignOutForm` (Server Action
 * `signOut` + navegación dura).
 */
export function AppSidebar({
  user,
  items,
  exploreItem,
}: {
  user: {
    nombre: string;
    initials: string;
    avatarUrl: string | null;
    roleLabel: string;
  };
  items: AppNavItem[];
  /**
   * Enlace al catálogo público (`/proyectos`): sale del shell hacia el sitio
   * público, así que se separa del resto de la navegación (su propia sección,
   * con un ícono de salida) y se abre en una pestaña nueva — el salto de
   * "mundo" queda explícito en vez de sentirse como perder el panel.
   */
  exploreItem?: AppNavItem;
}) {
  const [open, setOpen] = useState(false); // drawer móvil
  const [colapsado, setColapsado] = useState(false); // riel desktop
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const drawerDuration = reduceMotion ? 0 : 0.22;

  // Restaura la preferencia de plegado (tras el primer render, para no romper
  // la hidratación: el servidor siempre pinta el riel desplegado).
  useEffect(() => {
    try {
      // Lectura única de la preferencia tras hidratar (el servidor no ve
      // localStorage): sincroniza el estado inicial, no es un bucle de render.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setColapsado(localStorage.getItem(CLAVE_COLAPSADO) === "1");
    } catch {
      /* almacenamiento no disponible: se queda desplegado */
    }
  }, []);

  function alternarColapso() {
    setColapsado((v) => {
      const nuevo = !v;
      try {
        localStorage.setItem(CLAVE_COLAPSADO, nuevo ? "1" : "0");
      } catch {
        /* sin persistencia: vale solo para esta sesión */
      }
      return nuevo;
    });
  }

  // Cierra el drawer al navegar (patrón render-phase, sin setState en effect).
  const [prevPath, setPrevPath] = useState(pathname);
  if (pathname !== prevPath) {
    setPrevPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Ítem activo: el de href más específico que matchea la ruta actual (para
  // que, p. ej., "/moderacion/reportes" no encienda también a "Moderación" por
  // ser un prefijo suyo).
  const coincidencias = items.filter(
    (it) => pathname === it.href || pathname.startsWith(`${it.href}/`),
  );
  const hrefActivo = coincidencias.sort(
    (a, b) => b.href.length - a.href.length,
  )[0]?.href;

  // Contenido del sidebar. `compact` = riel plegado (solo íconos); el drawer
  // móvil siempre va desplegado. `conCampana` evita duplicar la campanita: el
  // drawer móvil comparte este mismo contenido, pero la campanita ya está en
  // la barra superior sticky (fuera del drawer) — mostrarla dos veces
  // arrastraría dos estados locales que se podrían desincronizar entre sí.
  const contenido = (compact: boolean, conCampana = true) => (
    <div className="flex h-full flex-col gap-4 p-3">
      {/* Cabecera: marca + botón de plegado (solo desktop). */}
      <div
        className={cn(
          "flex items-center gap-2 px-1 pt-1",
          compact ? "flex-col" : "justify-between",
        )}
      >
        {!compact ? (
          <Link href="/" className="min-w-0 px-1" aria-label="Vardelab">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/vardelab-logo-horizontal-negro.svg" alt="Vardelab" className="h-5 w-auto" />
          </Link>
        ) : (
          <Link href="/" aria-label="Vardelab">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/vardelab-simbolo-negro.svg" alt="Vardelab" className="size-7" />
          </Link>
        )}
        <div className={cn("flex items-center gap-1", compact && "flex-col")}>
          {conCampana && (
            <NotificationBell />
          )}
          <button
            type="button"
            onClick={alternarColapso}
            aria-label={compact ? "Desplegar menú" : "Plegar menú"}
            aria-expanded={!compact}
            className="hidden size-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-ink lg:flex"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {!compact && (
        <p className="px-2 text-xs text-muted">{user.roleLabel}</p>
      )}

      {/* Tarjeta de usuario = acceso al perfil (reemplaza el ítem "Perfil"). */}
      <Link
        href="/perfil"
        aria-current={pathname === "/perfil" ? "page" : undefined}
        aria-label={compact ? `${user.nombre} · ver mi perfil` : undefined}
        title={compact ? "Ver mi perfil" : undefined}
        className={cn(
          "flex items-center gap-3 rounded-xl transition-colors",
          compact ? "justify-center p-2" : "p-3",
          pathname === "/perfil" ? "bg-electric/10" : "bg-surface hover:bg-electric/5",
        )}
      >
        <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-electric text-sm font-semibold text-white">
          {user.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.avatarUrl}
              alt=""
              loading="lazy"
              decoding="async"
              className="size-10 object-cover"
            />
          ) : (
            user.initials
          )}
        </span>
        {!compact && (
          <>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">
                {user.nombre}
              </p>
              <p className="text-xs text-muted">Ver mi perfil</p>
            </div>
            <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-muted/60" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M9 6l6 6-6 6" />
            </svg>
          </>
        )}
      </Link>

      {/* Separadora: identidad ↕ navegación. */}
      <div className="h-px bg-border" />

      <nav className="flex flex-1 flex-col gap-1">
        {items.map((it) => {
          const active = it.href === hrefActivo;
          return (
            <Link
              key={it.href}
              href={it.href}
              aria-current={active ? "page" : undefined}
              aria-label={compact ? it.label : undefined}
              title={compact ? it.label : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg text-sm font-medium transition-colors",
                compact ? "justify-center px-0 py-2.5" : "px-3 py-2.5",
                active
                  ? "text-electric"
                  : "text-muted hover:bg-surface hover:text-ink",
              )}
            >
              {/* El ícono activo va en su propio chip de color — mismo
                  lenguaje que ya usan las tarjetas KPI y `Campo` en el resto
                  de la app — en vez de solo cambiar de color sobre el fondo. */}
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-lg",
                  active && "bg-electric/15",
                )}
              >
                <Icon name={it.icon} />
              </span>
              {!compact && it.label}
            </Link>
          );
        })}
      </nav>

      {/* Explorar el catálogo público: aparte del resto (sale del shell). */}
      {exploreItem && (
        <div className="border-t border-border pt-3">
          {!compact && (
            <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted/70">
              Sitio público
            </p>
          )}
          <a
            href={exploreItem.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={compact ? `${exploreItem.label} (se abre en otra pestaña)` : undefined}
            title={compact ? exploreItem.label : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg border border-border text-sm font-medium text-muted transition-colors hover:border-electric/30 hover:bg-surface hover:text-ink",
              compact ? "justify-center px-0 py-2.5" : "px-3 py-2.5",
            )}
          >
            <Icon name={exploreItem.icon} />
            {!compact && (
              <>
                <span className="flex-1">{exploreItem.label}</span>
                <svg viewBox="0 0 24 24" className="size-3.5 shrink-0 text-muted/60" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M7 17L17 7M9 7h8v8" />
                </svg>
              </>
            )}
          </a>
        </div>
      )}

      <div className="flex flex-col gap-1 border-t border-border pt-3">
        <span
          className={cn(
            "flex cursor-default items-center gap-3 rounded-lg py-2.5 text-sm font-medium text-muted/60",
            compact ? "justify-center px-0" : "px-3",
          )}
          title="Disponible pronto"
        >
          <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <circle cx="12" cy="12" r="9" />
            <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1 .8-1 1.7M12 17h.01" />
          </svg>
          {!compact && "Soporte"}
        </span>
        <SignOutForm>
          <button
            type="submit"
            aria-label={compact ? "Cerrar sesión" : undefined}
            title={compact ? "Cerrar sesión" : undefined}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg py-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-ink",
              compact ? "justify-center px-0" : "px-3",
            )}
          >
            <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M15 17l5-5-5-5M20 12H9M9 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4" />
            </svg>
            {!compact && "Cerrar sesión"}
          </button>
        </SignOutForm>
      </div>
    </div>
  );

  return (
    <>
      {/* Sidebar fijo (desktop): ancho animado según el estado de plegado.
          Fondo claro (blanco) sobre el `bg-surface` de la página, no oscuro:
          el salto de contraste con el resto del sitio, ya claro en todos
          lados, se sentía como un elemento aparte en vez de parte del mismo
          sistema. Un borde marca el límite en vez del contraste de color. */}
      <aside
        className={cn(
          "hidden shrink-0 transition-[width] duration-200 ease-out lg:block",
          colapsado ? "w-20" : "w-64",
        )}
      >
        <div className="sticky top-0 h-dvh overflow-y-auto overflow-x-hidden rounded-r-3xl border-r border-border bg-white">
          {contenido(colapsado)}
        </div>
      </aside>

      {/* Barra superior (móvil). */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-white px-4 py-3 lg:hidden">
        <Link href="/" aria-label="Vardelab">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/vardelab-logo-horizontal-negro.svg" alt="Vardelab" className="h-5 w-auto" />
        </Link>
        <div className="flex items-center gap-1">
          <NotificationBell />
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Abrir menú"
            className="flex size-9 items-center justify-center rounded-md text-ink hover:bg-surface"
          >
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </header>

      {/* Drawer (móvil): slide + fade (no aparece de golpe). */}
      <AnimatePresence>
        {open ? (
          <>
            <motion.button
              key="app-drawer-overlay"
              type="button"
              aria-label="Cerrar menú"
              tabIndex={-1}
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: drawerDuration }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 cursor-default bg-ink/30 backdrop-blur-[1px] lg:hidden"
            />
            <motion.aside
              key="app-drawer-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Menú del panel"
              initial={reduceMotion ? false : { x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: drawerDuration, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85%] overflow-y-auto rounded-r-3xl border-r border-border bg-white shadow-[0_20px_50px_-24px_rgba(13,37,59,0.45)] lg:hidden"
            >
              {contenido(false, false)}
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}
