"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const etapas = [
  { nombre: "Definir", detalle: "el desafío", vista: Ficha },
  { nombre: "Acompañar", detalle: "al equipo", vista: Seguimiento },
  { nombre: "Validar", detalle: "el resultado", vista: Entrega },
];

export function ProjectWalkthrough() {
  const id = useId();
  const [activa, seleccionar] = useState(0);

  return (
    <section aria-labelledby={id} className="bg-surface">
      <div className="mx-auto grid max-w-5xl items-center gap-6 px-5 py-12 sm:px-6 sm:py-16 md:grid-cols-[0.9fr_1.1fr] md:gap-10 lg:gap-20 lg:py-20">
        <div>
          <h2
            id={id}
            className="text-[2rem] leading-[1.1] font-semibold tracking-[-0.04em] text-balance text-ink sm:text-4xl lg:text-[2.75rem]"
          >
            Del problema al proyecto.
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-pretty text-muted">
            Cuéntanos qué necesita tu organización. Te ayudamos a definir el
            alcance y tú eliges a los estudiantes que trabajarán contigo.
          </p>

          <fieldset className="mt-6 flex justify-between border-b border-border md:mt-9 md:flex-col">
            <legend className="sr-only">Etapa del microproyecto de ejemplo</legend>
            {etapas.map(({ nombre, detalle }, i) => (
              <label key={nombre} className="group flex-1 cursor-pointer md:flex-none md:border-t md:border-border">
                <input
                  type="radio"
                  name={id}
                  checked={activa === i}
                  onChange={() => seleccionar(i)}
                  aria-label={`${nombre} ${detalle}`}
                  aria-controls={`${id}-vista`}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "flex min-h-12 items-center justify-center text-sm font-semibold tracking-tight transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-electric md:justify-between md:py-4 md:text-lg",
                    activa === i
                      ? "text-ink max-md:shadow-[inset_0_-2px_var(--color-electric)]"
                      : "text-muted group-hover:text-ink",
                  )}
                >
                  <span>
                    {nombre}<span className="max-md:hidden">{` ${detalle}`}</span>
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      "hidden text-2xl font-normal text-electric transition-opacity duration-300 md:block",
                      activa !== i && "opacity-0 group-hover:opacity-50",
                    )}
                  >
                    →
                  </span>
                </span>
              </label>
            ))}
          </fieldset>
        </div>

        <article className="mx-auto w-full max-w-lg overflow-clip rounded-2xl border border-border bg-white shadow-[0_20px_44px_-26px_rgba(13,37,59,0.28)]">
          <Image
            src="/landing/mapa-senderos.svg"
            width={720}
            height={288}
            alt=""
            className="h-auto w-full"
          />
          <div className="p-5 sm:p-7">
            <p className="text-[0.6875rem] font-medium text-muted">Ejemplo de microproyecto</p>
            <h3 className="mt-1 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
              Mapa de senderos
            </h3>
            {/* Las vistas comparten una celda: la más alta reserva el espacio
                necesario incluso si cambia el tamaño de letra del dispositivo. */}
            <div
              id={`${id}-vista`}
              className="mt-5 grid border-t border-border pt-5"
              aria-live="polite"
            >
              {etapas.map(({ nombre, vista: Vista }, i) => (
                <div
                  key={nombre}
                  aria-hidden={activa !== i}
                  className={cn(
                    "col-start-1 row-start-1 text-sm leading-relaxed motion-safe:transition-opacity motion-safe:duration-200",
                    activa === i
                      ? "opacity-100 motion-safe:delay-150"
                      : "pointer-events-none opacity-0 select-none",
                  )}
                >
                  <Vista />
                </div>
              ))}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

function Ficha() {
  return (
    <dl className="space-y-4 text-muted">
      <div>
        <dt className="font-semibold text-ink">Problema</dt>
        <dd>Quienes visitan el parque no saben qué ruta elegir según el tiempo que tienen.</dd>
      </div>
      <div>
        <dt className="font-semibold text-ink">Resultado esperado</dt>
        <dd>Un prototipo de mapa para comparar la duración y la dificultad de cada sendero.</dd>
      </div>
    </dl>
  );
}

function Seguimiento() {
  return (
    <>
      <p className="font-semibold text-ink">Hitos del proyecto</p>
      <ul className="mt-4 space-y-4">
        <li className="flex items-center justify-between gap-3">
          Fichas de las rutas <Badge tone="success">Completado</Badge>
        </li>
        <li className="flex items-center justify-between gap-3">
          Diseño del mapa <Badge tone="brand">En revisión</Badge>
        </li>
        <li className="flex items-center justify-between gap-3">
          Prototipo navegable <Badge>Pendiente</Badge>
        </li>
      </ul>
    </>
  );
}

function Entrega() {
  return (
    <div className="space-y-4 text-muted">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold text-ink">Prototipo en Figma</p>
        <Badge tone="brand">En revisión</Badge>
      </div>
      <p>Tras probar el mapa con el club, el equipo añadió la duración y la dificultad de cada ruta.</p>
      <p className="text-ink">Revisa la entrega y confirma si cumple lo acordado.</p>
    </div>
  );
}
