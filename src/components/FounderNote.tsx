import { ArrowRight } from "lucide-react";
import { Reveal } from "./ui/Reveal";
import { useCopy } from "../i18n/locale";

/**
 * Por qué existe Ownex, en voz del fundador (21/12/2026; rehecha el 22/12/2026).
 *
 * Seccion propia entre Planes y Hablemos, sobre el marfil de la marca (#F4F5F1)
 * para que no se lea como una nota al pie de los precios. Lleva lo que le faltaba
 * a la frase de mision suelta: el problema que resuelve Ownex, quien lo cuenta y
 * a donde ir despues (el formulario de contacto, que va justo debajo).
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
    cta: "Cuéntame tu caso",
  },
  en: {
    lines: [
      "Your community already believes in your company. Now it can be part of it.",
      "At Ownex, our mission is to help companies fund their growth with their community.",
    ],
    name: "Jaime Fernández Elegido",
    role: "CEO and founder, Ownex",
    alt: "Jaime Fernández Elegido, CEO and founder of Ownex",
    cta: "Tell me about your company",
  },
};

export function FounderNote() {
  const t = useCopy(COPY);
  /* Sin clase theme-*: la regla de secciones claras seguidas quitaria el padding. */
  return (
    <section aria-labelledby="founder-title" className="founder-note bg-[#F4F5F1] py-16 sm:py-24">
      <div className="shell">
        {/* 22/12/2026: foto con nombre debajo a la izquierda y, a la derecha, las dos
            frases (la segunda en gris, como el resto de titulares de la web) y el
            enlace. Las frases arrancan a la altura de la foto y el enlace acaba a la
            del nombre, para que el bloque cuadre. */}
        <Reveal className="mx-auto grid max-w-[980px] gap-8 md:grid-cols-[200px_1fr] md:gap-16">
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

          <div className="flex flex-col md:justify-between">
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

            <a
              href="#contact"
              className="group mt-6 inline-flex min-h-touch items-center gap-2 self-start text-label font-medium text-accent-ink md:mt-0 md:min-h-0"
            >
              {t.cta}
              <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-[2px]" />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
