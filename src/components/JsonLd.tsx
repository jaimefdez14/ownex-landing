import { faqItems } from "../data/faq";
import { env } from "../lib/env";
import { useCopy, useLocale } from "../i18n/locale";
import { HOME, INSTITUTIONAL } from "../i18n/routes";
import { usePage } from "../lib/page";
import { useInstitutional } from "./institutionalCopy";

/**
 * Datos estructurados: Organization y FAQPage.
 * Se generan desde la misma fuente que pinta el acordeon, asi que no pueden
 * desincronizarse del contenido visible.
 *
 * POR IDIOMA desde el 16/09/2026: cada version declara su `inLanguage` y su `url`, y
 * las preguntas salen de la lista del idioma que se esta pintando. La `Organization`
 * es la misma entidad en las dos (mismo `url` raiz, misma `areaServed`), asi que solo
 * cambia la descripcion.
 */

const ORG_DESCRIPTION = {
  es: "Plataforma para emitir acciones o deuda dirigidas a la comunidad de una empresa y gestionar a sus inversores.",
  en: "Platform to issue equity or debt to a company's community and manage its investors.",
};

const LANGUAGE_TAG = { es: "es-ES", en: "en-GB" };

export function JsonLd() {
  const locale = useLocale();
  /* Institutional declara las preguntas que enseña, no las de la portada. */
  const inst = usePage() === "institutional";
  const homeItems = useCopy(faqItems);
  const { t } = useInstitutional();
  const items = inst ? t.faq.items.map(([question, answer]) => ({ question, answer })) : homeItems;
  const description = useCopy(ORG_DESCRIPTION);

  const data = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Ownex",
      legalName: "Ownex Solutions, S.L.",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Calle Princesa 31, planta 2, puerta 2",
        postalCode: "28008",
        addressLocality: "Madrid",
        addressCountry: "ES",
      },
      url: env.siteUrl,
      logo: `${env.siteUrl}/favicon.svg`,
      description,
      areaServed: "ES",
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: LANGUAGE_TAG[locale],
      url: `${env.siteUrl.replace(/\/$/, "")}${(inst ? INSTITUTIONAL : HOME)[locale]}`,
      mainEntity: items.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          // Una respuesta puede venir en varios parrafos; schema.org quiere un texto.
          text: Array.isArray(item.answer) ? item.answer.join(" ") : item.answer,
        },
      })),
    },
  ];

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
