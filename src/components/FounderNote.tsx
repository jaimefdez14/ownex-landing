import { ArrowRight } from "lucide-react";
import { ButtonLink } from "./ui/Button";
import { Reveal } from "./ui/Reveal";
import { track } from "../lib/analytics";
import { useCopy } from "../i18n/locale";
import { BOOKING } from "../i18n/routes";

/**
 * Por qué existe Ownex, en voz del fundador (21/12/2026; rehecha el 22/12/2026).
 *
 * Seccion propia entre Planes y Hablemos, sobre el marfil de la marca (#F4F5F1)
 * para que no se lea como una nota al pie de los precios. Lleva lo que le faltaba
 * a la frase de mision suelta: el problema que resuelve Ownex, quien lo cuenta y
 * a donde ir despues (agendar una llamada o el formulario, justo debajo).
 *
 * No atribuye a Ownex operaciones ni clientes: a 22/12/2026 no ha cerrado
 * ninguna emision (DECISIONES, 21/12).
 */
const PHOTO = "/team/jaime-fernandez.jpg";

const COPY = {
  es: {
    lines: [
      "Tu comunidad ya cree en tu empresa. Ahora puede ser parte de ella.",
      "En Ownex, nuestra misión es ayudar a las empresas a financiar su crecimiento con su comunidad.",
    ],
    name: "Jaime Fernández Elegido",
    role: "CEO y fundador de Ownex",
    alt: "Jaime Fernández Elegido, CEO y fundador de Ownex",
    cta: "Agendar una llamada",
  },
  en: {
    lines: [
      "Your community already believes in your company. Now it can be part of it.",
      "At Ownex, our mission is to help companies fund their growth with their community.",
    ],
    name: "Jaime Fernández Elegido",
    role: "CEO and founder, Ownex",
    alt: "Jaime Fernández Elegido, CEO and founder of Ownex",
    cta: "Schedule a call",
  },
};

export function FounderNote() {
  const t = useCopy(COPY);
  const booking = useCopy(BOOKING);
  /* Sin clase theme-*: la regla de secciones claras seguidas quitaria el padding. */
  return (
    <section aria-labelledby="founder-title" className="founder-note bg-[#F4F5F1] py-16 sm:py-24">
      <div className="shell">
        {/* 22/12/2026: foto con nombre debajo a la izquierda y, a la derecha, las dos
            frases (la segunda en gris, como el resto de titulares de la web), centradas
            con la foto. 26/12/2026: «Agendar una llamada» lleva a la pagina de reserva;
            el formulario de contacto, que va justo debajo, es la otra via. */}
        <Reveal className="mx-auto grid max-w-[980px] items-center gap-8 md:grid-cols-[200px_1fr] md:gap-16">
          <div className="hidden flex-col gap-4 md:flex">
            <img
              src={PHOTO}
              alt={t.alt}
              width={200}
              height={200}
              loading="lazy"
              decoding="async"
              className="aspect-square w-full rounded-2xl object-cover"
            />
            <span className="flex flex-col">
              <span className="text-body font-medium text-foreground">{t.name}</span>
              <span className="text-caption text-text-tertiary">{t.role}</span>
            </span>
          </div>

          <div>
            {/* 22/12/2026: comilla de apertura en verde, para que se lea como cita del fundador. */}
            <span
              aria-hidden="true"
              className="mb-1 block select-none font-serif text-[64px] leading-[0.6] text-[#10B981] sm:text-[80px]"
            >
              “
            </span>
            <blockquote
              id="founder-title"
              className="flex flex-col gap-4 text-balance text-[24px] font-medium leading-[1.2] tracking-[-0.02em] sm:text-[30px]"
            >
              {t.lines.map((line, i) => (
                <p key={line} className={i === 0 ? "text-foreground" : "text-text-tertiary"}>
                  {line}
                </p>
              ))}
            </blockquote>

            {/* En el movil, foto pequeña y nombre debajo de las frases. */}
            <div className="mt-6 flex items-center gap-3 md:hidden">
              <img
                src={PHOTO}
                alt=""
                width={48}
                height={48}
                loading="lazy"
                decoding="async"
                className="h-12 w-12 shrink-0 rounded-full object-cover"
              />
              <span className="flex flex-col">
                <span className="text-body font-medium text-foreground">{t.name}</span>
                <span className="text-caption text-text-tertiary">{t.role}</span>
              </span>
            </div>

            <ButtonLink
              href={booking}
              size="lg"
              className="mt-8"
              onClick={() => track("cta_click", { location: "founder", label: "Agendar una llamada" })}
            >
              {t.cta}
              <ArrowRight aria-hidden="true" size={16} />
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
