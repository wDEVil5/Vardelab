"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { EjemploOrganizacion } from "@/features/organizations/necesidades-ejemplo";

const AVANCE_MS = 4000;

/**
 * Explorador de ejemplos de desafíos.
 * Desktop (lg+): riel vertical de títulos + ficha de microproyecto.
 * Móvil/tablet: chips con scroll horizontal y la ficha debajo.
 * Autoavance; pausa al leer la ficha. Respeta reduced-motion.
 */
export function DesafiosExplorer({ items }: { items: EjemploOrganizacion[] }) {
  const [activo, setActivo] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [enVista, setEnVista] = useState(true);
  const [pestanaActiva, setPestanaActiva] = useState(true);
  const contRef = useRef<HTMLDivElement>(null);
  const listaRef = useRef<HTMLUListElement>(null);
  const actual = items[activo];

  useEffect(() => {
    const el = contRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setEnVista(e.isIntersecting));
    io.observe(el);
    const onVis = () => setPestanaActiva(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  useEffect(() => {
    if (pausado || !enVista || !pestanaActiva) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setActivo((a) => (a + 1) % items.length);
    }, AVANCE_MS);
    return () => window.clearInterval(id);
  }, [pausado, enVista, pestanaActiva, activo, items.length]);

  // En móvil la fila de chips scrollea: mantiene el chip activo a la vista
  // moviendo solo el contenedor (scrollIntoView movería también la página).
  useEffect(() => {
    const lista = listaRef.current;
    const chip = lista?.children[activo] as HTMLElement | undefined;
    if (!lista || !chip || lista.scrollWidth <= lista.clientWidth) return;
    lista.scrollTo({
      left: chip.offsetLeft - (lista.clientWidth - chip.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [activo]);

  return (
    <div
      ref={contRef}
      className="grid gap-5 lg:grid-cols-5 lg:items-stretch lg:gap-10"
    >
      <ul
        ref={listaRef}
        className={cn(
          "-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0",
          "lg:col-span-2 lg:flex-col lg:justify-center lg:gap-0 lg:overflow-visible lg:p-0",
        )}
        role="tablist"
        aria-label="Ejemplos de desafíos"
      >
        {items.map((item, i) => {
          const on = i === activo;
          return (
            <li key={item.titulo} className="shrink-0">
              <button
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActivo(i)}
                onMouseEnter={() => setActivo(i)}
                className={cn(
                  "whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-200",
                  on
                    ? "border-ink bg-ink text-white"
                    : "border-border bg-white text-muted hover:text-ink",
                  // Desktop: fila de texto sobre un riel; el tramo activo se pinta.
                  "lg:w-full lg:whitespace-normal lg:rounded-none lg:border-0 lg:border-l-2 lg:bg-transparent lg:py-3.5 lg:pl-5 lg:text-left lg:text-base",
                  on
                    ? "lg:border-electric lg:text-ink"
                    : "lg:border-border lg:font-normal lg:text-muted",
                )}
              >
                {item.titulo}
              </button>
            </li>
          );
        })}
      </ul>

      <div
        className="min-w-0 lg:col-span-3"
        onMouseEnter={() => setPausado(true)}
        onMouseLeave={() => setPausado(false)}
        onFocus={() => setPausado(true)}
        onBlur={() => setPausado(false)}
      >
        <article
          key={activo}
          role="tabpanel"
          aria-label={actual.titulo}
          className="flex h-full min-h-80 animate-fade-in flex-col rounded-3xl border border-border bg-white p-6 shadow-[0_1px_2px_rgb(15_23_42/0.04),0_12px_32px_-12px_rgb(15_23_42/0.12)] sm:p-8 lg:p-10"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-electric">
            {actual.area}
          </p>
          <p className="mt-3 text-pretty text-xl font-semibold leading-snug tracking-tight text-ink sm:text-2xl lg:text-[1.75rem]">
            {actual.texto}
          </p>

          <div className="mt-6 border-t border-border pt-5 sm:mt-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Entregable
            </p>
            <p className="mt-1.5 text-pretty text-ink sm:text-lg">
              {actual.entregable}
            </p>
          </div>

          <dl className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-6 sm:gap-2 sm:pt-8">
            <Dato etiqueta="Duración" valor={actual.plazo} icono={<IconoReloj />} />
            <Dato etiqueta="Equipo" valor={actual.equipo} icono={<IconoEquipo />} />
            <Dato etiqueta="Modalidad" valor={actual.modalidad} icono={<IconoLugar />} />
          </dl>
        </article>
      </div>
    </div>
  );
}

function Dato({
  etiqueta,
  valor,
  icono,
}: {
  etiqueta: string;
  valor: string;
  icono: React.ReactNode;
}) {
  return (
    <div className="text-sm text-ink sm:rounded-full sm:bg-surface sm:px-3 sm:py-1.5">
      <dt className="sr-only">{etiqueta}</dt>
      <dd className="flex items-center gap-1.5">
        {icono}
        {valor}
      </dd>
    </div>
  );
}

const iconoProps = {
  "aria-hidden": true,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className: "size-4 shrink-0 text-muted",
} as const;

function IconoReloj() {
  return (
    <svg {...iconoProps}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function IconoEquipo() {
  return (
    <svg {...iconoProps}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.2A6.5 6.5 0 0 1 21.5 20" />
    </svg>
  );
}

function IconoLugar() {
  return (
    <svg {...iconoProps}>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}
