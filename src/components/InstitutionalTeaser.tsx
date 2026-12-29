import { OwnexLogo } from "./OwnexLogo";
import { ProductBand } from "./ProductBand";
import { useCopy } from "../i18n/locale";
import { INSTITUTIONAL } from "../i18n/routes";

/**
 * Entrada a Ownex Institutional desde la portada, entre «Casos» y «Planes». La foto es
 * el edificio de la portada de Institutional.
 */
const COPY = {
  es: {
    title: "¿Buscas financiación para un gran proyecto?",
    body: "Acciones, deuda o híbridos de hasta 12\u00a0M€ para promotoras, SOCIMIs, energía y grupos empresariales, sin necesidad de una comunidad de clientes.",
    cta: "Conocer Ownex Institutional",
  },
  en: {
    title: "Looking to finance a large project?",
    body: "Shares, debt or hybrids of up to €12M for property developers, SOCIMIs (Spanish REITs), energy and corporate groups, with no customer community required.",
    cta: "Discover Ownex Institutional",
  },
};

export function InstitutionalTeaser() {
  const t = useCopy(COPY);
  const href = useCopy(INSTITUTIONAL);
  return (
    <ProductBand
      {...t}
      tone="institutional"
      label="Ownex Institutional"
      logo={
        <>
          {/* El logo de la cabecera de Institutional, con las mismas proporciones. */}
          <OwnexLogo className="h-[24px] w-auto shrink-0" slice="#D8BE94" />
          <span aria-hidden="true" className="text-[17px] leading-none opacity-85">Institutional</span>
        </>
      }
      titleClass="xl:whitespace-nowrap"
      href={href}
      image="1794818068635-565d5e66d24e"
      position="object-[50%_45%]"
      location="institutional_teaser"
    />
  );
}
