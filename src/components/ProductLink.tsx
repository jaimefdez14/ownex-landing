import { ArrowUpRight } from "lucide-react";
import { OwnexLogo, OwnexMark } from "./OwnexLogo";
import { track } from "../lib/analytics";
import { useCopy } from "../i18n/locale";
import { HOME, INSTITUTIONAL } from "../i18n/routes";

const LABEL = {
  institutional: { es: "Ownex Institutional, para grandes proyectos", en: "Ownex Institutional, for large projects" },
  ownex: { es: "Ownex, para marcas con comunidad", en: "Ownex, for brands with a community" },
};

/* Sin relleno y con el borde en la tinta de la cabecera, para que no compita con «Contactar».
   El `after` amplia la zona que se toca a 44 px sin agrandar lo que se ve. */
const LINE = "relative before:pointer-events-none before:absolute before:inset-0 before:border before:border-current before:opacity-[.18] before:transition-opacity hover:before:opacity-50";
const PILL = "h-[34px] shrink-0 gap-[6px] pl-[9px] pr-[11px] before:rounded-full after:absolute after:inset-x-0 after:-inset-y-[5px]";
const WIDE = "flex h-[52px] justify-between px-4 before:rounded-[12px]";

type Props = { to: keyof typeof LABEL; className?: string; /** Version ancha, para el menu del movil. */ wide?: boolean };

/** Acceso al otro producto desde la cabecera. Ocupa el sitio del boton de contacto. */
export function ProductLink({ to, className = "", wide = false }: Props) {
  const label = useCopy(LABEL[to]);
  const href = useCopy(to === "institutional" ? INSTITUTIONAL : HOME);
  const institutional = to === "institutional";
  return (
    <a
      href={href}
      aria-label={label}
      onClick={() => track("cta_click", { location: wide ? "menu_product" : "nav_product", label: institutional ? "Ownex Institutional" : "Ownex" })}
      className={`items-center ${LINE} ${wide ? WIDE : `inline-flex ${PILL}`} ${className}`}
    >
      <span className="flex items-center gap-[7px]">
        {institutional && !wide ? <OwnexMark className="h-[20px] w-[20px]" slice="#A17C45" /> : <OwnexLogo className="h-[17px] w-auto" slice={institutional ? "#A17C45" : undefined} />}
        {institutional && <span aria-hidden="true" className="text-[13px] leading-none">Institutional</span>}
      </span>
      <ArrowUpRight aria-hidden="true" size={wide ? 16 : 13} className="opacity-60" />
    </a>
  );
}
