import { useMemo, useState } from "react";
import { Sparkles, ArrowRight, BadgeCheck, CalendarClock, Check, ChevronDown, Calculator, Layers, Minus, Plus, Receipt } from "lucide-react";
import { Reveal } from "./ui/Reveal";
import { ButtonLink } from "./ui/Button";
import { AnimatedNumber } from "./ui/AnimatedNumber";
import { cn } from "../lib/cn";
import { FORMATS } from "../lib/formatNumber";
import { track } from "../lib/analytics";
import { useCopy, useLocale } from "../i18n/locale";

/**
 * PLANES - WEB NUEVA, ACTUALIZADO EL 20/12/2026 CON EL MODELO DE NEGOCIO CERRADO
 * (Notion "Modelo de negocio").
 *
 * Dos momentos de cobro:
 *
 *   1. EMISION. Cuota fija por tramo de IMPORTE MAXIMO de la emision (no por lo
 *      captado: Ownex no cobra un porcentaje de lo que se levanta), con un numero
 *      de inversores incluido y un precio por inversor adicional. Cuatro tramos
 *      con nombre: S (Start), M (Move), L (Launch) y XL (eXpLore, con la X y la L
 *      resaltadas porque son la talla).
 *   2. DESPUES DE LA EMISION. Tres planes de suscripcion: Essential, Plus y Elite.
 *      Plus es el recomendado. Permanencia minima de 12 meses; un 10 por ciento de descuento
 *      si se paga el plan entero por adelantado.
 *
 * LO QUE VA APARTE (y debe verse claro): ESI, ERIR, notaria y Registro Mercantil
 * (en su caso) y gastos de constitucion de SPVs (en su caso). Los paga el emisor
 * directamente a cada entidad. Ownex incluye todo lo demas.
 *
 * Cambiar precios aqui: TIERS, EXTRA y PLANS. Los importes de la ESI y la ERIR
 * no se publican en este repositorio (es publico, ver normas del proyecto).
 *
 * La calculadora dice lo que CUESTA emitir. Nunca "cuanto podrias captar": eso
 * sonaria a que Ownex promete capital, y Ownex no trae inversores.
 *
 * El inversor adicional cuesta 3,5 euros: `EXTRA` es decimal y por eso el
 * formateador de euros (que redondea) solo se usa con totales.
 */

type TierId = "S" | "M" | "L" | "XL";

const TIERS = [
  { id: "S", max: 500_000, fee: 19_000, included: 2_000 },
  { id: "M", max: 2_000_000, fee: 48_000, included: 5_000 },
  { id: "L", max: 5_000_000, fee: 95_000, included: 9_000 },
  { id: "XL", max: 12_000_000, fee: 170_000, included: 15_000 },
] as const;

const EXTRA = 3.5;

/* Cada tramo, un verde mas intenso: de menta (S) a verde muy oscuro (XL). 20/12/2026. */
const TIER_LOOK = [
  { bg: "linear-gradient(160deg, #F1FBF6 0%, #D3F1E3 100%)", ink: "#0E0F0C", muted: "#3F5A4E", chip: "#FFFFFF", mark: "#04785714", track: "#04785722", bar: "#047857", ring: "#0E0F0C" },
  { bg: "linear-gradient(160deg, #C4EEDB 0%, #8FD9B8 100%)", ink: "#0E0F0C", muted: "#24473A", chip: "#FFFFFFAA", mark: "#04785722", track: "#04785730", bar: "#065F46", ring: "#0E0F0C" },
  { bg: "linear-gradient(160deg, #0B9468 0%, #047857 100%)", ink: "#FFFFFF", muted: "#D1FAE5", chip: "#FFFFFF2E", mark: "#FFFFFF1F", track: "#FFFFFF33", bar: "#FFFFFF", ring: "#0E0F0C" },
  { bg: "linear-gradient(160deg, #075A43 0%, #032A20 100%)", ink: "#FFFFFF", muted: "#A7E3C8", chip: "#FFFFFF24", mark: "#FFFFFF17", track: "#FFFFFF26", bar: "#34D399", ring: "#34D399" },
] as const;
/* Alturas de la escalera (solo desde lg) y relleno de la barra de capacidad. */
const TIER_HEIGHT = ["lg:min-h-[250px]", "lg:min-h-[285px]", "lg:min-h-[320px]", "lg:min-h-[355px]"];
const TIER_BAR = ["12%", "30%", "55%", "100%"];
/* Ownex Institutional: los tres tramos desde Move, en la paleta azul de la vertical. */
const INST_LOOK = [
  { bg: "var(--plan-1, linear-gradient(160deg, #E7EDF4 0%, #C9D7E8 100%))", ink: "#0B1F3A", muted: "#3B4E66", chip: "#FFFFFFAA", mark: "var(--plan-1-mark, #3A6EA51F)", track: "var(--plan-1-track, #3A6EA530)", bar: "var(--plan-1-bar, #2C5784)", ring: "#0B1F3A" },
  { bg: "var(--plan-2, linear-gradient(160deg, #3A6EA5 0%, #2C5784 100%))", ink: "#FFFFFF", muted: "var(--plan-2-ink, #DCE6F2)", chip: "#FFFFFF2E", mark: "#FFFFFF1F", track: "#FFFFFF33", bar: "var(--plan-2-bar, #FFFFFF)", ring: "#0B1F3A" },
  { bg: "linear-gradient(160deg, #163056 0%, #0B1F3A 100%)", ink: "#FFFFFF", muted: "var(--plan-3-ink, #B3C9E2)", chip: "#FFFFFF24", mark: "#FFFFFF17", track: "#FFFFFF26", bar: "var(--plan-3-bar, #9BB8D8)", ring: "var(--plan-3-bar, #9BB8D8)" },
] as const;
const INST_BAR = ["30%", "55%", "100%"];

/*
  ESTIMACION DE TERCEROS - 20/12/2026. Lo que el emisor paga aparte, directamente
  a cada entidad: ESI, ERIR, notaria y Registro Mercantil y, en su caso, la
  constitucion de una SPV. Se publica solo el agregado (horquilla), nunca el
  importe de cada proveedor. La parte variable es la de la ERIR, que escala con
  el importe a partir de cierto tamano (1/400 del importe, con un minimo).
  Redondeo a 500 euros: es una estimacion y debe parecerlo.
*/
const THIRD_LOW_BASE = 5_000;
const THIRD_HIGH_BASE = 8_000;
const THIRD_VARIABLE_MIN = 3_000;

function thirdParty(amount: number) {
  const variable = Math.max(THIRD_VARIABLE_MIN, amount / 400);
  const low = Math.floor((THIRD_LOW_BASE + variable) / 500) * 500;
  const high = Math.ceil((THIRD_HIGH_BASE + variable) / 500) * 500;
  return { low, high };
}

const PLANS = [
  { id: "essential", month: 290 },
  { id: "plus", month: 550 },
  { id: "elite", month: 1_100 },
] as const;


/** Filas de la comparativa: que plan incluye cada servicio (Essential, Plus, Elite). */
const MATRIX: { key: string; has: readonly [boolean, boolean, boolean] }[] = [
  { key: "brand", has: [true, true, true] },
  { key: "investor", has: [true, true, true] },
  { key: "relations", has: [true, true, true] },
  { key: "partners", has: [false, true, true] },
  { key: "spv", has: [false, true, true] },
  { key: "loyalty", has: [false, true, true] },
  { key: "reporting", has: [false, true, true] },
  { key: "multi", has: [false, false, true] },
  { key: "clv", has: [false, false, true] },
  { key: "secondary", has: [false, false, true] },
  { key: "listing", has: [false, false, true] },
];

/* Pasos del deslizador de importe: caen justo en el techo de cada tramo. */
const AMOUNTS = [
  100_000, 200_000, 300_000, 400_000, 500_000, 750_000, 1_000_000, 1_250_000, 1_500_000, 2_000_000, 2_500_000,
  3_000_000, 4_000_000, 5_000_000, 6_000_000, 8_000_000, 10_000_000, 12_000_000,
];
const INVESTORS = [
  250, 500, 1_000, 1_500, 2_000, 2_500, 3_000, 4_000, 5_000, 6_000, 8_000, 9_000, 10_000, 12_000, 15_000, 18_000, 20_000,
];

const TIER_NAME_PLAIN: Record<TierId, string> = { S: "Start", M: "Move", L: "Launch", XL: "Explore" };


/* Ownex Institutional (24/12/2026): mismos planes, sin lenguaje de comunidad. */
const INST_COPY = {
  es: {
    titleMuted: "Una suscripción para gestionar a los inversores después.",
    lede: "Sin porcentajes sobre el importe suscrito.",
    apartNote: "Se abonan directamente a cada entidad y ya están incluidos en la estimación de la calculadora. No hay ningún otro gasto.",
    note: "Incluye la cuota de Ownex y los gastos de terceros: no hay ningún otro coste para emitir. El add-on de lanzamiento es opcional. Precios sin IVA.",
    taglines: ["Tu primera emisión", "Para crecer", "Grandes proyectos", "Grandes proyectos"],
    afterSub: "Mensual, para gestionar a tus inversores hasta el vencimiento.",
    plus: {
      pitch: "Información periódica para tus inversores.",
      features: [
        "1 comunicación al mes, para mantener a los inversores al tanto de todo",
        "1 pieza de información financiera al trimestre (reporting periódico a inversores)",
        "Portal del inversor personalizado, con opción de conceder privilegios o beneficios a los inversores",
        "Gestión de la SPV (en su caso)",
      ],
    },
    elite: { pitch: "Todo Ownex, también lo que viene.", features: ["Múltiples emisiones simultáneas|star", "Mercado secundario|soon"] },
    matrix: {
      partners: "Portal del inversor personalizado, con privilegios o beneficios",
      loyalty: "1 comunicación a los inversores al mes",
      reporting: "1 pieza de información financiera al trimestre",
    },
    addon: "Plan de lanzamiento y landing page a medida::Te ayudamos a diseñar la estrategia, los materiales y la página de la emisión para que tu empresa capte por sí misma la inversión de sus inversores.|addon",
  },
  en: {
    titleMuted: "A subscription to manage your investors afterwards.",
    lede: "No percentage of the amount subscribed.",
    apartNote: "Payable directly to each entity and already included in the calculator's estimate. There are no other costs.",
    note: "Includes the Ownex fee and third-party costs: there is no other cost to issue. The launch add-on is optional. Prices exclude VAT.",
    taglines: ["Your first issuance", "To grow", "Large projects", "Large projects"],
    afterSub: "Monthly, to manage your investors until maturity.",
    plus: {
      pitch: "Regular reporting for your investors.",
      features: [
        "1 investor update a month, to keep investors informed",
        "1 financial reporting piece a quarter (periodic investor reporting)",
        "Customised investor portal, with the option to grant privileges or benefits to investors",
        "SPV management (where applicable)",
      ],
    },
    elite: { pitch: "All of Ownex, including what comes next.", features: ["Multiple simultaneous issuances|star", "Secondary market|soon"] },
    matrix: {
      partners: "Customised investor portal, with privileges or benefits",
      loyalty: "1 investor update a month",
      reporting: "1 financial reporting piece a quarter",
    },
    addon: "Launch plan and custom landing page::We help you design the strategy, materials and issuance page so your company raises the investment from investors itself.|addon",
  },
};
const INST_HIDDEN_ROWS = ["clv", "listing"];

const STANDALONE = {
  es: {
    eyebrow: "Calculadora de costes de emisión",
    title: "¿Cuánto cuesta emitir con Ownex?",
    titleMuted: "Calcula el coste total de tu emisión.",
    lede: "Indica el importe objetivo y el número de inversores previsto. Verás la cuota de Ownex, una estimación de los gastos de terceros y los planes para gestionar a tus socios después.",
  },
  en: {
    eyebrow: "Issuance cost calculator",
    title: "What does it cost to issue with Ownex?",
    titleMuted: "Work out the total cost of your issuance.",
    lede: "Set the target amount and the expected number of investors. You will see the Ownex fee, an estimate of third-party costs and the plans for managing your shareholders afterwards.",
  },
};

const COPY = {
  es: {
    eyebrow: "Planes",
    title: "Un precio cerrado para emitir.",
    titleMuted: "Una suscripción para gestionar a los socios después.",
    lede: "Sin porcentajes sobre lo que captas.",
    stepOne: "01",
    stepTwo: "02",
    emissionTitle: "La emisión",
    emissionSub: "Pago único según el importe objetivo de la emisión.",
    upTo: "Hasta",
    includes: "inversores incluidos",
    extra: "Inversor adicional",
    extraPrice: "3,50\u00a0€",
    extraNote: "por encima de los incluidos.",
    soon: "Pronto",
    addon: "Add-on",
    sizeLabel: "Talla",
    taglines: ["Tu primera ronda", "Para crecer", "Para escalar", "Grandes proyectos"],
    yourTier: "Tu tramo",
    includedTitle: "Qué incluye tu emisión",
    includedSub: "",
    includedList: [
      "Plataforma a medida para tu emisión",
      "Identificación (KYC) y alta de inversores",
      "Emisión de los valores bajo la Ley\u00a06/2023",
      "Despacho de abogados especializado",
      "Coordinación de entidades reguladas",
      "Canalización de fondos de inversores y firma de contratos",
      "Acompañamiento durante el proceso",
      "Plan de lanzamiento y landing page a medida|addon",
    ],
    milestones: "Pago fraccionable por hitos.",
    apartTitle: "Gastos no incluidos en la cuota",
    apartEyebrow: "Terceros",
    apartNote: "Se abonan directamente a cada entidad y ya están incluidos en la estimación de la calculadora.",
    includedEyebrow: "Cuota de Ownex",
    apartSub: "",
    apartList: [
      { name: "ESI", desc: "" },
      { name: "ERIR", desc: "" },
      { name: "Notaría y Registro Mercantil", desc: "" },
      { name: "Constitución de SPV, en su caso", desc: "" },
    ],
    afterTitle: "Después de la emisión",
    afterSub: "Mensual, para aportar valor a tus inversores y mantener incentivada a la comunidad.",
    perMonth: "/mes",
    perYearLine: "al año",
    commitment: "Permanencia mínima de 12 meses. 10\u00a0% de descuento si pagas el año por adelantado.",
    recommended: "Recomendado",
    complete: "Experiencia completa",
    allOf: "Todo lo de",
    plans: {
      essential: {
        name: "Essential",
        pitch: "Plan básico para gestionar a tus inversores.",
        features: [
          "Portal de tu marca y panel del emisor",
          "Portal del inversor",
          "Relación con inversores: comunicación, juntas e informe anual",
        ],
      },
      plus: {
        name: "Plus",
        pitch: "Tu comunidad, trabajando para tu marca.",
        features: [
          "Programa de ventajas para socios",
          "Reporting periódico a inversores",
          "Asesoramiento en fidelización",
          "Gestión de la SPV (en su caso)",
        ],
      },
      elite: {
        name: "Elite",
        pitch: "Todo Ownex, también lo que viene.",
        features: [
          "Múltiples emisiones simultáneas|star",
          "Métricas CLV conectadas a tu CRM",
          "Mercado secundario|soon",
          "Listado en Ownex|soon",
        ],
      },
    },
    compareOpen: "Comparar los tres planes",
    compareService: "Servicio",
    yes: "Incluido",
    no: "No incluido",
    matrix: {
      brand: "Portal de tu marca y plataforma del emisor",
      investor: "Portal del inversor: recuperación de acceso y operativa básica",
      relations: "Relación con inversores: comunicaciones, informe anual, convocatorias y trámites legales",
      partners: "Programa de socios (ventajas no económicas)",
      spv: "Gestión y llevanza de la SPV como persona jurídica independiente",
      loyalty: "Asesoramiento en fidelización y engagement",
      reporting: "Reporting periódico a inversores",
      clv: "Métricas CLV",
      multi: "Múltiples emisiones simultáneas",
      secondary: "Portal de mercado secundario|soon",
      listing: "Listado en Ownex|soon",
    },
    calcTitle: "Calcula el coste de tu emisión",
    calcSub: "",
    amount: "Importe objetivo de la emisión",
    investors: "Inversores previstos",
    emissionFee: "Honorarios de Ownex",
    emissionNote: "Plataforma, coordinación de las partes y despacho de abogados.",
    extraLine: "inversores adicionales",
    thirdFee: "Gastos de terceros",
    thirdNote: "Importe estimado. Se abonan directamente a cada entidad: ESI, ERIR, notaría y registro.",
    totalLabel: "Coste estimado de tu emisión",
    between: "Entre",
    to: "a",
    and: "y",
    over: "Más de 12\u00a0M€: lo diseñamos a medida.",
    note: "Incluye la cuota de Ownex y los gastos de terceros. El add-on de lanzamiento es opcional. Precios sin IVA.",
    thenPlan: "Después, tu suscripción desde",
    cta: "Contactar",
    legalTitle: "Información importante",
    legal: [
      "Ownex no presta servicios de inversión ni garantiza el capital que se levante.",
      "Los servicios marcados como «Pronto» aún no están disponibles. La landing page y el plan de lanzamiento se contratan aparte.",
    ],
  },
  en: {
    eyebrow: "Plans",
    title: "A fixed price to issue.",
    titleMuted: "A subscription to manage your shareholders afterwards.",
    lede: "No percentage of what you raise.",
    stepOne: "01",
    stepTwo: "02",
    emissionTitle: "The issuance",
    emissionSub: "One-off payment based on the issuance's target amount.",
    upTo: "Up to",
    includes: "investors included",
    extra: "Additional investor",
    extraPrice: "€3.50",
    extraNote: "above those included.",
    soon: "Soon",
    addon: "Add-on",
    sizeLabel: "Size",
    taglines: ["Your first round", "To grow", "To scale", "Large projects"],
    yourTier: "Your tier",
    includedTitle: "What your issuance includes",
    includedSub: "",
    includedList: [
      "Custom platform for your issuance",
      "Identity checks (KYC) and investor onboarding",
      "Issuance of the securities under Law\u00a06/2023",
      "Specialised law firm",
      "Coordination of regulated entities",
      "Channelling of investor funds and contract signing",
      "Support throughout the process",
      "Launch plan and custom landing page|addon",
    ],
    milestones: "Payable in milestones.",
    apartTitle: "Costs not included in the fee",
    apartEyebrow: "Third parties",
    apartNote: "Payable directly to each entity and already included in the calculator's estimate.",
    includedEyebrow: "Ownex fee",
    apartSub: "",
    apartList: [
      { name: "ESI", desc: "" },
      { name: "ERIR", desc: "" },
      { name: "Notary and Commercial Registry", desc: "" },
      { name: "SPV incorporation, where applicable", desc: "" },
    ],
    afterTitle: "After the issuance",
    afterSub: "Monthly, to bring value to your investors and keep your community engaged.",
    perMonth: "/month",
    perYearLine: "per year",
    commitment: "Minimum commitment of 12 months. 10% off if you pay the year upfront.",
    recommended: "Recommended",
    complete: "Full experience",
    allOf: "Everything in",
    plans: {
      essential: {
        name: "Essential",
        pitch: "Core plan to manage your investors.",
        features: [
          "Your brand's portal and issuer dashboard",
          "Investor portal",
          "Investor relations: communications, meetings and annual report",
        ],
      },
      plus: {
        name: "Plus",
        pitch: "Your community, working for your brand.",
        features: [
          "Perks programme for shareholders",
          "Periodic investor reporting",
          "Loyalty advice",
          "SPV management (where applicable)",
        ],
      },
      elite: {
        name: "Elite",
        pitch: "All of Ownex, including what is coming.",
        features: [
          "Multiple simultaneous issuances|star",
          "CLV metrics connected to your CRM",
          "Secondary market|soon",
          "Listing on Ownex|soon",
        ],
      },
    },
    compareOpen: "Compare the three plans",
    compareService: "Service",
    yes: "Included",
    no: "Not included",
    matrix: {
      brand: "Your brand's portal and the issuer platform",
      investor: "Investor portal: access recovery and basic operations",
      relations: "Investor relations: communications, annual report, meetings and legal formalities",
      partners: "Shareholder programme (non-financial perks)",
      spv: "Management and upkeep of the SPV as a separate legal entity",
      loyalty: "Advice on loyalty and engagement",
      reporting: "Periodic investor reporting",
      clv: "CLV metrics",
      multi: "Multiple simultaneous issuances",
      secondary: "Secondary market portal|soon",
      listing: "Listing on Ownex|soon",
    },
    calcTitle: "Work out what your issuance costs",
    calcSub: "",
    amount: "Target issuance amount",
    investors: "Expected investors",
    emissionFee: "Ownex fees",
    emissionNote: "Platform, coordination of every party and law firm.",
    extraLine: "additional investors",
    thirdFee: "Third-party costs",
    thirdNote: "Estimated amount. Payable directly to each entity: ESI, ERIR, notary and registry.",
    totalLabel: "Estimated cost of your issuance",
    between: "Between",
    to: "to",
    and: "and",
    over: "Over €12M: we design it to measure.",
    note: "Includes the Ownex fee and third-party costs. The launch add-on is optional. Prices exclude VAT.",
    thenPlan: "Then, your subscription from",
    cta: "Contact us",
    legalTitle: "Important information",
    legal: [
      "Ownex does not provide investment services and does not guarantee the capital raised.",
      "Services marked \u201cSoon\u201d are not yet available. The landing page and launch plan are contracted separately.",
    ],
  },
};

/* Etiquetas "Pronto" y "Add-on" (20/12/2026): sustituyen a los parentesis. */
function SoonTag({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-[6px] rounded-full bg-mockup-badge px-[9px] py-[2px] text-[12px] font-medium leading-4 text-mockup-ink">
      <span aria-hidden="true" className="h-[6px] w-[6px] shrink-0 rounded-full bg-warning" />
      {label}
    </span>
  );
}

function AddonTag({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-foreground px-2 py-[2px] text-micro uppercase text-background">
      <Sparkles aria-hidden="true" size={10} />
      {label}
    </span>
  );
}

/**
 * `standalone` (21/12/2026): version para la pagina suelta `/calculadora/`, que se
 * envia a prospects. Cambia la cabecera y quita los planes de despues de la
 * emision; desde el 21/12/2026 tambien muestra los planes recurrentes.
 */
export function PricingSection({
  standalone = false,
  institutional = false,
}: { standalone?: boolean; institutional?: boolean } = {}) {
  /* Ownex Institutional (23/12/2026): desde el tramo Move (1 M€ minimo), en azul. */
  const tiers = institutional ? TIERS.slice(1) : TIERS;
  const amounts = institutional ? AMOUNTS.filter((a) => a >= 1_000_000) : AMOUNTS;
  const looks = institutional ? INST_LOOK : TIER_LOOK;
  const heights = institutional ? TIER_HEIGHT.slice(1) : TIER_HEIGHT;
  const bars = institutional ? INST_BAR : TIER_BAR;
  const base = useCopy(COPY);
  const ic = useCopy(INST_COPY);
  const t = institutional
    ? {
        ...base,
        titleMuted: ic.titleMuted,
        lede: ic.lede,
        apartNote: ic.apartNote,
        note: ic.note,
        taglines: ic.taglines,
        afterSub: ic.afterSub,
        matrix: { ...base.matrix, ...ic.matrix },
        includedList: base.includedList.map((item) => (item.endsWith("|addon") ? ic.addon : item)),
        legal: [base.legal[0]],
        plans: {
          ...base.plans,
          plus: { ...base.plans.plus, ...ic.plus },
          elite: { ...base.plans.elite, ...ic.elite },
        },
      }
    : base;
  const matrix = institutional ? MATRIX.filter((r) => !INST_HIDDEN_ROWS.includes(r.key)) : MATRIX;
  const sa = useCopy(STANDALONE);
  /* En la pagina suelta el titulo es h1, asi que lo de dentro sube un nivel. */
  const StepHeading = standalone ? "h2" : "h3";
  const CalcHeading = standalone ? "h3" : "h4";
  const f = FORMATS[useLocale()];
  const [amountIdx, setAmountIdx] = useState(institutional ? 3 : 6);
  const [invIdx, setInvIdx] = useState(2);

  const amount = amounts[amountIdx];
  const investors = INVESTORS[invIdx];
  const calc = useMemo(() => {
    const tier = tiers.find((x) => amount <= x.max) ?? tiers[tiers.length - 1];
    const extra = Math.max(0, investors - tier.included);
    const emission = tier.fee + Math.round(extra * EXTRA);
    const third = thirdParty(amount);
    const low = emission + third.low;
    const high = emission + third.high;
    const mid = Math.round((low + high) / 1_000) * 500;
    return { tier, extra, emission, third, low, high, mid };
  }, [amount, investors]);

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="section-padding bg-background theme-light">
      <div className="shell">
        <div className="mb-8 max-w-[820px] sm:mb-12">
          <Reveal as="p" className="rule-grow label-caps mb-4 sm:mb-5">
            {standalone ? sa.eyebrow : t.eyebrow}
          </Reveal>
          <Reveal
            as={standalone ? "h1" : "h2"}
            id="pricing-title"
            delay={60}
            className="text-rise display-section mb-5 text-[32px] text-foreground sm:text-display md:text-display-lg"
          >
            {standalone ? sa.title : t.title}{" "}
            <span className="text-text-tertiary">{standalone ? sa.titleMuted : t.titleMuted}</span>
          </Reveal>
          <Reveal as="p" delay={120} className="max-w-reading text-body-lg text-text-secondary">
            {standalone ? sa.lede : t.lede}
          </Reveal>
        </div>

        {/* ── 1. Emision: cuatro tramos con nombre ── */}
        <Reveal className="mb-5 max-w-[720px]">
          <StepHeading className="flex items-baseline gap-3 text-headline text-foreground">
            <span className="text-label font-semibold text-accent-ink tabular">{t.stepOne}</span>
            {t.emissionTitle}
          </StepHeading>
          <p className="mt-2 text-body text-text-secondary">{t.emissionSub}</p>
        </Reveal>
        {/*
          TRAMOS COMO ESCALERA - 20/12/2026, peticion de Fernando: mas visual. Desde
          `lg` cada tarjeta es mas alta que la anterior (se leen como barras que
          crecen), el verde se oscurece, la talla va en grande de marca de agua y
          una barra indica hasta donde llega cada tramo. Pulsar un tramo lleva la
          calculadora a su importe maximo.
        */}
        <ul className={cn("stagger-children grid gap-2 sm:gap-3 lg:items-end", institutional ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2 lg:grid-cols-4")}>
          {tiers.map((tier, i) => {
            const on = tier === calc.tier;
            const look = looks[i];
            return (
              <Reveal as="li" key={tier.id} delay={i * 80} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setAmountIdx(amounts.indexOf(tier.max));
                    track("pricing_calc", { amount: tier.max, investors, tier: tier.id });
                  }}
                  aria-pressed={on}
                  className={cn(
                    "tier-card group relative flex h-full w-full flex-col overflow-hidden rounded-xl p-4 text-left transition-all duration-300 hover:-translate-y-1 sm:p-6",
                    heights[i],
                    institutional
                      ? on
                        ? "shadow-[0_24px_48px_-20px_rgba(11,31,58,0.7)]"
                        : "shadow-[0_12px_32px_-20px_rgba(11,31,58,0.5)]"
                      : on
                        ? "shadow-[0_24px_48px_-20px_rgba(6,78,59,0.7)]"
                        : "shadow-[0_12px_32px_-20px_rgba(6,78,59,0.5)]",
                  )}
                  style={{ background: look.bg, color: look.ink }}
                >
                  {/* Talla en grande, de marca de agua */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-1 top-8 select-none text-[84px] font-semibold leading-none tracking-[-0.06em] transition-transform duration-500 group-hover:scale-110 sm:top-10 sm:text-[120px]"
                    style={{ color: look.mark }}
                  >
                    {tier.id}
                  </span>

                  <span className="relative flex items-center justify-between gap-2">
                    <span className="text-body">{TIER_NAME_PLAIN[tier.id]}</span>
                    {on && (
                      <span className="rounded-full px-2 py-[2px] text-micro uppercase" style={{ backgroundColor: look.chip }}>
                        {t.yourTier}
                      </span>
                    )}
                  </span>
                  <span className="relative mt-1 text-caption" style={{ color: look.muted }}>
                    {t.taglines[i]}
                  </span>

                  <span className="relative mt-auto pt-6">
                    <span className="block text-micro uppercase" style={{ color: look.muted }}>
                      {t.upTo} {f.compactEuros(tier.max)}
                    </span>
                    <span className="mt-2 block h-1 overflow-hidden rounded-full" style={{ backgroundColor: look.track }}>
                      <span
                        className="tier-bar block h-full rounded-full"
                        style={{ width: bars[i], backgroundColor: look.bar }}
                      />
                    </span>
                    <span className="mt-4 block text-[28px] font-medium leading-none tracking-[-0.03em] tabular sm:text-[38px]">
                      {f.euros(tier.fee)}
                    </span>
                    <span className="mt-2 block text-caption" style={{ color: look.muted }}>
                      {f.int(tier.included)} {t.includes}
                    </span>
                  </span>

                  {/* Realce del tramo activo: elemento propio, nunca en la clase del <li> de Reveal. */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-0 rounded-[inherit] ring-[3px] ring-inset transition-opacity duration-300",
                      on ? "opacity-100" : "opacity-0",
                    )}
                    style={{ "--tw-ring-color": look.ring } as React.CSSProperties}
                  />
                </button>
              </Reveal>
            );
          })}
        </ul>

        {/* ── Calculadora: lo que cuesta salir, todo junto ── */}
        <Reveal className="mt-6 grid overflow-hidden rounded-xl border border-border lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)]">
          <div className="flex flex-col gap-8 p-6 sm:p-10">
            <div>
              <CalcHeading className="text-headline text-foreground">{t.calcTitle}</CalcHeading>
              {t.calcSub && <p className="mt-2 text-body text-text-secondary">{t.calcSub}</p>}
            </div>

            <label className="flex flex-col gap-3">
              <span className="flex items-baseline justify-between gap-4">
                <span className="label-caps">{t.amount}</span>
                <span className="text-title font-medium text-foreground tabular">{f.euros(amount)}</span>
              </span>
              <input
                type="range"
                min={0}
                max={amounts.length - 1}
                step={1}
                value={amountIdx}
                aria-valuetext={f.euros(amount)}
                onChange={(e) => setAmountIdx(Number(e.target.value))}
                onPointerUp={() => track("pricing_calc", { amount, investors })}
                className="pricing-range"
              />
            </label>

            <label className="flex flex-col gap-3">
              <span className="flex items-baseline justify-between gap-4">
                <span className="label-caps">{t.investors}</span>
                <span className="text-title font-medium text-foreground tabular">{f.int(investors)}</span>
              </span>
              <input
                type="range"
                min={0}
                max={INVESTORS.length - 1}
                step={1}
                value={invIdx}
                aria-valuetext={f.int(investors)}
                onChange={(e) => setInvIdx(Number(e.target.value))}
                onPointerUp={() => track("pricing_calc", { amount, investors })}
                className="pricing-range"
              />
            </label>

            {/* Tramo resultante, bien visible (20/12/2026): mismo color que su tarjeta de arriba. */}
            {(() => {
              const look = looks[tiers.indexOf(calc.tier)];
              return (
                <div
                  key={calc.tier.id}
                  className="tier-result flex items-center gap-4 rounded-lg p-4"
                  style={{ background: look.bg, color: look.ink }}
                >
                  <span
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md text-[26px] font-medium tracking-[-0.03em]"
                    style={{ backgroundColor: look.chip }}
                  >
                    {calc.tier.id}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-micro uppercase" style={{ color: look.muted }}>
                      {t.yourTier}
                    </span>
                    <span className="block text-title">{TIER_NAME_PLAIN[calc.tier.id]}</span>
                    <span className="block text-caption" style={{ color: look.muted }}>
                      {t.upTo} {f.compactEuros(calc.tier.max)}
                      {calc.extra > 0 && ` · ${f.int(calc.extra)} ${t.extraLine}`}
                    </span>
                  </span>
                </div>
              );
            })()}
          </div>

          <div className="theme-dark flex flex-col gap-5 bg-background p-6 text-foreground sm:p-10" aria-live="polite">
            <dl className="flex flex-col gap-5">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4">
                <dt className="text-body text-foreground">{t.emissionFee}</dt>
                <dd className="text-title font-medium tabular">
                  <AnimatedNumber value={calc.emission} format={f.euros} animateOnMount={false} />
                </dd>
                <dd className="col-span-2 mt-1 text-caption text-text-tertiary">{t.emissionNote}</dd>
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4">
                <dt className="text-body text-foreground">
                  <span className="mr-1 text-text-tertiary">+</span>
                  {t.thirdFee}
                </dt>
                <dd className="whitespace-nowrap text-title font-medium text-text-secondary tabular">
                  {f.int(calc.third.low)} {t.to} {f.euros(calc.third.high)}
                </dd>
                <dd className="col-span-2 mt-1 text-caption text-text-tertiary">{t.thirdNote}</dd>
              </div>
            </dl>
            <div className="border-t border-border pt-5">
              <p className="label-caps">{t.totalLabel}</p>
              <p className="mt-2 text-[44px] font-medium leading-none tracking-[-0.035em] text-foreground tabular sm:text-[56px]">
                ≈ <AnimatedNumber value={calc.mid} format={f.euros} animateOnMount={false} />
              </p>
              <p className="mt-2 text-caption text-text-secondary">
                {t.between} {f.euros(calc.low)} {t.and} {f.euros(calc.high)}
              </p>
            </div>
            <p className="text-caption text-text-secondary">{amountIdx === amounts.length - 1 ? t.over : t.note}</p>
            <p className="text-caption text-text-secondary">
              {t.thenPlan} <span className="font-medium text-foreground">{f.euros(PLANS[0].month)}{t.perMonth}</span>
            </p>
            <ButtonLink
              href="#contact"
              className="mt-auto self-start"
              onClick={() => track("cta_click", { location: "pricing", label: "Contactar" })}
            >
              {t.cta}
              <ArrowRight aria-hidden="true" size={16} />
            </ButtonLink>
          </div>
        </Reveal>

        {/* ── Que incluye y que va aparte ── */}
        {/*
          QUE INCLUYE / GASTOS NO INCLUIDOS - 20/12/2026, peticion de Fernando: menos
          sobrio. Lo incluido lleva el brillo y los checks en verde de la marca; lo no
          incluido, fondo gris con rayado suave, para que se lea como "otra cosa".
        */}
        <div className="mt-6 grid gap-3 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <Reveal className="included-card relative overflow-hidden rounded-lg border border-border p-5 sm:p-7">
            <div className="relative flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-emerald-400 text-on-accent shadow-[0_8px_20px_-8px_rgba(4,120,87,0.6)]">
                <BadgeCheck aria-hidden="true" size={22} strokeWidth={1.75} />
              </span>
              <span>
                <span className="block text-micro uppercase text-accent-ink">{t.includedEyebrow}</span>
                <span className="block text-title text-foreground">{t.includedTitle}</span>
              </span>
            </div>
            <ul className="relative mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {t.includedList.map((raw) => {
                const [item, flag] = raw.split("|");
                const addon = flag === "addon";
                return (
                  <li
                    key={item}
                    className={cn("flex items-start gap-3 text-body text-foreground", addon && "sm:col-span-2", addon && !item.includes("::") && "sm:items-center")}
                  >
                    <span
                      className={cn(
                        "mt-[2px] flex h-5 w-5 shrink-0 items-center justify-center rounded-full sm:mt-0",
                        addon ? "border border-dashed border-emerald-400 text-accent-ink" : "bg-accent-soft text-on-accent-soft",
                      )}
                    >
                      {addon ? <Plus aria-hidden="true" size={12} strokeWidth={3} /> : <Check aria-hidden="true" size={12} strokeWidth={3} />}
                    </span>
                    {addon && item.includes("::") ? (
                      /* Add-on con explicacion (Institutional): titulo y etiqueta, y debajo el detalle. */
                      <span className="flex flex-col gap-1">
                        <span className="flex flex-wrap items-center gap-2">
                          {item.split("::")[0]}
                          <AddonTag label={t.addon} />
                        </span>
                        <span className="text-caption text-text-secondary">{item.split("::")[1]}</span>
                      </span>
                    ) : (
                      <span className={cn(addon && "flex flex-wrap items-center gap-2 sm:flex-nowrap sm:whitespace-nowrap")}>
                        {item}
                        {addon && <AddonTag label={t.addon} />}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="relative mt-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-accent-soft/40 px-3 py-1 text-caption text-accent-ink">
              <CalendarClock aria-hidden="true" size={14} />
              {t.milestones}
            </p>
          </Reveal>

          <Reveal delay={60} className="excluded-card relative overflow-hidden rounded-lg border border-border p-5 sm:p-7">
            <div className="relative flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-border bg-background text-text-secondary">
                <Receipt aria-hidden="true" size={20} strokeWidth={1.75} />
              </span>
              <span>
                <span className="block text-micro uppercase text-text-tertiary">{t.apartEyebrow}</span>
                <span className="block text-title text-foreground">{t.apartTitle}</span>
              </span>
            </div>
            <ul className="relative mt-6 flex flex-col gap-2">
              {t.apartList.map((item) => (
                <li
                  key={item.name}
                  className="flex items-center gap-3 rounded-md border border-border bg-background/80 px-3 py-2 text-body text-foreground"
                >
                  <span className="h-2 w-2 shrink-0 rounded-full bg-text-tertiary" />
                  {item.name}
                </li>
              ))}
            </ul>
            <p className="relative mt-5 flex items-start gap-2 rounded-md border border-emerald-400/40 bg-background px-3 py-2 text-caption text-foreground">
              <Calculator aria-hidden="true" size={16} className="mt-[1px] shrink-0 text-accent-ink" />
              {t.apartNote}
            </p>
          </Reveal>
        </div>

        {/* ── 2. Despues de la emision: tres planes ── */}
        <Reveal className="mb-5 mt-12 max-w-[720px] border-t border-border pt-10 sm:mt-20 sm:pt-16">
          <StepHeading className="flex items-baseline gap-3 text-headline text-foreground">
            <span className="text-label font-semibold text-accent-ink tabular">{t.stepTwo}</span>
            {t.afterTitle}
          </StepHeading>
          <p className="mt-2 text-body text-text-secondary">{t.afterSub}</p>
        </Reveal>
        <ul tabIndex={0} className="stagger-children -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-4 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
          {PLANS.map((p, i) => {
            const c = t.plans[p.id];
            const star = p.id === "plus";
            const prev = i > 0 ? t.plans[PLANS[i - 1].id].name : null;
            return (
              <Reveal
                as="li"
                key={p.id}
                delay={i * 80}
                className={cn(
                  "relative flex w-[84%] shrink-0 snap-start flex-col overflow-hidden rounded-lg p-6 sm:w-[60%] sm:p-8 lg:w-auto lg:shrink",
                  star ? "theme-dark bg-background text-foreground" : p.id === "elite" ? "elite-card theme-dark text-foreground" : "glass-card",
                )}
              >
                {star && (
                  <span className="absolute right-6 top-6 rounded-full bg-accent-soft px-3 py-1 text-micro uppercase text-on-accent-soft">
                    {t.recommended}
                  </span>
                )}
                {p.id === "elite" && (
                  <span className="mb-4 inline-flex w-fit items-center gap-1 rounded-full border border-emerald-400/60 px-3 py-1 text-micro uppercase text-emerald-300 lg:absolute lg:right-6 lg:top-6 lg:mb-0">
                    <Sparkles aria-hidden="true" size={12} />
                    {t.complete}
                  </span>
                )}
                <p className="text-title text-foreground">{c.name}</p>
                <p className="mt-2 text-body text-text-secondary lg:min-h-[48px]">{c.pitch}</p>
                <p className="mt-6 text-[40px] font-medium leading-none tracking-[-0.03em] text-foreground tabular">
                  {f.euros(p.month)}
                  <span className="text-body font-normal text-text-tertiary">{t.perMonth}</span>
                </p>
                <p className="mt-2 text-caption text-text-tertiary">
                  {f.euros(p.month * 12)} {t.perYearLine}
                </p>
                <ul className="mt-6 flex flex-col gap-2 border-t border-border pt-6">
                  {prev && (
                    <li className="flex items-start gap-2 text-body font-medium text-foreground">
                      <Check aria-hidden="true" size={16} className="mt-[4px] shrink-0 text-accent-ink" />
                      {t.allOf} {prev}
                    </li>
                  )}
                  {c.features.map((raw) => {
                    const [feat, flag] = raw.split("|");
                    return (
                      <li
                        key={feat}
                        className={cn(
                          "flex items-start gap-2 text-body",
                          flag === "star" ? "font-medium text-foreground" : "text-text-secondary",
                        )}
                      >
                        {flag === "star" ? (
                          <Layers aria-hidden="true" size={16} className="mt-[4px] shrink-0 text-emerald-300" />
                        ) : (
                          <Check aria-hidden="true" size={16} className="mt-[4px] shrink-0 text-accent-ink" />
                        )}
                        <span className="flex flex-wrap items-center gap-2">
                          {feat}
                          {flag === "soon" && <SoonTag label={t.soon} />}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </Reveal>
            );
          })}
        </ul>
        <Reveal className="mt-3 flex flex-col gap-1 px-1">
          <p className="text-caption text-text-tertiary">
            {t.extra}: {t.extraPrice} {t.extraNote}
          </p>
          <p className="text-caption text-text-tertiary">{t.commitment}</p>
        </Reveal>

        {/* Comparativa completa, plegada para que la pagina siga siendo corta */}
        <Reveal className="mt-4">
          <details className="group rounded-lg border border-border">
            <summary className="flex min-h-touch cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 text-label text-foreground [&::-webkit-details-marker]:hidden">
              {t.compareOpen}
              <ChevronDown aria-hidden="true" size={16} className="shrink-0 transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <div tabIndex={0} role="region" aria-label={t.compareOpen} className="overflow-x-auto border-t border-border">
              <table className="w-full min-w-[520px] border-collapse text-left">
                <thead>
                  <tr className="text-micro uppercase text-text-tertiary">
                    <th scope="col" className="px-5 py-3 font-normal">
                      {t.compareService}
                    </th>
                    {PLANS.map((p) => (
                      <th key={p.id} scope="col" className="w-[84px] px-2 py-3 text-center font-medium text-foreground">
                        {t.plans[p.id].name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {matrix.map((row) => (
                    <tr key={row.key} className="border-t border-border">
                      <th scope="row" className="px-5 py-3 text-body font-normal text-text-secondary">
                        {(() => {
                          const [label, flag] = t.matrix[row.key as keyof typeof t.matrix].split("|");
                          return (
                            <span className="flex flex-wrap items-center gap-2">
                              {label}
                              {flag === "soon" && <SoonTag label={t.soon} />}
                            </span>
                          );
                        })()}
                      </th>
                      {row.has.map((on, i) => (
                        <td key={PLANS[i].id} className="px-2 py-3 text-center">
                          {on ? (
                            <Check aria-label={t.yes} size={16} className="mx-auto text-accent-ink" />
                          ) : (
                            <Minus aria-label={t.no} size={16} className="mx-auto text-text-tertiary" />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </Reveal>

        {/* ── Aviso legal ── */}
        <Reveal className="mt-6 rounded-lg border border-border p-5 sm:p-6">
          <p className="label-caps mb-3">{t.legalTitle}</p>
          <ul className="flex flex-col gap-2">
            {t.legal.map((line) => (
              <li key={line} className="text-caption text-text-tertiary">
                {line}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
