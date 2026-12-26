import { ArrowRight } from "lucide-react";
import { ButtonLink } from "./ui/Button";
import { calendar, hasCalendar } from "../lib/env";
import { track } from "../lib/analytics";
import { useCopy } from "../i18n/locale";

const COPY = {
  es: {
    schedule: "Agendar una llamada",
    cookies: "La hora se reserva en Google Calendar, que usa sus propias cookies.",
  },
  en: {
    schedule: "Schedule a call",
    cookies: "The time is booked in Google Calendar, which uses its own cookies.",
  },
};

/**
 * Llamada opcional despues de dejar los datos o el email (26/12/2026).
 *
 * En telefono abre la agenda en otra pestaña; en el resto, `onOpen` la enseña en la
 * misma pagina. El calendario no se carga hasta que se pulsa, por sus cookies.
 */
export function ScheduleCall({ onOpen, compact = false }: { onOpen: () => void; compact?: boolean }) {
  const t = useCopy(COPY);
  const onClick = (event: React.MouseEvent) => {
    const wide = window.matchMedia("(min-width: 640px)").matches;
    if (hasCalendar && !(calendar.embedUrl && wide)) {
      track("calendar_click", { mode: "tab" });
      return;
    }
    event.preventDefault();
    onOpen();
  };
  return (
    <>
      <ButtonLink
        href={calendar.url || "#contact"}
        target="_blank"
        rel="noopener noreferrer"
        size={compact ? "md" : "lg"}
        className={compact ? "mt-3" : "mt-6"}
        onClick={onClick}
      >
        {t.schedule}
        <ArrowRight aria-hidden="true" size={16} />
      </ButtonLink>
      <p className={`${compact ? "mt-2" : "mt-4"} text-caption text-text-tertiary`}>{t.cookies}</p>
    </>
  );
}
