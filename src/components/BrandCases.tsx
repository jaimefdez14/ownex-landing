import { Users, ArrowRight, BedDouble, Building2, Dumbbell, Gift, Lock, Shirt, UtensilsCrossed, Wine, type LucideIcon, Info } from "lucide-react";
import { Reveal } from "./ui/Reveal";
import { ButtonLink } from "./ui/Button";
import { track } from "../lib/analytics";
import { useCopy } from "../i18n/locale";

/**
 * CASOS CON MARCAS INVENTADAS - WEB NUEVA, 20/12/2026.
 *
 * Sustituye al personalizador del portal (`PortalBuilder`) y a "En la practica"
 * (`ExamplesSection`), que contaban lo mismo por separado. Peticion de Fernando:
 * mas corto, con ejemplos de negocios distintos que usan Ownex para financiar
 * proyectos distintos y, sobre todo, para dar ventajas a su comunidad. Las
 * marcas, cifras y ventajas son FICTICIAS y asi se dice bajo las tarjetas.
 *
 * Cada marca lleva su propio "branding" minimo (color, monograma y estilo del
 * nombre) para que se lea como portales distintos sobre la misma plataforma.
 */

type BrandStyle = { color: string; ink: string; icon: LucideIcon; font: React.CSSProperties; photo: string };

/* 21/12/2026: fotos reales del sector (Unsplash, licencia libre, uso comercial) en
   lugar de las ilustraciones de CaseArt, que se veian artificiales. Todas son de
   2014 a 2022, anteriores a la imagen generada por IA. */
const ph = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=70`;

const BRANDS: BrandStyle[] = [
  { color: "#1F1B16", ink: "#F5EFE6", icon: Shirt, font: { fontWeight: 300, letterSpacing: "0.22em", textTransform: "uppercase" }, photo: ph("1532453288672-3a27e9be9efd") },
  { color: "#6B1E2E", ink: "#F7E7D9", icon: Wine, font: { fontWeight: 500, letterSpacing: "0.02em", fontStyle: "italic" }, photo: ph("1515780304575-29b36819b53f") },
  { color: "#1D4ED8", ink: "#FFFFFF", icon: Dumbbell, font: { fontWeight: 700, letterSpacing: "-0.03em" }, photo: ph("1658723826297-fe4d1b1e6600") },
  { color: "#C2410C", ink: "#FFF7ED", icon: UtensilsCrossed, font: { fontWeight: 600, letterSpacing: "0.04em" }, photo: ph("1627947063935-55577ec3c2e1") },
  { color: "#0F5257", ink: "#E6F4F1", icon: BedDouble, font: { fontWeight: 400, letterSpacing: "0.05em", textTransform: "uppercase" }, photo: ph("1607816420124-038873dbd26b") },
  { color: "#3F4A3C", ink: "#EEF2E8", icon: Building2, font: { fontWeight: 500, letterSpacing: "-0.01em" }, photo: ph("1416331108676-a22ccb276e35") },
];

type Case = {
  brand: string;
  slug: string;
  sector: string;
  /* 20/12/2026: datos que dan verosimilitud a la tarjeta, como una ronda real. */
  place: string;
  since: string;
  funds: string;
  amount: string;
  investors: string;
  instrument: string;
  /* 22/12/2026: condiciones de ejemplo del instrumento, en lugar del estado de la ronda. */
  terms: string;
  raised: number;
  members: string;
  perks: string[];
};

/* 22/12/2026: moda, hoteles, padel, vino, restauracion e inmobiliario. */
const ORDEN = [0, 4, 2, 1, 3, 5];

const COPY = {
  es: {
    eyebrow: "Casos",
    title: "Todo tipo de sectores.",
    titleMuted: "Una única plataforma para levantar financiación y conceder ventajas a la comunidad.",
    open: "Ronda abierta",
    closed: "Ronda cerrada",
    of: "de",
    community: "Comunidad",
    amountLabel: "Importe",
    instrumentLabel: "Instrumento",
    termsLabel: "Condiciones",
    lede: "Ownex permite que las empresas levanten financiación de su comunidad, concediendo además beneficios y privilegios a sus socios desde su propia plataforma.",
    funds: "Financia",
    round: "Ronda",
    perks: "Ventajas para sus socios",
    noteTop: "Marcas, cifras y condiciones ficticias, con fines ilustrativos.",
    identify: "¿Identificas tu negocio con alguno de estos?",
    identifyCta: "Hablemos",
    note: "Las ventajas las define y asume cada emisor; no son derechos económicos de los valores.",
    cta: "Hablar de mi caso",
    cases: [
      {
        brand: "Atelier Nube",
        slug: "ateliernube",
        sector: "Moda",
        place: "Madrid",
        since: "Desde 2016",
        funds: "Dos tiendas propias en Madrid y Lisboa",
        amount: "800.000\u00a0€",
        investors: "6.000 clientes",
        instrument: "Acciones",
        terms: "2,5\u00a0% del capital, acciones desde 100\u00a0€",
        raised: 100,
        members: "1.180 socios",
        perks: ["20\u00a0% de descuento de por vida", "Prenda exclusiva cada temporada"],
      },
      {
        brand: "Bodega Vallecruz",
        slug: "vallecruz",
        sector: "Vino",
        place: "Ribera del Duero",
        since: "Desde 1998",
        funds: "Nueva nave de crianza",
        amount: "1,5\u00a0M€",
        investors: "2.400 clientes",
        instrument: "Acciones",
        terms: "3\u00a0% del capital, acciones desde 250\u00a0€",
        raised: 82,
        members: "640 socios",
        perks: ["Caja de cada añada a tu nombre", "Vendimia y cata con el enólogo"],
      },
      {
        brand: "Punto Pádel",
        slug: "puntopadel",
        sector: "Deporte",
        place: "Valencia",
        since: "Desde 2019",
        funds: "Tres pistas nuevas de pádel",
        amount: "350.000\u00a0€",
        investors: "1.300 socios del club",
        instrument: "Híbrido",
        terms: "Cupón del 3\u00a0% anual + 10\u00a0% del resultado, desde 500\u00a0€",
        raised: 64,
        members: "210 socios",
        perks: ["Reserva de pista 7 días antes", "Clases gratuitas cada mes"],
      },
      {
        brand: "Casa Brasa",
        slug: "casabrasa",
        sector: "Restauración",
        place: "Madrid · Barcelona",
        since: "Desde 2012",
        funds: "Dos locales nuevos en Madrid y Barcelona",
        amount: "3\u00a0M€",
        investors: "1.000 clientes",
        instrument: "Acciones",
        terms: "5\u00a0% del capital, acciones desde 500\u00a0€",
        raised: 47,
        members: "390 socios",
        perks: ["Mesa garantizada sin reserva", "Cena anual de socios con el chef"],
      },
      {
        brand: "Faro Azul Hoteles",
        slug: "faroazul",
        sector: "Hoteles",
        place: "Marbella",
        since: "Desde 2005",
        funds: "Reforma de su hotel en Marbella",
        amount: "6\u00a0M€",
        investors: "1.500 huéspedes",
        instrument: "Híbrido",
        terms: "Cupón del 6\u00a0% anual + 10\u00a0% del resultado, desde 1.000\u00a0€",
        raised: 91,
        members: "520 inversores",
        perks: ["Una noche gratis al año", "Mejora de habitación garantizada"],
      },
      {
        brand: "Olivar Living",
        slug: "olivarliving",
        sector: "Inmobiliario",
        place: "Murcia",
        since: "Desde 2010",
        funds: "Promoción de 40 viviendas en Murcia",
        amount: "4\u00a0M€",
        investors: "800 compradores",
        instrument: "Deuda",
        terms: "Préstamo a 24 meses al 8\u00a0% anual, desde 1.000\u00a0€",
        raised: 100,
        members: "150 inversores",
        perks: ["Primera elección de vivienda", "3\u00a0% de descuento en tu vivienda"],
      },
    ] as Case[],
  },
  en: {
    eyebrow: "Cases",
    title: "Every kind of sector.",
    titleMuted: "A single platform to raise finance and grant perks to the community.",
    open: "Round open",
    closed: "Round closed",
    of: "of",
    community: "Community",
    amountLabel: "Amount",
    instrumentLabel: "Instrument",
    termsLabel: "Terms",
    lede: "Ownex enables companies to raise finance from their community while granting benefits and privileges to their shareholders from their own platform.",
    funds: "Funds",
    round: "Round",
    perks: "Perks for its shareholders",
    noteTop: "Fictitious brands, figures and terms, for illustration only.",
    identify: "Do you see your business in any of these?",
    identifyCta: "Let's talk",
    note: "Each issuer defines and bears its perks; they are not economic rights attached to the securities.",
    cta: "Talk about my case",
    cases: [
      {
        brand: "Atelier Nube",
        slug: "ateliernube",
        sector: "Fashion",
        place: "Madrid",
        since: "Since 2016",
        funds: "Two own stores in Madrid and Lisbon",
        amount: "€800,000",
        investors: "6,000 customers",
        instrument: "Shares",
        terms: `${(25 / 10).toFixed(1)}% of the capital, shares from €100`,
        raised: 100,
        members: "1,180 shareholders",
        perks: ["Lifetime 20% discount", "Exclusive piece every season"],
      },
      {
        brand: "Bodega Vallecruz",
        slug: "vallecruz",
        sector: "Wine",
        place: "Ribera del Duero",
        since: "Since 1998",
        funds: "New ageing cellar",
        amount: "€1.5M",
        investors: "2,400 customers",
        instrument: "Shares",
        terms: "3% of the capital, shares from €250",
        raised: 82,
        members: "640 shareholders",
        perks: ["A case of every vintage", "Harvest tasting with the winemaker"],
      },
      {
        brand: "Punto Pádel",
        slug: "puntopadel",
        sector: "Sport",
        place: "Valencia",
        since: "Since 2019",
        funds: "Three new padel courts",
        amount: "€350,000",
        investors: "1,300 club members",
        instrument: "Hybrid",
        terms: "3% annual coupon + 10% of profit, from €500",
        raised: 64,
        members: "210 shareholders",
        perks: ["Book courts 7 days ahead", "Free classes every month"],
      },
      {
        brand: "Casa Brasa",
        slug: "casabrasa",
        sector: "Restaurants",
        place: "Madrid · Barcelona",
        since: "Since 2012",
        funds: "Two new venues in Madrid and Barcelona",
        amount: "€3M",
        investors: "1,000 customers",
        instrument: "Shares",
        terms: "5% of the capital, shares from €500",
        raised: 47,
        members: "390 shareholders",
        perks: ["Guaranteed table, no booking", "Members' dinner with the chef"],
      },
      {
        brand: "Faro Azul Hoteles",
        slug: "faroazul",
        sector: "Hotels",
        place: "Marbella",
        since: "Since 2005",
        funds: "Refurbishment of its hotel in Marbella",
        amount: "€6M",
        investors: "1,500 guests",
        instrument: "Hybrid",
        terms: "6% annual coupon + 10% of profit, from €1,000",
        raised: 91,
        members: "520 investors",
        perks: ["One free night a year", "Guaranteed room upgrade"],
      },
      {
        brand: "Olivar Living",
        slug: "olivarliving",
        sector: "Real estate",
        place: "Murcia",
        since: "Since 2010",
        funds: "40-home development in Murcia",
        amount: "€4M",
        investors: "800 buyers",
        instrument: "Debt",
        terms: "24-month loan at 8% a year, from €1,000",
        raised: 100,
        members: "150 investors",
        perks: ["First pick of homes", "3% off your home"],
      },
    ] as Case[],
  },
};

export function BrandCases() {
  const t = useCopy(COPY);
  return (
    <section id="portal" aria-labelledby="portal-title" className="section-padding bg-background theme-light-alt">
      <div className="shell">
        <div className="mb-8 max-w-[980px] sm:mb-12">
          <Reveal as="p" className="rule-grow label-caps mb-4 sm:mb-5">
            {t.eyebrow}
          </Reveal>
          <Reveal
            as="h2"
            id="portal-title"
            delay={60}
            className="text-rise display-section mb-5 text-[28px] text-foreground sm:text-headline md:text-display"
          >
            {t.title} <span className="text-text-tertiary">{t.titleMuted}</span>
          </Reveal>
          <Reveal as="p" delay={120} className="max-w-reading text-body-lg text-text-secondary">
            {t.lede}
          </Reveal>
          <Reveal as="p" delay={150} className="mt-3 flex items-center gap-[6px] text-caption text-text-tertiary">
            <Info aria-hidden="true" className="h-[14px] w-[14px] shrink-0" strokeWidth={1.75} />
            {t.noteTop}
          </Reveal>
        </div>

        {/* 22/12/2026: invitacion a hablar, justo encima de las tarjetas. */}
        <Reveal as="p" delay={180} className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[17px] font-medium text-foreground sm:mb-5">
          {t.identify}
          <a
            href="#contact"
            onClick={() => track("cta_click", { location: "cases_identify", label: "Hablemos" })}
            className="inline-flex items-center gap-1 text-accent-ink underline-offset-4 hover:underline"
          >
            {t.identifyCta}
            <ArrowRight aria-hidden="true" size={16} />
          </a>
        </Reveal>

        <ul tabIndex={0} className="stagger-children -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-3 [&::-webkit-scrollbar]:hidden">
          {ORDEN.map((idx, i) => {
            const c = t.cases[idx];
            const b = BRANDS[idx];
            const Icon = b.icon;
            return (
              <Reveal
                as="li"
                key={c.slug}
                delay={i * 60}
                className="glass-card flex w-[82%] shrink-0 snap-start flex-col overflow-hidden sm:w-auto"
              >
                {/* Cabecera con la marca: su portal en Ownex */}
                <div className="relative overflow-hidden p-4" style={{ backgroundColor: b.color, color: b.ink }}>
                  {/* Foto real del sector, con el color de la marca por encima */}
                  <img
                    src={b.photo}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    onError={(e) => (e.currentTarget.style.display = "none")}
                    className="case-photo pointer-events-none absolute inset-0 h-full w-full object-cover"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{ background: `linear-gradient(180deg, ${b.color}40 0%, ${b.color}99 45%, ${b.color}F2 100%)` }}
                  />
                  <div className="relative mb-10 flex items-center justify-between gap-3">
                    {/* 22/12/2026: chips sobre fondo oscuro y opaco, para que se lean sobre la foto. */}
                    <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-[3px] text-[11px] text-white backdrop-blur-sm">
                      <Lock aria-hidden="true" className="h-3 w-3" />
                      {c.slug}.ownex.co
                    </span>
                    <span className="rounded-full bg-black/55 px-[10px] py-[3px] text-micro font-medium uppercase text-white backdrop-blur-sm">{c.sector}</span>
                  </div>
                  <div className="relative flex items-center gap-3">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md"
                      style={{ backgroundColor: b.ink, color: b.color }}
                    >
                      <Icon aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                    <span className="min-w-0">
                      <span className="block whitespace-nowrap text-[17px] leading-tight" style={b.font}>
                        {c.brand}
                      </span>
                      <span className="mt-1 block text-caption opacity-75">
                        {c.place} · {c.since}
                      </span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col gap-3 p-4">
                  {/* 22/12/2026: cuerpo en bloques con el mismo rotulo: que financia, la emision y la comunidad. */}
                  <div>
                    <p className="label-caps mb-1">{t.funds}</p>
                    <p className="min-h-[40px] text-[14px] leading-[20px] text-foreground">{c.funds}</p>
                  </div>
                  <dl className="grid grid-cols-2 gap-3 rounded-md bg-card-hover p-3">
                    <div>
                      <dt className="label-caps mb-1 max-[359px]:tracking-[0.06em]">{t.amountLabel}</dt>
                      <dd className="text-[16px] font-medium leading-tight text-foreground tabular">{c.amount}</dd>
                    </div>
                    <div>
                      <dt className="label-caps mb-1 max-[359px]:tracking-[0.06em]">{t.instrumentLabel}</dt>
                      <dd>
                        <span className="inline-block rounded border border-border bg-background px-2 py-[2px] text-micro uppercase text-text-secondary">
                          {c.instrument}
                        </span>
                      </dd>
                    </div>
                    <div className="col-span-2 border-t border-border pt-3">
                      <dt className="label-caps mb-1 max-[359px]:tracking-[0.06em]">{t.termsLabel}</dt>
                      <dd className="min-h-[40px] text-[14px] leading-[20px] text-foreground">{c.terms}</dd>
                    </div>
                  </dl>
                  <div className="flex items-center gap-2 text-caption text-text-secondary">
                    <Users aria-hidden="true" className="h-[14px] w-[14px] shrink-0 text-text-tertiary" strokeWidth={1.75} />
                    <span>
                      <span className="text-text-tertiary">{t.community}:</span> {c.investors}
                    </span>
                  </div>
                  <div className="mt-auto border-t border-border pt-3">
                    <p className="label-caps mb-2">{t.perks}</p>
                    <ul className="flex flex-col gap-2">
                      {c.perks.map((perk) => (
                        <li key={perk} className="flex items-center gap-2 text-[13px] leading-[18px] text-text-secondary">
                          <span
                            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                            style={{ backgroundColor: b.color, color: b.ink }}
                          >
                            <Gift aria-hidden="true" className="h-3 w-3" />
                          </span>
                          {perk}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </ul>

        <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-[720px] text-caption text-text-tertiary">{t.note}</p>
          <ButtonLink
            href="#contact"
            className="self-start sm:self-auto"
            onClick={() => track("cta_click", { location: "cases", label: "Hablar de mi caso" })}
          >
            {t.cta}
            <ArrowRight aria-hidden="true" size={16} />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
