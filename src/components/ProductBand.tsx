import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Reveal } from "./ui/Reveal";
import { track } from "../lib/analytics";

export const photo = (id: string, w = 2000) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${Math.round(w * 0.64)}&q=75`;

const FOCUS =
  "[mask-image:linear-gradient(180deg,transparent_45%,#000_95%)] lg:[mask-image:linear-gradient(90deg,transparent_36%,#000_78%)]";

/* Un color de fondo por producto, el velo que lo funde con la foto y su boton. */
const TONES = {
  institutional: {
    base: "bg-[#0B1F3A]",
    veil: "bg-[linear-gradient(180deg,rgba(11,31,58,.92)_0%,rgba(11,31,58,.82)_55%,rgba(11,31,58,.30)_100%)] lg:bg-[linear-gradient(90deg,#0B1F3A_0%,rgba(11,31,58,.86)_36%,rgba(11,31,58,.30)_72%,rgba(11,31,58,.12)_100%)]",
    button: "text-[#0B1F3A] hover:bg-[#D8BE94]",
  },
  ownex: {
    base: "bg-[#06281F]",
    veil: "bg-[linear-gradient(180deg,rgba(6,40,31,.92)_0%,rgba(6,40,31,.82)_55%,rgba(6,40,31,.30)_100%)] lg:bg-[linear-gradient(90deg,#06281F_0%,rgba(6,40,31,.86)_36%,rgba(6,40,31,.30)_72%,rgba(6,40,31,.12)_100%)]",
    button: "text-[#06281F] hover:bg-[#A7F3D0]",
  },
};

type Props = {
  tone: keyof typeof TONES;
  label: string;
  logo: ReactNode;
  title: string;
  titleClass?: string;
  body: string;
  cta: string;
  href: string;
  image: string;
  /** Voltea la foto para que lo reconocible quede a la derecha. */
  flip?: boolean;
  /** Encuadre de la foto, como clase `object-[…]`. */
  position: string;
  location: string;
};

/**
 * Franja que lleva de un producto al otro: de ownex.co a Institutional y al reves. La
 * foto va desenfocada bajo el texto y cada vez mas nitida hacia la derecha (hacia abajo
 * en el movil).
 */
export function ProductBand({ tone, label, logo, title, titleClass = "", body, cta, href, image, flip = false, position, location }: Props) {
  const c = TONES[tone];
  const src = (w: number) => photo(image, w) + (flip ? "&flip=h" : "");
  return (
    <section aria-label={label} className={`group relative isolate overflow-hidden text-white ${c.base}`}>
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <img src={src(200)} alt="" loading="lazy" decoding="async" className={`absolute inset-0 h-full w-full scale-125 object-cover opacity-80 blur-2xl ${position}`} />
        <div className={`absolute inset-0 ${FOCUS}`}>
          <img src={src(1600)} alt="" loading="lazy" decoding="async" className={`h-full w-full object-cover transition-transform duration-[1400ms] ease-out motion-safe:group-hover:scale-[1.04] ${position}`} />
        </div>
        <div className={`absolute inset-0 ${c.veil}`} />
      </div>
      <div className="shell flex flex-col gap-8 py-12 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:py-14">
        <Reveal className="min-w-0">
          <div role="img" aria-label={label} className="flex items-center gap-[11px]">{logo}</div>
          <h2 className={`mt-5 text-[28px] font-medium leading-[1.12] tracking-[-0.025em] [text-wrap:balance] sm:text-[32px] ${titleClass}`}>{title}</h2>
          <p className="mt-3 max-w-[640px] text-[16px] leading-[1.55] text-white/85 [text-wrap:pretty]">{body}</p>
        </Reveal>
        <Reveal delay={80} className="shrink-0">
          <a
            href={href}
            onClick={() => track("cta_click", { location, label: cta })}
            className={`inline-flex h-[48px] items-center gap-2 rounded-full bg-white px-6 text-[15.5px] font-medium transition-colors ${c.button}`}
          >
            {cta}
            <ArrowRight aria-hidden="true" size={16} />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
