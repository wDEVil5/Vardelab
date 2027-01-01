export type CatalogParams = Partial<
  Record<"q" | "skill" | "modalidad" | "page", string | string[]>
>;

// Solo viajan los filtros del catálogo, nunca el estado de la ficha (postulado).
export function catalogSearchParams(params: CatalogParams | URLSearchParams) {
  const search = new URLSearchParams();
  for (const key of ["q", "skill", "modalidad", "page"] as const) {
    const raw = params instanceof URLSearchParams ? params.get(key) : params[key];
    const value = Array.isArray(raw) ? raw[0] : raw;
    if (value && !(key === "page" && value === "1")) search.set(key, value);
  }
  return search;
}

export function catalogSearch(params: CatalogParams = {}) {
  const search = catalogSearchParams(params);
  return search.size ? `?${search}` : "";
}
