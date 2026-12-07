import { cn } from "@/lib/utils";

type IconName = "clock" | "result" | "shield" | "refresh" | "people";

type ConfidenceItem = {
  titulo: string;
  texto: string;
  icono: IconName;
};

function ConfidenceIcon({ name }: { name: IconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {name === "clock" && <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3 2" /></>}
      {name === "result" && <><path d="M5 4.5h10l4 4V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5.5a1 1 0 0 1 1-1Z" /><path d="M14 4.5V9h5M8 13h8M8 16h5" /></>}
      {name === "shield" && <><path d="M12 3.5 19 6v5.5c0 4.1-2.8 7.3-7 9-4.2-1.7-7-4.9-7-9V6l7-2.5Z" /><path d="m8.5 12 2.2 2.2 4.8-5" /></>}
      {name === "refresh" && <><path d="M19 8a7.5 7.5 0 0 0-13.2-1.7L4 8.5" /><path d="M4 4.5v4h4" /><path d="M5 16a7.5 7.5 0 0 0 13.2 1.7l1.8-2.2" /><path d="M20 19.5v-4h-4" /></>}
      {name === "people" && <><circle cx="9" cy="8" r="3" /><path d="M3.5 19c.8-3.2 2.7-5 5.5-5s4.7 1.8 5.5 5" /><path d="M15.5 5.5a3 3 0 0 1 0 5.5M17 14c1.8.7 3 2.2 3.5 4.5" /></>}
    </svg>
  );
}

/**
 * Dudas que frenan a quien nunca publicó un desafío, con la respuesta siempre
 * visible: bento 2 + 3 en desktop; en mobile, deslizar horizontal con snap
 * (la tarjeta siguiente asoma como pista). Solo CSS, sin JS.
 */
export function ConfidenceGrid({ items }: { items: ConfidenceItem[] }) {
  return (
    <ul className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-6 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden">
      {items.map((item, i) => (
        <li
          key={item.titulo}
          className={cn(
            "group w-[85%] shrink-0 snap-center rounded-2xl border border-border bg-white p-6 shadow-[0_12px_28px_-22px_rgba(13,37,59,0.45)] transition-[border-color,box-shadow] duration-300 hover:border-electric/35 hover:shadow-[0_18px_34px_-20px_rgba(56,103,255,0.28)] sm:p-7 md:w-auto",
            i < 2 ? "md:col-span-3" : "md:col-span-2",
          )}
        >
          <span className="flex size-11 items-center justify-center rounded-xl bg-electric/10 text-electric transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1 group-hover:-rotate-3 motion-reduce:transition-none">
            <ConfidenceIcon name={item.icono} />
          </span>
          {/* Fila de 3 (columnas angostas): 2 líneas reservadas para que un
              título largo no desalinee los párrafos de la fila. */}
          <h3 className={cn("mt-5 text-balance text-lg font-semibold tracking-tight text-ink", i >= 2 && "md:min-h-[2lh]")}>
            {item.titulo}
          </h3>
          <p className="mt-2 text-pretty text-sm leading-relaxed text-muted">{item.texto}</p>
        </li>
      ))}
    </ul>
  );
}
