import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { BadgeCheck, Bell, CalendarDays, Check, FileText, Gift, Landmark, Mail, PenLine, ScrollText, UserCheck } from "lucide-react";
import { Reveal } from "./ui/Reveal";
import { useCopy, type Localized } from "../i18n/locale";

/**
 * "Cómo funciona", contado con el scroll - BORRADOR 09/12/2026 (rama `borrador`).
 *
 * Sustituye a `SolutionSection` (las cinco fases en fila). En escritorio la
 * seccion mide cinco pantallas y su contenido queda fijo: al bajar, la fase activa
 * cambia y la maqueta de la derecha se transforma. La barra de abajo es el plazo
 * TOTAL (6 a 10 semanas); a proposito no hay semanas por fase, por la misma razon
 * que documentaba `SolutionSection`: el reparto real depende del despacho y del
 * registro, y no hay fuente para fecharlo.
 *
 * REDACCION: las fases se reescriben para el modelo de infraestructura. Ownex no
 * "define el importe y las condiciones": las fija la marca con su despacho y la
 * entidad autorizada. Ownex aporta la plataforma y coordina.
 *
 * Por debajo de `lg`, sin scroll fijo: cinco tarjetas apiladas, cada una con su
 * maqueta. Sin JavaScript se ve la fase 1 en escritorio y todas en movil.
 */

type Phase = { title: string; desc: string; result: string };

const phasesCopy: Localized<Phase[]> = {
  es: [
    {
      title: "Encaje",
      desc: "Analizamos la viabilidad de la emisión: instrumento, estructura y base inversora. Las condiciones las fija la empresa con su despacho y la entidad autorizada.",
      result: "Diagnóstico de encaje",
    },
    {
      title: "Estructura legal",
      desc: "Coordinamos al despacho, a la entidad autorizada y a la entidad del registro para preparar toda la documentación.",
      result: "Documentación lista",
    },
    {
      title: "Validación y registro",
      desc: "La entidad autorizada valida la información al inversor. La emisión se eleva a escritura, se inscribe y se tokeniza.",
      result: "Emisión validada e inscrita",
    },
    {
      title: "Lanzamiento del portal",
      desc: "Publicamos el portal del inversor con la marca del emisor. Cada inversor verifica su identidad, firma y paga desde su banco directamente a la cuenta de la emisión.",
      result: "Portal publicado",
    },
    {
      title: "Gestión de los socios",
      desc: "Ventajas, comunicaciones, juntas, pagos e informes, centralizados en un solo panel.",
      result: "Base de socios gestionada",
    },
  ],
  en: [
    {
      title: "Fit",
      desc: "We analyse the viability of the issuance: instrument, structure and investor base. The company sets the terms with its law firm and the authorised firm.",
      result: "Fit assessment",
    },
    {
      title: "Legal structure",
      desc: "We coordinate the law firm, the authorised firm and the registry entity to prepare all the documentation.",
      result: "Documentation ready",
    },
    {
      title: "Validation and registration",
      desc: "The authorised firm validates the investor information. The issuance is executed as a public deed, recorded and tokenised.",
      result: "Issuance validated and recorded",
    },
    {
      title: "Portal launch",
      desc: "We publish the investor portal under the issuer's brand. Each investor verifies their identity, signs and pays from their bank straight into the issuance account.",
      result: "Portal published",
    },
    {
      title: "Shareholder management",
      desc: "Benefits, communications, meetings, payments and reports, centralised in a single panel.",
      result: "A managed shareholder base",
    },
  ],
};

const COPY = {
  es: {
    eyebrow: "Cómo funciona",
    title: "De la estructuración a la emisión.",
    body: "Cinco fases, coordinadas en una sola plataforma.",
    timeline: "Plazo total",
    timelineValue: "6 a 10 semanas",
    resultLabel: "Al terminar",
    goTo: "Ir a la fase",
    // Maquetas
    fitTitle: "Diagnóstico de encaje",
    fitItems: ["Necesidad real de financiación", "Base inversora identificada", "Instrumento adecuado", "Solidez como inversión"],
    docsTitle: "Documentación de la emisión",
    docs: ["Acuerdo de emisión", "Estatutos del vehículo", "Documento de Oferta"],
    ready: "Listo",
    review: "En revisión",
    parties: ["Despacho", "Entidad autorizada", "Entidad del registro"],
    stamps: [
      { label: "Validada", by: "Entidad autorizada" },
      { label: "Escriturada", by: "Notaría" },
      { label: "Inscrita", by: "Entidad del registro" },
      { label: "Tokenizada", by: "Registro de titulares" },
    ],
    portalOpen: "Emisión abierta",
    brand: "Tu marca",
    investorSteps: ["Identidad verificada", "Firma electrónica", "Pago desde su banco"],
    toAccount: "Directo a la cuenta de tu emisión",
    feedTitle: "Actividad",
    feed: [
      "Nueva ventaja para socios: acceso anticipado",
      "Convocatoria de junta enviada",
      "Informe anual publicado",
      "Pago a socios programado",
    ],
  },
  en: {
    eyebrow: "How it works",
    title: "From structuring to issuance.",
    body: "Five phases, coordinated on a single platform.",
    timeline: "Total time",
    timelineValue: "6 to 10 weeks",
    resultLabel: "When it ends",
    goTo: "Go to phase",
    fitTitle: "Fit assessment",
    fitItems: ["A real need for funding", "An identified investor base", "The right instrument", "Soundness as an investment"],
    docsTitle: "Issuance documentation",
    docs: ["Issuance resolution", "Vehicle articles", "Offering Document"],
    ready: "Ready",
    review: "In review",
    parties: ["Law firm", "Authorised firm", "Registry entity"],
    stamps: [
      { label: "Validated", by: "Authorised firm" },
      { label: "Notarised", by: "Notary" },
      { label: "Recorded", by: "Registry entity" },
      { label: "Tokenised", by: "Register of holders" },
    ],
    portalOpen: "Issuance open",
    brand: "Your brand",
    investorSteps: ["Identity verified", "Electronic signature", "Payment from their bank"],
    toAccount: "Straight into your issuance account",
    feedTitle: "Activity",
    feed: [
      "New member benefit: early access",
      "Meeting notice sent",
      "Annual report published",
      "Member payment scheduled",
    ],
  },
};

type T = (typeof COPY)["es"];

/* ── Maquetas de cada fase ─────────────────────────────────────────────── */

function Card({ children }: { children: ReactNode }) {
  return (
    <div className="w-full rounded-lg bg-mockup-surface p-5 shadow-[0_0_0_1px_rgb(14_15_12_/_0.08),0_24px_48px_-28px_rgb(14_15_12_/_0.30)] sm:p-6">
      {children}
    </div>
  );
}

function Tick({ on = true }: { on?: boolean }) {
  return (
    <span
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
        on ? "bg-mockup-accent text-mockup-surface" : "border border-mockup-line text-transparent"
      }`}
    >
      <Check aria-hidden="true" className="h-3 w-3" strokeWidth={3} />
    </span>
  );
}

function StageVisual({ index, t, active = true }: { index: number; t: T; active?: boolean }) {
  // `stagger` escalona la entrada de cada fila cuando la fase se activa.
  const row = (_i?: number) =>
    `process-row transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${
      active ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
    }`;
  const delay = (i: number) => ({ transitionDelay: active ? `${120 + i * 90}ms` : "0ms" });

  switch (index) {
    case 0:
      return (
        <Card>
          <p className="text-mk-label text-mockup-ink">{t.fitTitle}</p>
          <ul className="mt-4 space-y-3">
            {t.fitItems.map((item, i) => (
              <li key={item} className={`${row(i)} flex items-center gap-3 rounded-sm bg-mockup-raised p-3`} style={delay(i)}>
                <Tick />
                <span className="text-mk-caption text-mockup-ink">{item}</span>
              </li>
            ))}
          </ul>
        </Card>
      );
    case 1:
      return (
        <Card>
          <p className="text-mk-label text-mockup-ink">{t.docsTitle}</p>
          <ul className="mt-4 space-y-2">
            {t.docs.map((doc, i) => (
              <li key={doc} className={`${row(i)} flex items-center gap-3 rounded-sm border border-mockup-line p-3`} style={delay(i)}>
                <FileText aria-hidden="true" className="h-4 w-4 shrink-0 text-mockup-muted" />
                <span className="flex-1 text-mk-caption text-mockup-ink">{doc}</span>
                <span
                  className={`rounded-[4px] px-2 py-[3px] text-mk-micro font-semibold ${
                    i < 2 ? "bg-mockup-accent-soft text-mockup-accent" : "bg-mockup-badge text-mockup-muted"
                  }`}
                >
                  {i < 2 ? t.ready : t.review}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            {t.parties.map((p, i) => (
              <span key={p} className={`${row(i + 3)} rounded-full bg-mockup-raised px-3 py-1 text-mk-micro text-mockup-muted`} style={delay(i + 3)}>
                {p}
              </span>
            ))}
          </div>
        </Card>
      );
    case 2:
      return (
        <Card>
          <div className="grid grid-cols-2 gap-3">
            {t.stamps.map((s, i) => {
              const Icon = [BadgeCheck, ScrollText, Landmark, Check][i];
              return (
                <div
                  key={s.label}
                  className={`${row(i)} flex flex-col items-center rounded-md border border-mockup-line px-3 py-5 text-center`}
                  style={delay(i)}
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-mockup-accent text-mockup-accent">
                    <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={2} />
                  </span>
                  <span className="mt-3 text-mk-label text-mockup-ink">{s.label}</span>
                  <span className="mt-1 text-mk-micro text-mockup-muted">{s.by}</span>
                </div>
              );
            })}
          </div>
        </Card>
      );
    case 3:
      return (
        <Card>
          <div className="flex items-center justify-between border-b border-mockup-line pb-3">
            <span className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-[4px] bg-mockup-ink text-[10px] font-semibold text-mockup-surface">
                {t.brand.charAt(0)}
              </span>
              <span className="text-mk-label text-mockup-ink">{t.brand}</span>
            </span>
            <span className="flex items-center gap-[7px] rounded-full bg-mockup-inverse px-[10px] py-[3px] text-mk-micro font-semibold text-mockup-inverse-ink">
              <span className="h-[6px] w-[6px] rounded-full bg-mockup-inverse-accent" />
              {t.portalOpen}
            </span>
          </div>
          <ol className="mt-4 space-y-2">
            {t.investorSteps.map((step, i) => {
              const Icon = [UserCheck, PenLine, Landmark][i];
              return (
                <li key={step} className={`${row(i)} flex items-center gap-3 rounded-sm bg-mockup-raised p-3`} style={delay(i)}>
                  <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-mockup-muted" />
                  <span className="flex-1 text-mk-caption text-mockup-ink">{step}</span>
                  <Tick />
                </li>
              );
            })}
          </ol>
          <p className={`${row(3)} mt-4 rounded-sm border border-dashed border-mockup-accent/50 p-3 text-center text-mk-caption font-medium text-mockup-accent`} style={delay(3)}>
            {t.toAccount}
          </p>
        </Card>
      );
    default:
      return (
        <Card>
          <p className="text-mk-label text-mockup-ink">{t.feedTitle}</p>
          <ul className="mt-4 space-y-2">
            {t.feed.map((item, i) => {
              const Icon = [Gift, CalendarDays, FileText, Bell][i];
              return (
                <li key={item} className={`${row(i)} flex items-center gap-3 rounded-sm bg-mockup-raised p-3`} style={delay(i)}>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mockup-surface text-mockup-accent">
                    <Icon aria-hidden="true" className="h-[14px] w-[14px]" />
                  </span>
                  <span className="text-mk-caption text-mockup-ink">{item}</span>
                </li>
              );
            })}
          </ul>
          <div className={`${row(4)} mt-4 flex items-center gap-2 text-mk-micro text-mockup-muted`} style={delay(4)}>
            <Mail aria-hidden="true" className="h-3 w-3" />
            <span>{t.brand}</span>
          </div>
        </Card>
      );
  }
}

/* ── Seccion ───────────────────────────────────────────────────────────── */

export function ProcessScroll() {
  const t = useCopy(COPY);
  const phases = useCopy(phasesCopy);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    let frame = 0;

    const update = () => {
      frame = 0;
      if (!desktop.matches) return;
      const rect = track.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      const progress = Math.min(1, Math.max(0, -rect.top / Math.max(1, scrollable)));
      barRef.current?.style.setProperty("--process-progress", String(progress));
      setActive(Math.min(phases.length - 1, Math.floor(progress * phases.length)));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    desktop.addEventListener("change", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      desktop.removeEventListener("change", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [phases.length]);

  // Al pulsar una fase, el scroll lleva justo al tramo que la activa.
  const goTo = useCallback(
    (i: number) => {
      const track = trackRef.current;
      if (!track) return;
      const top = track.getBoundingClientRect().top + window.scrollY;
      const scrollable = track.offsetHeight - window.innerHeight;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: top + ((i + 0.5) / phases.length) * scrollable, behavior: reduced ? "auto" : "smooth" });
    },
    [phases.length],
  );

  return (
    <section id="solution" aria-labelledby="solution-title" className="bg-background theme-light">
      {/* ── Escritorio: pista de cinco pantallas con contenido fijo ── */}
      <div ref={trackRef} className="relative hidden lg:block" style={{ height: `${phases.length * 85 + 15}vh` }}>
        <div className="sticky top-0 flex h-screen items-center pt-16">
          <div className="shell grid w-full grid-cols-[minmax(0,5fr)_minmax(0,6fr)] items-center gap-16">
            <div>
              <p className="label-caps mb-5">{t.eyebrow}</p>
              <h2 id="solution-title" className="display-section mb-5 text-foreground lg:text-[52px]">
                {t.title}
              </h2>
              <p className="mb-10 text-body-lg text-text-secondary">{t.body}</p>

              <ol className="space-y-1">
                {phases.map((phase, i) => {
                  const on = i === active;
                  return (
                    <li key={phase.title}>
                      <button
                        type="button"
                        onClick={() => goTo(i)}
                        aria-current={on ? "step" : undefined}
                        aria-label={`${t.goTo} ${i + 1}: ${phase.title}`}
                        className={`group flex w-full items-start gap-4 rounded-md px-4 py-3 text-left transition-colors duration-300 motion-reduce:transition-none ${
                          on ? "bg-mockup-raised" : "hover:bg-mockup-raised/60"
                        }`}
                      >
                        <span
                          className={`mt-[3px] text-label tabular transition-colors duration-300 ${
                            on ? "text-accent-ink" : "text-text-tertiary"
                          }`}
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0">
                          <span
                            className={`block text-title transition-colors duration-300 ${
                              on ? "text-foreground" : "text-text-tertiary group-hover:text-text-secondary"
                            }`}
                          >
                            {phase.title}
                          </span>
                          <span
                            className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out motion-reduce:transition-none ${
                              on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                            }`}
                          >
                            <span className="overflow-hidden">
                              <span className="block pt-2 text-body text-text-secondary">{phase.desc}</span>
                            </span>
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>

              <div ref={barRef} className="mt-8 px-4">
                <div className="mb-2 flex items-center justify-between text-caption text-text-tertiary">
                  <span>{t.timeline}</span>
                  <span className="font-medium text-foreground">{t.timelineValue}</span>
                </div>
                <div className="h-[3px] overflow-hidden rounded-full bg-border/60">
                  <div
                    className="h-full origin-left rounded-full bg-emerald-400"
                    style={{ transform: "scaleX(var(--process-progress, 0))" }}
                  />
                </div>
              </div>
            </div>

            {/* La maqueta: las cinco apiladas, solo la activa visible. */}
            <div className="relative h-[440px]" aria-hidden="true">
              {phases.map((phase, i) => (
                <div
                  key={phase.title}
                  className={`absolute inset-0 flex items-center transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${
                    i === active ? "opacity-100 scale-100" : "pointer-events-none opacity-0 scale-[0.97]"
                  }`}
                >
                  <StageVisual index={i} t={t} active={i === active} />
                </div>
              ))}
              <p className="absolute -bottom-10 left-0 text-caption text-text-tertiary">
                {t.resultLabel}: <span className="font-medium text-foreground">{phases[active].result}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Movil y tableta: tarjetas apiladas ── */}
      <div className="section-padding lg:hidden">
        <div className="shell">
          <Reveal as="p" className="label-caps mb-4">
            {t.eyebrow}
          </Reveal>
          <Reveal as="h2" delay={60} className="display-section mb-4 text-[32px] text-foreground sm:text-display">
            {t.title}
          </Reveal>
          <Reveal as="p" delay={120} className="mb-10 text-body text-text-secondary">
            {t.body}
          </Reveal>
          {/*
            MOVIL COMO CARRUSEL - 13/12/2026. Antes eran cinco tarjetas apiladas con
            su ilustracion (casi 3.000px de alto). Ahora es una sola tarjeta con
            selector de fase que avanza sola cada pocos segundos hasta que el
            visitante toca una fase.
          */}
          <MobilePhases phases={phases} t={t} />
          <p className="mt-10 text-caption text-text-tertiary">
            {t.timeline}: <span className="font-medium text-foreground">{t.timelineValue}</span>
          </p>
        </div>
      </div>
    </section>
  );
}


function MobilePhases({ phases, t }: { phases: Phase[]; t: T }) {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % phases.length), 4500);
    return () => window.clearInterval(id);
  }, [auto, phases.length]);
  const phase = phases[active];
  return (
    <div>
      <div role="tablist" className="mb-5 grid grid-cols-5 gap-2">
        {phases.map((p, i) => (
          <button
            key={p.title}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-label={p.title}
            onClick={() => {
              setAuto(false);
              setActive(i);
            }}
            className="flex flex-col items-start gap-2 pt-1 text-left"
          >
            <span className="relative h-[3px] w-full overflow-hidden rounded-full bg-border">
              <span
                className={`absolute inset-y-0 left-0 rounded-full bg-emerald-400 ${
                  i < active ? "w-full" : i === active ? (auto ? "phase-fill w-full" : "w-full") : "w-0"
                }`}
                key={`${active}-${auto}`}
              />
            </span>
            <span className={`text-micro tabular ${i === active ? "text-foreground" : "text-text-tertiary"}`}>
              {String(i + 1).padStart(2, "0")}
            </span>
          </button>
        ))}
      </div>
      <div key={active} className="phase-swap">
        <h3 className="mb-2 text-title text-foreground">{phase.title}</h3>
        <p className="mb-5 min-h-[72px] text-body text-text-secondary">{phase.desc}</p>
        <div aria-hidden="true">
          <StageVisual index={active} t={t} />
        </div>
      </div>
    </div>
  );
}
