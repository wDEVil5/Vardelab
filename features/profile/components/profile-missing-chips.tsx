"use client";

import { Badge } from "@/components/ui/badge";

/** Evento que `EditProfileDialog` escucha para abrirse desde otro componente. */
export const ABRIR_EDITAR_PERFIL = "perfil:abrir-editar";

// Qué hace cada campo faltante al tocarlo. Las etiquetas vienen de
// `perfilCompleto` (features/dashboard/queries.ts); si se agrega un campo
// nuevo allá sin sumarlo acá, el chip queda como texto, sin acción.
const ACCION: Record<string, { tipo: "dialogo" } | { tipo: "ancla"; id: string }> = {
  Nombre: { tipo: "dialogo" },
  Carrera: { tipo: "dialogo" },
  Semestre: { tipo: "dialogo" },
  Presentación: { tipo: "dialogo" },
  "Foto de perfil": { tipo: "ancla", id: "foto-perfil" },
  Habilidades: { tipo: "ancla", id: "habilidades" },
};

/**
 * Chips de "Te falta": cada uno lleva directo a donde se completa ese dato
 * (abre el diálogo de edición o baja a la sección), en vez de ser una
 * etiqueta informativa que obliga a adivinar dónde se edita.
 */
export function ProfileMissingChips({ faltan }: { faltan: string[] }) {
  function ir(label: string) {
    const accion = ACCION[label];
    if (!accion) return;
    if (accion.tipo === "dialogo") {
      window.dispatchEvent(new Event(ABRIR_EDITAR_PERFIL));
      return;
    }
    document
      .getElementById(accion.id)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  return (
    <>
      {faltan.map((f) =>
        ACCION[f] ? (
          <button
            key={f}
            type="button"
            onClick={() => ir(f)}
            className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
            aria-label={`Completar: ${f}`}
          >
            <Badge
              tone="outline"
              className="cursor-pointer transition-colors hover:border-electric hover:text-electric"
            >
              {f} +
            </Badge>
          </button>
        ) : (
          <Badge key={f} tone="outline">
            {f}
          </Badge>
        ),
      )}
    </>
  );
}
