import { BadgeCheck, Landmark, Scale, ScrollText, type LucideIcon } from "lucide-react";
import { Reveal } from "./ui/Reveal";
import { useCopy } from "../i18n/locale";

/**
 * FRANJA LEGAL BAJO LA PORTADA - WEB NUEVA, 13/12/2026.
 *
 * Lo segundo que ve el visitante, a peticion de Fernando: que esto es legal, que
 * esta regulado y que Ownex le acompana en todo el proceso legal. Que nadie
 * piense "esto es nuevo y no se puede hacer".
 *
 * Reglas:
 * - Lo regulado es la EMISION (Ley 6/2023), no Ownex. Ownex no presta servicios
 *   de inversion; el aviso sigue en la portada.
 * - La ESI y la ERIR se describen por su funcion, SIN nombre ni logo: los socios
 *   no quieren revelarlas de primeras. El unico logo es el de Ramon y Cajal
 *   Abogados, que ha dado su permiso.
 */

const ICONS: LucideIcon[] = [Landmark, BadgeCheck, ScrollText, Scale];

const COPY = {
  es: {
    eyebrow: "Alternativa de financiación regulada",
    title: "Un marco legal consolidado.",
    titleMuted: "Un proceso coordinado de principio a fin.",
    lede: "Desde 2023, la ley española permite realizar emisiones en tecnología de registros distribuidos para alcanzar a miles de inversores con plena validez legal.",
    items: [
      { title: "Ley\u00a06/2023 (LMVSI)", body: "Ley de los Mercados de Valores y de los Servicios de Inversión.", ref: "Ley\u00a06/2023, art.\u00a06" },
      { title: "Entidad autorizada", body: "Una ESI supervisada por la CNMV interviene en cada emisión.", ref: "Ley\u00a06/2023, art.\u00a036" },
      { title: "Registro en la ERIR", body: "Inscribe los valores a nombre de cada inversor.", ref: "Ley\u00a06/2023, arts.\u00a08 y\u00a010" },
      { title: "Fondos directos", body: "Inversores identificados y pagos a la cuenta de la emisión, nunca a Ownex.", ref: "Ley\u00a010/2010, de prevención del blanqueo de capitales" },
    ],
    partner: "Partner jurídico",
    partnerNote: "Revisa cada emisión antes de su lanzamiento.",
    partnerAlt: "Ramón y Cajal Abogados",
  },
  en: {
    eyebrow: "A regulated financing alternative",
    title: "An established legal framework.",
    titleMuted: "A process coordinated from start to finish.",
    lede: "Since 2023, Spanish law has allowed issuances on distributed ledger technology that reach thousands of investors with full legal validity.",
    items: [
      { title: "Law\u00a06/2023 (LMVSI)", body: "Spain's Securities Markets and Investment Services Law.", ref: "Law\u00a06/2023, art.\u00a06" },
      { title: "Authorised firm", body: "An investment firm supervised by the CNMV takes part in every issuance.", ref: "Law\u00a06/2023, art.\u00a036" },
      { title: "Registration with the ERIR", body: "Records the securities in each investor's name.", ref: "Law\u00a06/2023, arts.\u00a08 and\u00a010" },
      { title: "Direct funds", body: "Verified investors pay into the issuance's account, never to Ownex.", ref: "Law\u00a010/2010, on anti-money laundering" },
    ],
    partner: "Legal partner",
    partnerNote: "Reviews every issuance before it launches.",
    partnerAlt: "Ramón y Cajal Abogados",
  },
};

export function LegalStrip() {
  const t = useCopy(COPY);
  return (
    <section id="legal-strip" aria-labelledby="legal-strip-title" className="fx-hoja section-padding bg-background theme-light-alt">
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div className="flex flex-col">
            <Reveal as="p" className="rule-grow label-caps mb-4 sm:mb-5">
              {t.eyebrow}
            </Reveal>
            <Reveal
              as="h2"
              id="legal-strip-title"
              delay={60}
              className="text-rise display-section mb-5 text-[32px] text-foreground sm:text-display"
            >
              {t.title} <span className="text-text-tertiary">{t.titleMuted}</span>
            </Reveal>
            <Reveal as="p" delay={120} className="max-w-reading text-body-lg text-text-secondary">
              {t.lede}
            </Reveal>

            <Reveal delay={180} className="mt-8 flex items-center gap-5 border-t border-border pt-6 lg:mt-auto">
              <span className="flex shrink-0 flex-col gap-1">
                <span className="label-caps">{t.partner}</span>
                <span className="max-w-[180px] text-caption text-text-secondary">{t.partnerNote}</span>
              </span>
              {/* En movil el logo se centra en el hueco que queda: su peso visual (el
                  cubo) cae a la derecha y, pegado al rotulo, se leia descentrado. */}
              <span className="flex flex-1 justify-center sm:flex-none sm:justify-start">
                <img
                  src="/partners/ramon-y-cajal.png"
                  alt={t.partnerAlt}
                  width={720}
                  height={600}
                  loading="lazy"
                  className="h-20 w-auto opacity-90 sm:h-24"
                />
              </span>
            </Reveal>
          </div>

          <div className="flex flex-col">
            <ul className="stagger-children grid grid-cols-2 gap-2 sm:gap-3">
              {t.items.map((item, i) => {
                const Icon = ICONS[i];
                return (
                  <Reveal as="li" key={item.title} delay={100 + i * 70} className="glass-card glass-card-hover flex flex-col p-4 sm:p-6">
                    <span className="mb-3 flex h-8 w-8 items-center justify-center rounded-md bg-accent-soft sm:mb-5 sm:h-10 sm:w-10">
                      <Icon aria-hidden="true" size={19} className="text-on-accent-soft" />
                    </span>
                    <h3 className="mb-1 text-label text-foreground sm:mb-2 sm:text-title">{item.title}</h3>
                    <p className="text-caption text-text-secondary sm:text-body">{item.body}</p>
                    <p className="mt-auto pt-3 text-micro uppercase text-text-tertiary">{item.ref}</p>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
