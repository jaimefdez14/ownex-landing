import { Check } from "lucide-react";
import { useCopy } from "../i18n/locale";
import { cn } from "../lib/cn";

const COPY = {
  es: { label: "Pasos de la reserva", steps: ["Tus datos", "Elige hora"], done: "hecho" },
  en: { label: "Booking steps", steps: ["Your details", "Pick a time"], done: "done" },
};

/** En que paso de la reserva esta la persona. Datos primero, calendario despues. */
export function BookingSteps({ current }: { current: 1 | 2 }) {
  const t = useCopy(COPY);
  return (
    <ol aria-label={t.label} className="grid grid-cols-2 gap-3">
      {t.steps.map((step, index) => {
        const n = index + 1;
        const done = n < current;
        const active = n === current;
        return (
          <li
            key={step}
            aria-current={active ? "step" : undefined}
            className={cn(
              "flex items-center gap-2 border-t-2 pt-3 text-caption",
              n <= current ? "border-emerald-400" : "border-border",
              active ? "font-medium text-foreground" : "text-text-secondary",
            )}
          >
            <span className="tabular" aria-hidden={done || undefined}>
              {done ? <Check size={14} className="text-accent-ink" /> : n}
            </span>
            {step}
            {done ? <span className="sr-only">({t.done})</span> : null}
          </li>
        );
      })}
    </ol>
  );
}
