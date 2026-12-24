import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useCopy } from "../i18n/locale";
import { cn } from "../lib/cn";

/**
 * ACCIONES, DEUDA E INSTRUMENTOS HIBRIDOS - 24/12/2026, version A2 elegida por Jaime.
 *
 * Cierra la portada. Cada tarjeta ensena que recibe el inversor en cada caso: un
 * titulo a su nombre, un calendario de pagos o una remuneracion que depende de un
 * objetivo. Sustituye a las tres fichas con icono del 13/12.
 *
 * Reglas:
 * - El titulo va pequeno a proposito. El bloque sigue dentro de la portada y no
 *   compite con el titular principal (Jaime, 24/12).
 * - Los dibujos son decorativos (`aria-hidden`): el texto de al lado lo dice todo.
 * - Se sirve en su estado final. El de partida solo lo pone el JavaScript, y solo
 *   si el bloque aun no se ve, asi que sin JavaScript o con movimiento reducido
 *   no falta nada.
 *
 * Estilos en `index.css`, bloque "FORMAS DE FINANCIARSE".
 */

const COPY = {
  es: {
    title: "Tú decides cómo financiarte.",
    subtitle: "Acciones, deuda o una estructura a medida.",
    options: [
      { label: "Acciones", title: "Socios con plenos derechos económicos", desc: "Acciones emitidas conforme a la Ley\u00a06/2023 en España e inscritas a nombre de cada titular." },
      { label: "Deuda", title: "Financiación sin ceder capital", desc: "Préstamos u obligaciones con una rentabilidad fija para el inversor." },
      { label: "Instrumentos híbridos", title: "Estructuras a medida", desc: "Remuneración variable según los objetivos que se fijen." },
    ],
    share: { company: "Tu empresa, S.A.", initials: "TE", amount: "40 acciones", holder: "Titular", entry: "Inscripción", entryValue: "En el registro" },
    debt: { year: "Año", interest: "Interés fijo", last: "Interés y devolución" },
    hybrid: { caption: "Resultado frente al objetivo", above: "Por encima", below: "Por debajo", target: "del objetivo", pay: "Remuneración", up: "Sube", down: "Baja" },
  },
  en: {
    title: "You decide how to raise.",
    subtitle: "Equity, debt or a tailored structure.",
    options: [
      { label: "Equity", title: "Shareholders with full economic rights", desc: "Shares issued under Spain's Law\u00a06/2023 and recorded in each holder's name." },
      { label: "Debt", title: "Funding without giving up equity", desc: "Loans or bonds with a fixed return for the investor." },
      { label: "Hybrid instruments", title: "Tailored structures", desc: "Variable returns linked to the goals you set." },
    ],
    share: { company: "Your company, S.A.", initials: "YC", amount: "40 shares", holder: "Holder", entry: "Entry", entryValue: "On the register" },
    debt: { year: "Year", interest: "Fixed interest", last: "Interest and principal" },
    hybrid: { caption: "Result against target", above: "Above", below: "Below", target: "target", pay: "Return", up: "Goes up", down: "Goes down" },
  },
};

type Copy = (typeof COPY)["es"];

function Check() {
  return (
    <svg viewBox="0 0 16 16" className="fund-ok">
      <circle cx="8" cy="8" r="8" fill="currentColor" />
      <path d="M5 8l2 2 4-4" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ShareFigure({ c }: { c: Copy["share"] }) {
  return (
    <div className="fund-obj fund-share">
      <span className="fund-sheet fund-sheet-2" />
      <span className="fund-sheet fund-sheet-1" />
      <div className="fund-paper">
        <div className="fund-row">
          <span>{c.company}</span>
          <b className="fund-mark">{c.initials}</b>
        </div>
        <b className="fund-amount">{c.amount}</b>
        <div className="fund-row fund-line">
          <span>{c.holder}</span>
          <em>Lucía Martín</em>
        </div>
        <div className="fund-row">
          <span>{c.entry}</span>
          <em className="fund-green">
            <Check />
            {c.entryValue}
          </em>
        </div>
      </div>
    </div>
  );
}

function DebtFigure({ c }: { c: Copy["debt"] }) {
  return (
    <div className="fund-obj fund-paper fund-calendar">
      {[1, 2, 3, 4, 5].map((year) => (
        <div key={year} className="fund-year">
          <span>
            {c.year} {year}
          </span>
          <em className={cn(year === 5 && "fund-green")}>{year === 5 ? c.last : c.interest}</em>
          {year < 3 ? <Check /> : <i className="fund-pending" />}
        </div>
      ))}
    </div>
  );
}

/* Medidor: 31 marcas en semicirculo. La del centro es el objetivo. */
const TICKS = Array.from({ length: 31 }, (_, i) => {
  const angle = ((i * 6 - 180) * Math.PI) / 180;
  const target = i === 15;
  const at = (radius: number) => ({
    x: (120 + radius * Math.cos(angle)).toFixed(2),
    y: (122 + radius * Math.sin(angle)).toFixed(2),
  });
  return { i, target, from: at(80), to: at(target ? 112 : 104) };
});

function HybridFigure({ c, above }: { c: Copy["hybrid"]; above: boolean }) {
  const reached = above ? 21 : 8;
  return (
    <div className="fund-obj fund-paper fund-dial">
      <span>{c.caption}</span>
      <svg viewBox="0 0 240 132">
        {TICKS.map(({ i, target, from, to }) => (
          <line
            key={i}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            strokeWidth={target ? 3 : 4}
            strokeLinecap="round"
            className={cn("fund-tick", target ? "fund-tick-target" : i <= reached && "fund-tick-on")}
            style={{ "--k": i } as CSSProperties}
          />
        ))}
        <text x="120" y="98" textAnchor="middle" fontSize="19" fontWeight="500" className="fund-dial-value">
          {above ? c.above : c.below}
        </text>
        <text x="120" y="118" textAnchor="middle" fontSize="13" className="fund-dial-note">
          {c.target}
        </text>
      </svg>
      <div className="fund-row fund-line">
        <span>{c.pay}</span>
        <em className="fund-green">{above ? c.up : c.down}</em>
      </div>
    </div>
  );
}

export function FundingOptions({ className }: { className?: string }) {
  const t = useCopy(COPY);
  const ref = useRef<HTMLDivElement>(null);
  /* `idle` es lo que se sirve: todo a la vista, sin transiciones. */
  const [stage, setStage] = useState<"idle" | "before" | "play">("idle");
  const [above, setAbove] = useState(true);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    if (node.getBoundingClientRect().top > window.innerHeight) setStage("before");
    const enter = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        enter.disconnect();
        setStage((current) => (current === "before" ? "play" : current));
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    enter.observe(node);

    /* El medidor baja y vuelve a subir una vez cada vez que su tarjeta entra en
       pantalla, y se para arriba. No se mueve sin fin. */
    let timers: number[] = [];
    const dial = node.querySelector(".fund-dial");
    const swing = new IntersectionObserver(
      ([entry]) => {
        timers.forEach(window.clearTimeout);
        timers = [];
        setAbove(true);
        if (!entry.isIntersecting) return;
        timers = [window.setTimeout(() => setAbove(false), 1600), window.setTimeout(() => setAbove(true), 4200)];
      },
      { threshold: 1 },
    );
    if (dial) swing.observe(dial);

    return () => {
      enter.disconnect();
      swing.disconnect();
      timers.forEach(window.clearTimeout);
    };
  }, []);

  const figures: ReactNode[] = [
    <ShareFigure key="share" c={t.share} />,
    <DebtFigure key="debt" c={t.debt} />,
    <HybridFigure key="hybrid" c={t.hybrid} above={above} />,
  ];

  return (
    <div ref={ref} data-stage={stage} className={cn("fund", className)}>
      <h2 id="funding-title" className="fund-title">
        {t.title}
      </h2>
      <p className="fund-subtitle">{t.subtitle}</p>
      <ul aria-labelledby="funding-title" className="fund-grid">
        {t.options.map((option, i) => (
          <li key={option.label} className="fund-card">
            <div aria-hidden="true" className="fund-figure">
              {figures[i]}
            </div>
            <div className="fund-text">
              <h3>{option.label}</h3>
              <p className="fund-lead">{option.title}</p>
              <p className="fund-desc">{option.desc}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
