import { Reveal } from "./ui/Reveal";
import { useCopy } from "../i18n/locale";

/**
 * DESGLOSE DEL COSTE - 27/12/2026. Solo en la pagina de la calculadora, debajo de
 * los planes. La calculadora da la cifra; esto explica cada partida, con texto que
 * un buscador puede leer.
 *
 * Igual que en `PricingSection`, los importes de la ESI y la ERIR no se publican
 * por separado: aqui se dice de que dependen, no cuanto son.
 */

const COPY = {
  es: {
    eyebrow: "Desglose",
    title: "¿De qué se compone el coste de una emisión?",
    lede: "De una cuota única de Ownex y de los gastos que cobra cada entidad que interviene por ley. Cuando la emisión se cierra, queda la gestión de los inversores.",
    head: { item: "Partida", use: "Para qué sirve", depends: "De qué depende", paid: "Se paga a" },
    rows: [
      {
        item: "Cuota de Ownex",
        use: "La plataforma, la identificación y el alta de los inversores, la firma de contratos y la coordinación de todas las partes.",
        depends: "Del importe objetivo y de los inversores que superen los incluidos.",
        paid: "Ownex, una vez y por hitos",
      },
      {
        item: "Despacho de abogados",
        use: "Prepara el documento de la emisión y los contratos con los inversores.",
        depends: "Va incluido en la cuota de Ownex.",
        paid: "Ownex",
      },
      {
        item: "Entidad autorizada (ESI)",
        use: "Valida la información que recibe el inversor y supervisa la comercialización, como exige la Ley\u00a06/2023 cuando la oferta se anuncia sin folleto.",
        depends: "De la entidad y del tipo de emisión.",
        paid: "La propia ESI",
      },
      {
        item: "Entidad de registro (ERIR)",
        use: "Inscribe la emisión y lleva el registro de quién es titular de cada valor.",
        depends: "Del importe emitido, con un mínimo. Se paga cada año mientras la emisión siga viva.",
        paid: "La propia ERIR",
      },
      {
        item: "Notaría y Registro Mercantil",
        use: "Elevan a público e inscriben los acuerdos de la emisión.",
        depends: "Del importe y del número de escrituras.",
        paid: "La notaría y el registro",
      },
      {
        item: "Sociedad vehículo, en su caso",
        use: "Agrupa a los inversores en una sociedad creada para la emisión, que entra en tu empresa como un solo socio.",
        depends: "De si emite tu propia sociedad o un vehículo, que además tiene gastos de gestión cada año.",
        paid: "La notaría, el registro y la gestoría",
      },
      {
        item: "Gestión posterior",
        use: "El portal del inversor, las comunicaciones, las juntas y las ventajas para tus socios.",
        depends: "Del plan que elijas.",
        paid: "Ownex, al mes",
      },
    ],
    questions: [
      {
        q: "¿Cobra Ownex un porcentaje de lo captado?",
        a: "No. La cuota depende del importe objetivo y se conoce antes de empezar. Los inversores que superen los incluidos se pagan aparte, a un precio fijo por inversor.",
      },
      {
        q: "¿Por qué una emisión pequeña sale más cara en proporción?",
        a: "Porque buena parte del coste es fija. La validación, las escrituras y el mínimo de la entidad de registro cuestan parecido con 200.000\u00a0€ que con 1\u00a0M€.",
      },
      {
        q: "¿Qué gastos se repiten cada año?",
        a: "La entidad de registro, el plan de gestión y, si lo hay, el mantenimiento del vehículo. La estimación de terceros de la calculadora cuenta el primer año del registro.",
      },
    ],
    more: "Los plazos, la ley y las decisiones previas están en",
    moreLink: "cómo financiar tu empresa con tus clientes",
    moreHref: "/articulos/ronda-de-financiacion-con-tus-clientes.html",
  },
  en: {
    eyebrow: "Breakdown",
    title: "What makes up the cost of an issuance?",
    lede: "A one-off Ownex fee and the costs charged by each entity the law requires. Once the issuance closes, what remains is managing the investors.",
    head: { item: "Item", use: "What it is for", depends: "What it depends on", paid: "Paid to" },
    rows: [
      {
        item: "Ownex fee",
        use: "The platform, investor identification and onboarding, contract signing and the coordination of everyone involved.",
        depends: "The target amount and any investors above the number included.",
        paid: "Ownex, once and by milestones",
      },
      {
        item: "Law firm",
        use: "Prepares the issuance document and the contracts with investors.",
        depends: "It is included in the Ownex fee.",
        paid: "Ownex",
      },
      {
        item: "Authorised firm (ESI)",
        use: "Validates the information the investor receives and supervises the marketing, as Spain's Law\u00a06/2023 requires when an offer is advertised without a prospectus.",
        depends: "The firm and the type of issuance.",
        paid: "The ESI itself",
      },
      {
        item: "Registry entity (ERIR)",
        use: "Registers the issuance and keeps the record of who holds each security.",
        depends: "The amount issued, with a minimum. It is paid every year while the issuance is live.",
        paid: "The ERIR itself",
      },
      {
        item: "Notary and Commercial Registry",
        use: "They notarise and register the resolutions behind the issuance.",
        depends: "The amount and the number of deeds.",
        paid: "The notary and the registry",
      },
      {
        item: "Vehicle, where applicable",
        use: "Groups investors in a company set up for the issuance, which joins your company as a single shareholder.",
        depends: "Whether your own company or a vehicle issues. A vehicle also has running costs every year.",
        paid: "The notary, the registry and the accountant",
      },
      {
        item: "Ongoing management",
        use: "The investor portal, communications, shareholder meetings and perks for your shareholders.",
        depends: "The plan you choose.",
        paid: "Ownex, monthly",
      },
    ],
    questions: [
      {
        q: "Does Ownex charge a percentage of the money raised?",
        a: "No. The fee depends on the target amount and is known before you start. Investors above the number included are paid separately, at a fixed price per investor.",
      },
      {
        q: "Why is a small issuance more expensive in proportion?",
        a: "Because much of the cost is fixed. The validation, the deeds and the registry entity's minimum cost much the same at €200,000 as at €1M.",
      },
      {
        q: "Which costs come back every year?",
        a: "The registry entity, the management plan and, if there is one, the upkeep of the vehicle. The calculator's third-party estimate counts the first year of the register.",
      },
    ],
    more: "Timing, the law and the decisions that come first are in",
    moreLink: "how to fund your company with your customers",
    moreHref: "/en/articles/funding-round-with-your-customers.html",
  },
};

const GRID = "lg:grid lg:grid-cols-[1.1fr_2fr_1.6fr_1.1fr] lg:gap-6";

export function CostBreakdown() {
  const t = useCopy(COPY);

  return (
    <section
      id="cost-breakdown"
      aria-labelledby="cost-breakdown-title"
      className="section-padding bg-background theme-light-alt"
    >
      <div className="shell">
        <div className="max-w-3xl">
          <Reveal as="p" className="label-caps mb-4">
            {t.eyebrow}
          </Reveal>
          <Reveal
            as="h2"
            id="cost-breakdown-title"
            delay={60}
            className="display-section text-[32px] text-foreground sm:text-display"
          >
            {t.title}
          </Reveal>
          <Reveal as="p" delay={120} className="mt-5 text-body-lg text-text-secondary">
            {t.lede}
          </Reveal>
        </div>

        <Reveal delay={150} className="mt-10 border-t border-border">
          <div aria-hidden="true" className={`hidden py-3 text-caption text-text-secondary ${GRID}`}>
            <span>{t.head.item}</span>
            <span>{t.head.use}</span>
            <span>{t.head.depends}</span>
            <span>{t.head.paid}</span>
          </div>
          <ul>
            {t.rows.map((row) => (
              <li key={row.item} className={`border-t border-border py-6 lg:py-5 ${GRID}`}>
                <h3 className="text-body-lg font-medium text-foreground">{row.item}</h3>
                <p className="mt-2 text-body text-text-secondary lg:mt-0">{row.use}</p>
                <p className="mt-3 text-body text-text-secondary lg:mt-0">
                  <span className="block text-caption text-foreground lg:sr-only">{t.head.depends}</span>
                  {row.depends}
                </p>
                <p className="mt-3 text-body text-text-secondary lg:mt-0">
                  <span className="block text-caption text-foreground lg:sr-only">{t.head.paid}</span>
                  {row.paid}
                </p>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal className="mt-12 grid gap-8 lg:grid-cols-3">
          {t.questions.map((item) => (
            <div key={item.q}>
              <h3 className="text-body-lg font-medium text-foreground">{item.q}</h3>
              <p className="mt-2 text-body text-text-secondary">{item.a}</p>
            </div>
          ))}
        </Reveal>

        <Reveal as="p" className="mt-10 text-body text-text-secondary">
          {t.more}{" "}
          <a href={t.moreHref} className="font-medium text-accent-ink underline underline-offset-4">
            {t.moreLink}
          </a>
          .
        </Reveal>
      </div>
    </section>
  );
}
