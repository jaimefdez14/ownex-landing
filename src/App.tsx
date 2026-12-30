import { useEffect } from "react";
import { Navbar } from "./components/Navbar";
import { ScrollProgress } from "./components/ScrollProgress";
import { HeroSection } from "./components/HeroSection";
import { HowItWorks } from "./components/HowItWorks";
import { BrandCases } from "./components/BrandCases";
import { LiveDeals } from "./components/LiveDeals";
import { EcosystemSection } from "./components/EcosystemSection";
import { FAQSection } from "./components/FAQSection";
import { LegalStrip } from "./components/LegalStrip";
import { CostBreakdown } from "./components/CostBreakdown";
import { PricingSection } from "./components/PricingSection";
import { ResourcesSection } from "./components/ResourcesSection";
import { RequestModal } from "./components/RequestModal";
import { ContactSection, FooterCTA } from "./components/FooterCTA";
import { FounderNote } from "./components/FounderNote";
import { MobileCtaBar } from "./components/MobileCtaBar";
import { ConsentBanner } from "./components/ConsentBanner";
import { TeamNotice } from "./components/TeamNotice";
import { JsonLd } from "./components/JsonLd";
import { Analytics } from "@vercel/analytics/react";
import { useHashLanding } from "./lib/useHashLanding";
import { useReveal } from "./lib/useReveal";
import { useSectionView } from "./lib/useSectionView";
import { useSpotlight } from "./lib/useSpotlight";
import { initAnalytics, track, sourceProperties } from "./lib/analytics";
import { isTeamDevice } from "./lib/teamDevice";
import { LocaleProvider, useCopy, type Locale } from "./i18n/locale";
import { PageProvider, usePage, type PageKind } from "./lib/page";
import { BookingPage } from "./components/BookingPage";
import { CalculatorHeader } from "./components/CalculatorHeader";
import { InstitutionalHeader, InstitutionalPage } from "./components/InstitutionalPage";
import { InstitutionalTeaser } from "./components/InstitutionalTeaser";

/**
 * La pagina entera, en el idioma que dicte la URL (ver `i18n/locale.tsx`). El
 * proveedor va por fuera de todo lo demas para que cualquier componente pueda leer
 * el idioma sin recibirlo por props.
 */
export function App({ locale, page = "home" }: { locale: Locale; page?: PageKind }) {
  return (
    <LocaleProvider locale={locale}>
      <PageProvider page={page}>
        <Page />
      </PageProvider>
    </LocaleProvider>
  );
}

const SKIP = { es: "Saltar al contenido", en: "Skip to content" };

function Page() {
  const skip = useCopy(SKIP);
  const page = usePage();
  useReveal();
  useSectionView();
  useSpotlight();
  useHashLanding();

  /*
    `initAnalytics` ya no arranca nada por si mismo: lee el consentimiento y se
    queda escuchando (ver `lib/analytics.ts`). Si no hay un si guardado, esta
    llamada no dispara una sola peticion de red, y `track` descarta el evento en
    lugar de encolarlo. En cuanto alguien acepta en el banner, PostHog se carga y
    manda su propia `$pageview`, que es la que sostiene el calculo de duracion;
    `landing_view` se conserva porque lleva los parametros de campana, que el
    `$pageview` automatico no adjunta.
  */
  useEffect(() => {
    initAnalytics();
    track("landing_view", sourceProperties());
  }, []);

  return (
    <div className={page === "institutional" ? "inst-vars contents" : "contents"}>
      {/*
        El salto va a `#main`, no a `#hero`. El rotulo dice "Saltar al contenido"
        y `<main>` ES el contenido: `#hero` es solo su primera seccion, asi que
        saltar ahi dejaba fuera del salto el propio landmark. `tabIndex={-1}` en
        el destino es lo que hace que el foco aterrice de verdad ahi y el
        siguiente tabulador siga desde el contenido y no desde la barra otra vez.
      */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-6 focus:top-6 focus:z-[60] focus:inline-flex focus:min-h-touch focus:items-center focus:rounded-md focus:bg-emerald-400 focus:px-6 focus:text-label focus:text-on-accent"
      >
        {skip}
      </a>

      {page === "institutional" ? (
        <InstitutionalHeader />
      ) : page !== "home" ? (
        <CalculatorHeader />
      ) : (
        <>
          <ScrollProgress />
          <Navbar />
        </>
      )}

      <main id="main" tabIndex={-1} className="outline-none">
        {/*
          WEB NUEVA - estructura acordada el 13/12/2026 (doc del proyecto
          "estructura-web-ownex.md"). Los <div> con id son las anclas del menu:

            portada + franja legal             (#value)
            Como funciona: rol y proceso       (#how)
            Regulacion: estructura juridica    (#legal)
            Plataforma: portal y casos         (#platform)
            Planes: precios y calculadora      (#pricing)
            Recursos: preguntas y guias        (#resources)

          El formulario se abre en ventana desde cualquier enlace a #contact
          (ver RequestModal). Fuera del recorrido, sin borrar: el desajuste, la
          tesis, las cifras, el marco de producto y la calculadora de capital.
        */}
        {page === "institutional" ? (
          <InstitutionalPage />
        ) : page === "booking" ? (
          <BookingPage />
        ) : page === "calculator" ? (
          /* Pagina suelta para prospects (21/12/2026): solo la calculadora de costes. */
          <>
            <PricingSection standalone />
            {/* 27/12/2026: cada partida explicada en texto, debajo de la cifra. */}
            <CostBreakdown />
          </>
        ) : (
        <>
        <div id="value">
          <HeroSection />
        </div>
        {/* 20/12/2026: la franja legal y "Estructura jurídica" se fusionan en un solo
            apartado, aqui, justo debajo de la portada. El menu "Regulación" lleva a el. */}
        <div id="legal">
          <LegalStrip />
        </div>
        <div id="how">
          <EcosystemSection />
          <HowItWorks />
        </div>
        <div id="platform">
          <LiveDeals />
          <BrandCases />
        </div>
        <InstitutionalTeaser />
        <PricingSection />
        <FounderNote />
        <ContactSection />
        <div id="resources">
          <FAQSection />
          <ResourcesSection />
        </div>
        </>
        )}
      </main>

      <FooterCTA />
      {/* Institutional lleva a su propio formulario, sin ventana. */}
      {page === "booking" ? null : page === "institutional" ? (
        <MobileCtaBar institutional />
      ) : (
        <>
          <MobileCtaBar />
          <RequestModal />
        </>
      )}
      <ConsentBanner />
      <TeamNotice />
      <JsonLd />
      {/*
        ANALITICA DE VERCEL - va FUERA del consentimiento, a proposito.

        Por que existe teniendo PostHog: PostHog no arranca hasta que alguien
        contesta al banner, y de quien rechaza solo cuenta la visita, asi que
        quien no contesta no se cuenta en ninguna parte. Esto da el recuento base de visitas y navegaciones de
        TODO el mundo, que es justo lo que faltaba. No sustituye a PostHog: no
        graba recorrido, no lleva parametros de campana propios y no sabe nada
        de embudos.

        Por que no pasa por el banner: no instala ninguna cookie ni escribe en
        el almacenamiento del navegador - comprobado sobre el script servido, no
        sobre la documentacion. El banner promete que "si no aceptas, no se
        instala ninguna", y eso sigue siendo cierto palabra por palabra.

        DONDE ESTA EL LIMITE, para que quede escrito: la defensa de arriba se
        apoya en que esto es agregado y sin cookies. Si algun dia se le anade
        `track()` con propiedades de una persona, o se sube a un plan que
        identifique visitantes, deja de valer y hay que meterlo bajo el
        consentimiento como PostHog. Ver `lib/consent.ts`.

        En los dispositivos del equipo no se monta, asi que ni se descarga el script
        (ver `lib/teamDevice.ts`). No pinta nada, y la hidratacion no se entera.
      */}
      {isTeamDevice() ? null : <Analytics />}
    </div>
  );
}
