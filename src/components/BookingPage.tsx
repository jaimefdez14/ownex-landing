import { CallSummary } from "./CallSummary";
import { LeadForm } from "./LeadForm";
import { useCopy } from "../i18n/locale";

const COPY = {
  es: {
    title: "Agenda una llamada.",
    body: "30 minutos por videollamada con el equipo de Ownex.",
    name: "Jaime Fernández Elegido",
    role: "CEO y fundador de Ownex",
  },
  en: {
    title: "Schedule a call.",
    body: "30 minutes by video with the Ownex team.",
    name: "Jaime Fernández Elegido",
    role: "CEO and founder, Ownex",
  },
};

/**
 * PAGINA DE RESERVA - 26/12/2026. `/reservar/` y `/en/book/`.
 *
 * Una direccion propia para enlazar desde articulos, correos y LinkedIn, sin menu
 * ni otras salidas. Aqui llega «Agendar una llamada», bajo la frase del
 * fundador. Los datos van antes que el calendario, para conservar el contacto.
 */
export function BookingPage() {
  const t = useCopy(COPY);
  return (
    <section id="contact" aria-labelledby="booking-title" className="theme-light bg-background py-10 sm:py-16">
      <div className="shell">
        <div className="group grid items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:has-[iframe]:grid-cols-1 lg:has-[iframe]:gap-8">
          <div>
            <h1
              id="booking-title"
              className="display-section mb-4 text-[36px] text-foreground sm:text-display md:text-display-lg"
            >
              {t.title}
            </h1>
            <p className="max-w-md text-body-lg text-text-secondary">{t.body}</p>
            {/* En telefono el formulario va antes que el detalle de la llamada. */}
            <div className="mt-10 hidden lg:block lg:group-has-[iframe]:hidden">
              <CallSummary />
              <Founder name={t.name} role={t.role} />
            </div>
          </div>
          <LeadForm flow="call" />
          <div className="lg:hidden">
            <CallSummary />
            <Founder name={t.name} role={t.role} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Founder({ name, role }: { name: string; role: string }) {
  return (
    <div className="mt-8 flex items-center gap-3 border-t border-border pt-6">
      <img
        src="/team/jaime-fernandez.jpg"
        alt=""
        width={48}
        height={48}
        className="h-12 w-12 shrink-0 rounded-full object-cover"
      />
      <span className="flex flex-col">
        <span className="text-body font-medium text-foreground">{name}</span>
        <span className="text-caption text-text-tertiary">{role}</span>
      </span>
    </div>
  );
}
