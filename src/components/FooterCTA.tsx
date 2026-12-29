import { LeadForm } from "./LeadForm";
import { LanguageSwitch } from "./LanguageSwitch";
import { clearConsent } from "../lib/consent";
import { hasConsentedAnalytics } from "../lib/env";
import { Reveal } from "./ui/Reveal";
import { useCopy, type Localized } from "../i18n/locale";
import { CALCULATOR, HOME, INSTITUTIONAL, LEGAL, RESOURCES_HUB } from "../i18n/routes";
import { usePage } from "../lib/page";
import { OwnexLogo } from "./OwnexLogo";

/* El hub, con su URL real: es la unica via por la que el buscador llega a los
   diez articulos desde la portada, y cada idioma enlaza el suyo. */
const navLinks: Localized<{ href: string; label: string }[]> = {
  es: [
    { href: "#legal", label: "Regulación" },
    { href: "#how", label: "Cómo funciona" },
    { href: "#platform", label: "Casos" },
    { href: "#pricing", label: "Planes" },
    { href: "#faq", label: "Preguntas" },
    { href: RESOURCES_HUB.es, label: "Recursos" },
    { href: CALCULATOR.es, label: "Calculadora de costes de emisión" },
    { href: INSTITUTIONAL.es, label: "Ownex Institutional" },
  ],
  en: [
    { href: "#legal", label: "Regulation" },
    { href: "#how", label: "How it works" },
    { href: "#platform", label: "Cases" },
    { href: "#pricing", label: "Plans" },
    { href: "#faq", label: "FAQ" },
    { href: RESOURCES_HUB.en, label: "Resources" },
    { href: CALCULATOR.en, label: "Issuance cost calculator" },
    { href: INSTITUTIONAL.en, label: "Ownex Institutional" },
  ],
};

/* Institutional enlaza a sus propias secciones. */
const instLinks: Localized<{ href: string; label: string }[]> = {
  es: [
    { href: "#regulacion", label: "Regulación" },
    { href: "#sectores", label: "Sectores" },
    { href: "#proceso", label: "Proceso" },
    { href: "#pricing", label: "Precio" },
    { href: "#preguntas", label: "Preguntas frecuentes" },
  ],
  en: [
    { href: "#regulacion", label: "Regulation" },
    { href: "#sectores", label: "Sectors" },
    { href: "#proceso", label: "Process" },
    { href: "#pricing", label: "Pricing" },
    { href: "#preguntas", label: "FAQ" },
  ],
};

const COPY = {
  es: {
    eyebrow: "Contacto",
    titleA: "Hablemos.",
    titleB: "Nosotros nos encargamos del resto.",
    body: "Déjanos tus datos y te escribimos. Al enviarlos también puedes agendar una llamada.",
    home: "Ownex, ir al inicio",
    sections: "Secciones del sitio",
    legal: "Información legal",
    contact: "Contactar",
    cookies: "Preferencias de cookies",
    disclaimer:
      "Ownex es un software de Ownex Solutions, S.L. No presta servicios de inversión ni asesoramiento jurídico o financiero, no busca ni coloca inversores, no custodia valores ni fondos y no es ESI, EAF, ERIR, entidad de crédito ni plataforma de financiación participativa. Las funciones reguladas las ejercen las entidades autorizadas que intervienen en cada emisión. Esta web es informativa y no constituye una oferta de valores ni una recomendación de inversión.",
    rights: "© 2026 Ownex Solutions, S.L.",
    legalLabels: {
      notice: "Aviso legal",
      privacy: "Política de privacidad",
      cookies: "Política de cookies",
    },
  },
  en: {
    eyebrow: "Contact",
    titleA: "Let's talk.",
    titleB: "We'll take care of the rest.",
    body: "Leave us your details and we'll write to you. Once they are sent, you can also schedule a call.",
    home: "Ownex, back to the top",
    sections: "Site sections",
    legal: "Legal information",
    contact: "Contact us",
    cookies: "Cookie preferences",
    /*
      El aviso de que la web no es una oferta de valores es obligatorio en Espana y
      aqui se traduce sin suavizarlo: los tres terminos que niega (oferta de valores,
      asesoramiento financiero, recomendacion de inversion) son categorias juridicas,
      no adjetivos, asi que se nombran una a una igual que en espanol.
    */
    disclaimer:
      "Ownex is software by Ownex Solutions, S.L. It does not provide investment services or legal or financial advice, does not seek or place investors, does not hold securities or funds in custody, and is not an investment firm (ESI), a financial advisory firm (EAF), a registration entity (ERIR), a credit institution or a crowdfunding platform. Regulated functions are carried out by the authorised entities involved in each issuance. This website is for information only and is not an offer of securities or an investment recommendation.",
    rights: "© 2026 Ownex Solutions, S.L.",
    legalLabels: {
      notice: "Legal notice",
      privacy: "Privacy policy",
      cookies: "Cookie policy",
    },
  },
};

/**
 * CTA final y pie.
 *
 * El pie del original solo tenia las anclas de seccion y la linea de copyright. Aqui
 * se le anaden los tres textos legales y el aviso de que la web no constituye una
 * oferta de valores: en Espana son obligatorios, y esta es una pagina que describe
 * operaciones sobre valores.
 */
/**
 * CONTACTO - 20/12/2026. Va justo despues de los planes (peticion de Fernando:
 * quien acaba de ver precios debe poder pedir presupuesto ahi mismo). Antes vivia
 * dentro del pie; el pie queda solo con enlaces y avisos legales.
 */
export function ContactSection() {
  const t = useCopy(COPY);
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="section-padding spotlight bg-background theme-dark"
    >
      <div className="shell">
        <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16 lg:has-[iframe]:grid-cols-1">
          <div>
            <Reveal as="p" className="rule-grow label-caps mb-5">
              {t.eyebrow}
            </Reveal>

            <Reveal
              as="h2"
              id="contact-title"
              delay={80}
              className="text-rise display-section mb-8 text-[32px] text-foreground sm:text-display md:text-display-lg lg:text-[64px]"
            >
              {t.titleA}{" "}
              <span className="text-text-tertiary">{t.titleB}</span>
            </Reveal>

            <Reveal as="p" delay={140} className="mb-4 max-w-md text-body-lg text-text-secondary">
              {t.body}
            </Reveal>
          </div>

          {/*
            El cierre es oscuro, pero el formulario va en tarjeta clara
            (`brand/BRAND.md` §9.1, regla 2): la seccion conserva el peso del
            cierre y los campos conservan la usabilidad del claro, que es donde
            un formulario se rellena sin friccion. `theme-light` basta - los
            campos, los rotulos y el boton resuelven solos contra ese tema.
          */}
          <Reveal delay={150} className="theme-light">
            <LeadForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function FooterCTA() {
  const t = useCopy(COPY);
  const page = usePage();
  const home = useCopy(HOME);
  /* En las paginas sueltas (calculadora y reserva) las anclas de la landing no existen: se
     enlazan con su ruta delante para volver a la portada. */
  const prefix = page === "home" ? "" : home;
  const inst = page === "institutional";
  const ownLinks = useCopy(instLinks);
  const homeLinks = useCopy(navLinks).map((l) => (l.href.startsWith("#") ? { ...l, href: prefix + l.href } : l));
  const links = inst ? ownLinks : homeLinks;
  const legalPaths = useCopy(LEGAL);

  const legalLinks = [
    { href: legalPaths.notice, label: t.legalLabels.notice },
    { href: legalPaths.privacy, label: t.legalLabels.privacy },
    { href: legalPaths.cookies, label: t.legalLabels.cookies },
  ];

  return (
    <footer>

      <div className="bg-background theme-dark">
        <div className="shell py-12">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="flex items-center gap-4">
              <a href={page === "home" || inst ? "#hero" : home} className="inline-flex min-h-touch items-center" aria-label={t.home}>
                <OwnexLogo className="h-[20px] w-auto text-foreground" slice={inst ? "var(--slice-d)" : undefined} />
                {inst ? <span className="ml-[10px] text-[15px] leading-none text-foreground opacity-85">Institutional</span> : null}
              </a>

              {/*
                El conmutador va TAMBIEN en el pie, y no es redundante con el de la
                barra: quien llega al final de la pagina en el idioma equivocado ya ha
                leido todo lo que iba a leer, y ahi el sitio natural para cambiarlo es
                donde estan el resto de enlaces de servicio.
              */}
              <LanguageSwitch />
            </div>

            {/*
              `px-1 -mx-1` en los enlaces del pie: mismo hueco a la vista, 8px mas
              de zona pulsable. "FAQ" se quedaba en 23px de ancho y no llegaba al
              minimo de 24x24 de la WCAG 2.2 (§2.5.8). Mismo arreglo que en la
              barra de navegacion.
            */}
            <nav aria-label={t.sections}>
              <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
                {links.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="inline-flex min-h-touch items-center px-1 -mx-1 text-caption text-text-tertiary transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href="#contact"
                    className="inline-flex min-h-touch items-center px-1 -mx-1 text-caption text-accent-ink transition-colors hover:text-emerald-300"
                  >
                    {t.contact}
                  </a>
                </li>
              </ul>
            </nav>
          </div>

          <div className="mt-8 space-y-4 border-t border-border pt-8">
            <nav aria-label={t.legal}>
              <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 md:justify-start">
                {legalLinks.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="inline-flex min-h-touch items-center px-1 -mx-1 text-caption text-text-tertiary transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}

                {/*
                  LA VIA PARA CAMBIAR DE IDEA - 02/09/2026.

                  El consentimiento de analitica no vale de nada si solo se puede
                  dar una vez y no retirar: el art. 7.3 del RGPD exige que
                  retirarlo sea tan facil como darlo. Esto borra la decision
                  guardada y vuelve a abrir el banner, con sus dos botones.

                  Es un boton y no un enlace porque no lleva a ninguna parte:
                  actua sobre el estado de esta misma pagina. Y lleva `js-only`
                  porque sin JavaScript no hay banner que reabrir ni analitica
                  que consentir, asi que el control sobraria.
                */}
                {/* Sin clave de analitica no hay banner, asi que tampoco hay
                    preferencia que revisar. Mismo criterio que `ConsentBanner`. */}
                {hasConsentedAnalytics ? (
                <li>
                  <button
                    type="button"
                    onClick={clearConsent}
                    className="js-only inline-flex min-h-touch items-center px-1 -mx-1 text-caption text-text-tertiary transition-colors hover:text-foreground"
                  >
                    {t.cookies}
                  </button>
                </li>
                ) : null}
              </ul>
            </nav>

            {/* TODO(jaime): redaccion pendiente de validar con el despacho. */}
            <p className="max-w-[960px] text-caption text-text-tertiary">
              {t.disclaimer} <span className="whitespace-nowrap">{t.rights}</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
