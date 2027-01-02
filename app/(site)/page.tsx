import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/reveal";
import { Faq } from "@/components/faq";
import { FadeContent } from "@/components/fade-content";
import { ParallaxBlock } from "@/components/parallax-image";
import { ProcessStack, type ProcesoPaso } from "@/components/process-stack";
import {
  PrinciplesShowcase,
  type PrincipleShowcaseItem,
} from "@/components/principles-showcase";
import { SiteFooter } from "@/components/site-footer";
import { RevealFooter } from "@/components/reveal-footer";
import { getPublishedProjects } from "@/features/projects/queries";
import { CATALOGO_HABILITADO } from "@/features/projects/config";
import { ProjectCard } from "@/features/projects/components/project-card";
import { HeroOpenProjects } from "@/features/projects/components/hero-open-projects";
import { EstudianteHeroVacio } from "@/components/estudiante-hero-visual";
import { HaloMovil, TITULO_HERO } from "@/components/hero-movil";
import { HeroMazoMovil, type CartaMazo } from "@/components/hero-mazo-movil";
import { MODALIDAD_LABEL } from "@/features/projects/components/project-card";
import { NECESIDADES_HERO } from "@/features/organizations/necesidades-ejemplo";
import { cuposRestantesProyecto } from "@/features/projects/roles";

export const metadata: Metadata = {
  title: "Vardelab · Desafíos reales. Talento que se demuestra.",
  description:
    "Microdesafíos acotados junto a organizaciones: practica colaborar con alcance definido y acompañamiento por hitos.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Vardelab · Desafíos reales. Talento que se demuestra.",
  },
};

/**
 * P-01 · Landing pública. Server Component: presenta Vardelab a estudiantes y
 * organizaciones y los lleva a una acción. Página de presentación (no un panel
 * autenticado), sobre los tokens de Foundations. Piloto independiente: sin
 * métricas, testimonios ni logos ficticios.
 */
export default async function Home() {
  // Acotado a 30 (no el catálogo entero): esta página solo muestra hasta 6
  // destacados y hasta 3 con cupo abierto — traer los 6000+ del catálogo real
  // para descartar casi todo era el mismo anti-patrón ya resuelto en /proyectos.
  const publicados = CATALOGO_HABILITADO ? await getPublishedProjects(30) : [];
  // Destacados: hasta 6 tarjetas (dos filas de 3 en desktop, `lg:grid-cols-3`),
  // consistentes con el catálogo (P-02).
  const destacados = publicados.slice(0, 6);
  // Hero: pocos proyectos con cupo abierto real (calmo; máx. 3).
  const heroAbiertos = publicados
    .filter((p) => cuposRestantesProyecto(p) > 0)
    .slice(0, 3);
  // Mazo del hero móvil: los mismos proyectos abiertos; sin ninguno, ejemplos.
  const cartasHero: CartaMazo[] =
    heroAbiertos.length > 0
      ? heroAbiertos.map((p) => {
          const cupos = cuposRestantesProyecto(p);
          return {
            id: p.id,
            etiqueta: `Abierto · ${cupos} ${cupos === 1 ? "cupo" : "cupos"}`,
            estado: true,
            titulo: p.titulo,
            subtitulo: p.resumen ?? p.organization?.nombre,
            meta: [
              p.resumen ? p.organization?.nombre : null,
              p.duracion_semanas ? `${p.duracion_semanas} semanas` : null,
              p.modalidad ? (MODALIDAD_LABEL[p.modalidad] ?? p.modalidad) : null,
            ]
              .filter(Boolean)
              .join(" · "),
          };
        })
      : NECESIDADES_HERO.map((n) => ({
          id: n.id,
          etiqueta: "Ejemplo de desafío",
          titulo: n.titulo,
          meta: `${n.plazo} · ${n.modalidad}`,
        }));

  return (
    <>
      <main className="relative z-10 min-h-[calc(100dvh-3.5rem)] flex-1 overflow-x-clip bg-white md:mb-(--footer-h,0px) md:shadow-[0_8px_24px_-16px_rgba(13,37,59,0.12)]">
      {/* 1 · HERO
          Percepción estudiante: eyebrow + CTA primario; organizaciones como
          link secundario. Ancla: rotación calmada de pocos proyectos con
          cupo abierto (tilt en desktop; sin tilt en mobile). */}
      {/* Ocupa toda la primera pantalla (alto visible menos el header sticky
          de 3.5rem), igual que el hero de /organizaciones. */}
      <section className="hero-depth">
        <div className="relative mx-auto flex min-h-[calc(100svh-3.5rem)] w-full max-w-7xl items-stretch px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[6svh] sm:px-6 sm:py-16 md:items-center lg:px-10">
          <HaloMovil />
          {/* Móvil: solo mensaje + CTA (la ficha rotativa satura el primer pantallazo).
              md+: copy izquierda, card derecha. Los proyectos siguen abajo en el grid. */}
          <div className="grid w-full items-stretch gap-8 md:grid-cols-[1.05fr_1fr] md:items-center md:gap-10 lg:gap-16">
            <div className="flex animate-rise flex-col items-start gap-5 sm:gap-8">
              <span className="hidden text-xs font-semibold uppercase tracking-wide text-electric sm:text-sm md:inline">
                Para estudiantes
              </span>
              <h1 className={TITULO_HERO}>
                Desafíos reales.{" "}
                <span className="block text-ink/55 md:inline md:text-ink">
                  Talento que se demuestra.
                </span>
              </h1>
              <p className="max-w-xl text-pretty text-lg leading-relaxed text-muted md:text-xl">
                Empieza con un microdesafío acotado: practica colaborar y llega
                a tu práctica o primer trabajo con más seguridad.
              </p>
              <HeroMazoMovil
                cartas={cartasHero}
                etiqueta={`${heroAbiertos.length > 0 ? "Proyectos con cupos disponibles" : "Ejemplos de desafíos"}: ${cartasHero.map((carta) => carta.titulo).join("; ")}.`}
              />
              <div className="mt-auto flex w-full flex-col items-start gap-4 pt-2 md:mt-0 md:pt-0">
                <Link
                  href="/proyectos"
                  className={cn(
                    buttonClasses({ variant: "primary" }),
                    "h-12 w-full justify-center px-7 text-base sm:w-auto sm:text-lg lg:h-14 lg:px-8",
                  )}
                >
                  Explorar proyectos
                </Link>
                <Link
                  href="/organizaciones"
                  className="group inline-flex items-center gap-1 self-center text-sm text-muted transition-colors hover:text-electric sm:self-auto"
                >
                  ¿Eres organización, pyme o fundación?
                  <span className="transition-transform group-hover:translate-x-0.5">
                    →
                  </span>
                </Link>
              </div>
            </div>

            <div className="hidden md:block">
              {heroAbiertos.length > 0 ? (
                // El tilt 3D de la tarjeta puede sacar sus esquinas fuera de
                // su propia caja — este clip es solo para eso. El glow de
                // `EstudianteHeroVacio` necesita lo contrario (aire para
                // difuminarse), por eso no envuelve los dos casos por igual.
                <div className="overflow-x-clip">
                  <HeroOpenProjects projects={heroAbiertos} />
                </div>
              ) : (
                <EstudianteHeroVacio />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3 · TU PANEL (muestra el producto real, no solo lo describe) */}
      <section className="bg-white">
        <Reveal className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-6 sm:py-14">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[linear-gradient(135deg,#0d1b2e_0%,#0a1420_100%)] py-8 text-white sm:py-10 md:py-14">
            <div className="grid items-center gap-8 md:grid-cols-[1fr_1.15fr] md:gap-10">
              <div className="px-6 sm:px-10 md:pr-6">
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                  Del primer desafío a la última entrega.
                </h2>
                <p className="mt-5 max-w-md text-base leading-relaxed text-white/70 sm:text-lg">
                  Postula, sigue los hitos y reúne tu trabajo en un solo lugar.
                </p>
                <div className="hidden md:block">
                  <Link
                    href="/proyectos"
                    className={cn(
                      buttonClasses({ variant: "primary" }),
                      "mt-8 h-11 px-6 text-base",
                    )}
                  >
                    Explorar proyectos
                  </Link>
                </div>
              </div>

              <div className="px-6 sm:px-10 md:px-0">
                <ParallaxBlock className="overflow-hidden rounded-2xl bg-white shadow-2xl md:w-[116%]">
                  <Image
                    src="/landing/foto-inicio.webp"
                    alt="Panel del estudiante en Vardelab: progreso del proyecto, postulaciones y próximas entregas."
                    width={1800}
                    height={939}
                    className="block w-full"
                    sizes="100vw"
                    priority
                  />
                </ParallaxBlock>
              </div>

              <div className="flex justify-center px-6 md:hidden">
                <Link
                  href="/proyectos"
                  className={cn(
                    buttonClasses({ variant: "primary" }),
                    "h-11 px-6 text-base",
                  )}
                >
                  Explorar proyectos
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 4 · CÓMO FUNCIONA (flujo del estudiante como protagonista) */}
      <section id="como-funciona" className="scroll-mt-20 bg-white sm:scroll-mt-32">
        <div className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-6 sm:py-16">
          <ProcessStack
            titulo="Así empiezas, paso a paso."
            pasos={PASOS_ESTUDIANTE}
          />
        </div>
      </section>

      {/* 4.5 · PROYECTOS DESTACADOS — después de "Cómo funciona", no junto
          al hero: el hero ya muestra un proyecto abierto (misma lista), y acá
          la grilla llega cuando ya se entendió el proceso: "ahora elige uno". */}
      {destacados.length > 0 && (
        <section className="bg-surface">
          <div className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-6 sm:py-16">
            <Reveal>
              <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Proyectos con un objetivo claro.
              </h2>
              <p className="mt-2 text-muted">
                Roles abiertos, con alcance, plazo y entregable visibles en cada
                ficha.
              </p>
            </Reveal>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {destacados.map((project, i) => (
                <Reveal
                  key={project.id}
                  delayMs={i * 80}
                  className={cn("h-full", i >= 3 && "hidden sm:block")}
                >
                  <ProjectCard project={project} />
                </Reveal>
              ))}
            </div>
            <div className="mt-8">
              <Link
                href="/proyectos"
                className="group inline-flex items-center gap-1 text-sm font-medium text-electric transition-colors hover:text-electric"
              >
                Ver todos los proyectos
                <span
                  aria-hidden
                  className="transition-transform group-hover:translate-x-0.5"
                >
                  →
                </span>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 5 · EXPERIENCIA VARDELAB */}
      <PrinciplesShowcase items={PRINCIPIOS} />

      {/* 5.5 · PORTAFOLIO */}
      <section
        aria-labelledby="portafolio-estudiante"
        className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-6 sm:py-20"
      >
        <Reveal className="grid items-center gap-10 md:grid-cols-[1fr_1.08fr] md:gap-12 lg:gap-20">
          <div className="max-w-md">
            <h2
              id="portafolio-estudiante"
              className="text-[2rem] leading-[1.1] font-semibold tracking-[-0.04em] text-balance text-ink sm:text-4xl lg:text-[2.75rem]"
            >
              Tu experiencia también merece un lugar en tu portafolio.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-pretty text-muted lg:text-lg">
              Al finalizar un microproyecto, puedes documentar lo que
              construiste, explicar tu contribución y mostrar lo que aprendiste.
            </p>
          </div>

          <figure className="group mx-auto w-full max-w-md px-3 pt-5 sm:px-6">
            <div className="relative isolate">
              <div
                aria-hidden="true"
                className="absolute inset-1 -z-20 origin-bottom-left -rotate-3 rounded-2xl border border-electric/10 bg-[#cedaff] transition-transform duration-500 ease-out motion-safe:md:group-hover:-rotate-6"
              />
              <div
                aria-hidden="true"
                className="absolute inset-1 -z-10 origin-bottom-right rotate-3 rounded-2xl border border-ink/5 bg-[#c4ebde] transition-transform duration-500 ease-out motion-safe:md:group-hover:rotate-6"
              />
              <div className="rounded-2xl border border-border bg-white p-2.5 shadow-[0_16px_36px_-16px_rgba(13,37,59,0.22)]">
                <Image
                  src="/landing/mapa-senderos.svg"
                  alt="Ruta trazada entre montañas y un lago en el mapa del proyecto."
                  width={720}
                  height={288}
                  className="w-full rounded-md"
                />
                <div className="px-2.5 pt-4 pb-3 sm:px-3.5 sm:pt-5 sm:pb-4">
                  <h3 className="text-xl font-semibold tracking-tight text-ink">
                    Mapa de senderos
                  </h3>
                  <p className="mt-1 text-sm text-muted">
                    Club Andino del Valle · Diseño UX/UI
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-pretty text-ink/80">
                    Diseñé un prototipo interactivo en Figma. Tras probarlo con
                    el club, añadí la duración y la dificultad de cada ruta.
                  </p>
                </div>
              </div>
            </div>
            <figcaption className="mt-5 text-center text-[0.6875rem] text-muted">
              Ejemplo de portafolio
            </figcaption>
          </figure>
        </Reveal>
      </section>

      {/* 5.6 · CÓMO SURGIÓ */}
      <section
        aria-labelledby="origen-vardelab"
        className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-6 sm:py-16"
      >
        <FadeContent
          blur={false}
          className="grid gap-8 md:grid-cols-[0.9fr_1.1fr] md:gap-12 lg:gap-20"
        >
          <div>
            <p className="text-base font-medium text-muted">Cómo surgió</p>
            <h2
              id="origen-vardelab"
              className="mt-4 max-w-[18ch] text-[2rem] leading-[1.1] font-semibold tracking-[-0.045em] text-balance text-ink sm:text-[2.625rem] md:text-4xl lg:text-[2.875rem]"
            >
              Hay cosas que no se aprenden hasta que toca hacerlas de verdad.
            </h2>
            <Image
              src="/landing/origen-vardelab.svg"
              alt=""
              width={400}
              height={224}
              className="mx-auto mt-6 w-56 sm:w-72 md:mx-0 md:mt-10 md:w-full md:max-w-sm"
            />
          </div>

          <div className="space-y-7 text-base leading-relaxed text-pretty text-ink/75 lg:space-y-8 lg:text-[1.0625rem]">
            <div>
              <h3 className="mb-2 text-lg font-semibold tracking-tight text-ink">
                La pregunta
              </h3>
              <p>
                Al buscar la primera práctica, muchos estudiantes se
                enfrentan a la misma pregunta: “¿Qué experiencia puedo
                mostrar?” Han aprendido en clases, pero todavía no han
                trabajado con un usuario real, un plazo y un equipo.
              </p>
            </div>
            <div>
              <h3 className="mb-2 text-lg font-semibold tracking-tight text-ink">
                La otra realidad
              </h3>
              <p>
                Al mismo tiempo, algunas organizaciones necesitan mejorar un
                sitio, ordenar datos o probar una idea. Para eso no siempre
                hace falta contratar a un equipo completo.
              </p>
            </div>
            <div>
              <h3 className="mb-2 text-lg font-semibold tracking-tight text-ink">
                El encuentro
              </h3>
              <p>
                Vardelab surgió para conectar ambos lados: convertir esas
                necesidades en microproyectos acotados, con acompañamiento
                y un resultado que se puede mostrar. No reemplaza una
                práctica; ofrece un lugar para empezar a hacer.
              </p>
            </div>
            <p className="pt-1 text-xl leading-snug font-semibold tracking-tight text-pretty text-ink sm:text-2xl">
              La confianza profesional no aparece antes de empezar. Se
              construye haciendo.
            </p>
          </div>
        </FadeContent>
      </section>

      {/* 5.7 · PROPONER UN DESAFÍO */}
      <section
        aria-labelledby="proponer-desafio"
        className="mx-auto w-full max-w-4xl px-5 pt-8 pb-12 sm:px-6 sm:pt-14 sm:pb-20"
      >
        <Reveal className="grid items-center justify-items-center gap-4 text-center sm:grid-cols-[auto_1fr] sm:justify-items-start sm:gap-x-6 sm:text-left lg:grid-cols-[auto_1fr_auto]">
          <Image
            src="/landing/proponer-desafio.svg"
            alt=""
            width={200}
            height={144}
            className="w-24 sm:row-span-2 sm:w-28 lg:row-span-1 lg:w-32"
          />
          <div>
            <h2
              id="proponer-desafio"
              className="text-lg leading-snug font-semibold tracking-tight text-balance text-ink sm:text-xl"
            >
              ¿Conoces una organización que necesite ayuda?
            </h2>
            <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-pretty text-muted">
              Puede ser una pyme, una fundación o una iniciativa cercana.
              Cuéntanos qué necesita y te ayudamos a convertirlo en un
              microproyecto.
            </p>
          </div>
          <Link
            href="/proponer"
            className={cn(
              buttonClasses({ variant: "outline-primary" }),
              "group min-h-11 w-full gap-2.5 px-6 duration-300 ease-out hover:shadow-[0_10px_22px_-12px_rgba(56,103,255,0.35)] motion-reduce:transition-none sm:w-auto",
            )}
          >
            Proponer un desafío
            <span
              aria-hidden
              className="transition-transform duration-300 ease-out motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1"
            >
              →
            </span>
          </Link>
        </Reveal>
      </section>

      {/* 6 · PREGUNTAS FRECUENTES */}
      <section className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-6 sm:py-16">
        <Reveal>
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Preguntas frecuentes
          </h2>
        </Reveal>
        <Reveal delayMs={80} className="max-md:translate-none max-md:transition-opacity">
          <div className="mt-8">
            <Faq items={FAQ} />
          </div>
        </Reveal>
      </section>

      {/* 7 · CTA FINAL */}
      <section className="mx-auto w-full max-w-5xl px-6 pb-14 sm:pb-20">
        <Reveal>
          <div className="rounded-3xl border border-border bg-surface px-6 py-12 text-center sm:px-12 sm:py-14">
            <h2 className="mx-auto max-w-2xl text-2xl font-bold tracking-tight text-ink sm:text-3xl md:text-4xl">
              Elige un rol abierto y empieza a colaborar.
            </h2>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
              <Link
                href="/proyectos"
                className={cn(
                  buttonClasses({ variant: "primary" }),
                  "h-11 px-6 text-base",
                )}
              >
                Explorar proyectos
              </Link>
              <Link
                href="/organizaciones"
                className="group inline-flex items-center gap-1 text-sm font-medium text-muted transition-colors hover:text-electric"
              >
                Para organizaciones
                <span className="transition-transform group-hover:translate-x-0.5">
                  →
                </span>
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
      </main>

      <RevealFooter>
        <SiteFooter />
      </RevealFooter>
    </>
  );
}

// Preguntas frecuentes de la landing (voz estudiante).
// Las dudas de organizaciones viven en /organizaciones.
const FAQ = [
  {
    q: "¿Puedo participar si recién estoy empezando?",
    a: "Sí. Busca roles marcados “apto sin experiencia” en el catálogo.",
  },
  {
    q: "¿Cuánto dura y cuánto tiempo me pide?",
    a: "Entre 2 y 8 semanas, con unas 3 a 6 horas semanales según el proyecto. Lo exacto está en cada ficha.",
  },
  {
    q: "¿Cómo postulo y quién decide?",
    a: "Eliges un rol abierto, envías tu postulación y la organización decide si te suma al equipo.",
  },
  {
    q: "¿Trabajo solo o en equipo?",
    a: "Depende del desafío: de 1 a 5 estudiantes, con roles definidos en la ficha.",
  },
  {
    q: "¿Me sirve para la práctica o el primer trabajo?",
    a: "Te da una primera experiencia de colaboración en un proyecto concreto. No reemplaza esos procesos formales.",
  },
  {
    q: "¿Vardelab es un empleo?",
    a: "No. Es una experiencia acotada para un desafío puntual; no sustituye un puesto ni una contratación.",
  },
];

const PRINCIPIOS: PrincipleShowcaseItem[] = [
  {
    escena: "alcance",
    etiqueta: "Alcance",
    titulo: "Un desafío bien definido",
    texto:
      "Antes de postular, sabes qué necesita la organización, cuánto tiempo tendrás que dedicarle y qué vas a entregar.",
  },
  {
    escena: "hitos",
    etiqueta: "Hitos",
    titulo: "Revisión por hitos",
    texto:
      "El proyecto se divide en hitos. En cada entrega puedes recibir comentarios de la organización y ajustar tu trabajo antes de seguir.",
  },
  {
    escena: "equipo",
    etiqueta: "Equipo",
    titulo: "Tu rol en el equipo",
    texto:
      "Cada proyecto reúne de 1 a 5 estudiantes. Coordinas tu aporte con la organización y, si trabajas en equipo, con tus compañeros.",
  },
  {
    escena: "postulacion",
    etiqueta: "Postulación",
    titulo: "Sin experiencia previa",
    texto:
      "Busca proyectos marcados como aptos sin experiencia. Elige un rol y cuenta qué te interesa aprender y cómo podrías aportar.",
  },
];

// Pasos del flujo del estudiante (protagonista de "Cómo funciona").
const PASOS_ESTUDIANTE: ProcesoPaso[] = [
  {
    titulo: "Crea tu perfil",
    texto:
      "Regístrate y completa lo básico: carrera, habilidades e intereses, para poder postular.",
    icon: "personas",
  },
  {
    titulo: "Postula a un rol abierto",
    texto:
      "Elige un desafío acotado y un rol concreto; hay opciones marcadas apto sin experiencia.",
    icon: "objetivo",
  },
  {
    titulo: "Colabora por hitos",
    texto:
      "Trabajas con el equipo y la organización: avances por etapas, con seguimiento visible.",
    icon: "check",
  },
];
