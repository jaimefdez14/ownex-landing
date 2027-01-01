import type { Localized } from "./locale";

/**
 * Los metadatos del `<head>` de la landing, por idioma.
 *
 * `index.html` sigue llevando los espanoles escritos a mano, porque es lo que sirve
 * `vite dev`. En el build, `scripts/prerender.mjs` reescribe cada etiqueta con los
 * valores de aqui para las DOS paginas (`/` y `/en/`), asi que en produccion la
 * fuente de verdad es este fichero. Si se cambia un titular, se cambia aqui; el
 * `index.html` solo hace falta tocarlo para que el servidor de desarrollo lo refleje.
 *
 * El prerenderizado falla si alguna etiqueta que tiene que reescribir no aparece en la
 * plantilla: un `<head>` a medio traducir es peor que un build roto, porque no avisa.
 */

export type HeadMeta = {
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogImageAlt: string;
};

export const HEAD: Localized<HeadMeta> = {
  es: {
    title: "Financia tu empresa con tu comunidad | Ownex",
    description:
      "Financia tu empresa con tus clientes y seguidores, y da a tus socios privilegios que van más allá de la rentabilidad. Acciones o deuda, según la Ley 6/2023.",
    ogTitle: "Convierte a tu comunidad en inversores | Ownex",
    ogDescription:
      "Financia tu empresa con tu comunidad y ofrece a cada inversor ventajas de tu marca. Emisión y gestión de inversores en una sola plataforma.",
    ogImage: "/og-image.png?v=2026-12-23",
    ogImageAlt: "Ownex. Convierte a tu comunidad en inversores.",
  },
  en: {
    title: "Fund your company with your community | Ownex",
    description:
      "Fund your company with your customers and followers, and give your shareholders privileges that go beyond returns. Equity or debt under Spanish Law 6/2023.",
    ogTitle: "Turn your community into investors | Ownex",
    ogDescription:
      "Raise funding from your community and give every investor perks from your brand. Issuance and investor management in one platform.",
    ogImage: "/og-image-en.png?v=2026-12-23",
    ogImageAlt: "Ownex. Turn your community into investors.",
  },
};

/** Pagina de reserva (26/12/2026). */
export const BOOKING_HEAD: Localized<HeadMeta> = {
  es: {
    title: "Agendar una llamada | Ownex",
    description:
      "Agenda 30 minutos por videollamada con Ownex para ver el instrumento, el coste y los plazos de una emisión a tu comunidad.",
    ogTitle: "Agenda una llamada con Ownex",
    ogDescription: "30 minutos por videollamada para ver el instrumento, el coste y los plazos de tu emisión.",
    ogImage: HEAD.es.ogImage,
    ogImageAlt: HEAD.es.ogImageAlt,
  },
  en: {
    title: "Schedule a call | Ownex",
    description:
      "Schedule 30 minutes by video with Ownex to go over the instrument, the cost and the timings of an issuance to your community.",
    ogTitle: "Schedule a call with Ownex",
    ogDescription: "30 minutes by video to go over the instrument, the cost and the timings of your issuance.",
    ogImage: HEAD.en.ogImage,
    ogImageAlt: HEAD.en.ogImageAlt,
  },
};

/** Pagina suelta de la calculadora de costes de emision (21/12/2026). */
export const CALC_HEAD: Localized<HeadMeta> = {
  es: {
    title: "Calculadora de costes de emisión | Ownex",
    description:
      "Calcula cuánto cuesta lanzar tu emisión con Ownex: la cuota según el importe objetivo y una estimación de los gastos de terceros.",
    ogTitle: "Calculadora de costes de emisión | Ownex",
    ogDescription: "Calcula cuánto cuesta lanzar tu emisión con Ownex, con la cuota y los gastos de terceros estimados.",
    ogImage: HEAD.es.ogImage,
    ogImageAlt: HEAD.es.ogImageAlt,
  },
  en: {
    title: "Issuance cost calculator | Ownex",
    description:
      "Work out what it costs to launch your issuance with Ownex: the fee for your target amount and an estimate of third-party costs.",
    ogTitle: "Issuance cost calculator | Ownex",
    ogDescription: "Work out what it costs to launch your issuance with Ownex, with the fee and estimated third-party costs.",
    ogImage: HEAD.en.ogImage,
    ogImageAlt: HEAD.en.ogImageAlt,
  },
};

/** Ownex Institutional. */
export const INST_HEAD: Localized<HeadMeta> = {
  es: {
    title: "Financiación tokenizada para grandes proyectos | Ownex Institutional",
    description:
      "Plataforma de tokenización para financiar inmuebles, energía y empresas con inversores particulares. Acciones, deuda o híbridos, conforme a la Ley 6/2023.",
    ogTitle: "Ownex Institutional",
    ogDescription: "Financiación tokenizada para promotoras, SOCIMIs y project finance, conforme a la Ley 6/2023.",
    ogImage: "/og-institucional.png",
    ogImageAlt: "Ownex Institutional. Financiación tokenizada para grandes proyectos.",
  },
  en: {
    title: "Finance large projects with tokenised securities | Ownex",
    description:
      "Raise up to €12M from retail investors for real estate, energy and corporate projects. Tokenised shares, debt or hybrids under Spanish Law 6/2023.",
    ogTitle: "Ownex Institutional",
    ogDescription: "Tokenised securities for property developers, REITs and project finance, under Spanish Law 6/2023.",
    ogImage: "/og-institutional-en.png",
    ogImageAlt: "Ownex Institutional. Finance large projects with tokenised securities.",
  },
};
