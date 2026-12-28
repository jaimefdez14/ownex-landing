import { useEffect, useState } from "react";
import { teamChange, type TeamChange } from "../lib/teamDevice";

/* Solo lo ve el equipo, al abrir `?equipo=1` o `?equipo=0`. Por eso no va en ingles. */
const TEXT: Record<TeamChange, string> = {
  excluded: "Este dispositivo ya no cuenta en las visitas.",
  included: "Este dispositivo vuelve a contar en las visitas.",
  failed: "Este navegador no ha podido guardar el cambio.",
};

/** Confirma que el enlace ha surtido efecto (ver `lib/teamDevice.ts`). */
export function TeamNotice() {
  /* Se lee en un efecto para que la hidratacion coincida con el HTML del servidor. */
  const [change, setChange] = useState<TeamChange | null>(null);
  useEffect(() => setChange(teamChange()), []);

  if (!change) return null;

  return (
    <div
      role="status"
      className="theme-light fixed inset-x-3 top-20 z-50 rounded-lg border border-border bg-card shadow-[0_1px_2px_rgb(14_15_12_/_6%),0_12px_32px_rgb(14_15_12_/_14%)] sm:inset-x-auto sm:right-6 sm:w-[380px]"
    >
      <div className="flex items-center gap-3 p-4">
        <p className="flex-1 text-[13px] font-normal leading-[19px] text-foreground">{TEXT[change]}</p>
        <button
          type="button"
          onClick={() => setChange(null)}
          className="min-h-touch rounded-md border border-border bg-background px-4 text-label font-medium text-foreground sm:min-h-[36px]"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}
