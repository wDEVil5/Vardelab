export type CatalogParams = Partial<
  Record<"q" | "skill" | "modalidad" | "page", string | string[]>
>;

// Solo viajan los filtros del catálogo, nunca el estado de la ficha (postulado).
export function catalogSearch(params: CatalogParams = {}) {
  const search = new URLSearchParams();
  for (const key of ["q", "skill", "modalidad", "page"] as const) {
    const raw = params[key];
    const value = Array.isArray(raw) ? raw[0] : raw;
    if (value && !(key === "page" && value === "1")) search.set(key, value);
  }
  return search.size ? `?${search}` : "";
}
