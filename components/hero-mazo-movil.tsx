"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type CartaMazo = {
  id: string;
  etiqueta: string;
  titulo: string;
  subtitulo?: string;
  meta?: string;
  /** Muestra el punto verde de "abierto" junto a la etiqueta. */
  estado?: boolean;
};

const INTERVALO_MS = 3800;
// Lo que tarda la carta del frente en salir antes de que el mazo avance.
const SALIDA_MS = 450;

// Pose de cada carta según su lugar en el mazo (0 = frente).
const POSES = [
  "z-30 translate-y-0 rotate-0 scale-100 opacity-100",
  "z-20 -translate-y-4 -rotate-[5deg] scale-[0.94] opacity-100",
  "z-10 -translate-y-7 rotate-[5deg] scale-[0.88] opacity-100",
];
const OCULTA = "z-0 -translate-y-7 scale-[0.85] opacity-0";
// La del frente sale lanzada hacia un lado y luego vuelve por detrás.
const SALIENDO =
  "z-40 translate-x-[115%] -translate-y-3 rotate-[14deg] scale-95 opacity-0 duration-[450ms] ease-[cubic-bezier(0.55,0,0.85,0.35)]";
// Al avanzar, las de atrás suben con un leve rebote.
const AVANCE = "duration-[650ms] ease-[cubic-bezier(0.34,1.4,0.64,1)]";

/**
 * Relleno del hero en móvil: mazo de fichas en abanico; cada pocos segundos
 * la del frente pasa al fondo. Decorativo (los CTA del hero llevan la acción).
 * Se oculta en pantallas bajas, donde no queda espacio entre texto y botones.
 */
export function HeroMazoMovil({
  cartas,
  etiqueta,
}: {
  cartas: CartaMazo[];
  /** Descripción para lectores de pantalla. */
  etiqueta: string;
}) {
  const reduceMotion = useReducedMotion();
  const [frente, setFrente] = useState(0);
  const [saliendo, setSaliendo] = useState(false);
  const n = cartas.length;

  useEffect(() => {
    if (reduceMotion || n < 2) return;
    let salida: number | undefined;
    const id = window.setInterval(() => {
      setSaliendo(true);
      salida = window.setTimeout(() => {
        setSaliendo(false);
        setFrente((f) => (f + 1) % n);
      }, SALIDA_MS);
    }, INTERVALO_MS);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(salida);
    };
  }, [reduceMotion, n]);

  if (n === 0) return null;

  return (
    <div className="flex w-full flex-1 items-center justify-center self-stretch pb-1 pt-6 md:hidden [@media(max-height:50rem)]:hidden">
      <div
        role="img"
        aria-label={etiqueta}
        className="relative h-48 w-full max-w-76 animate-rise"
        style={{ animationDelay: "200ms" }}
      >
        {cartas.map((carta, i) => {
          const lugar = (i - frente + n) % n;
          return (
            <div
              key={carta.id}
              aria-hidden
              className={cn(
                "absolute inset-0 flex flex-col rounded-2xl border border-border bg-white p-4.5 shadow-[0_18px_40px_-20px_rgba(13,37,59,0.35)] transition-[translate,rotate,scale,opacity] motion-reduce:transition-none",
                lugar === 0 && saliendo ? SALIENDO : `${AVANCE} ${POSES[lugar] ?? OCULTA}`,
              )}
            >
              <span
                className={cn(
                  "inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-ink",
                  carta.estado ? "bg-sprout/15" : "bg-surface",
                )}
              >
                {carta.estado ? <span className="size-1.5 rounded-full bg-sprout" /> : null}
                {carta.etiqueta}
              </span>
              <p className="mt-2.5 line-clamp-2 text-lg font-semibold leading-snug tracking-tight text-ink">
                {carta.titulo}
              </p>
              {carta.subtitulo ? (
                <p className="mt-1 line-clamp-2 text-sm text-muted">{carta.subtitulo}</p>
              ) : null}
              {carta.meta ? (
                <p className="mt-auto truncate text-xs text-muted">{carta.meta}</p>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
