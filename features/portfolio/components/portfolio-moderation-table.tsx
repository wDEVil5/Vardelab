"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Pagination } from "@/components/pagination";
import { PortfolioModerationControl } from "@/features/portfolio/components/portfolio-moderation-control";
import type { PortfolioModerationRow } from "@/features/portfolio/queries";

/**
 * Cola de moderación de portafolio (M115): buscador resuelto en el servidor
 * vía `?q=`/`?page=`, mismo patrón que `ModerationQueueTable` (M81). A
 * diferencia de esa cola, cada fila no lleva a una pantalla aparte — el
 * control de ocultar/reactivar vive directo en la fila, reusado tal cual del
 * perfil público.
 */
export function PortfolioModerationTable({
  items,
  total,
  page,
  totalPages,
  filters,
}: {
  items: PortfolioModerationRow[];
  total: number;
  page: number;
  totalPages: number;
  filters: { q?: string };
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const qActual = filters.q ?? "";
  const [query, setQuery] = useState(qActual);
  const [qPrevio, setQPrevio] = useState(qActual);
  if (qActual !== qPrevio) {
    setQPrevio(qActual);
    setQuery(qActual);
  }

  useEffect(() => {
    if (query === qActual) return;
    const t = setTimeout(() => {
      const next = new URLSearchParams(Array.from(params.entries()));
      if (query.trim()) next.set("q", query);
      else next.delete("q");
      next.delete("page");
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    }, 250);
    return () => clearTimeout(t);
  }, [query, qActual, params, pathname, router]);

  const hrefForPage = (n: number) => {
    const sp = new URLSearchParams();
    if (filters.q) sp.set("q", filters.q);
    if (n > 1) sp.set("page", String(n));
    const qs = sp.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };

  return (
    <div className="flex flex-col gap-4">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar por título o estudiante"
        aria-label="Buscar por título o estudiante"
        className="h-11 shrink-0 rounded-xl border border-border bg-white px-4 text-sm text-ink placeholder:text-muted focus:border-electric focus:outline-none"
      />

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
          <p className="text-sm text-muted">
            {total === 0
              ? "No hay fichas de portafolio públicas todavía."
              : "Ninguna ficha coincide con la búsqueda."}
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((it) => (
            <li
              key={it.id}
              className="rounded-2xl border border-border bg-white p-5"
            >
              <div className="min-w-0">
                <p className="font-semibold text-ink">{it.titulo}</p>
                <p className="text-sm text-muted">{it.profile?.nombre ?? "Estudiante"}</p>
              </div>
              <PortfolioModerationControl
                // Mismo motivo que en `/u/[id]`: fuerza un remount limpio al
                // cambiar de rama para que el modal no sobreviva con el
                // estado (`open`/`state`) de la acción anterior.
                key={String(it.oculto_por_moderacion)}
                itemId={it.id}
                profileId={it.profile_id}
                oculto={it.oculto_por_moderacion}
                motivo={it.oculto_motivo}
              />
            </li>
          ))}
        </ul>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        hrefForPage={hrefForPage}
        label="Paginación de la cola de moderación de portafolio"
      />
    </div>
  );
}
