import { ArrowLeft } from "lucide-react";
import { ButtonLink } from "./ui/Button";
import { LanguageSwitch } from "./LanguageSwitch";
import { useCopy } from "../i18n/locale";
import { HOME } from "../i18n/routes";
import { usePage } from "../lib/page";
import { track } from "../lib/analytics";
import { OwnexLogo } from "./OwnexLogo";

/**
 * Cabecera de las paginas sueltas, calculadora (21/12/2026) y reserva (26/12/2026). Sin el menu de la
 * landing, cuyas anclas aqui no existen: logotipo, vuelta a la web, idioma y
 * contacto, que en la de reserva sobra.
 */
const COPY = {
  es: { back: "Volver a la web", contact: "Contactar", home: "Ownex, inicio" },
  en: { back: "Back to the website", contact: "Contact us", home: "Ownex, home" },
};

export function CalculatorHeader() {
  const t = useCopy(COPY);
  const home = useCopy(HOME);
  const page = usePage();
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur">
      <div className="shell flex h-16 items-center justify-between gap-2 sm:gap-4">
        <a href={home} aria-label={t.home} className="inline-flex min-h-touch items-center text-label text-foreground">
          <OwnexLogo className="h-[22px] w-auto" />
        </a>
        <div className="flex items-center gap-1 sm:gap-4">
          <a
            href={home}
            className="hidden min-h-touch items-center gap-2 px-2 text-caption text-text-secondary hover:text-foreground sm:inline-flex"
          >
            <ArrowLeft aria-hidden="true" size={14} />
            {t.back}
          </a>
          <LanguageSwitch />
          {page === "booking" ? null : (
          <ButtonLink
            href="#contact"
            variant="secondary"
            size="sm"
            className="max-[359px]:px-3"
            onClick={() => track("cta_click", { location: "calculator_header", label: t.contact })}
          >
            {t.contact}
          </ButtonLink>
          )}
        </div>
      </div>
    </header>
  );
}
