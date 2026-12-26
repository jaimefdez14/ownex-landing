import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Check, Clock, Compass, Rocket, Scale, Users, type LucideIcon } from "lucide-react";
import { Reveal } from "./ui/Reveal";
import { cn } from "../lib/cn";
import { CARAS } from "../assets/avatares";
import { FORMATS } from "../lib/formatNumber";
import { useCopy, useLocale } from "../i18n/locale";

/**
 * COMO FUNCIONA - WEB NUEVA, 20/12/2026.
 *
 * Sustituye al recorrido de cinco fases (`ProcessScroll`). Peticion de Fernando:
 * mas sencillo y dinamico, que el emisor entienda que en pocos pasos:
 *   1. le ayudamos a plantear la emision y a elegir el instrumento;
 *   2. coordinamos todo conforme a Derecho;
 *   3. lanzamos con el y le acompanamos;
 *   4. aportamos valor tras la emision y gestionamos a los socios.
 *
 * Animacion: una linea de progreso ligada al scroll (horizontal desde `lg`,
 * vertical en movil) enciende cada paso al alcanzarlo. Cada paso tiene una
 * miniatura que se anima al encenderse y cuenta lo que pasa en el: el
 * instrumento elegido, las partes que se coordinan, la ronda que avanza y los
 * socios que se suman. Con movimiento reducido todo aparece encendido y quieto.
 */

const ICONS: LucideIcon[] = [Compass, Scale, Rocket, Users];

const COPY = {
  es: {
    eyebrow: "Cómo funciona",
    title: "Emitir, en cuatro pasos.",
    titleMuted: "Ownex te acompaña en el proceso.",
    duration: "De principio a fin, entre 6 y 10 semanas",
    steps: [
      {
        title: "Planteamos tu emisión",
        body: "Analizamos tu caso y decidimos contigo el instrumento: acciones, deuda o una estructura híbrida.",
      },
      {
        title: "Nos ocupamos de los trámites legales",
        body: "Abogados, entidades autorizadas, registro y notaría: lo coordinamos todo por ti, conforme a la ley. Tú tratas solo con nosotros.",
      },
      {
        title: "Lanzamos contigo",
        body: "Abrimos el portal con tu marca y te acompañamos durante toda la ronda.",
      },
      {
        title: "Te damos el canal con tus socios",
        body: "Tras la emisión, tu marca se comunica con sus inversores desde su propia plataforma. Cualquier comunicación que enviemos en su nombre la aprueba antes la marca.",
      },
    ],
    instruments: ["Acciones", "Deuda", "Híbrido"],
    parties: ["Despacho", "ESI", "ERIR", "Notaría"],
    round: "Ronda abierta",
    members: "socios",
    membersSub: "Juntas, informes y ventajas",
    cta: "Ver planes",
  },
  en: {
    eyebrow: "How it works",
    title: "Issuing, in four steps.",
    titleMuted: "Ownex supports you throughout.",
    duration: "From start to finish, 6 to 10 weeks",
    steps: [
      {
        title: "We shape your issuance",
        body: "We analyse your case and choose the instrument with you: shares, debt or a hybrid structure.",
      },
      {
        title: "We handle the legal paperwork",
        body: "Lawyers, authorised entities, registry and notary: we coordinate everything for you, in line with the law. You only deal with us.",
      },
      {
        title: "We launch with you",
        body: "We open the portal under your brand and stay with you throughout the round.",
      },
      {
        title: "We give you the channel to your shareholders",
        body: "After the issuance, your brand communicates with its investors from its own platform. Anything we send on its behalf is approved by the brand first.",
      },
    ],
    instruments: ["Shares", "Debt", "Hybrid"],
    parties: ["Law firm", "ESI", "ERIR", "Notary"],
    round: "Round open",
    members: "shareholders",
    membersSub: "Meetings, reports and perks",
    cta: "See plans",
  },
};

/** Progreso del recorrido (0 a 100) ligado al scroll. */
function useTrackProgress(ref: React.RefObject<HTMLElement | null>) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setProgress(100);
      return;
    }
    const wide = window.matchMedia("(min-width: 1024px)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // Horizontal: se recorre mientras el bloque sube de 85 a 35 por ciento de la
      // pantalla. Vertical: la linea sigue a una marca situada al 60 por ciento.
      const raw = wide.matches ? (vh * 85 / 100 - r.top) / (vh / 2) : (vh * 60 / 100 - r.top) / r.height;
      setProgress(Math.round(Math.min(1, Math.max(0, raw)) * 100));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [ref]);
  return progress;
}

function StepVisual({ index, on, t }: { index: number; on: boolean; t: (typeof COPY)["es"] }): ReactNode {
  const f = FORMATS[useLocale()];
  if (index === 0) {
    return (
      <div className="flex flex-wrap gap-2">
        {t.instruments.map((label, i) => (
          <span
            key={label}
            className={cn(
              "rounded-full border px-3 py-1 text-caption transition-all duration-500",
              on && i === 0
                ? "border-emerald-400 bg-emerald-400 text-on-accent"
                : "border-border bg-background text-text-secondary",
            )}
            style={{ transitionDelay: on ? `${300 + i * 120}ms` : "0ms" }}
          >
            {label}
          </span>
        ))}
      </div>
    );
  }
  if (index === 1) {
    return (
      <ul className="grid grid-cols-2 gap-2">
        {t.parties.map((label, i) => (
          <li key={label} className="flex items-center gap-2 text-caption text-text-secondary">
            <span
              className={cn(
                "flex h-5 w-5 items-center justify-center rounded-full border transition-all duration-300",
                on ? "border-emerald-400 bg-emerald-400 text-on-accent" : "border-border text-transparent",
              )}
              style={{ transitionDelay: on ? `${250 + i * 180}ms` : "0ms" }}
            >
              <Check aria-hidden="true" size={12} strokeWidth={3} />
            </span>
            {label}
          </li>
        ))}
      </ul>
    );
  }
  if (index === 2) {
    return (
      <div>
        <div className="mb-2 flex items-center justify-between text-caption">
          <span className={cn("flex items-center gap-[7px] rounded-full px-[10px] py-[3px] font-medium transition-colors duration-500", on ? "bg-mockup-inverse text-mockup-inverse-ink" : "bg-mockup-badge text-mockup-muted")}>
            <span className={cn("h-[6px] w-[6px] rounded-full", on ? "how-live bg-mockup-inverse-accent" : "bg-mockup-dot")} />
            {t.round}
          </span>
          <span className="font-medium text-foreground tabular">{on ? "74\u00a0%" : "0\u00a0%"}</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-card-hover">
          <div
            className="h-full rounded-full bg-emerald-400 transition-[width] duration-[1600ms] ease-out"
            style={{ width: on ? "74%" : "0%", transitionDelay: on ? "250ms" : "0ms" }}
          />
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-3">
      <div className="flex shrink-0 -space-x-2">
        {[0, 1, 2, 3].map((i) => (
          <img
            key={i}
            src={CARAS[i]}
            alt=""
            width={28}
            height={28}
            loading="lazy"
            decoding="async"
            className={cn(
              "h-7 w-7 shrink-0 rounded-full border-2 border-background bg-accent-soft object-cover transition-all duration-500",
              on ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
            )}
            style={{ transitionDelay: on ? `${200 + i * 120}ms` : "0ms" }}
          />
        ))}
      </div>
      <div className="min-w-0">
        <p className="text-label text-foreground tabular">
          {f.int(on ? 1_240 : 0)} {t.members}
        </p>
        <p className="truncate text-caption text-text-tertiary">{t.membersSub}</p>
      </div>
    </div>
  );
}

export function HowItWorks() {
  const t = useCopy(COPY);
  const trackRef = useRef<HTMLOListElement>(null);
  const progress = useTrackProgress(trackRef);
  const n = t.steps.length;

  return (
    <section id="solution" aria-labelledby="solution-title" className="section-padding bg-background theme-light">
      <div className="shell">
        <div className="mb-10 max-w-[760px] sm:mb-14">
          <Reveal as="p" className="rule-grow label-caps mb-4 sm:mb-5">
            {t.eyebrow}
          </Reveal>
          <Reveal
            as="h2"
            id="solution-title"
            delay={60}
            className="text-rise display-section text-[32px] text-foreground sm:text-display md:text-display-lg"
          >
            {t.title} <span className="text-text-tertiary">{t.titleMuted}</span>
          </Reveal>
          {/* Duracion total del proceso (20/12/2026, peticion de Fernando). */}
          <Reveal delay={120} className="mt-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-accent-soft/50 px-4 py-2 text-label text-accent-ink">
              <Clock aria-hidden="true" size={16} />
              {t.duration}
            </span>
          </Reveal>
        </div>

        <ol ref={trackRef} className="relative grid grid-cols-[minmax(0,1fr)] gap-4 pl-12 lg:grid-cols-4 lg:gap-5 lg:pl-0 lg:pt-14">
          {/* Carril de la linea: vertical en movil, horizontal desde lg */}
          <span aria-hidden="true" className="absolute bottom-6 left-[19px] top-6 w-[2px] rounded-full bg-border lg:bottom-auto lg:left-6 lg:right-6 lg:top-[19px] lg:h-[2px] lg:w-auto" />
          <span
            aria-hidden="true"
            className="how-fill absolute left-[19px] top-6 w-[2px] rounded-full bg-emerald-400 lg:left-6 lg:top-[19px] lg:h-[2px]"
            style={{ "--p": progress } as React.CSSProperties}
          />

          {t.steps.map((step, i) => {
            const Icon = ICONS[i];
            const on = progress >= (i * 100 + (i === n - 1 ? 60 : 35)) / n || progress === 100;
            return (
              <li key={step.title} className="relative">
                {/* Nodo */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -left-12 top-4 flex h-10 w-10 items-center justify-center rounded-full border-2 text-label font-semibold tabular transition-colors duration-500 lg:-top-14 lg:left-1",
                    on ? "border-emerald-400 bg-emerald-400 text-on-accent" : "border-border bg-background text-text-tertiary",
                  )}
                >
                  {on && <span className="how-ping absolute inset-0 rounded-full border-2 border-emerald-400" />}
                  {i + 1}
                </span>

                <div
                  className={cn(
                    "glass-card flex h-full flex-col gap-4 p-5 transition-all duration-700 sm:p-6",
                    on ? "translate-y-0 opacity-100" : "translate-y-3 opacity-40",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-md transition-colors duration-500",
                      on ? "bg-accent-soft text-on-accent-soft" : "bg-card-hover text-text-tertiary",
                    )}
                  >
                    <Icon aria-hidden="true" size={18} strokeWidth={1.75} />
                  </span>
                  <div>
                    <h3 className="text-title text-foreground">{step.title}</h3>
                    <p className="mt-2 text-body text-text-secondary">{step.body}</p>
                  </div>
                  <div className="mt-auto border-t border-border pt-4">
                    <StepVisual index={i} on={on} t={t as (typeof COPY)["es"]} />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <Reveal className="mt-8">
          <a
            href="#pricing"
            className="inline-flex min-h-touch items-center gap-2 text-label font-medium text-accent-ink hover:text-foreground"
          >
            {t.cta}
            <ArrowRight aria-hidden="true" size={16} />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
