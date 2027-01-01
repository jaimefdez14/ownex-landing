import { useLocale, type Locale, type Localized } from "../i18n/locale";

/**
 * Textos de Ownex Institutional, version corta (27/12/2026), en español e ingles.
 * El ingles dice lo mismo que el español. Si cambia uno, cambia el otro.
 */

const NB = "\u00a0";

const es = {
  header: { home: "Ownex Institutional, inicio", nav: "Secciones", open: "Abrir el menú", close: "Cerrar el menú", cta: "Contactar" },
  nav: ["Regulación", "Sectores", "Proceso", "Precio"],
  hero: {
    aria: "Portada",
    title: "Financiación tokenizada para grandes proyectos",
    lede: `Emite **acciones, deuda o instrumentos híbridos** conforme a la ley española (Ley 6/2023) para captar **hasta 12${NB}M€** de una base amplia de inversores. Ownex aporta la estructura, coordina a las entidades reguladas y gestiona la emisión de principio a fin.`,
  },
  sectors: {
    title: "Capta fondos del público de forma regulada,",
    subtitle: "con instrumentos ligados a los flujos de caja de activos y empresas.",
    who: "Para promotoras, SOCIMIs, desarrolladores de energía y grupos empresariales.",
    group: "Sector",
    items: [
      { name: "Real Estate", deals: "Promoción, build to rent, hoteles y rehabilitación" },
      { name: "Industrial y logística", deals: "Naves en renta, plantas y sale and leaseback" },
      { name: "Energía y Project Finance", deals: "Solar, eólica, biometano y almacenamiento" },
      { name: "Corporativo", deals: "Expansión, adquisiciones y tecnología con ingresos recurrentes" },
    ],
  },
  reg: {
    title: "Una vía alternativa de financiación,",
    subtitle: "regulada por la ley española.",
    small: "Emisiones de valores conforme a la Ley 6/2023, con entidades supervisadas por la CNMV.",
    entities: [
      { role: "Estructuración legal de la emisión", name: "Ramón y Cajal Abogados", task: "Sociedad emisora, documentación y asesoramiento hasta el cierre.", seal: "Partner legal de Ownex" },
      { role: "Validación de la oferta", name: "Empresa de servicios de inversión (ESI) o de asesoramiento financiero (EAF)", task: "Comprobación de la información al inversor y supervisión de la comercialización.", seal: "Entidad supervisada por la CNMV" },
      { role: "Inscripción de los valores", name: "Entidad responsable de la inscripción y registro (ERIR)", task: "Registro de la emisión y de los valores de cada titular.", seal: "Entidad supervisada por la CNMV" },
    ],
    hub: "Orquestación e infraestructura tecnológica",
    value: [
      "Un interlocutor para todas las entidades",
      "Plataforma para el emisor y sus inversores",
      "Gestión de pagos e información al inversor",
    ],
    limits: "No custodia fondos ni valores, y no busca ni coloca inversores.",
    laws: "Normativa aplicable. Ley 6/2023, Real Decreto 814/2023, Reglamento (UE) 2017/1129 y Ley 10/2010.",
  },
  example: {
    label: "Ejemplo de emisión",
    facts: ["Importe", "Interés", "Deuda sobre el valor", "Plazo", "Cupón", "Amortización", "Garantía", "Fuente de pago"],
    cases: [
      {
        name: "Promoción residencial",
        place: "Comunidad Valenciana · Bonos a tipo fijo",
        summary: "Los intereses se cubren con una reserva del presupuesto. El capital se devuelve con la entrega de las viviendas.",
        debt: "",
        values: [`6.000.000${NB}€`, `9${NB}% fijo`, `60${NB}%, con la obra terminada`, "24 meses", "Trimestral", "Al vencimiento", "Primera hipoteca sobre suelo y obra", "Venta de las viviendas"],
        note: "",
      },
      {
        name: "Centro logístico",
        place: "Aragón · Bonos a tipo variable",
        summary: "Los intereses se pagan con las rentas del arrendamiento. El capital se devuelve al vencimiento, con la refinanciación o la venta de la nave.",
        debt: "",
        values: [`6.000.000${NB}€`, `Euríbor 12 meses + 3,5${NB}%`, `50${NB}%`, "5 años", "Semestral", "Al vencimiento", "Primera hipoteca sobre la nave", "Rentas de un contrato a 10 años"],
        note: `Calendario calculado con el Euríbor a 12 meses al 3,3${NB}% (diciembre de 2026), con revisión anual.`,
      },
      {
        name: "Autoconsumo industrial",
        place: "Castilla-La Mancha · Project finance a tipo fijo",
        summary: "Cubiertas solares en plantas industriales. Las empresas compran la energía a un precio fijado por contrato.",
        debt: "",
        values: [`4.000.000${NB}€`, `7${NB}% fijo`, `50${NB}%`, "10 años", "Semestral", "Cuotas constantes", "Prenda sobre equipos y contratos", "Contratos de energía a 15 años"],
        note: "",
      },
      {
        name: "Expansión de un grupo sanitario",
        place: "Comunidad de Madrid · Bonos con interés fijo y variable",
        summary: "Apertura de clínicas de un grupo en funcionamiento. Una parte del interés depende del resultado del ejercicio. El capital se empieza a devolver el segundo año.",
        debt: "Deuda sobre EBITDA",
        values: [`4.000.000${NB}€`, `8${NB}% fijo + 2${NB}% según resultado`, "2,5 veces, con la emisión", "5 años", "Anual", `25${NB}% al año desde el segundo`, "Sin garantía real", "Flujos de explotación del grupo"],
        note: `El calendario incluye el 2${NB}% variable, que se abona solo en los ejercicios en que se alcanza el objetivo de resultado.`,
      },
    ],
    chart: (ticket: string) => `Calendario de pagos por cada ${ticket} invertidos`,
    interest: "Intereses",
    capital: "Capital",
    year: "Año",
    total: "Total a cobrar",
    aria: (n: number, first: string, last: string) => `${n} pagos. El primero, solo de intereses, de ${first}. El último, de ${last}.`,
    risk: "Ejemplo ilustrativo, con importes brutos. La rentabilidad no está garantizada y la inversión puede conllevar la pérdida del capital.",
  },
  platform: {
    title: "Todos tus inversores, en un único panel",
    body: "Identidad verificada, contratos firmados, cobros conciliados y pagos calculados, sin hojas de cálculo. Tus inversores lo siguen todo en un portal con tu marca.",
    aria: "Panel del emisor durante la suscripción, con el importe suscrito, los cobros y las últimas órdenes, y portal del inversor con su posición y su próximo pago. Datos de ejemplo.",
    sample: "Datos de ejemplo.",
    asset: "Centro logístico",
    kind: "Bonos a tipo variable, 5 años",
    menu: ["Resumen", "Órdenes", "Inversores", "Cobros", "Documentos", "Pagos"],
    open: "Suscripción abierta",
    subscribed: "Importe suscrito",
    of: (share: string, target: string) => `${share} de ${target}`,
    closes: "Cierre en 10 días",
    stats: ["Inversores", "Aportación media", "Conciliado con el banco", "Pendiente de cobro"],
    evolution: "Suscripción acumulada",
    target: "Objetivo",
    week: "Semana",
    orders: "Últimas órdenes",
    columns: ["Orden", "Identidad", "Contrato", "Importe", "Cobro"],
    verified: "Verificada",
    signed: "Firmado",
    paid: "Conciliado",
    due: "Pendiente",
    position: "Posición",
    units: `25 bonos de 1.000${NB}€`,
    next: "Próximo pago, 30 de junio",
    payment: ["Interés bruto", `Retención, 19${NB}%`, "Importe neto"],
    items: ["Calendario de pagos", "Certificado de legitimación", "Documentos firmados", "Información fiscal"],
  },
  process: {
    title: "Ownex acompaña al emisor,",
    subtitle: "desde la primera reunión hasta el último pago.",
    involved: "Intervienen",
    phases: [
      { name: "Análisis", time: "Semanas 1 y 2", body: "Estudio del activo, los flujos de caja y el importe.", ownex: ["Revisión del activo y de la sociedad", "Propuesta de instrumento, plazo y calendario", "Estimación de costes"], who: "el emisor y Ownex" },
      { name: "Estructuración", time: "Semanas 3 a 6", body: "Preparación de la emisión con todas las entidades.", ownex: ["Sociedad vehículo, si procede", "Documentación de la emisión con el despacho", "Alta en la ESI o EAF y en la ERIR", "Escritura de emisión"], who: "Ramón y Cajal Abogados, la ESI o EAF, la ERIR y la notaría" },
      { name: "Emisión", time: "Semanas 7 a 12", body: "El emisor capta la inversión en su nombre.", ownex: ["Plan de lanzamiento", "Página y materiales, revisados por la ESI", "Apoyo durante la suscripción", "Seguimiento en tiempo real"], who: "la ESI o EAF y la ERIR" },
      { name: "Gestión", time: "Hasta el vencimiento", body: "El emisor gestiona a sus inversores desde la plataforma.", ownex: ["Portal del emisor, con titulares y documentación", "Portal del inversor, con su posición y sus pagos", "Comunicación directa con los inversores"], who: "la ERIR, la entidad de pago y, en deuda, el comisario" },
    ],
    note: "Plazos orientativos. La inscripción se tramita durante la captación (mediana de 78 días en 25 emisiones consultadas en la CNMV, análisis Ownex) y los valores se entregan una vez inscritos.",
  },
  faq: {
    title: "Preguntas frecuentes",
    items: [
      ["¿Qué es la financiación tokenizada?", "Es la emisión de acciones u obligaciones que se inscriben en un registro digital, con los mismos derechos que los valores tradicionales. En España la regula la Ley 6/2023, que exige un documento de la emisión y una entidad responsable del registro (ERIR)."],
      ["¿Cómo se financia un proyecto de real estate con tokenización?", "La sociedad que promueve o posee el inmueble emite deuda, acciones o un instrumento híbrido, y los inversores suscriben esos valores. No se tokeniza el inmueble ni se reparte su propiedad. En deuda, los intereses se pagan con las rentas, las ventas o una reserva del presupuesto, y la emisión puede llevar garantía hipotecaria."],
      ["¿Qué sociedad puede emitir?", "Una S.A. puede emitir acciones y obligaciones. Una S.L. puede emitir obligaciones hasta el doble de sus recursos propios, salvo que la emisión esté garantizada (art. 401 de la Ley de Sociedades de Capital). Sus participaciones no se pueden tokenizar."],
      ["¿Es necesario un folleto informativo?", `No, si la oferta es inferior a 12${NB}M€ en doce meses, según el Reglamento (UE) 2024/2809, aplicable desde el 5 de junio de 2026. El texto vigente de la Ley 6/2023 mantiene 8${NB}M€ y su reforma está pendiente de publicación. Entre 8 y 12${NB}M€, el umbral se confirma por escrito con el despacho antes de abrir.`],
      ["¿Responde la matriz de la deuda?", "Responde la sociedad emisora con su patrimonio. Si emite la sociedad del proyecto, la matriz responde, con carácter general, solo hasta las garantías que preste. Es la estructura habitual del project finance, en la que los pagos dependen de los ingresos del proyecto."],
      ["¿Es compatible con la financiación bancaria?", "Depende del contrato con el banco. En el análisis se revisan las cargas y los límites de endeudamiento. El documento de la emisión indica el orden de cobro de cada deuda."],
      ["¿Qué ocurre si no se suscribe el importe total?", "La emisión puede fijar un mínimo. Si no se alcanza, se cancela y el emisor devuelve los fondos. También puede prever la suscripción incompleta y emitirse por el importe suscrito."],
      ["¿Qué ocurre en caso de impago?", "Responde la sociedad emisora, con las garantías que consten en el documento de la emisión. En deuda, el comisario actúa en nombre de los obligacionistas. Ownex no garantiza los pagos ni es parte de la emisión."],
      ["¿Qué retención practica el emisor?", `El 19${NB}% de los intereses, en cada pago a un particular residente en España. La plataforma calcula el importe de cada inversor. Para sociedades y no residentes, la retención se confirma con el asesor fiscal de la emisión.`],
      ["¿Se pueden transmitir los valores?", "Sí, en las condiciones de la emisión y con inscripción en la entidad responsable del registro (ERIR). No existe hoy un mercado secundario organizado para estos valores, así que la liquidez es limitada."],
    ],
    note: "Información general. No constituye asesoramiento jurídico, fiscal ni de inversión.",
  },
  contact: {
    title: "Contacta con nosotros",
    body: "Déjanos tus datos y te escribimos. Al enviarlos también puedes agendar una llamada.",
  },
  founder: {
    lines: [
      "La financiación de un gran proyecto ya no depende de unos pocos inversores institucionales.",
      "En Ownex ayudamos a promotoras, desarrolladores de energía y grupos empresariales a financiarse con una base amplia de inversores, dentro de un marco regulado.",
    ],
    role: "CEO y fundador de Ownex",
    cta: "Agendar una llamada",
  },
  back: {
    title: "¿Tu negocio opera en el sector retail y cuenta con una gran comunidad de clientes?",
    body: "Ownex ayuda a las marcas a financiarse con sus propios clientes y seguidores.",
    button: "Conocer Ownex",
  },
};

type Copy = typeof es;

const en: Copy = {
  header: { home: "Ownex Institutional, home", nav: "Sections", open: "Open menu", close: "Close menu", cta: "Contact us" },
  nav: ["Regulation", "Sectors", "Process", "Pricing"],
  hero: {
    aria: "Introduction",
    title: "Finance large projects with tokenised securities",
    lede: "Issue **shares, debt or hybrid instruments** under Spanish law (Law 6/2023) to raise **up to €12M** from a broad base of investors. Ownex provides the structure, coordinates the regulated entities and runs the issuance from start to finish.",
  },
  sectors: {
    title: "Raise funds from the public under regulation,",
    subtitle: "with instruments linked to the cash flows of assets and companies.",
    who: "For property developers, SOCIMIs (Spanish REITs), energy developers and corporate groups.",
    group: "Sector",
    items: [
      { name: "Real Estate", deals: "Development, build to rent, hotels and refurbishment" },
      { name: "Industrial and Logistics", deals: "Leased warehouses, plants, and sale and leaseback" },
      { name: "Energy and Project Finance", deals: "Solar, wind, biomethane and storage" },
      { name: "Corporate", deals: "Expansion, acquisitions and technology with recurring revenue" },
    ],
  },
  reg: {
    title: "An alternative route to financing,",
    subtitle: "regulated under Spanish law.",
    small: "Securities issued under Spanish Law 6/2023, with entities supervised by the CNMV, the Spanish securities regulator.",
    entities: [
      { role: "Legal structuring of the issuance", name: "Ramón y Cajal Abogados", task: "Issuing company, documentation and advice through to closing.", seal: "Ownex legal partner" },
      { role: "Validation of the offer", name: "Investment firm (ESI) or financial advisory firm (EAF)", task: "Verification of the information for investors and supervision of the marketing.", seal: "Supervised by the CNMV" },
      { role: "Registration of the securities", name: "Entity responsible for registration and record-keeping (ERIR)", task: "Record of the issuance and of the securities of each holder.", seal: "Supervised by the CNMV" },
    ],
    hub: "Orchestration and technology infrastructure",
    value: [
      "One point of contact for every entity",
      "Platform for the issuer and its investors",
      "Payment management and investor reporting",
    ],
    limits: "It does not hold funds or securities, and does not source or place investors.",
    laws: "Applicable law. Law 6/2023, Royal Decree 814/2023, Regulation (EU) 2017/1129 and Law 10/2010.",
  },
  example: {
    label: "Sample issuance",
    facts: ["Amount", "Interest", "Loan to value", "Term", "Coupon", "Repayment", "Security", "Source of payment"],
    cases: [
      {
        name: "Residential development",
        place: "Valencia region, Spain · Fixed-rate bonds",
        summary: "Interest is covered by a reserve in the budget. Principal is repaid as the homes are delivered.",
        debt: "",
        values: ["€6,000,000", "9% fixed", "60%, on completion", "24 months", "Quarterly", "At maturity", "First mortgage on land and works", "Sale of the homes"],
        note: "",
      },
      {
        name: "Logistics centre",
        place: "Aragón, Spain · Floating-rate bonds",
        summary: "Interest is paid from the lease income. Principal is repaid at maturity, through refinancing or the sale of the asset.",
        debt: "",
        values: ["€6,000,000", "12-month Euribor + 3.5%", "50%", "5 years", "Half-yearly", "At maturity", "First mortgage on the warehouse", "Rent from a 10-year lease"],
        note: "Schedule based on 12-month Euribor at 3.3% (December 2026), reset annually.",
      },
      {
        name: "Industrial rooftop solar",
        place: "Castilla-La Mancha, Spain · Fixed-rate project finance",
        summary: "Solar rooftops on industrial plants. The companies buy the energy at a price set by contract.",
        debt: "",
        values: ["€4,000,000", "7% fixed", "50%", "10 years", "Half-yearly", "Constant instalments", "Pledge over assets and contracts", "15-year energy contracts"],
        note: "",
      },
      {
        name: "Healthcare group expansion",
        place: "Madrid region, Spain · Bonds with fixed and variable interest",
        summary: "New clinics for an established group. Part of the interest depends on the annual result. Principal repayments start in year two.",
        debt: "Debt to EBITDA",
        values: ["€4,000,000", "8% fixed + 2% linked to results", "2.5 times, including the issuance", "5 years", "Yearly", "25% a year from year two", "Unsecured", "Operating cash flow of the group"],
        note: "The schedule includes the variable 2%, which is paid only for the years in which the results target is met.",
      },
    ],
    chart: (ticket) => `Payment schedule per ${ticket} invested`,
    interest: "Interest",
    capital: "Principal",
    year: "Year",
    total: "Total to receive",
    aria: (n, first, last) => `${n} payments. The first one, interest only, of ${first}. The last one, of ${last}.`,
    risk: "Illustrative example, with gross amounts. Returns are not guaranteed and investors may lose their capital.",
  },
  platform: {
    title: "All your investors, on a single dashboard",
    body: "Identities verified, contracts signed, payments reconciled and payouts calculated, with no spreadsheets. Your investors follow it all on a portal under your brand.",
    aria: "Issuer dashboard during the subscription period, with the amount subscribed, payments and latest orders, and investor portal with their holding and next payment. Sample data.",
    sample: "Sample data.",
    asset: "Logistics centre",
    kind: "Floating-rate bonds, 5 years",
    menu: ["Overview", "Orders", "Investors", "Payments in", "Documents", "Payouts"],
    open: "Open for subscription",
    subscribed: "Amount subscribed",
    of: (share, target) => `${share} of ${target}`,
    closes: "Closes in 10 days",
    stats: ["Investors", "Average investment", "Reconciled with the bank", "Payment pending"],
    evolution: "Cumulative subscriptions",
    target: "Target",
    week: "Week",
    orders: "Latest orders",
    columns: ["Order", "Identity", "Contract", "Amount", "Payment"],
    verified: "Verified",
    signed: "Signed",
    paid: "Reconciled",
    due: "Pending",
    position: "Holding",
    units: "25 bonds of €1,000",
    next: "Next payment, 30 June",
    payment: ["Gross interest", "Withholding tax, 19%", "Net amount"],
    items: ["Payment schedule", "Certificate of entitlement", "Signed documents", "Tax information"],
  },
  process: {
    title: "Ownex supports the issuer,",
    subtitle: "from the first meeting to the last payment.",
    involved: "Involved:",
    phases: [
      { name: "Analysis", time: "Weeks 1 and 2", body: "Review of the asset, its cash flows and the amount.", ownex: ["Review of the asset and the company", "Proposed instrument, term and schedule", "Cost estimate"], who: "the issuer and Ownex" },
      { name: "Structuring", time: "Weeks 3 to 6", body: "Preparation of the issuance with every entity.", ownex: ["Special purpose vehicle, where applicable", "Issuance documents with the law firm", "Onboarding with the ESI or EAF and the ERIR", "Deed of issuance"], who: "Ramón y Cajal Abogados, the ESI or EAF, the ERIR and the notary" },
      { name: "Issuance", time: "Weeks 7 to 12", body: "The issuer raises the investment in its own name.", ownex: ["Launch plan", "Page and materials, reviewed by the ESI", "Support during the subscription", "Real-time tracking"], who: "the ESI or EAF and the ERIR" },
      { name: "Management", time: "Until maturity", body: "The issuer manages its investors from the platform.", ownex: ["Issuer portal, with holders and documents", "Investor portal, with holdings and payments", "Direct communication with investors"], who: "the ERIR, the payment institution and, for debt, the commissioner" },
    ],
    note: "Indicative timing. Registration runs during the raise, with a median of 78 days across 25 issuances consulted at the CNMV (Ownex analysis). Securities are delivered once registered.",
  },
  faq: {
    title: "Frequently asked questions",
    items: [
      ["What are tokenised securities?", "They are shares or bonds recorded on a digital register, with the same rights as traditional securities. In Spain they are governed by Law 6/2023, which requires an issuance document and an entity responsible for the register (ERIR)."],
      ["How is a real estate project financed through tokenisation?", "The company that develops or owns the property issues debt, shares or a hybrid instrument, and investors subscribe for those securities. The property itself is not tokenised and its ownership is not divided. For debt, interest is paid from rent, sales or a reserve in the budget, and the issuance can be secured by a mortgage."],
      ["Which companies can issue?", "A Spanish public limited company (S.A.) can issue shares and bonds. A private limited company (S.L.) can issue bonds up to twice its own equity, unless the issuance is secured (art. 401 of the Spanish Companies Act). Its own units cannot be tokenised."],
      ["Is a prospectus required?", "No, if the offer is below €12M over twelve months, under Regulation (EU) 2024/2809, applicable since 5 June 2026. The current text of Law 6/2023 still says €8M and its reform is pending publication. Between €8M and €12M, the threshold is confirmed in writing with the law firm before opening."],
      ["Is the parent company liable for the debt?", "The issuing company is liable with its own assets. If the project company issues, the parent is generally liable only up to the guarantees it provides. This is the usual project finance structure, in which payments depend on the project's income."],
      ["Is it compatible with bank financing?", "It depends on the agreement with the bank. The assessment reviews existing charges and debt limits. The issuance document states the ranking of each debt."],
      ["What happens if the full amount is not subscribed?", "The issuance can set a minimum. If it is not reached, the issuance is cancelled and the issuer returns the funds. It can also allow partial subscription and be issued for the amount subscribed."],
      ["What happens in the event of default?", "The issuing company is liable, with the security set out in the issuance document. For debt, the commissioner acts on behalf of bondholders. Ownex does not guarantee payments and is not a party to the issuance."],
      ["What tax does the issuer withhold?", "19% of the interest, on each payment to an individual resident in Spain. The platform calculates the amount for each investor. For companies and non-residents, the withholding is confirmed with the issuance's tax adviser."],
      ["Can the securities be transferred?", "Yes, under the terms of the issuance and with registration at the registry entity (ERIR). There is no organised secondary market for these securities today, so liquidity is limited."],
    ],
    note: "General information. It does not constitute legal, tax or investment advice.",
  },
  contact: {
    title: "Contact us",
    body: "Leave us your details and we'll write to you. Once they are sent, you can also schedule a call.",
  },
  founder: {
    lines: [
      "Financing a large project no longer depends on a handful of institutional investors.",
      "At Ownex, we help property developers, energy developers and business groups raise finance from a broad base of investors, within a regulated framework.",
    ],
    role: "CEO and founder, Ownex",
    cta: "Schedule a call",
  },
  back: {
    title: "Is your business in retail, with a large customer community?",
    body: "Ownex helps brands raise funds from their own customers and followers.",
    button: "Discover Ownex",
  },
};

const COPY: Localized<Copy> = { es, en };

/** Cifras en el formato de cada idioma, con el simbolo detras en español y delante en ingles. */
function format(locale: Locale) {
  const spanish = locale === "es";
  const miles = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, spanish ? "." : ",");
  const decimal = (n: number, d: number) => (spanish ? n.toFixed(d).replace(".", ",") : n.toFixed(d));
  const money = (n: string) => (spanish ? `${n}${NB}€` : `€${n}`);
  return {
    miles,
    euros: (n: number) => money(miles(n)),
    centimos: (n: number) => {
      const [whole, cents] = n.toFixed(2).split(".");
      return money(`${miles(Number(whole))}${cents === "00" ? "" : `${spanish ? "," : "."}${cents}`}`);
    },
    pct: (n: number, d = 2) => (spanish ? `${decimal(n, d)}${NB}%` : `${decimal(n, d)}%`),
    millones: (n: number) => { const v = decimal(n, n % 1 ? 1 : 0); return spanish ? `${v}${NB}M€` : `€${v}M`; },
  };
}
const FORMAT: Localized<ReturnType<typeof format>> = { es: format("es"), en: format("en") };

export function useInstitutional() {
  const locale = useLocale();
  return { t: COPY[locale], ...FORMAT[locale] };
}
