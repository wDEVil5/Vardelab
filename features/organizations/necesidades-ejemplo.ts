/**
 * Catálogo de necesidades de ejemplo · /organizaciones
 * =====================================================
 *
 * Fuente única para:
 * - la rotación de la ficha del hero (`NECESIDADES_HERO`)
 * - el explorador de ejemplos más abajo (`EJEMPLOS_ORGANIZACION`)
 *
 * Criterio de producto: ejemplos básicos / intermedios, con alcance
 * razonable para estudiantes (no promesas avanzadas ni jerga de backoffice).
 *
 * ---------------------------------------------------------------------------
 * Cómo agregar un ejemplo nuevo
 * ---------------------------------------------------------------------------
 * 1. Copia un objeto de `CATALOGO_NECESIDADES` y cámbiale el `id` (kebab-case único).
 * 2. Completa `ejemplo` (titulo / area / texto / entregable / plazo / equipo /
 *    modalidad) — se muestra como ficha en DesafiosExplorer.
 * 3. Si también debe rotar en el hero:
 *    - pon `enHero: true`
 *    - completa `hero.titulo` (corto); plazo y modalidad salen de `ejemplo`
 *    - elige un `grafico` de `GRAFICOS_HERO` (abajo)
 * 4. Si solo va al listado de ejemplos, deja `enHero: false` y omite `hero`.
 * 5. No hace falta tocar el componente visual: autoplay, dots y fade leen el array.
 *
 * Cómo agregar un gráfico nuevo para el hero
 * ---------------------------------------------------------------------------
 * 1. Suma el id a `GRAFICOS_HERO` en este archivo.
 * 2. Impleméntalo en `components/organizacion-hero-grafico.tsx` (mapa `GRAFICOS`).
 * 3. Referencialo desde `hero.grafico` en el ítem del catálogo.
 */

/** Identificadores de mini-gráficos abstractos del hero. */
export const GRAFICOS_HERO = [
  "barras",
  "nodos",
  "pantallas",
  "pasos",
  "bloques",
] as const;

export type GraficoHeroId = (typeof GRAFICOS_HERO)[number];

export type EjemploOrganizacion = {
  titulo: string;
  /** Área de trabajo, encabeza la ficha (ej. "Datos"). */
  area: string;
  texto: string;
  entregable: string;
  plazo: string;
  /** Rango de estudiantes, dentro del 1–5 que promete la página. */
  equipo: string;
  modalidad: string;
};

export type NecesidadHero = {
  id: string;
  titulo: string;
  plazo: string;
  modalidad: string;
  grafico: GraficoHeroId;
};

type EntradaCatalogo = {
  id: string;
  /** Si es true, rota en la ficha del hero. */
  enHero: boolean;
  /** Copy de la sección de ejemplos (DesafiosExplorer). */
  ejemplo: EjemploOrganizacion;
  /**
   * Datos propios de la ficha del hero. Obligatorio cuando `enHero` es true.
   * El título del hero puede ser más corto/directo que `ejemplo.titulo`.
   */
  hero?: Pick<NecesidadHero, "titulo" | "grafico">;
};

/**
 * Catálogo curado. Editar aquí; los exports derivados se recalculan solos.
 */
export const CATALOGO_NECESIDADES = [
  {
    id: "dashboard",
    enHero: true,
    ejemplo: {
      titulo: "Visualizar datos operativos",
      area: "Datos",
      texto: "Crear un dashboard inicial para identificar oportunidades.",
      entregable:
        "Un tablero con los indicadores clave y una guía breve de lectura.",
      plazo: "5–6 semanas",
      equipo: "2–3 estudiantes",
      modalidad: "Remoto / híbrido",
    },
    hero: {
      titulo: "Dashboard con indicadores operativos",
      grafico: "barras",
    },
  },
  {
    id: "fricciones",
    enHero: true,
    ejemplo: {
      titulo: "Entender la experiencia de clientes",
      area: "Investigación",
      texto: "Investigar puntos de fricción y proponer mejoras.",
      entregable:
        "Un mapa de fricciones priorizado con recomendaciones accionables.",
      plazo: "4–5 semanas",
      equipo: "2–4 estudiantes",
      modalidad: "Remoto",
    },
    hero: {
      titulo: "Mapa de fricciones de clientes",
      grafico: "nodos",
    },
  },
  {
    id: "prototipo",
    enHero: true,
    ejemplo: {
      titulo: "Diseñar un prototipo digital",
      area: "Diseño",
      texto: "Convertir una idea en un flujo o interfaz inicial.",
      entregable: "Un flujo navegable o wireframes de las pantallas principales.",
      plazo: "3–5 semanas",
      equipo: "2–3 estudiantes",
      modalidad: "Remoto / híbrido",
    },
    hero: {
      titulo: "Prototipo de un flujo digital",
      grafico: "pantallas",
    },
  },
  {
    id: "proceso",
    enHero: true,
    ejemplo: {
      titulo: "Ordenar un proceso",
      area: "Procesos",
      texto: "Mapear tareas, detectar problemas y proponer una mejora.",
      entregable:
        "Un diagrama del proceso actual y una propuesta de mejora concreta.",
      plazo: "4–5 semanas",
      equipo: "1–3 estudiantes",
      modalidad: "Híbrido",
    },
    hero: {
      titulo: "Ordenar un proceso interno",
      grafico: "pasos",
    },
  },
  {
    id: "contenido",
    enHero: true,
    ejemplo: {
      titulo: "Crear una estrategia de contenido",
      area: "Comunicación",
      texto: "Definir una base de comunicación para una iniciativa.",
      entregable: "Un plan base con temas, formatos y un calendario inicial.",
      plazo: "3–4 semanas",
      equipo: "1–2 estudiantes",
      modalidad: "Remoto",
    },
    hero: {
      titulo: "Plan base de contenidos",
      grafico: "bloques",
    },
  },
  {
    id: "hallazgos",
    enHero: false,
    ejemplo: {
      titulo: "Transformar información en decisiones",
      area: "Análisis",
      texto: "Organizar datos y presentar hallazgos accionables.",
      entregable: "Un informe con hallazgos y próximos pasos sugeridos.",
      plazo: "3–4 semanas",
      equipo: "1–3 estudiantes",
      modalidad: "Remoto",
    },
  },
] as const satisfies readonly EntradaCatalogo[];

/** Intervalo del autoplay de la ficha del hero (ms). */
export const HERO_NECESIDAD_INTERVALO_MS = 4200;

/**
 * Ítems que rotan en el hero. Solo entradas con `enHero: true` y `hero` definido.
 */
export const NECESIDADES_HERO: readonly NecesidadHero[] = CATALOGO_NECESIDADES.flatMap(
  (n) =>
    n.enHero && n.hero
      ? [
          {
            id: n.id,
            titulo: n.hero.titulo,
            plazo: n.ejemplo.plazo,
            modalidad: n.ejemplo.modalidad,
            grafico: n.hero.grafico,
          },
        ]
      : [],
);

/**
 * Ítems del explorador de ejemplos (mismo orden que el catálogo).
 */
export const EJEMPLOS_ORGANIZACION: readonly EjemploOrganizacion[] =
  CATALOGO_NECESIDADES.map((n) => n.ejemplo);
