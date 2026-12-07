"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Solo la fila cambia de altura. El fundido se aplica al párrafo, que
 * conserva su tamaño mientras la fila lo va descubriendo.
 */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [abierta, setAbierta] = useState<number | null>(null);

  return (
    <div className="divide-y divide-border overflow-clip rounded-2xl border border-border bg-white">
      {items.map((item, i) => {
        const open = abierta === i;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setAbierta(open ? null : i)}
              aria-expanded={open}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-surface/60"
            >
              <span className="font-medium text-ink">{item.q}</span>
              <span
                aria-hidden
                className={cn(
                  "grid size-5 shrink-0 place-items-center text-xl leading-none transition-transform duration-300 motion-reduce:transition-none",
                  open ? "rotate-45 text-electric" : "text-muted",
                )}
              >
                +
              </span>
            </button>
            <div
              aria-hidden={!open}
              className={cn(
                "grid px-6 transition-[grid-template-rows] duration-300 ease-in-out motion-reduce:transition-none md:duration-400 md:ease-out",
                open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              )}
            >
              <div className="min-h-0 overflow-clip">
                <p
                  className={cn(
                    "pb-5 text-sm leading-[1.375rem] text-muted transition-opacity duration-200 motion-reduce:transition-none md:leading-relaxed md:duration-400",
                    open ? "opacity-100 motion-safe:max-md:delay-75" : "opacity-0",
                  )}
                >
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
