"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./principles-showcase.module.css";

const tonos = {
  alcance: "bg-deep text-white",
  hitos: "bg-[#e8eef4] text-ink",
  equipo: "bg-[#e6f2ec] text-ink",
  postulacion: "bg-[#f4e9e5] text-ink",
};

export type PrincipleShowcaseItem = {
  escena: keyof typeof tonos;
  etiqueta: string;
  titulo: string;
  texto: string;
};

function Escena({ tipo }: { tipo: PrincipleShowcaseItem["escena"] }) {
  switch (tipo) {
    case "alcance":
      return (
        <>
          <Image
            src="/landing/mapa-senderos.svg"
            alt=""
            width={720}
            height={288}
            className="mb-4 h-auto w-full rounded-md"
          />
          <p className="text-lg font-semibold tracking-tight">Mapa de senderos</p>
          <p className="mt-1 text-sm text-muted">Club Andino del Valle</p>
          <dl className="mt-4 space-y-2 border-t border-border pt-4">
            {[
              ["Duración", "4 semanas"],
              ["Dedicación", "5 horas semanales"],
              ["Entrega", "Prototipo interactivo"],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-wrap justify-between gap-x-2">
                <dt className="text-muted">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </>
      );
    case "hitos":
      return (
        <>
          <p className="text-lg font-semibold tracking-tight">Hitos del proyecto</p>
          <p className="mt-1 text-sm text-muted">Mapa de senderos</p>
          <div className="mt-5 flex gap-1.5" aria-hidden>
            <span className="h-1.5 flex-1 rounded-full bg-sprout" />
            <span className="flex-1 rounded-full bg-electric" />
            <span className="flex-1 rounded-full bg-border" />
          </div>
          <dl className="mt-5 space-y-4">
            {[
              ["Selección de rutas", "Aprobado"],
              ["Boceto del mapa", "En revisión"],
              ["Prototipo final", "Pendiente"],
            ].map(([label, status]) => (
              <div key={label} className="flex flex-wrap justify-between gap-x-2">
                <dt className="font-medium">{label}</dt>
                <dd className="text-muted">{status}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 border-t border-border pt-4 text-ink/80">
            <strong className="mb-1 block font-medium text-ink">Comentario del club</strong>
            ¿Podemos mostrar la dificultad de cada ruta?
          </p>
        </>
      );
    case "equipo":
      return (
        <>
          <p className="text-lg font-semibold tracking-tight">Equipo del proyecto</p>
          <p className="mt-1 text-sm text-muted">Mapa de senderos</p>
          <ul className="mt-3 divide-y divide-border">
            {[
              ["VS", "Valentina Soto", "Diseño UX/UI", "bg-electric text-white"],
              ["ML", "Martín Lagos", "Desarrollo web", "bg-deep text-white"],
              ["AR", "Antonia Ríos", "Contenidos", "bg-sprout/30 text-ink"],
            ].map(([initials, name, role, color]) => (
              <li key={name} className="flex items-center gap-3 py-3 last:pb-0">
                <span
                  aria-hidden
                  className={`grid size-10 place-items-center rounded-full text-xs font-semibold ${color}`}
                >
                  {initials}
                </span>
                <div>
                  <p className="font-medium">{name}</p>
                  <p className="text-muted">{role}</p>
                </div>
              </li>
            ))}
          </ul>
        </>
      );
    case "postulacion":
      return (
        <>
          <p className="text-lg font-semibold tracking-tight">Tu postulación</p>
          <p className="mt-1 text-sm text-muted">Mapa de senderos</p>
          <p className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 font-medium">
            Diseño UX/UI
            <span className="rounded-full bg-sprout/20 px-2.5 py-1 text-xs">
              Apto sin experiencia
            </span>
          </p>
          <p className="mt-5 font-medium">¿Por qué te interesa este rol?</p>
          <p className="mt-2 rounded-md bg-surface p-3 leading-relaxed text-ink/80">
            Quiero aprender a probar un prototipo con personas que hacen
            trekking. Puedo diseñar las fichas de cada sendero en Figma.
          </p>
        </>
      );
  }
}

export function PrinciplesShowcase({ items }: { items: PrincipleShowcaseItem[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = sectionRef.current!;
    const stage = stageRef.current!;
    const track = trackRef.current!;
    let frame = 0;
    let lastExpansion = -1;

    const update = () => {
      const travel = section.offsetHeight - stage.offsetHeight;
      if (!travel) {
        const index = Math.round(track.scrollLeft / track.clientWidth);
        setActive(Math.max(0, Math.min(items.length - 1, index)));
        return;
      }
      const offset = stage.getBoundingClientRect().top - section.getBoundingClientRect().top;
      const progress = Math.max(0, Math.min(1, offset / travel));
      setActive(Math.round(progress * (items.length - 1)));
      const expansion = Math.min(1, progress * 6);
      if (lastExpansion !== expansion) {
        track.style.setProperty("--expansion", String(expansion));
        lastExpansion = expansion;
      }
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    // Solo la versión anclada sigue el desplazamiento vertical.
    const sync = () => {
      window.removeEventListener("scroll", schedule);
      if (section.offsetHeight > stage.offsetHeight) {
        window.addEventListener("scroll", schedule, { passive: true });
      }
      schedule();
    };
    const observer = new ResizeObserver(sync);
    observer.observe(section);
    observer.observe(stage);
    track.addEventListener("scroll", schedule, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      track.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
    };
  }, [items.length]);

  function goTo(index: number) {
    const section = sectionRef.current!;
    const stage = stageRef.current!;
    const track = trackRef.current!;
    const travel = section.offsetHeight - stage.offsetHeight;
    if (travel > 0) {
      const start = section.getBoundingClientRect().top - parseFloat(getComputedStyle(stage).top);
      window.scrollBy({
        top: start + (index / (items.length - 1)) * travel,
        // Al estar anclado, dejar que la transición conecte las dos
        // escenas sin mostrar fugazmente las intermedias.
        behavior: start <= 0 && start >= -travel ? "instant" : "auto",
      });
    } else {
      track.scrollTo({ left: index * track.clientWidth });
    }
  }

  return (
    <section ref={sectionRef} className={styles.section} aria-labelledby="experiencia-vardelab">
      <div ref={stageRef} className={styles.stage}>
        <div className="mx-auto grid w-full max-w-6xl items-center gap-x-6 gap-y-5 px-5 sm:px-6 md:grid-cols-[1fr_auto] md:gap-y-8">
          <h2 id="experiencia-vardelab" className="text-3xl font-semibold tracking-tight text-balance text-ink lg:text-4xl">
            La experiencia Vardelab
          </h2>
          <div ref={trackRef} className={`${styles.track} scrollbar-none`}>
            {items.map(({ escena, titulo, texto }, index) => (
              <article
                key={escena}
                id={`experiencia-${escena}`}
                data-active={active === index}
                className={styles.slide}
              >
                <div aria-hidden className={`${styles.background} ${tonos[escena]}`}>
                  <Image
                    src={`/brand/vardelab-simbolo-${escena === "alcance" ? "blanco" : "negro"}.svg`}
                    width={228}
                    height={240}
                    alt=""
                    className="absolute top-1/2 -right-12 hidden h-[135%] w-auto -translate-y-1/2 opacity-[0.07] md:block"
                  />
                </div>
                <div className={`relative ${escena === "alcance" ? "text-white" : "text-ink"}`}>
                  <h3 className="text-2xl leading-[1.08] font-semibold tracking-tight text-balance md:text-3xl lg:text-5xl">
                    {titulo}
                  </h3>
                  <p className="mt-4 max-w-md text-base leading-relaxed text-pretty opacity-85 lg:text-lg">
                    {texto}
                  </p>
                </div>
                <figure className="relative w-full max-w-sm justify-self-center">
                  <div className="rounded-2xl bg-white p-4 text-sm text-ink shadow-[0_12px_34px_-18px_rgba(13,37,59,0.3)] sm:p-5 lg:p-6">
                    <Escena tipo={escena} />
                  </div>
                  <figcaption className={`mt-3 text-center text-[0.6875rem] ${escena === "alcance" ? "text-white/80" : "text-ink/75"}`}>
                    Proyecto de ejemplo
                  </figcaption>
                </figure>
              </article>
            ))}
          </div>
          <div
            className="flex justify-center md:col-start-2 md:row-start-1 md:gap-4"
            role="group"
            aria-label="Explorar la experiencia"
          >
            {items.map(({ escena, etiqueta }, index) => (
              <button
                type="button"
                key={escena}
                aria-label={etiqueta}
                aria-controls={`experiencia-${escena}`}
                aria-current={active === index ? "true" : undefined}
                onClick={() => goTo(index)}
                className="group grid h-11 min-w-9 cursor-pointer place-items-center rounded-sm text-sm font-medium text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-electric aria-current:text-ink"
              >
                <span className="hidden border-b-2 border-transparent py-1 group-aria-current:border-electric md:block">
                  {etiqueta}
                </span>
                <span className="h-2 w-2 rounded-full bg-ink/40 transition-[width,background-color] group-aria-current:w-6 group-aria-current:bg-electric motion-reduce:transition-none md:hidden" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
