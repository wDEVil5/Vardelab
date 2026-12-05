import type { Metadata } from "next";
import { getPortfolioModerationQueuePage } from "@/features/portfolio/queries";
import { PortfolioModerationTable } from "@/features/portfolio/components/portfolio-moderation-table";

export const metadata: Metadata = {
  title: "Moderación de portafolio · Vardelab",
};

type PageProps = { searchParams: Promise<{ q?: string; page?: string }> };

/**
 * Cola de moderación de portafolio (M115). Antes el control de ocultar/
 * reactivar una ficha (M105) vivía solo en `/u/[id]` — un moderador la
 * encontraba por azar, sin forma de buscarlas o ver de un vistazo qué hay
 * oculto. La guarda de rol la pone el layout de `/moderacion`.
 */
export default async function ModeracionPortafolioPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const filters = { q: sp.q };

  const { items, total, pageSize } = await getPortfolioModerationQueuePage(page, filters);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col px-6 py-8 lg:py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-ink">Moderación de portafolio</h1>
        <p className="text-sm text-muted">
          Fichas públicas de portafolio, con las ocultas por moderación primero.
        </p>
      </header>

      <div className="mt-6">
        <PortfolioModerationTable
          items={items}
          total={total}
          page={page}
          totalPages={totalPages}
          filters={filters}
        />
      </div>
    </div>
  );
}
