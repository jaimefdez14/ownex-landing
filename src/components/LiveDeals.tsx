import { Check, Gift, Info, Layers, MapPin, Palmtree, Shirt, Target, Users, type LucideIcon } from "lucide-react";
import { Reveal } from "./ui/Reveal";
import { useCopy } from "../i18n/locale";

/**
 * OPERACIONES EN ESTUDIO - WEB NUEVA, 20/12/2026.
 *
 * Peticion de Fernando: una mini-seccion, justo antes de los casos ficticios,
 * con operaciones REALES de Ownex, anonimizadas, para que se vea que hay
 * clientes y proyectos en marcha. Es lo mas "real" de la web, asi que va en
 * oscuro y con mas presencia que el resto.
 *
 * CONFIDENCIALIDAD: el repositorio es publico. Aqui no puede aparecer el nombre
 * de ningun cliente ni dato que lo identifique; solo el sector y las cifras que
 * Fernando ha autorizado a publicar. La fase de cada operacion la confirma el
 * equipo; si cambia, se actualiza `phase` (0 analisis, 1 estructuracion,
 * 2 lanzamiento).
 */

type Deal = {
  icon: LucideIcon;
  photo: string;
  photoAlt: string;
  sector: string;
  title: string;
  amount: string;
  amountLabel: string;
  phase: number;
  facts: { icon: LucideIcon; label: string; value: string }[];
  perks?: string[];
};

/* Fotos de Unsplash (licencia libre, uso comercial). Sustituir por fotos propias
   de cada cliente en cuanto las autoricen. */
const PHOTO_PICKLEBALL = "https://images.unsplash.com/photo-1693142517898-2f986215e412?auto=format&fit=crop&w=1200&q=70";
const PHOTO_STORE = "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=1200&q=70";
const PHOTO_RESORT = "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=70";

const COPY = {
  es: {
    eyebrow: "Operaciones en estudio",
    live: "En curso",
    title: "Operaciones que estamos analizando y estructurando.",
    titleMuted: "Datos anonimizados por confidencialidad.",
    phases: ["Análisis", "Estructuración", "Lanzamiento"],
    phaseNow: "Fase actual",
    perksTitle: "Privilegios para sus socios",
    deals: [
      {
        icon: Target,
        photo: PHOTO_PICKLEBALL,
        photoAlt: "Pista de pickleball con pala y bola",
        sector: "Deporte · Red de centros",
        title: "Operador de centros de pickleball",
        amount: "6\u00a0M€",
        amountLabel: "Importe objetivo",
        phase: 1,
        facts: [
          { icon: Layers, label: "Instrumento", value: "Híbrido: remunera con un porcentaje del resultado de la compañía" },
          { icon: Users, label: "Inversores", value: "Su comunidad de jugadores e inversores particulares" },
          { icon: MapPin, label: "Uso de fondos", value: "Apertura de nuevos centros de pickleball" },
        ],
        perks: ["Reserva prioritaria de pista", "Descuento en clases y torneos", "Eventos para socios"],
      },
      {
        icon: Shirt,
        photo: PHOTO_STORE,
        photoAlt: "Interior de una boutique de moda",
        sector: "Moda · Marca con comunidad",
        title: "Marca de moda española",
        amount: "800.000\u00a0€",
        amountLabel: "Importe objetivo",
        phase: 0,
        facts: [
          { icon: Layers, label: "Instrumento", value: "Acciones de 80\u00a0€, por el 3,5\u00a0% de la compañía" },
          { icon: Users, label: "Inversores", value: "Hasta 10.000 de su comunidad" },
          { icon: MapPin, label: "Uso de fondos", value: "Nuevas tiendas propias y crecimiento del canal online" },
        ],
        perks: [
          "10\u00a0% de descuento de por vida",
          "Envío prioritario",
          "Pre-acceso a colecciones 48\u00a0h antes",
          "Acceso exclusivo al outlet",
        ],
      },
      {
        icon: Palmtree,
        photo: PHOTO_RESORT,
        photoAlt: "Piscina de un complejo turístico",
        sector: "Turismo · Bienestar",
        title: "Club social con hotel en Indonesia",
        amount: "1,5\u00a0M€",
        amountLabel: "Importe objetivo",
        phase: 0,
        facts: [
          { icon: Layers, label: "Instrumento", value: "Participaciones de la sociedad titular del terreno, el edificio y el negocio" },
          { icon: Users, label: "Inversores", value: "Su comunidad de socios, jugadores y huéspedes" },
          { icon: MapPin, label: "Uso de fondos", value: "Ampliación del club con un hotel boutique de diez habitaciones" },
        ],
        perks: ["Tarifa de socio en el hotel", "Acceso al club y al wellness"],
      },
    ] as Deal[],
  },
  en: {
    eyebrow: "Deals in progress",
    live: "Live",
    title: "Deals we are analysing and structuring.",
    titleMuted: "Details anonymised for confidentiality.",
    phases: ["Analysis", "Structuring", "Launch"],
    phaseNow: "Current stage",
    perksTitle: "Perks for its shareholders",
    deals: [
      {
        icon: Target,
        photo: PHOTO_PICKLEBALL,
        photoAlt: "Pickleball court with paddle and ball",
        sector: "Sport · Network of venues",
        title: "Pickleball venue operator",
        amount: "€6M",
        amountLabel: "Target amount",
        phase: 1,
        facts: [
          { icon: Layers, label: "Instrument", value: "Hybrid: pays a percentage of the company's profit" },
          { icon: Users, label: "Investors", value: "Its community of players and private investors" },
          { icon: MapPin, label: "Use of funds", value: "Opening new pickleball venues" },
        ],
        perks: ["Priority court booking", "Discounts on classes and tournaments", "Members-only events"],
      },
      {
        icon: Shirt,
        photo: PHOTO_STORE,
        photoAlt: "Inside a fashion boutique",
        sector: "Fashion · Community brand",
        title: "Spanish fashion brand",
        amount: "€800,000",
        amountLabel: "Target amount",
        phase: 0,
        facts: [
          { icon: Layers, label: "Instrument", value: `Shares at €80, for ${(35 / 10).toFixed(1)}% of the company` },
          { icon: Users, label: "Investors", value: "Up to 10,000 from its community" },
          { icon: MapPin, label: "Use of funds", value: "New own stores and online growth" },
        ],
        perks: ["10% lifetime discount", "Priority shipping", "Collections 48 h early", "Exclusive outlet access"],
      },
      {
        icon: Palmtree,
        photo: PHOTO_RESORT,
        photoAlt: "Resort swimming pool",
        sector: "Tourism · Wellness",
        title: "Social club with hotel in Indonesia",
        amount: "€1.5M",
        amountLabel: "Target amount",
        phase: 0,
        facts: [
          { icon: Layers, label: "Instrument", value: "Shares in the company that holds the land, the building and the business" },
          { icon: Users, label: "Investors", value: "Its community of members, players and guests" },
          { icon: MapPin, label: "Use of funds", value: "Expanding the club with a ten-room boutique hotel" },
        ],
        perks: ["Member rate at the hotel", "Club and wellness access"],
      },
    ] as Deal[],
  },
};

export function LiveDeals() {
  const t = useCopy(COPY);
  return (
    <section id="deals" aria-labelledby="deals-title" className="live-deals section-padding theme-dark relative overflow-hidden bg-background text-foreground">
      <div className="shell relative">
        <div className="mb-8 max-w-[820px] sm:mb-12">
          <Reveal as="p" className="mb-4 flex items-center gap-3 sm:mb-5">
            <span className="label-caps">{t.eyebrow}</span>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/50 px-3 py-[3px] text-micro uppercase" style={{ color: "#6EE7B7" }}>
              <span className="how-live h-2 w-2 rounded-full bg-emerald-400" />
              {t.live}
            </span>
          </Reveal>
          <Reveal as="h2" id="deals-title" delay={60} className="text-rise display-section text-[28px] text-foreground sm:text-headline md:text-display">
            {t.title}
          </Reveal>
          {/* 22/12/2026: nota aclaratoria, no parte del titular. */}
          <Reveal as="p" delay={90} className="mt-3 flex items-center gap-1.5 text-caption text-text-tertiary">
            <Info aria-hidden="true" className="h-[14px] w-[14px] shrink-0" strokeWidth={1.75} />
            {t.titleMuted}
          </Reveal>
        </div>

        {/* 22/12/2026: en el movil se deslizan en horizontal, como los casos. */}
        <ul tabIndex={0} className="stagger-children -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-3 [&::-webkit-scrollbar]:hidden">
          {t.deals.map((d, i) => {
            const Icon = d.icon;
            return (
              <Reveal as="li" key={d.title} delay={i * 100} className="deal-card relative flex w-[88%] shrink-0 snap-start flex-col overflow-hidden rounded-xl sm:w-auto">
                {/* Foto real del sector, con el titulo encima */}
                <div className="relative aspect-[16/9] overflow-hidden bg-white/5">
                  <img
                    src={d.photo}
                    alt={d.photoAlt}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => (e.currentTarget.style.display = "none")}
                    className="deal-photo absolute inset-0 h-full w-full object-cover"
                  />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0B0D0C] via-[#0B0D0C]/35 to-transparent" />
                  {/* Sector y fase en una fila: en tarjetas estrechas el sector se corta, la fase no. */}
                  <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                    <span className="inline-flex min-w-0 items-center gap-[6px] rounded-full bg-black/55 px-2 py-[3px] text-[10px] uppercase tracking-[0.08em] text-white backdrop-blur-sm">
                      <Icon aria-hidden="true" size={11} strokeWidth={2} className="shrink-0" />
                      <span className="truncate">{d.sector}</span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-[6px] rounded-full bg-black/55 px-2 py-[3px] text-[10px] uppercase tracking-[0.08em] backdrop-blur-sm" style={{ color: "#6EE7B7" }}>
                      <span className="how-live h-[6px] w-[6px] rounded-full bg-emerald-400" />
                      {t.phases[d.phase]}
                    </span>
                  </div>
                  <span className="absolute bottom-3 left-4 right-4 text-[17px] font-medium leading-tight text-white">{d.title}</span>
                </div>

                <div className="flex flex-1 flex-col p-5 pt-4">
                {/* Importe */}
                <div className="relative">
                  <span className="block text-micro uppercase text-text-tertiary">{d.amountLabel}</span>
                  <span className="mt-1 block text-[32px] font-medium leading-none tracking-[-0.03em] tabular" style={{ color: "#6EE7B7" }}>
                    {d.amount}
                  </span>
                </div>

                {/* Fases */}
                <ol className="relative mt-5 grid grid-cols-3 gap-[6px] max-[359px]:grid-cols-[auto_auto_auto] sm:gap-2" aria-label={t.phases.join(", ")}>
                  {t.phases.map((ph, k) => {
                    const done = k < d.phase;
                    const now = k === d.phase;
                    return (
                      <li key={ph} className="flex flex-col gap-2">
                        <span className={`h-1 rounded-full ${done ? "bg-emerald-400" : now ? "deal-phase-now bg-emerald-400" : "bg-white/15"}`} />
                        <span className={`flex items-center gap-1 whitespace-nowrap text-[11px] max-[359px]:text-[10px] max-[359px]:tracking-[-0.02em] sm:text-[12px] ${now ? "font-medium text-foreground" : done ? "text-text-secondary" : "text-text-tertiary"}`}>
                          {done && <Check aria-hidden="true" size={12} strokeWidth={3} style={{ color: "#6EE7B7" }} />}
                          {now && <span className="how-live h-[6px] w-[6px] rounded-full bg-emerald-400" />}
                          {ph}
                        </span>
                      </li>
                    );
                  })}
                </ol>

                {/* Datos clave */}
                <dl className="relative mb-5 mt-5 flex flex-col gap-3 border-t border-white/10 pt-5">
                  {d.facts.map((fact) => {
                    const FIcon = fact.icon;
                    return (
                      <div key={fact.label} className="relative pl-[26px]">
                        <dt className="text-[10px] uppercase tracking-[0.08em] text-text-tertiary">
                          <FIcon aria-hidden="true" size={14} className="absolute left-0 top-[2px]" />
                          {fact.label}
                        </dt>
                        <dd className="text-[14px] leading-snug text-foreground">{fact.value}</dd>
                      </div>
                    );
                  })}
                </dl>

                {/* Privilegios */}
                {d.perks && (
                  <div className="relative mt-auto rounded-lg border border-emerald-400/30 bg-emerald-400/10 p-3">
                    <p className="mb-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.08em]" style={{ color: "#6EE7B7" }}>
                      <Gift aria-hidden="true" size={14} />
                      {t.perksTitle}
                    </p>
                    <ul className="flex flex-wrap gap-2">
                      {d.perks.map((p) => (
                        <li key={p} className="rounded-full bg-white/10 px-2 py-[2px] text-[12px] text-foreground">
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
