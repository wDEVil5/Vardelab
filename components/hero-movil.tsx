/**
 * Piezas compartidas por los heroes de la portada y /organizaciones.
 * En móvil el hero ocupa la primera pantalla solo con texto: título grande
 * y un halo de fondo. Desde md se mantiene el diseño de escritorio.
 */

/** Título del hero: grande y compacto en móvil (llena la parte alta); desde md, la escala anterior. */
export const TITULO_HERO =
  "text-balance text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.03em] text-ink sm:text-5xl md:text-5xl md:font-bold md:leading-tight md:tracking-tight lg:text-6xl lg:font-semibold lg:leading-[1.04] lg:tracking-[-0.025em] xl:text-[4rem]";

/** Halo decorativo bajo el texto, solo en móvil (en escritorio llena el visual). */
export function HaloMovil() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-3/5 bg-[radial-gradient(70%_55%_at_75%_70%,rgb(56_103_255/0.16),transparent_70%),radial-gradient(55%_45%_at_15%_95%,rgb(98_213_162/0.18),transparent_70%)] md:hidden"
    />
  );
}
