import { LayoutDashboard, Network } from "lucide-react";
import { ChapterIntro } from "./ChapterIntro";
import { useCopy } from "../i18n/locale";

/**
 * Las aperturas de los capitulos 02 y 03 - WEB NUEVA, 10/12/2026.
 *
 * Lo que dicen sale del modelo acordado entre los socios: Ownex aporta la
 * plataforma y coordina a las partes de la emision; la marca emite, capta y se
 * relaciona con su comunidad; el dinero no pasa por Ownex; Ownex no presta
 * servicios de inversion ni busca inversores. Si el modelo cambia, esto cambia
 * con el.
 */

const MODEL = {
  es: {
    eyebrow: "Cómo lo hacemos",
    title: "Muchas piezas. Un solo interlocutor.",
    lede: "Una emisión con tu comunidad necesita despacho, entidad autorizada, registro, notaría, verificación de identidad y pagos. Ownex coordina a todas las partes y te da la plataforma para gestionarlo todo con tu marca.",
    pillars: [
      {
        title: "Coordinamos a todas las partes",
        body: "Nos encargamos del calendario, los documentos y los plazos de cada entidad que interviene en la emisión. Tú hablas con un solo equipo; cada función regulada la presta quien debe.",
        points: ["Despacho", "Entidad autorizada", "Registro (ERIR)", "Notaría", "Identidad y firma", "Pagos"],
      },
      {
        title: "Una plataforma para cada empresa",
        body: "Tu portal del inversor, con tu marca y en tu web. Un panel para gestionar a tus inversores, durante la emisión y en todo lo que viene después.",
        points: ["Portal con tu marca", "Panel de gestión", "Gestión de inversores", "Ventajas para socios"],
      },
    ],
    trust: "Ownex no busca inversores, no asesora sobre la inversión y no custodia fondos: el dinero va directo a la cuenta de tu emisión.",
  },
  en: {
    eyebrow: "How we do it",
    title: "Many moving parts. One point of contact.",
    lede: "An issuance with your community needs a law firm, an authorised firm, a registry, a notary, identity checks and payments. Ownex coordinates every party and gives you the platform to run it all under your brand.",
    pillars: [
      {
        title: "We coordinate every party",
        body: "We handle the timeline, documents and deadlines of every entity involved in the issuance. You deal with one team; each regulated function is carried out by whoever should carry it out.",
        points: ["Law firm", "Authorised firm", "Registry (ERIR)", "Notary", "Identity and signature", "Payments"],
      },
      {
        title: "A platform for every company",
        body: "Your investor portal, under your brand and on your website. A dashboard to manage your investors, during the issuance and everything that comes after.",
        points: ["Branded portal", "Management dashboard", "Investor management", "Shareholder perks"],
      },
    ],
    trust: "Ownex does not find investors, does not advise on the investment and never holds funds: the money goes straight to your issuance account.",
  },
};

const LEGAL = {
  es: {
    eyebrow: "Marco legal",
    title: "Lo regulado, en manos reguladas.",
    lede: "Tu empresa emite al amparo de la ley española de valores. Cada función regulada la presta una entidad autorizada, y Ownex es el proveedor tecnológico que lo coordina: no presta servicios de inversión ni toca el dinero de tus inversores.",
  },
  en: {
    eyebrow: "Legal framework",
    title: "Regulated work, in regulated hands.",
    lede: "Your company issues under Spanish securities law. Every regulated function is carried out by an authorised entity, and Ownex is the technology provider that coordinates them: it does not provide investment services or touch your investors' money.",
  },
};

const ICONS = [Network, LayoutDashboard];

export function ModelIntro() {
  const t = useCopy(MODEL);
  return (
    <ChapterIntro
      id="model"
      eyebrow={t.eyebrow}
      title={t.title}
      lede={t.lede}
      pillars={t.pillars.map((p, i) => ({ ...p, icon: ICONS[i] }))}
      trust={t.trust}
    />
  );
}

export function LegalIntro() {
  const t = useCopy(LEGAL);
  return (
    <ChapterIntro
      id="legal"
      eyebrow={t.eyebrow}
      title={t.title}
      lede={t.lede}
    />
  );
}
