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
    eyebrow: "Por qué existe Ownex",
    lead: "Tus clientes ya creen en tu empresa. Deberían poder invertir en ella.",
    body: "Las personas que mejor conocen un negocio son las que lo usan cada día, y casi nunca tienen forma de invertir en él. Abrirles una ronda exigía coordinar despacho, entidad autorizada y registro, algo que pocas empresas podían asumir solas. Creamos Ownex para que cualquier empresa con una comunidad fiel pueda convertirla en inversora, conforme a la ley y con una sola plataforma para todo el proceso.",
    name: "Jaime Fernández Elegido",
    role: "CEO y fundador de Ownex",
    alt: "Jaime Fernández Elegido, CEO y fundador de Ownex",
    cta: "Cuéntame tu caso",
  },
  en: {
    eyebrow: "Why Ownex exists",
    lead: "Your customers already believe in your company. They should be able to invest in it.",
    body: "The people who know a business best are the ones who use it every day, and they rarely get the chance to invest in it. Opening a round to them meant coordinating lawyers, an authorised firm and a registry, something few companies could take on alone. We built Ownex so that any company with a loyal community can turn it into investors, within the law and with one platform for the whole process.",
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
        <Reveal
          as="figure"
          className="mx-auto grid max-w-[980px] items-center gap-10 md:grid-cols-[240px_1fr] md:gap-16"
        >
          <img
            src={PHOTO}
            alt={t.alt}
            width={240}
            height={240}
            loading="lazy"
            decoding="async"
            className="hidden aspect-square w-full rounded-2xl object-cover md:block"
          />

          <div>
            <p className="label-caps text-accent-ink">{t.eyebrow}</p>
            <blockquote className="mt-4">
              <p
                id="founder-title"
                className="text-balance text-[26px] font-medium leading-[1.15] tracking-[-0.02em] text-foreground sm:text-[34px]"
              >
                {t.lead}
              </p>
              <p className="mt-5 max-w-[580px] text-body leading-relaxed text-text-secondary">{t.body}</p>
            </blockquote>

            <figcaption className="mt-8 flex flex-col gap-5 border-t border-[#0E0F0C]/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <span className="flex items-center gap-3">
                <img
                  src={PHOTO}
                  alt=""
                  width={48}
                  height={48}
                  loading="lazy"
                  decoding="async"
                  className="h-12 w-12 shrink-0 rounded-full object-cover md:hidden"
                />
                <span className="flex flex-col">
                  <span className="text-body font-medium text-foreground">{t.name}</span>
                  <span className="text-caption text-text-tertiary">{t.role}</span>
                </span>
              </span>
              <a
                href="#contact"
                className="group inline-flex min-h-touch items-center gap-2 self-start text-label font-medium text-accent-ink sm:self-auto"
              >
                {t.cta}
                <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-[2px]" />
              </a>
            </figcaption>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
