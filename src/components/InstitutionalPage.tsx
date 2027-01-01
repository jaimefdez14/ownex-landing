import { useEffect, useRef, useState } from "react";
import { ArrowRight, CalendarDays, Check, ChevronRight, FileText, Landmark, LayoutGrid, ListChecks, Menu, Plus, Scale, ShieldCheck, Users, X } from "lucide-react";
import { LeadForm } from "./LeadForm";
import { OwnexLogo } from "./OwnexLogo";
import { PricingSection } from "./PricingSection";
import { photo, ProductBand } from "./ProductBand";
import { LanguageSwitch } from "./LanguageSwitch";
import { useInstitutional } from "./institutionalCopy";
import { track } from "../lib/analytics";
import { ProductLink } from "./ProductLink";
import { useCopy } from "../i18n/locale";
import { BOOKING, HOME } from "../i18n/routes";
import "./institutional.css";

/**
 * Ownex Institutional, en /institutional/ y /en/institutional/. Pagina propia para
 * promotoras, SOCIMIs, desarrolladores de energia y grupos empresariales. Comparte con
 * la portada los precios, el formulario, la reserva de llamada y el pie.
 *
 * Los textos, en español e ingles, estan en institutionalCopy.ts.
 */

/* Portada: una foto por sector, con su encuadre y el velo que deja leer el texto. */
const HERO = [
  { photo: "1794818068635-565d5e66d24e", pos: "50% 0%", shade: "linear-gradient(90deg, rgba(16,36,44,.8), rgba(16,36,44,.58) 50%, transparent 85%)" },
  { photo: "1684695749267-233af13276d0", pos: "60% 50%", shade: "linear-gradient(90deg, rgba(11,31,58,.92), rgba(11,31,58,.66) 50%, rgba(11,31,58,.25))" },
  { photo: "1466611653911-95081537e5b7", pos: "50% 60%", shade: "linear-gradient(90deg, rgba(11,31,58,.72), rgba(11,31,58,.3) 60%, transparent)" },
  { photo: "1554469384-e58fac16e23a", pos: "60% 60%", shade: "linear-gradient(90deg, rgba(11,31,58,.88), rgba(11,31,58,.55) 55%, rgba(11,31,58,.2))" },
];

/* Una foto para la tarjeta de cada sector y otra, distinta, para su ejemplo. */
const SECTORS = [
  { card: "1786912091659-0814b3470e0c", photo: "1545324418-cc1a3fa10c00" },
  { card: "1586528116311-ad8dd3c8310d", photo: "1684695749267-233af13276d0" },
  { card: "1723133371535-1412bc2e412e", photo: "1509391366360-2e959784a276" },
  { card: "1497366811353-6870744d04b2", photo: "1629909613654-28e377c37b09" },
];

const TICKET = 10_000;

/**
 * Una emision de ejemplo por sector, en el orden de los textos (28/12/2026). Cifras
 * ilustrativas, con un calendario que los ingresos de cada activo pueden atender.
 * `repay` es la devolucion del capital: al vencimiento, en cuotas constantes o un
 * porcentaje fijo en cada pago desde el segundo, con el resto al vencimiento.
 */
type Case = { years: number; perYear: number; rate: number; repay: "end" | "level" | number };
const CASES: Case[] = [
  { years: 2, perYear: 4, rate: 9, repay: "end" },
  { years: 5, perYear: 2, rate: 6.8, repay: "end" },
  { years: 10, perYear: 2, rate: 7, repay: "level" },
  { years: 5, perYear: 1, rate: 10, repay: 25 },
];

/* Pagos por cada TICKET invertido. */
function schedule({ years, perYear, rate, repay }: Case) {
  const n = years * perYear;
  const r = rate / 100 / perYear;
  const instalment = (TICKET * r) / (1 - (1 + r) ** -n);
  let due = TICKET;
  return Array.from({ length: n }, (_, i) => {
    const interest = due * r;
    const capital = i === n - 1 ? due : repay === "end" ? 0 : repay === "level" ? instalment - interest : i ? (TICKET * repay) / 100 : 0;
    due -= capital;
    return { interest, capital };
  });
}

/* ── Piezas ── */

const btn = "inline-flex h-[52px] items-center gap-2 rounded-full px-7 text-[16px] font-medium transition-colors";
const h2 = "text-[34px] font-medium leading-[1.04] tracking-[-0.035em] [text-wrap:balance] sm:text-[52px]";

/* Las anclas no cambian con el idioma, asi el conmutador conserva la seccion. */
const ANCHORS = ["#regulacion", "#sectores", "#proceso", "#pricing"];

export function InstitutionalHeader() {
  const { t } = useInstitutional();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const solid = scrolled || open;
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  /* El menu del movil se cierra con Escape, al tocar fuera y al pasar a escritorio. */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!bar.current?.contains(e.target as Node)) setOpen(false);
    };
    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = () => setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    wide.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);
  const links = [...ANCHORS.map((href, i) => [href, t.nav[i]]), ["#preguntas", t.faq.title]];
  return (
    <header ref={bar} className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${solid ? "bg-white/95 text-[#0B1F3A] shadow-[0_1px_0_#dfe5ea] backdrop-blur" : "text-white"}`}>
      <div className="shell flex h-[72px] items-center justify-between gap-4">
        <a href="#hero" aria-label={t.header.home} className="inline-flex min-h-touch shrink-0 flex-col items-start justify-center gap-[5px] sm:flex-row sm:items-center sm:justify-start sm:gap-[10px]">
          <OwnexLogo className="h-[21px] w-auto" slice={solid ? "var(--slice-l)" : "var(--slice-d)"} />
          <span className="text-[13px] leading-none opacity-85 sm:text-[15px]">Institutional</span>
        </a>
        <nav aria-label={t.header.nav} className="hidden lg:block">
          <ul className="flex gap-5 xl:gap-8">
            {ANCHORS.map((href, i) => (
              <li key={href}>
                <a href={href} className="inline-flex min-h-touch items-center text-[15px] opacity-90 hover:opacity-100 hover:underline hover:underline-offset-8">{t.nav[i]}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          <LanguageSwitch className="[&_*]:!text-current [&_a]:opacity-75 [&_a:hover]:opacity-100" />
          <ProductLink to="ownex" className="hidden sm:inline-flex" />
          <button
            ref={toggle} type="button" aria-expanded={open} aria-controls="is-menu" aria-label={open ? t.header.close : t.header.open}
            onClick={() => setOpen((v) => !v)}
            className="-mr-[10px] inline-flex h-[44px] w-[44px] items-center justify-center rounded-full lg:hidden"
          >
            {open ? <X aria-hidden="true" size={24} /> : <Menu aria-hidden="true" size={24} />}
          </button>
        </div>
      </div>
      <nav id="is-menu" aria-label={t.header.nav} hidden={!open} className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-[#dfe5ea] bg-white text-[#0B1F3A] shadow-[0_24px_40px_-24px_rgba(11,31,58,.45)] lg:hidden">
        <div className="shell pb-4 pt-2">
          <ul>
            {links.map(([href, label]) => (
              <li key={href} className="border-b border-[#dfe5ea]">
                <a href={href} onClick={() => setOpen(false)} className="flex min-h-[56px] items-center justify-between text-[18px] font-medium">{label}<ChevronRight aria-hidden="true" size={18} className="text-[color:var(--data)]" /></a>
              </li>
            ))}
          </ul>
          <a
            href="#contact"
            onClick={() => { track("cta_click", { location: "institutional_header", label: t.header.cta }); setOpen(false); }}
            className="mt-5 flex h-[52px] items-center justify-center rounded-full bg-[#0B1F3A] text-[16px] font-medium text-white"
          >
            {t.header.cta}
          </a>
          <ProductLink to="ownex" wide className="mb-2 mt-3" />
        </div>
      </nav>
    </header>
  );
}

/* El sector elegido es el mismo en la portada y en la seccion de sectores. */
type SectorChoice = { on: number; onChoose: (i: number) => void };

function Hero({ on, onChoose }: SectorChoice) {
  const { t } = useInstitutional();
  return (
    <section id="hero" aria-label={t.hero.aria} className="relative flex min-h-[600px] flex-col justify-end overflow-hidden bg-[var(--mark)] pt-[112px] text-white sm:min-h-[min(92svh,860px)]">
      {HERO.map((a, i) => (
        <div key={a.photo} aria-hidden="true">
          <img src={photo(a.photo)} alt="" data-on={i === on} className="is-photo" style={{ objectPosition: a.pos }} loading={i ? "lazy" : "eager"} decoding={i ? "async" : "sync"} />
          <div className="absolute inset-0 transition-opacity duration-700" style={{ background: a.shade, opacity: i === on ? 1 : 0 }} />
        </div>
      ))}
      <div aria-hidden="true" className="absolute inset-0 bg-[#10242C]/50 sm:hidden" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#0B1F3A]/80 to-transparent" />
      <div className="shell relative pb-7">
        <h1 className="is-in max-w-[960px] text-[46px] font-medium leading-[.98] tracking-[-0.045em] [text-wrap:balance] sm:text-[72px] lg:text-[82px]">
          {t.hero.title}
        </h1>
        <p className="is-in is-in-2 mt-6 max-w-[720px] text-[17px] leading-[1.5] sm:text-[20px]">
          {t.hero.lede.split("**").map((x, i) => (i % 2 ? <strong key={i} className="font-semibold">{x}</strong> : x))}
        </p>
        <div className="is-in is-in-3 mt-8">
          <a href="#contact" onClick={() => track("cta_click", { location: "institutional_hero", label: t.header.cta })} className={`${btn} bg-white text-[#0B1F3A] hover:bg-[var(--sun)] shrink-0`}>{t.header.cta}</a>
        </div>
        <div role="group" aria-label={t.sectors.group} className="mt-9 grid grid-cols-2 gap-x-4 sm:mt-11 sm:grid-cols-4 lg:gap-x-6">
          {HERO.map((a, i) => (
            <button
              key={a.photo} type="button" aria-pressed={i === on} onClick={() => onChoose(i)}
              className={`min-h-touch border-t-2 py-3 text-left text-[15px] font-medium transition-colors sm:text-[18px] ${i === on ? "border-[color:var(--sun)]" : "border-white/40 text-white/90 hover:border-white hover:text-white"}`}
            >
              {t.sectors.items[i].name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Pantallas dibujadas con cifras de ejemplo: seis millones, 585 inversores. */
const RAISED = [0, 0.5, 1.15, 1.7, 2.35, 2.85, 3.4, 3.85, 4.3, 4.68];
const ORDERS = [["OWX-0585", 25_000, true], ["OWX-0584", 8_000, false], ["OWX-0583", 40_000, true], ["OWX-0582", 5_000, true]] as const;

function RaisedChart() {
  const { t, millones } = useInstitutional();
  const x = (i: number) => 44 + i * 40;
  const y = (m: number) => 146 - m * 21;
  const line = RAISED.map((m, i) => `${i ? "L" : "M"}${x(i)},${y(m)}`).join(" ");
  return (
    <svg viewBox="0 0 530 172" className="mt-3 w-full overflow-visible text-[17px] tabular sm:text-[11px]" fill="#5A6878">
      <defs><linearGradient id="is-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--sun)" stopOpacity=".5" /><stop offset="1" stopColor="var(--sun)" stopOpacity="0" /></linearGradient></defs>
      {[0, 2, 4, 6].map((m) => (
        <g key={m}>
          <line x1="44" x2="524" y1={y(m)} y2={y(m)} stroke={m === 6 ? "#0B1F3A" : "#E4E9ED"} strokeDasharray={m === 6 ? "4 4" : undefined} />
          <text x="34" y={y(m) + 4} textAnchor="end">{m ? millones(m) : 0}</text>
        </g>
      ))}
      <text x="524" y={y(6) - 6} textAnchor="end" fill="#0B1F3A">{t.platform.target}</text>
      <path d={`${line} V146 H44 Z`} fill="url(#is-area)" />
      <path d={line} fill="none" stroke="var(--data)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x(9)} cy={y(4.68)} r="5" fill="var(--data)" stroke="#fff" strokeWidth="2" />
      {[1, 2, 3, 4, 5, 6].map((w) => <text key={w} x={x(w * 2)} y="166" textAnchor={w === 6 ? "end" : "middle"}>{w === 1 ? `${t.platform.week} 1` : w}</text>)}
    </svg>
  );
}

function IssuerPanel() {
  const { t, miles, euros, pct } = useInstitutional();
  const p = t.platform;
  const icons = [LayoutGrid, ListChecks, Users, Landmark, FileText, CalendarDays];
  return (
    <div className="flex h-full overflow-hidden rounded-[20px] bg-white text-[#0B1F3A] shadow-[0_50px_90px_-30px_rgba(11,31,58,.5)]">
      <div className="hidden w-[164px] shrink-0 bg-[#F5F7F8] px-3 py-5 xl:block">
        <ul className="grid gap-1 text-[14px]">
          {p.menu.map((x, i) => {
            const Icon = icons[i];
            return <li key={x} className={`flex items-center gap-3 rounded-[8px] px-3 py-[9px] ${i ? "text-[#5A6878]" : "bg-white font-medium shadow-[0_1px_3px_rgba(11,31,58,.12)]"}`}><Icon aria-hidden="true" size={16} />{x}</li>;
          })}
        </ul>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[#E4E9ED] px-5 py-4 sm:px-7">
          <p className="text-[16px] font-semibold">{p.asset}<span className="block text-[13px] font-normal text-[#5A6878]">{p.kind}</span></p>
          <p className="flex items-center gap-2 rounded-full bg-[#E8F4EF] px-3 py-1 text-[13px] text-[#1C6B4E]"><i className="h-2 w-2 rounded-full bg-[#2F9E75]" />{p.open}</p>
        </div>
        <div className="px-5 pb-5 pt-5 sm:px-7">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
            <div>
              <p className="text-[13px] text-[#5A6878]">{p.subscribed}</p>
              <p className="text-[34px] font-medium leading-tight tracking-[-0.04em] tabular sm:text-[42px]">{euros(4_680_000)}</p>
            </div>
            <p className="pb-2 text-[13px] text-[#5A6878] tabular sm:text-right"><span className="block font-medium text-[#0B1F3A]">{p.of(pct(78, 0), euros(6_000_000))}</span>{p.closes}</p>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#E4E9ED]"><i className="block h-full w-[78%] rounded-full bg-[var(--data)]" /></div>
          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 tabular sm:grid-cols-4">
            {[miles(585), euros(8_000), euros(4_592_000), euros(88_000)].map((v, i) => (
              <div key={p.stats[i]} className="flex flex-col justify-between"><dt className="text-[13px] leading-snug text-[#5A6878]">{p.stats[i]}</dt><dd className="mt-1 text-[18px] font-medium tracking-[-0.02em]">{v}</dd></div>
            ))}
          </dl>
          <div className="mt-6 border-t border-[#E4E9ED] pt-4">
            <p className="text-[14px] font-medium">{p.evolution}</p>
            <RaisedChart />
          </div>
          <table className="mt-4 w-full text-left text-[13px] tabular sm:text-[14px]">
            <caption className="border-t border-[#E4E9ED] pb-2 pt-4 text-left text-[14px] font-medium">{p.orders}</caption>
            <thead>
              <tr className="text-[12px] text-[#5A6878]">
                {p.columns.map((c, i) => <th key={c} scope="col" className={`pb-2 font-normal ${i === 1 || i === 2 ? "hidden sm:table-cell" : ""} ${i === 3 ? "text-right" : ""} ${i === 4 ? "pl-5 sm:pl-8" : ""}`}>{c}</th>)}
              </tr>
            </thead>
            <tbody>
              {ORDERS.map(([id, v, paid]) => (
                <tr key={id} className="border-t border-[#E4E9ED]">
                  <td className="py-[9px]">{id}</td>
                  <td className="hidden text-[#5A6878] sm:table-cell"><Check aria-hidden="true" size={14} className="mr-1 inline text-[#2F9E75]" />{p.verified}</td>
                  <td className="hidden text-[#5A6878] sm:table-cell"><Check aria-hidden="true" size={14} className="mr-1 inline text-[#2F9E75]" />{p.signed}</td>
                  <td className="text-right font-medium">{euros(v)}</td>
                  <td className="pl-5 sm:pl-8"><span className="inline-flex items-center gap-2"><i className={`h-2 w-2 rounded-full ${paid ? "bg-[#2F9E75]" : "bg-[var(--due)]"}`} />{paid ? p.paid : p.due}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function InvestorPhone() {
  const { t, euros, centimos } = useInstitutional();
  const p = t.platform;
  /* Un semestre de una posicion de 25.000 euros al tipo del ejemplo del centro logistico, seis con ocho. */
  const gross = 850;
  const tax = gross * 0.19;
  return (
    <div className="is-tel-box">
      <div className="is-tel">
        <div className="is-tel-view text-[#0B1F3A]">
          <div className="is-tel-isle" />
          <div className="flex justify-between px-9 pt-[22px] text-[17px] font-semibold"><span>9:41</span><span aria-hidden="true" className="mt-1 h-[13px] w-[26px] rounded-[4px] border-2 border-current p-[2px]"><i className="block h-full w-4/5 rounded-[1px] bg-current" /></span></div>
          <img src={photo("1684695749267-233af13276d0", 800)} alt="" loading="lazy" className="mt-5 h-[136px] w-full object-cover" />
          <div className="px-6 pt-5">
            <p className="text-[19px] font-semibold">{p.asset}</p>
            <p className="text-[16px] text-[#5A6878]">{p.kind}</p>
            <div className="mt-4 flex items-end justify-between">
              <div>
                <p className="text-[16px] text-[#5A6878]">{p.position}</p>
                <p className="text-[42px] font-medium leading-tight tracking-[-0.04em] tabular">{euros(25_000)}</p>
              </div>
              <p className="pb-2 text-[15px] text-[#5A6878] tabular">{p.units}</p>
            </div>
            <div className="mt-4 rounded-[22px] bg-[#0B1F3A] px-6 py-5 text-white tabular">
              <p className="text-[17px] font-medium">{p.next}</p>
              <dl className="mt-3 text-[16px]">
                <div className="flex justify-between py-1"><dt className="text-white/80">{p.payment[0]}</dt><dd>{centimos(gross)}</dd></div>
                <div className="flex justify-between py-1"><dt className="text-white/80">{p.payment[1]}</dt><dd>{centimos(tax)}</dd></div>
                <div className="mt-2 flex items-baseline justify-between border-t border-white/25 pt-3"><dt>{p.payment[2]}</dt><dd className="text-[27px] font-medium tracking-[-0.03em]">{centimos(gross - tax)}</dd></div>
              </dl>
            </div>
            <ul className="mt-2 text-[17px]">
              {p.items.map((x) => (
                <li key={x} className="flex items-center justify-between border-b border-[#E4E9ED] py-[14px] last:border-0">{x}<ChevronRight aria-hidden="true" size={20} className="text-[#5A6878]" /></li>
              ))}
            </ul>
          </div>
          <div className="is-tel-home" />
        </div>
      </div>
    </div>
  );
}

/* Ownex coordina y las tres entidades cuelgan de su bloque (28/12/2026). */
function Regulation() {
  const g = useInstitutional().t.reg;
  return (
    <section id="regulacion" aria-labelledby="reg-title" className="scroll-mt-[72px] bg-[#E9EFF1] py-12 sm:py-[72px]">
      <div className="shell">
        <h2 id="reg-title" className="text-[34px] font-medium leading-[1.04] tracking-[-0.035em] [text-wrap:balance] sm:text-[52px]">{g.title} <span className="block text-[#5A6878]">{g.subtitle}</span></h2>
        <p className="mt-4 max-w-[760px] text-[16px] leading-[1.5] text-[#4F5B69]">{g.small}</p>
        <div className="mt-8 lg:mt-9 lg:grid lg:grid-cols-[minmax(0,5fr)_48px_minmax(0,7fr)]">
          <div className="flex flex-col rounded-[20px] bg-[#0B1F3A] p-6 text-white sm:p-8">
            <OwnexLogo className="h-6 w-auto text-white" slice="var(--slice-d)" />
            <h3 className="mt-6 text-[25px] font-medium leading-[1.12] tracking-[-0.03em] [text-wrap:balance] sm:text-[32px]">{g.hub}</h3>
            <ul className="mb-5 mt-6 grid flex-1 auto-rows-fr text-[16px] leading-snug">
              {g.value.map((x) => (
                <li key={x} className="flex items-center border-t border-white/15 py-3">{x}</li>
              ))}
            </ul>
            <p className="border-t border-white/15 pt-4 text-[13px] leading-[1.45] text-white/75">{g.limits}</p>
          </div>
          <svg aria-hidden="true" viewBox="0 0 56 300" preserveAspectRatio="none" className="hidden h-full w-full lg:block" fill="none" stroke="#A17C45" strokeWidth="1.5">
            {["M0 150H28V48H56", "M0 150H56", "M0 150H28V252H56"].map((d) => <path key={d} d={d} vectorEffect="non-scaling-stroke" />)}
          </svg>
          <ul className="is-branch ml-6 grid gap-3 pl-5 pt-3 lg:ml-0 lg:grid-rows-3 lg:pl-0 lg:pt-0">
            {g.entities.map((e, i) => {
              const Seal = i ? ShieldCheck : Scale;
              return (
                <li key={e.role} className="flex flex-col justify-center rounded-[16px] bg-white px-5 py-4 sm:px-6 sm:py-5">
                  <div className="flex flex-col-reverse gap-x-6 gap-y-2 xl:flex-row xl:items-baseline xl:justify-between">
                    <h3 className="text-[20px] font-medium leading-[1.15] tracking-[-0.025em]">{e.role}</h3>
                    <p className="flex shrink-0 items-center gap-[6px] text-[13px] leading-none text-[#5A6878]"><Seal aria-hidden="true" size={15} className="shrink-0 text-[color:var(--data)]" />{e.seal}</p>
                  </div>
                  <p className="mt-2 text-[15px] font-medium leading-snug">{e.name}</p>
                  <p className="mt-1 text-[14px] leading-snug text-[#4F5B69]">{e.task}</p>
                </li>
              );
            })}
          </ul>
        </div>
        <p className="mt-5 text-[13px] text-[#5A6878]">{g.laws}</p>
      </div>
    </section>
  );
}

function Sectors({ on, onChoose: choose }: SectorChoice) {
  const { t } = useInstitutional();
  const g = t.sectors;
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const n = SECTORS.length;
    const next = { ArrowRight: (on + 1) % n, ArrowDown: (on + 1) % n, ArrowLeft: (on + n - 1) % n, ArrowUp: (on + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    choose(next);
    document.getElementById(`sector-${next}`)?.focus();
  };
  return (
    <section id="sectores" aria-labelledby="sec-title" className="scroll-mt-[72px] py-12 sm:py-[72px]">
      <div className="shell">
        <h2 id="sec-title" className={`${h2} is-up max-w-[1000px]`}>{g.title} <span className="block text-[#5A6878]">{g.subtitle}</span></h2>
        <p className="mt-6 max-w-[820px] text-[19px] font-medium leading-[1.35] tracking-[-0.015em] [text-wrap:pretty] sm:text-[22px]">{g.who}</p>
        <div role="tablist" aria-label={g.group} onKeyDown={onKey} className="mt-7 grid grid-cols-2 gap-3 lg:mt-8 lg:grid-cols-4">
          {SECTORS.map((x, i) => {
            const active = i === on;
            return (
              <button
                key={x.card} id={`sector-${i}`} type="button" role="tab" aria-selected={active} aria-controls="sector-panel" tabIndex={active ? 0 : -1}
                onClick={() => choose(i)}
                className={`group relative flex min-h-[76px] flex-col justify-end overflow-hidden rounded-[16px] bg-[#0B1F3A] p-3 text-left text-white transition-shadow duration-300 sm:min-h-[124px] sm:p-4 ${active ? "shadow-[0_0_0_3px_#fff,0_0_0_6px_var(--data)]" : ""}`}
              >
                <img src={photo(x.card, 700)} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-105" />
                <span aria-hidden="true" className={`absolute inset-0 bg-gradient-to-t from-[#0B1F3A] via-[#0B1F3A]/70 to-[#0B1F3A]/10 transition-opacity duration-300 ${active ? "opacity-90" : ""}`} />
                <span className="relative text-[16px] font-medium leading-[1.1] tracking-[-0.02em] sm:text-[20px]">{g.items[i].name}</span>
                <span className="relative mt-1 hidden text-[13px] leading-snug text-white/90 sm:block sm:min-h-[36px]">{g.items[i].deals}</span>
              </button>
            );
          })}
        </div>
        <Example on={on} />
      </div>
    </section>
  );
}

function Example({ on }: { on: number }) {
  const { t, euros, centimos } = useInstitutional();
  const x = t.example;
  const c = x.cases[on];
  const { years } = CASES[on];
  const rows = schedule(CASES[on]);
  const n = rows.length;
  const pay = rows.map((r) => r.interest + r.capital);
  const last = pay[n - 1];
  /* Si el ultimo pago devuelve casi todo el capital, su barra va cortada y las demas se leen. */
  const rest = Math.max(...pay.slice(0, -1));
  const cut = last > rest * 3;
  const height = (i: number) => (cut ? (i === n - 1 ? 100 : (pay[i] / rest) * 30) : (pay[i] / Math.max(rest, last)) * 100);
  const interestShare = (i: number) => (cut && i === n - 1 ? (rows[i].interest / rest) * 30 : (rows[i].interest / pay[i]) * 100);
  const interest = rows.reduce((a, r) => a + r.interest, 0);
  return (
    <div id="sector-panel" role="tabpanel" aria-labelledby={`sector-${on}`} tabIndex={0} className="mt-4 grid overflow-hidden rounded-[24px] bg-[var(--panel)] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="relative flex min-h-[260px] flex-col justify-end overflow-hidden bg-[#0B1F3A] p-5 text-white sm:p-7 lg:row-span-2">
        {SECTORS.map((s, i) => <img key={s.photo} src={photo(s.photo, 1000)} alt="" data-on={i === on} loading="lazy" decoding="async" className="is-photo" />)}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A] via-[#0B1F3A]/80 via-60% to-[#0B1F3A]/20" />
        <div key={on} className="is-swap relative">
          <p className="text-[13px] font-medium text-[color:var(--sun)]">{x.label}</p>
          <h3 className="mt-1 text-[26px] font-medium leading-[1.05] tracking-[-0.03em] sm:text-[28px]">{c.name}</h3>
          <p className="mt-2 text-[14px] leading-snug">{c.place}</p>
          <p className="mt-3 text-[14px] leading-[1.45] text-white/90">{c.summary}</p>
        </div>
      </div>

      <dl key={`datos-${on}`} className="is-swap grid grid-cols-2 content-start gap-x-5 p-5 pb-0 sm:p-7 sm:pb-0 lg:pr-3">
        {x.facts.map((k, i) => (
          <div key={k} className="border-b border-[#0B1F3A]/15 py-2">
            <dt className="text-[12px] text-[color:var(--panel-ink)]">{(i === 2 && c.debt) || k}</dt>
            <dd className="text-[15px] font-medium leading-[1.25] [text-wrap:balance] lg:min-h-[38px]">{c.values[i]}</dd>
          </div>
        ))}
      </dl>

      <div key={`pagos-${on}`} className="is-swap p-5 pb-0 sm:p-7 sm:pb-0 lg:pl-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h4 className="text-[14px] font-medium">{x.chart(euros(TICKET))}</h4>
          <p className="flex gap-3 text-[12px] text-[color:var(--panel-ink)]">
            <span className="flex items-center gap-2"><i aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--data)]" />{x.interest}</span>
            <span className="flex items-center gap-2"><i aria-hidden="true" className="h-2 w-2 rounded-full bg-[#0B1F3A]" />{x.capital}</span>
          </p>
        </div>
        <div role="img" aria-label={x.aria(n, centimos(pay[0]), centimos(pay[n - 1]))} className="mt-8 grid h-[110px] items-end gap-1" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {rows.map((_, i) => (
            <div key={i} className="group relative flex h-full flex-col justify-end">
              <div className="relative flex flex-col overflow-visible" style={{ height: `${height(i)}%` }}>
                <span className={`pointer-events-none absolute -top-7 z-10 whitespace-nowrap rounded-[6px] bg-[#0B1F3A] px-2 py-1 text-[12px] leading-none text-white transition-opacity tabular ${i === n - 1 ? "" : i === 0 && pay[0] !== last ? "max-lg:bg-transparent max-lg:px-0 max-lg:text-[#0B1F3A] lg:opacity-0 lg:group-hover:opacity-100" : "opacity-0 group-hover:opacity-100"} ${i < n * 0.2 ? "left-0" : i >= n * 0.8 ? "right-0" : "left-1/2 -translate-x-1/2"}`}>{centimos(pay[i])}</span>
                <i className="block rounded-t-[3px] bg-[var(--data)]" style={{ height: `${interestShare(i)}%` }} />
                <i className="block flex-1 bg-[#0B1F3A]" />
                {cut && i === n - 1 && <i className="absolute -inset-x-[2px] bottom-[38%] h-[5px] -skew-y-6 bg-[var(--panel)]" />}
              </div>
            </div>
          ))}
        </div>
        <div aria-hidden="true" className="mt-1 grid border-t border-[#0B1F3A]/15 pt-1 text-center text-[12px] text-[color:var(--panel-ink)]" style={{ gridTemplateColumns: `repeat(${years}, minmax(0, 1fr))` }}>
          {Array.from({ length: years }, (_, y) => <span key={y} className="whitespace-nowrap">{years > 5 && y ? y + 1 : `${x.year} ${y + 1}`}</span>)}
        </div>
        <dl className="mt-4 flex flex-wrap items-end gap-x-8 gap-y-3 tabular">
          <div>
            <dt className="text-[12px] text-[color:var(--panel-ink)]">{x.total}</dt>
            <dd className="mt-1 text-[34px] font-medium leading-none tracking-[-0.04em]">{centimos(TICKET + interest)}</dd>
          </div>
          <div>
            <dt className="text-[12px] text-[color:var(--panel-ink)]">{x.interest}</dt>
            <dd className="mt-1 text-[20px] font-medium leading-none tracking-[-0.03em]">{centimos(interest)}</dd>
          </div>
        </dl>
      </div>

      <p className="p-5 pt-4 text-[12px] leading-[1.45] text-[color:var(--panel-ink)] sm:px-7 sm:pb-6 lg:col-span-2 lg:col-start-2 lg:min-h-[74px]">{c.note && `${c.note} `}{x.risk}</p>
    </div>
  );
}

/* La palabra del CEO, con el diseño y en el sitio de ownex.co (`FounderNote`), despues de los precios (29/12/2026). */
function Founder() {
  const { t } = useInstitutional();
  const f = t.founder;
  const booking = useCopy(BOOKING);
  const name = "Jaime Fernández Elegido";
  const who = (
    <span className="flex flex-col">
      <span className="text-[16px] font-medium">{name}</span>
      <span className="text-[14px] text-[#5A6878]">{f.role}</span>
    </span>
  );
  return (
    <section aria-labelledby="founder-title" className="bg-[var(--panel)] py-16 sm:py-24">
      <div className="shell">
        <div className="is-up mx-auto grid max-w-[980px] items-center gap-8 md:grid-cols-[200px_1fr] md:gap-16">
          <div className="hidden flex-col gap-4 md:flex">
            <img src="/team/jaime-fernandez.jpg" alt={`${name}, ${f.role}`} width={200} height={200} loading="lazy" decoding="async" className="aspect-square w-full rounded-2xl object-cover" />
            {who}
          </div>
          <div>
            <span aria-hidden="true" className="mb-1 block select-none font-serif text-[64px] leading-[0.6] text-[color:var(--data)] sm:text-[80px]">“</span>
            <blockquote id="founder-title" className="flex flex-col gap-4 text-balance text-[24px] font-medium leading-[1.2] tracking-[-0.02em] sm:text-[30px]">
              {f.lines.map((line, i) => <p key={line} className={i ? "text-[#5A6878]" : ""}>{line}</p>)}
            </blockquote>
            <div className="mt-6 flex items-center gap-3 md:hidden">
              <img src="/team/jaime-fernandez.jpg" alt="" width={48} height={48} loading="lazy" decoding="async" className="h-12 w-12 shrink-0 rounded-full object-cover" />
              {who}
            </div>
            <a href={booking} onClick={() => track("cta_click", { location: "institutional_founder", label: f.cta })} className={`${btn} mt-8 bg-[#0B1F3A] text-white hover:bg-[#1b3a63]`}>
              {f.cta}
              <ArrowRight aria-hidden="true" size={16} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function InstitutionalPage() {
  const { t } = useInstitutional();
  const home = useCopy(HOME);
  const [sector, setSector] = useState(0);
  const choose = (i: number) => {
    setSector(i);
    track("cta_click", { location: "institutional_sector", label: t.sectors.items[i].name });
  };
  return (
    <div className="is">
      <Hero on={sector} onChoose={choose} />
      <Regulation />
      <Sectors on={sector} onChoose={choose} />

      <section id="plataforma" aria-labelledby="plat-title" className="is-dusk scroll-mt-[72px] overflow-hidden py-12 sm:py-[72px]">
        <div className="shell">
          <div className="text-white">
            <h2 id="plat-title" className={`${h2} is-up`}>{t.platform.title}</h2>
            <p className="mt-6 max-w-[860px] text-[18px] leading-[1.55] [text-wrap:pretty] sm:text-[19px]">{t.platform.body}</p>
          </div>
          <div role="img" aria-label={t.platform.aria} className="mt-8 grid gap-8 lg:mt-9 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-8">
            <div className="flex min-w-0 flex-col">
              <div className="flex-1"><IssuerPanel /></div>
            </div>
            <div className="flex flex-col items-center lg:items-start">
              <InvestorPhone />
            </div>
          </div>
          <p className="mt-6 text-[13px] text-white">{t.platform.sample}</p>
        </div>
      </section>

      <section id="proceso" aria-labelledby="proc-title" className="scroll-mt-[72px] py-12 sm:py-[72px]">
        <div className="shell">
          <h2 id="proc-title" className={`${h2} is-up max-w-[1000px]`}>{t.process.title} <span className="block text-[#5A6878]">{t.process.subtitle}</span></h2>
          <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-0">
            {t.process.phases.map((p, i) => (
              <li key={p.name} className="lg:row-span-5 lg:grid lg:grid-rows-subgrid lg:pr-4">
                <span aria-hidden="true" className="block h-3 rounded-full" style={{ background: `var(--phase-${i + 1})` }} />
                <div className="mt-5">
                  <h3 className="text-[24px] font-medium tracking-[-0.03em]">{p.name}</h3>
                  <p className="text-[15px] leading-snug text-[#5A6878]">{p.time}</p>
                </div>
                <p className="mt-4 text-[17px] leading-[1.4]">{p.body}</p>
                <ul className="mt-5 space-y-3 text-[15px] leading-snug">
                  {p.ownex.map((x) => (
                    <li key={x} className="flex gap-2"><Check aria-hidden="true" size={16} strokeWidth={2.5} className="mt-[2px] shrink-0 text-[color:var(--mark)]" />{x}</li>
                  ))}
                </ul>
                <p className="mt-5 border-t border-[#0B1F3A]/10 pt-4 text-[14px] leading-snug text-[#5A6878]">{t.process.involved} {p.who}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 max-w-[900px] text-[13px] leading-relaxed text-[#5A6878]">
            {t.process.note}
          </p>
        </div>
      </section>

      <ProductBand
        tone="ownex"
        label="Ownex"
        logo={<OwnexLogo className="h-[24px] w-auto shrink-0" />}
        title={t.back.title}
        titleClass="max-w-[720px]"
        body={t.back.body}
        cta={t.back.button}
        href={home}
        image="1572611932849-7f0f116fb2f1"
        flip
        position="object-[78%_55%]"
        location="institutional_back"
      />

      {/* El mismo componente que en la portada, con los textos de Institutional. */}
      <PricingSection institutional />

      <Founder />

      <section id="contact" aria-labelledby="contact-title" className="relative scroll-mt-[72px] overflow-hidden bg-[#0B1F3A] py-12 sm:py-[72px]">
        <img src={photo("1466611653911-95081537e5b7")} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1F3A]/85 via-[#0B1F3A]/45 to-transparent" />
        <div className="absolute inset-0 bg-[#0B1F3A]/60 lg:hidden" />
        <div className="is-contact shell relative grid gap-8 items-start lg:grid-cols-2 lg:gap-x-16">
          <div className="text-white">
            <h2 id="contact-title" className={h2}>{t.contact.title}</h2>
            <p className="mt-6 max-w-[430px] text-[18px] leading-[1.5]">{t.contact.body}</p>
          </div>
          <div className="is-form rounded-[28px] bg-white p-6 sm:p-10">
            <LeadForm institutional />
          </div>
        </div>
      </section>

      <section id="preguntas" aria-labelledby="faq-title" className="scroll-mt-[72px] py-12 sm:py-[72px]">
        <div className="shell grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-16">
          <h2 id="faq-title" className={`${h2} is-up`}>{t.faq.title}</h2>
          <ul>
            {t.faq.items.map(([q, a]) => (
              <li key={q} className="border-b border-[#D5DDE4]">
                <details className="group">
                  <summary className="flex min-h-touch cursor-pointer list-none items-center justify-between gap-4 py-4 text-[18px] font-medium tracking-[-0.015em] [&::-webkit-details-marker]:hidden">
                    {q}
                    <Plus aria-hidden="true" size={22} className="shrink-0 transition-transform group-open:rotate-45 motion-reduce:transition-none" />
                  </summary>
                  <p className="max-w-[640px] pb-6 text-[16px] leading-relaxed text-[#5A6878]">{a}</p>
                </details>
              </li>
            ))}
          </ul>
          <p className="text-[13px] text-[#5A6878] lg:col-start-2">{t.faq.note}</p>
        </div>
      </section>
    </div>
  );
}
