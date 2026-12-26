import { Check } from "lucide-react";
import { useCopy } from "../i18n/locale";

const COPY = {
  es: {
    title: "En la llamada vemos",
    items: [
      "El instrumento que encaja con tu empresa, acciones, deuda o una estructura a medida",
      "Cuánto podría aportar tu comunidad, con tus números",
      "El coste, los plazos y los siguientes pasos",
    ],
    foot: "Gratis y sin compromiso.",
  },
  en: {
    title: "On the call we cover",
    items: [
      "The instrument that suits your company, shares, debt or a tailored structure",
      "How much your community could contribute, using your numbers",
      "Costs, timings and next steps",
    ],
    foot: "Free, with no commitment.",
  },
};

/** Contenido de la llamada. Va al lado del formulario en /reservar/. */
export function CallSummary() {
  const t = useCopy(COPY);
  return (
    <div className="max-w-md">
      <p className="mb-4 text-body font-medium text-foreground">{t.title}</p>
      <ul className="space-y-3">
        {t.items.map((item) => (
          <li key={item} className="flex gap-3 text-body text-text-secondary">
            <Check aria-hidden="true" size={18} className="mt-px shrink-0 text-accent-ink" />
            {item}
          </li>
        ))}
      </ul>
      <p className="mt-6 text-caption text-text-tertiary">{t.foot}</p>
    </div>
  );
}
