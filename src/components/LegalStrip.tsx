import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Reveal } from "./ui/Reveal";
import { cn } from "../lib/cn";
import { useCopy } from "../i18n/locale";

/**
 * BLOQUE REGULATORIO BAJO LA PORTADA - WEB NUEVA, 13/12/2026. Rehecho el 23/12/2026.
 *
 * El titular y la entradilla son los del 13/12 (Jaime, 23/12). La prueba va en una
 * ficha de cuatro filas. Cada fila es una afirmacion con su prueba debajo; al
 * abrirla salen la explicacion y el articulo, contrastados con el BOE el 23/12/2026.
 * Antes eran cuatro tarjetas con las siglas y los articulos siempre a la vista.
 *
 * Reglas:
 * - Lo regulado es la EMISION (Ley 6/2023), no Ownex. Ownex no presta servicios
 *   de inversion; el aviso sigue en la portada.
 * - ESI y ERIR van en la linea de debajo, no en la principal (Jaime, 23/12), y con
 *   el nombre completo al abrir la fila. Una EAFN no es una ESI (Ley 6/2023, art. 128), por
 *   eso el detalle dice "u otra entidad autorizada".
 * - Las entidades se describen SIN nombre ni logo. El unico logo es el de Ramon y
 *   Cajal Abogados, que ha dado su permiso. Va el primero de la ficha (Jaime, 24/12).
 * - El detalle esta siempre en el DOM (`acc-panel`): se indexa, y sin JavaScript
 *   se sirve abierto.
 */

type Fact = { id: string; claim: string; proof: string; detail: string; ref: string };

const COPY = {
  es: {
    eyebrow: "Alternativa de financiación regulada",
    title: "Un marco legal consolidado.",
    titleMuted: "Un proceso coordinado de principio a fin.",
    lede: "Desde 2023, la ley española permite realizar emisiones en tecnología de registros distribuidos para alcanzar a miles de inversores con plena validez legal.",
    facts: [
      {
        id: "valores",
        claim: "Emites valores reconocidos por la ley",
        proof: "Ley\u00a06/2023, de los Mercados de Valores",
        detail: "Acciones o deuda representadas en un registro digital, forma de representación que la ley reconoce desde 2023 junto a los títulos y las anotaciones en cuenta.",
        ref: "Ley\u00a06/2023, art.\u00a06",
      },
      {
        id: "validacion",
        claim: "Un tercero regulado valida la emisión",
        proof: "Una ESI, supervisada por la CNMV",
        detail: "La empresa de servicios de inversión (ESI), u otra entidad autorizada, valida la información dirigida a los inversores y supervisa el proceso de comercialización.",
        ref: "Ley\u00a06/2023, art.\u00a036",
      },
      {
        id: "titularidad",
        claim: "Una entidad regulada mantiene el registro",
        proof: "Una ERIR, también supervisada por la CNMV",
        detail: "La entidad responsable de la inscripción y registro (ERIR) administra el registro de la emisión, identifica a los titulares y puede expedir certificados de titularidad.",
        ref: "Ley\u00a06/2023, arts.\u00a08, 10, 14 y\u00a0232",
      },
      {
        id: "dinero",
        claim: "El dinero va directo a tu cuenta",
        proof: "Ownex no recibe ni custodia fondos",
        detail: "Cada inversor completa la verificación de identidad y transfiere el importe a la cuenta de la sociedad emisora.",
        ref: "Ley\u00a010/2010, de prevención del blanqueo",
      },
    ] as Fact[],
    partnerTag: "Partner legal",
    partnerNote: "Revisa cada emisión antes de su lanzamiento",
    partner: "Ramón y Cajal Abogados",
  },
  en: {
    eyebrow: "A regulated financing alternative",
    title: "An established legal framework.",
    titleMuted: "A process coordinated from start to finish.",
    lede: "Since 2023, Spanish law has allowed issuances on distributed ledger technology that reach thousands of investors with full legal validity.",
    facts: [
      {
        id: "valores",
        claim: "Your securities are recognised by law",
        proof: "Law\u00a06/2023 on Securities Markets",
        detail: "Shares or debt held on a digital register, a form of representation recognised by law since 2023 alongside certificates and book entries.",
        ref: "Law\u00a06/2023, art.\u00a06",
      },
      {
        id: "validacion",
        claim: "A regulated firm validates the issuance",
        proof: "An ESI, supervised by the CNMV",
        detail: "The investment services firm (ESI), or another authorised entity, validates the information addressed to investors and supervises the marketing process. The CNMV is Spain's securities regulator.",
        ref: "Law\u00a06/2023, art.\u00a036",
      },
      {
        id: "titularidad",
        claim: "A regulated entity maintains the register",
        proof: "An ERIR, also supervised by the CNMV",
        detail: "The entity responsible for registration (ERIR) administers the register of the issuance, identifies the holders and may issue certificates of ownership.",
        ref: "Law\u00a06/2023, arts.\u00a08, 10, 14 and\u00a0232",
      },
      {
        id: "dinero",
        claim: "The money goes straight to you",
        proof: "Ownex never receives or holds funds",
        detail: "Each investor completes identity verification and transfers the amount to the issuing company's account.",
        ref: "Law\u00a010/2010, on anti-money laundering",
      },
    ] as Fact[],
    partnerTag: "Legal partner",
    partnerNote: "Reviews every issuance before it launches",
    partner: "Ramón y Cajal Abogados",
  },
};

export function LegalStrip() {
  const t = useCopy(COPY);
  const [openId, setOpenId] = useState<string | null>(null);
  const [interacted, setInteracted] = useState(false);

  const toggle = (id: string) => {
    setInteracted(true);
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section id="legal-strip" aria-labelledby="legal-strip-title" className="fx-hoja section-padding bg-background theme-light-alt">
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div>
            <Reveal as="p" className="rule-grow label-caps mb-4 sm:mb-5">
              {t.eyebrow}
            </Reveal>
            <Reveal
              as="h2"
              id="legal-strip-title"
              delay={60}
              className="text-rise display-section mb-4 text-[32px] text-foreground sm:mb-5 sm:text-display"
            >
              {t.title} <span className="text-text-tertiary">{t.titleMuted}</span>
            </Reveal>
            <Reveal as="p" delay={120} className="max-w-reading text-body-lg text-text-secondary">
              {t.lede}
            </Reveal>
          </div>

          <Reveal delay={140} className="glass-card min-w-0 px-4 sm:px-8">
            <div className="flex items-center justify-between gap-4 border-b border-border py-5">
              <div className="min-w-0">
                <span className="mb-2 inline-flex rounded-full bg-accent-soft px-2 py-[2px] text-micro uppercase text-on-accent-soft">
                  {t.partnerTag}
                </span>
                <p className="text-body text-text-secondary">
                  <span className="block font-medium text-foreground">{t.partner}</span>
                  {t.partnerNote}
                </p>
              </div>
              <img
                src="/partners/ramon-y-cajal-240.png"
                alt=""
                width={240}
                height={200}
                loading="lazy"
                className="h-14 w-auto shrink-0 opacity-90 sm:h-16"
              />
            </div>

            {t.facts.map((fact, i) => {
              const open = openId === fact.id;
              const key = `legal-${fact.id}`;
              return (
                <div key={fact.id} className={cn(i > 0 && "border-t border-border")}>
                  <h3>
                    <button
                      type="button"
                      id={`${key}-trigger`}
                      aria-expanded={open}
                      aria-controls={`${key}-panel`}
                      onClick={() => toggle(fact.id)}
                      className="group flex min-h-touch w-full items-center gap-2 py-4 sm:gap-4 text-left"
                    >
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="text-[15px] font-medium leading-[22px] tracking-[-0.01em] text-foreground transition-colors group-hover:text-accent-ink sm:text-[18px] sm:leading-[24px]">
                          {fact.claim}
                        </span>
                        <span className="text-label font-normal text-text-tertiary">{fact.proof}</span>
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        size={18}
                        className={cn(
                          "shrink-0 text-text-tertiary transition-transform duration-200 motion-reduce:transition-none",
                          open && "rotate-180",
                        )}
                      />
                    </button>
                  </h3>
                  <div
                    id={`${key}-panel`}
                    role="region"
                    aria-labelledby={`${key}-trigger`}
                    data-open={open ? "true" : "false"}
                    data-animate={interacted ? "true" : "false"}
                    className="acc-panel"
                  >
                    <div className="pb-5 pr-8">
                      <p className="text-body text-text-secondary">{fact.detail}</p>
                      <p className="mt-2 text-label font-normal text-text-tertiary">{fact.ref}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
