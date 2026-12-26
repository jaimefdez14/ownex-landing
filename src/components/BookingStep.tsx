import { useEffect, useRef, useState } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import { ButtonLink } from "./ui/Button";
import { BookingSteps } from "./BookingSteps";
import { calendar, hasCalendar } from "../lib/env";
import { track } from "../lib/analytics";
import { useCopy } from "../i18n/locale";

/**
 * PASO 2 DE LA RESERVA - 24/12/2026. Agenda de citas de Google Calendar.
 *
 * Sale al enviar los datos, nunca antes: el contacto queda guardado aunque la
 * persona no llegue a elegir hora. El aviso de las cookies de Google va junto al
 * boton que lo abre (ver `LeadForm` y `public/cookies.html`).
 *
 * Con unos 1.000 px de ancho Google enseña el dia y las horas a la vez; mas estrecho,
 * los apila. Por eso la ventana y las dos paginas se ensanchan cuando hay un marco
 * dentro (`has-[iframe]`).
 *
 * En telefono el marco se quedaria en 240 px, asi que se abre en otra pestaña. En
 * el resto queda a mano el mismo enlace, por si el navegador bloquea el marco.
 */

const COPY = {
  es: {
    title: "Elige hora.",
    body: "Hemos recibido tus datos. Si ninguna hora te encaja, te escribiremos.",
    open: "Ver horas disponibles",
    newTab: "Abrir en otra pestaña",
    frame: "Calendario para reservar una llamada con Ownex",
  },
  en: {
    title: "Pick a time.",
    body: "We have your details. If no time suits you, we'll write to you.",
    open: "See available times",
    newTab: "Open in a new tab",
    frame: "Calendar to book a call with Ownex",
  },
};

export function BookingStep({ steps = true }: { steps?: boolean }) {
  const t = useCopy(COPY);
  const ref = useRef<HTMLDivElement>(null);
  const [embedded] = useState(
    () => calendar.embedUrl.length > 0 && window.matchMedia("(min-width: 640px)").matches,
  );

  useEffect(() => {
    /* Sin el margen de `scroll-mt`, la cabecera fija taparia los pasos. */
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: "start" });
    if (embedded) track("calendar_click", { mode: "embed" });
  }, [embedded]);

  const external = {
    href: calendar.url,
    target: "_blank",
    rel: "noopener noreferrer",
    onClick: () => track("calendar_click", { mode: "tab" }),
  };

  return (
    <div ref={ref} tabIndex={-1} className="glass-card scroll-mt-24 p-6 focus:outline-none sm:p-8">
      {steps ? <BookingSteps current={2} /> : null}
      <div role="status" className={steps ? "mt-6" : undefined}>
        <h3 className="mb-1 text-title text-foreground">{t.title}</h3>
        <p className="text-body text-text-secondary">{t.body}</p>
      </div>

      {import.meta.env.DEV && !hasCalendar ? (
        /* Solo en desarrollo, hasta que exista `VITE_CALENDAR_URL` (ver `showsCalendar`). */
        <p className="mt-5 flex h-[420px] items-center justify-center rounded-md border border-dashed border-border p-6 text-center text-body text-text-tertiary">
          Vista de prueba. Aquí se carga la agenda de Google Calendar.
        </p>
      ) : embedded ? (
        <>
          <iframe
            src={calendar.embedUrl}
            title={t.frame}
            className="mt-5 h-[760px] w-full rounded-md border border-border bg-white lg:h-[640px]"
          />
          <a
            {...external}
            className="mt-2 inline-flex min-h-touch items-center gap-2 text-caption text-text-secondary underline underline-offset-2 hover:text-foreground"
          >
            {t.newTab}
            <ExternalLink aria-hidden="true" size={14} />
          </a>
        </>
      ) : (
        <div className="mt-5">
          <ButtonLink size="lg" fullWidth {...external}>
            {t.open}
            <ArrowRight aria-hidden="true" size={16} />
          </ButtonLink>
        </div>
      )}
    </div>
  );
}
