import { useState } from "react";
import { BadgeCheck, Banknote, Building2, Check, Fingerprint, Landmark, Network, Scale, ShieldCheck, ScrollText, Store, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Reveal } from "./ui/Reveal";
import { OwnexLogo, OwnexMark, OwnexWordmark } from "./OwnexLogo";
import { useCopy } from "../i18n/locale";

/**
 * Mapa del ecosistema - BORRADOR 09/12/2026 (rama `borrador`).
 *
 * Sustituye a `RegulationSection` y conserva su ancla (`#regulation`) y sus normas.
 * Ownex en el centro, cada entidad alrededor con su papel. Al pulsar o enfocar un
 * nodo, el panel cuenta que hace, bajo que regla, y que relacion tiene con Ownex.
 *
 * La linea discontinua es el recorrido del dinero: de la comunidad, por el
 * proveedor de pagos, a la cuenta de la marca. Pasa POR DEBAJO de Ownex sin
 * tocarlo, que es el mensaje de la seccion.
 *
 * Debajo, "Qué hacemos / Qué no hacemos": la frontera del servicio, dicha en
 * claro. PENDIENTE DE REVISION LEGAL: los textos del panel describen funciones de
 * terceros; que los valide el despacho antes de publicar.
 */

type NodeId = "ownex" | "brand" | "community" | "law" | "esi" | "erir" | "notary" | "kyc" | "payments" | "tech";

type NodeCopy = { name: string; short: string; does: string; rule: string; withOwnex: string };

/** Posicion en % sobre el lienzo del diagrama (centro del nodo). */
const LAYOUT: Record<NodeId, { x: number; y: number; icon: LucideIcon }> = {
  ownex: { x: 50, y: 50, icon: Building2 },
  brand: { x: 9, y: 50, icon: Store },
  community: { x: 91, y: 50, icon: Users },
  law: { x: 16, y: 27, icon: Scale },
  esi: { x: 37, y: 12, icon: BadgeCheck },
  erir: { x: 63, y: 12, icon: Landmark },
  tech: { x: 84, y: 27, icon: Network },
  notary: { x: 31, y: 71, icon: ScrollText },
  kyc: { x: 69, y: 71, icon: Fingerprint },
  payments: { x: 50, y: 92, icon: Banknote },
};

/* Movil (rehecho el 22/12/2026, para que ninguna linea cruce un rotulo). Lienzo de
   100 x 110. Seis piezas en el semicirculo de arriba, cada 30 grados alrededor de
   Ownex, con el rotulo por fuera de la linea (encima, o debajo en las dos de los
   extremos). Abajo, en una fila, la empresa, los pagos y los inversores: el
   recorrido del dinero es una linea recta entre ellos y los rotulos van debajo. */
const RADIAL_H = 110;
const RADIAL: Record<NodeId, { x: number; y: number; label: "above" | "below" }> = {
  ownex: { x: 50, y: 54, label: "below" },
  notary: { x: 15.2, y: 44.7, label: "below" },
  law: { x: 23, y: 29.5, label: "above" },
  esi: { x: 40.7, y: 19.2, label: "above" },
  erir: { x: 59.3, y: 19.2, label: "above" },
  tech: { x: 77, y: 29.5, label: "above" },
  kyc: { x: 84.8, y: 44.7, label: "below" },
  brand: { x: 18, y: 90, label: "below" },
  payments: { x: 50, y: 90, label: "below" },
  community: { x: 82, y: 90, label: "below" },
};
/* Radio de un icono de 44 px en unidades del lienzo, a 343 px de ancho. */
const ICON_R = 6.4;

const ORDER: NodeId[] = ["ownex", "brand", "law", "esi", "erir", "notary", "kyc", "payments", "tech", "community"];

const COPY = {
  es: {
    highlights: {
      ownex: ["Portal con tu marca", "Panel del emisor", "Gestión de inversores"],
      brand: ["Fija importe y condiciones", "Recibe los fondos", "Define las ventajas"],
      community: ["Invierte desde el móvil", "Recibe sus valores", "Disfruta de las ventajas"],
      law: ["Acuerdo de emisión", "Estructura del vehículo", "Documento de la emisión"],
      esi: ["Supervisada por la CNMV", "Revisa la información", "Controla la comercialización"],
      erir: ["Registro de titulares", "Certificado de legitimación", "Ley 6/2023, art. 8"],
      notary: ["Escritura pública", "Inscripción registral", "Fe pública"],
      kyc: ["Verificación de identidad", "Firma electrónica", "Prevención del blanqueo"],
      payments: ["Pago desde su banco", "Directo a la emisión", "Ownex no custodia fondos"],
      tech: ["Seguro y trazable", "Ley 6/2023, art. 6", "Miles de inversores, un panel"],
    } as Record<NodeId, string[]>,
    eyebrow: "La plataforma",
    title: "Ownex, en el centro de tu emisión.",
    body: "Ownex se encarga de todo lo que necesitas para lanzar tu emisión y coordina a las entidades reguladas.",
    hint: "Pulsa cada pieza para ver su papel.",
    mobileLabels: {
      ownex: "Ownex",
      brand: "Tu empresa",
      community: "Inversores",
      law: "Despacho",
      esi: "Entidad autorizada",
      erir: "Registro",
      notary: "Notaría",
      kyc: "Identidad",
      payments: "Pagos",
      tech: "Tecnología",
    } as Record<NodeId, string>,
    legendCoord: "Coordinación Ownex",
    legendMoney: "Recorrido del dinero",
    noFunds: "Ownex no custodia fondos",
    doesLabel: "Qué hace",
    ruleLabel: "Marco",
    withOwnexLabel: "Con Ownex",
    nodes: {
      ownex: {
        name: "Ownex",
        short: "Plataforma y coordinación",
        does: "Aporta la plataforma, con tu portal y tu panel para gestionar a tus inversores, y coordina a todas las demás piezas de principio a fin.",
        rule: "Proveedor tecnológico. No presta servicios de inversión.",
        withOwnex: "Es el punto de contacto de tu marca durante todo el proceso.",
      },
      brand: {
        name: "Tu marca",
        short: "Emisora",
        does: "Emite sus valores, fija las condiciones y se relaciona con su comunidad. Recibe los fondos en su propia cuenta.",
        rule: "Emite al amparo de la Ley 6/2023.",
        withOwnex: "Contrata la plataforma y decide cada paso.",
      },
      community: {
        name: "Tu comunidad",
        short: "Clientes que invierten",
        does: "Clientes y seguidores de tu marca que deciden invertir y pasan a ser socios, con sus ventajas.",
        rule: "Invierten con la información validada por la entidad autorizada.",
        withOwnex: "Usan el portal con tu marca. Ownex no los busca ni los asesora.",
      },
      law: {
        name: "Despacho de abogados",
        short: "Documentación legal",
        does: "Redacta el acuerdo de emisión, la estructura del vehículo y el documento de la emisión.",
        rule: "Asesoramiento jurídico de la emisión.",
        withOwnex: "Ownex coordina el calendario y la entrega de documentos.",
      },
      esi: {
        name: "Entidad autorizada",
        short: "ESI",
        does: "Valida la información que recibe el inversor antes de abrir la emisión y supervisa cómo se comercializa.",
        rule: "Entidad autorizada y supervisada por la CNMV.",
        withOwnex: "Ownex le facilita el expediente; la validación es solo suya.",
      },
      erir: {
        name: "Registro (ERIR)",
        short: "Entidad responsable de la inscripción y registro",
        does: "Inscribe a cada titular y expide su certificado de legitimación.",
        rule: "Designada en el documento de la emisión (Ley 6/2023, art. 8).",
        withOwnex: "La plataforma se integra con su registro de titulares.",
      },
      notary: {
        name: "Notaría",
        short: "Escritura pública",
        does: "Eleva la emisión a escritura pública.",
        rule: "Fe pública notarial.",
        withOwnex: "Ownex prepara y coordina la firma.",
      },
      kyc: {
        name: "Identidad y firma",
        short: "Verificación del inversor",
        does: "Comprueba la identidad de cada inversor y recoge su firma electrónica.",
        rule: "Prevención del blanqueo de capitales, Ley 10/2010.",
        withOwnex: "Integrado en el portal, con un proveedor especializado.",
      },
      payments: {
        name: "Pagos",
        short: "Del banco a tu cuenta",
        does: "El inversor paga desde su banco directamente a la cuenta de tu emisión.",
        rule: "Proveedor de pagos autorizado.",
        withOwnex: "Ownex no recibe ni custodia fondos en ningún momento.",
      },
      tech: {
        name: "Tecnología DLT",
        short: "Registro distribuido",
        does: "Los valores se emiten representados mediante tecnología de registro distribuido: cada titularidad queda anotada de forma segura, trazable y actualizada.",
        rule: "Ley 6/2023, de los Mercados de Valores y de los Servicios de Inversión, art. 6.",
        withOwnex: "Permite gestionar a miles de inversores con la misma sencillez que a unos pocos, desde un único panel.",
      },
    } as Record<NodeId, NodeCopy>,
    doTitle: "Qué hace Ownex",
    dos: [
      "Pone la plataforma, con tu portal y tu panel de gestión de inversores",
      "Coordina al despacho, la entidad autorizada, el registro y la notaría",
      "Integra la verificación de identidad, la firma y los pagos",
      "Te da las herramientas para cuidar a tus socios después",
    ],
    dontTitle: "Qué no hace Ownex",
    donts: [
      "No recibe ni custodia el dinero de los inversores",
      "No asesora a inversores ni recomienda invertir",
      "No busca inversores ni promociona emisiones",
      "No sustituye a la entidad autorizada ni al registro",
    ],
    normsLabel: "Normas aplicables",
    norms: ["Ley 6/2023 (LMVSI)", "Real Decreto 814/2023", "Ley 10/2010"],
  },
  en: {
    highlights: {
      ownex: ["Portal under your brand", "Issuer dashboard", "Investor management"],
      brand: ["Sets amount and terms", "Receives the funds", "Defines the perks"],
      community: ["Invests from their phone", "Receives their securities", "Enjoys the perks"],
      law: ["Issuance resolution", "Vehicle structure", "Issuance document"],
      esi: ["Supervised by the CNMV", "Reviews the information", "Oversees the marketing"],
      erir: ["Register of holders", "Legitimation certificate", "Law 6/2023, art. 8"],
      notary: ["Public deed", "Registry filing", "Notarial attestation"],
      kyc: ["Identity checks", "Electronic signature", "Anti-money laundering"],
      payments: ["Paid from their bank", "Straight to the issuance", "Ownex holds no funds"],
      tech: ["Secure and traceable", "Law 6/2023, art. 6", "Thousands of investors, one panel"],
    } as Record<NodeId, string[]>,
    eyebrow: "The platform",
    title: "Ownex, at the centre of your issuance.",
    body: "Ownex takes care of everything you need to launch your issuance and coordinates the regulated entities.",
    hint: "Tap each piece to see its role.",
    mobileLabels: {
      ownex: "Ownex",
      brand: "Your company",
      community: "Investors",
      law: "Law firm",
      esi: "Authorised firm",
      erir: "Registry",
      notary: "Notary",
      kyc: "Identity",
      payments: "Payments",
      tech: "Technology",
    } as Record<NodeId, string>,
    legendCoord: "Ownex coordination",
    legendMoney: "Flow of money",
    noFunds: "Ownex holds no funds",
    doesLabel: "What it does",
    ruleLabel: "Framework",
    withOwnexLabel: "With Ownex",
    nodes: {
      ownex: {
        name: "Ownex",
        short: "Platform and coordination",
        does: "Provides the platform, with your portal and your dashboard to manage your investors, and coordinates every other piece from start to finish.",
        rule: "Technology provider. Does not provide investment services.",
        withOwnex: "Your brand's single point of contact throughout.",
      },
      brand: {
        name: "Your brand",
        short: "Issuer",
        does: "Issues its securities, sets the terms and engages with its community. Receives the funds in its own account.",
        rule: "Issues under Law 6/2023.",
        withOwnex: "Hires the platform and decides every step.",
      },
      community: {
        name: "Your community",
        short: "Customers who invest",
        does: "Customers and followers of your brand who choose to invest and become members, with their benefits.",
        rule: "Invest with the information validated by the authorised firm.",
        withOwnex: "Use the portal under your brand. Ownex neither finds nor advises them.",
      },
      law: {
        name: "Law firm",
        short: "Legal documentation",
        does: "Drafts the issuance resolution, the vehicle structure and the issuance document.",
        rule: "Legal advice on the issuance.",
        withOwnex: "Ownex coordinates the timeline and document delivery.",
      },
      esi: {
        name: "Authorised firm",
        short: "ESI",
        does: "Validates the information the investor receives before the issuance opens and supervises how it is marketed.",
        rule: "Authorised and supervised by the CNMV.",
        withOwnex: "Ownex hands over the file; validation is theirs alone.",
      },
      erir: {
        name: "Registry (ERIR)",
        short: "Entity responsible for registration",
        does: "Records each holder and issues their legitimation certificate.",
        rule: "Appointed in the issuance document (Law 6/2023, art. 8).",
        withOwnex: "The platform integrates with its register of holders.",
      },
      notary: {
        name: "Notary",
        short: "Public deed",
        does: "Executes the issuance as a public deed.",
        rule: "Notarial attestation.",
        withOwnex: "Ownex prepares and coordinates the signing.",
      },
      kyc: {
        name: "Identity and signature",
        short: "Investor verification",
        does: "Verifies each investor's identity and collects their electronic signature.",
        rule: "Anti-money-laundering, Law 10/2010.",
        withOwnex: "Built into the portal, with a specialised provider.",
      },
      payments: {
        name: "Payments",
        short: "From the bank to your account",
        does: "The investor pays from their bank straight into your issuance account.",
        rule: "Authorised payment provider.",
        withOwnex: "Ownex never receives or holds funds.",
      },
      tech: {
        name: "DLT technology",
        short: "Distributed ledger",
        does: "The securities are issued in book-entry form using distributed ledger technology: every holding is recorded securely, traceably and up to date.",
        rule: "Law 6/2023 on Securities Markets and Investment Services, art. 6.",
        withOwnex: "Lets you manage thousands of investors as easily as a handful, from a single panel.",
      },
    } as Record<NodeId, NodeCopy>,
    doTitle: "What Ownex does",
    dos: [
      "Provides the platform, with your portal and your investor management dashboard",
      "Coordinates the law firm, the authorised firm, the registry and the notary",
      "Integrates identity verification, signature and payments",
      "Gives you the tools to look after your members afterwards",
    ],
    dontTitle: "What Ownex does not do",
    donts: [
      "Does not receive or hold investors' money",
      "Does not advise investors or recommend investing",
      "Does not find investors or promote issuances",
      "Does not replace the authorised firm or the registry",
    ],
    normsLabel: "Applicable rules",
    norms: ["Law 6/2023 (LMVSI)", "Royal Decree 814/2023", "Law 10/2010"],
  },
};

/* Lineas del diagrama en el mismo sistema de % (viewBox 100x100, estirado). */
const COORD_LINES: NodeId[] = ["brand", "community", "law", "esi", "erir", "notary", "kyc", "payments", "tech"];

export function EcosystemSection() {
  const t = useCopy(COPY);
  const [selected, setSelected] = useState<NodeId>("ownex");
  const node = t.nodes[selected];

  const c = LAYOUT.ownex;

  return (
    <section id="ecosystem" aria-labelledby="ecosystem-title" className="section-padding bg-background theme-light">
      <div className="shell">
        <div className="mx-auto mb-10 max-w-[760px] text-center sm:mb-14">
          <Reveal as="p" className="label-caps mb-4 sm:mb-5">
            {t.eyebrow}
          </Reveal>
          <Reveal
            as="h2"
            id="ecosystem-title"
            delay={60}
            className="display-section mb-4 text-[32px] text-foreground sm:mb-6 sm:text-display md:text-display-lg"
          >
            {t.title}
          </Reveal>
          <Reveal as="p" delay={120} className="mx-auto max-w-reading text-body text-text-secondary sm:text-body-lg">
            {t.body}
          </Reveal>
        </div>

        <Reveal className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-8">
          {/* ── Diagrama (desde md) ── */}
          <div className="relative hidden aspect-[16/10] rounded-xl bg-mockup-raised/60 md:block">
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
            >
              {COORD_LINES.map((id) => {
                const n = LAYOUT[id];
                const on = selected === id || selected === "ownex";
                return (
                  <line
                    key={id}
                    x1={c.x}
                    y1={c.y}
                    x2={n.x}
                    y2={n.y}
                    vectorEffect="non-scaling-stroke"
                    className="transition-[stroke,stroke-width] duration-300"
                    stroke={on ? "rgb(14 15 12 / 0.38)" : "rgb(14 15 12 / 0.12)"}
                    strokeWidth={on ? 1.5 : 1}
                  />
                );
              })}
              {/* El dinero: un unico arco simetrico comunidad → pagos → marca, por debajo de todo. */}
              <path
                d={`M ${LAYOUT.community.x} ${LAYOUT.community.y} A 41 42 0 0 1 ${LAYOUT.brand.x} ${LAYOUT.brand.y}`}
                fill="none"
                vectorEffect="non-scaling-stroke"
                strokeWidth={2}
                strokeDasharray="6 6"
                className="eco-money stroke-emerald-400"
              />
            </svg>

            {ORDER.map((id) => {
              const pos = LAYOUT[id];
              const Icon = pos.icon;
              const on = selected === id;
              const isCenter = id === "ownex";
              return (
                isCenter ? (
                  /* Nodo de Ownex con imagen de marca (20/12/2026): pastilla verde profundo,
                     el logo en su version inversa y un halo que late despacio. */
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelected(id)}
                    onMouseEnter={() => setSelected(id)}
                    onFocus={() => setSelected(id)}
                    aria-pressed={on}
                    aria-label={t.nodes[id].name}
                    className={`ownex-hub absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full px-7 py-3 text-white transition-transform duration-300 motion-reduce:transition-none ${on ? "scale-105" : ""}`}
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  >
                    <span aria-hidden="true" className="hub-halo pointer-events-none absolute -inset-3 rounded-full border border-emerald-400/40" />
                    <span aria-hidden="true" className="hub-halo hub-halo-2 pointer-events-none absolute -inset-6 rounded-full border border-emerald-400/20" />
                    <OwnexLogo className="relative h-[20px] w-auto text-[#F4F5F1]" />
                  </button>
                ) : (
                <button
                    key={id}
                    type="button"
                    onClick={() => setSelected(id)}
                    onMouseEnter={() => setSelected(id)}
                    onFocus={() => setSelected(id)}
                    aria-pressed={on}
                    className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border text-left transition-[background-color,border-color,box-shadow,transform] duration-300 motion-reduce:transition-none ${
                      isCenter ? "px-5 py-3" : "px-3 py-2"
                    } ${
                      on
                        ? "scale-105 border-foreground bg-foreground text-background shadow-[0_12px_32px_-12px_rgb(14_15_12_/_0.45)]"
                        : isCenter
                          ? "border-emerald-400 bg-background text-foreground shadow-[0_8px_24px_-14px_rgb(14_15_12_/_0.35)]"
                          : "border-border bg-background text-foreground hover:border-foreground/40"
                    }`}
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  >
                    <Icon aria-hidden="true" className={isCenter ? "h-5 w-5" : "h-4 w-4"} strokeWidth={1.75} />
                    {id === "payments" ? (
                      <span className="flex flex-col leading-tight">
                        <span className="whitespace-nowrap text-label">{t.nodes[id].name}</span>
                        <span className={`flex items-center gap-1 whitespace-nowrap text-[11px] font-medium ${on ? "text-emerald-300" : "text-emerald-700"}`}>
                          <ShieldCheck aria-hidden="true" size={11} strokeWidth={2.25} />
                          {t.noFunds}
                        </span>
                      </span>
                    ) : (
                      <span className={`whitespace-nowrap ${isCenter ? "text-body font-semibold" : "text-label"}`}>
                        {t.nodes[id].name}
                      </span>
                    )}
                  </button>
                )
              );
            })}

            <div className="absolute left-4 top-3 flex items-center gap-4 text-caption text-text-tertiary">
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="h-px w-5 bg-foreground/40" />
                {t.legendCoord}
              </span>
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="w-5 border-t-2 border-dashed border-emerald-400" />
                {t.legendMoney}
              </span>
            </div>
          </div>

          {/*
            ── Movil: el mismo esquema, en radial ── (13/12/2026, peticion de
            Fernando: el esquema es lo mas ilustrativo y tiene que verse tambien en
            el telefono). Ocho piezas en circulo alrededor de Ownex, con icono y
            rotulo corto; el detalle de la pieza pulsada sale en el panel de abajo.
          */}
          <div className="relative mx-auto aspect-[100/110] w-full max-w-[420px] rounded-xl bg-mockup-raised/60 md:hidden">
            <svg aria-hidden="true" viewBox={`0 0 100 ${RADIAL_H}`} className="absolute inset-0 h-full w-full">
              {COORD_LINES.map((id) => {
                const n = RADIAL[id];
                const on = selected === id || selected === "ownex";
                return (
                  <line
                    key={id}
                    x1={RADIAL.ownex.x}
                    y1={RADIAL.ownex.y}
                    x2={n.x}
                    y2={n.y}
                    vectorEffect="non-scaling-stroke"
                    className="transition-[stroke] duration-300"
                    stroke={on ? "rgb(14 15 12 / 40%)" : "rgb(14 15 12 / 0.12)"}
                    strokeWidth={on ? 1.5 : 1}
                  />
                );
              })}
              {/* Recorrido del dinero: inversores, pagos y empresa, de borde a borde de cada icono. */}
              <path
                d={`M ${RADIAL.community.x - ICON_R} ${RADIAL.community.y} L ${RADIAL.payments.x + ICON_R} ${RADIAL.payments.y} M ${RADIAL.payments.x - ICON_R} ${RADIAL.payments.y} L ${RADIAL.brand.x + ICON_R} ${RADIAL.brand.y}`}
                fill="none"
                vectorEffect="non-scaling-stroke"
                strokeWidth={2}
                strokeDasharray="5 5"
                className="eco-money stroke-emerald-400"
              />
            </svg>
            {ORDER.map((id) => {
              const pos = RADIAL[id];
              const Icon = LAYOUT[id].icon;
              const on = selected === id;
              const isCenter = id === "ownex";
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelected(id)}
                  aria-pressed={on}
                  aria-label={isCenter ? t.nodes[id].name : undefined}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${pos.x}%`, top: `${(pos.y / RADIAL_H) * 100}%` }}
                >
                  <span
                    className={`flex items-center justify-center rounded-full border transition-[background-color,border-color,transform] duration-300 ${
                      isCenter ? "ownex-hub relative h-[72px] w-[72px] border-transparent" : "h-11 w-11"
                    } ${
                      isCenter
                        ? on ? "scale-105" : ""
                        : on
                          ? "scale-110 border-foreground bg-foreground text-background"
                          : "border-border bg-background text-foreground"
                    }`}
                  >
                    {isCenter ? (
                      /* En 72 px no cabe el logo (minimo de 96), asi que va el nombre solo. */
                      <OwnexWordmark className="relative h-auto w-[50px] text-[#F4F5F1]" />
                    ) : (
                      <Icon aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={1.75} />
                    )}
                    {isCenter && <span aria-hidden="true" className="hub-halo pointer-events-none absolute -inset-2 rounded-full border border-emerald-400/40" />}
                  </span>
                  {!isCenter && (
                    <span
                      className={`absolute left-1/2 w-max max-w-[66px] -translate-x-1/2 text-center text-[11px] font-medium leading-tight text-foreground ${
                        pos.label === "above" ? "bottom-full mb-1" : "top-full mt-1"
                      }`}
                    >
                      {t.mobileLabels[id]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="-mt-3 flex items-center justify-center gap-4 text-caption text-text-tertiary md:hidden">
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="w-5 border-t-2 border-dashed border-emerald-400" />
              {t.legendMoney}
            </span>
            <span className="flex items-center gap-1 font-medium text-emerald-700">
              <ShieldCheck aria-hidden="true" size={13} strokeWidth={2.25} />
              {t.noFunds}
            </span>
          </p>

          {/* ── Panel de detalle ──
              ENRIQUECIDO 20/12/2026 (Fernando: se veia vacio). Cabecera con el icono de
              la pieza, tres claves en pastillas y el icono en grande de marca de agua.
              La ficha de Ownex lleva su verde de marca. */}
          {(() => {
            const PanelIcon = LAYOUT[selected].icon;
            const isOwnex = selected === "ownex";
            return (
              <div
                key={selected}
                className={`eco-panel relative flex flex-col overflow-hidden rounded-lg p-6 ${isOwnex ? "ownex-hub text-white" : "glass-card"}`}
                aria-live="polite"
              >
                <PanelIcon
                  aria-hidden="true"
                  strokeWidth={1}
                  className={`pointer-events-none absolute -bottom-8 -right-8 h-44 w-44 ${isOwnex ? "text-white/10" : "text-emerald-400/10"}`}
                />
                <div className="relative mb-5 flex items-center gap-3">
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-md ${
                      isOwnex ? "bg-white/15 text-white" : "bg-accent-soft text-on-accent-soft"
                    }`}
                  >
                    {isOwnex ? (
                      <OwnexMark className="h-7 w-7 text-[#F4F5F1]" />
                    ) : (
                      <PanelIcon aria-hidden="true" size={22} strokeWidth={1.75} />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className={`block text-micro uppercase ${isOwnex ? "" : "text-accent-ink"}`} style={isOwnex ? { color: "#A7F3D0" } : undefined}>{node.short}</span>
                    {isOwnex ? (
                      <span className="flex h-9 items-center">
                        <OwnexWordmark className="h-[22px] w-auto text-[#F4F5F1]" />
                        <span className="sr-only">{node.name}</span>
                      </span>
                    ) : (
                      <span className="block text-headline text-foreground">{node.name}</span>
                    )}
                  </span>
                </div>
                <p className={`relative text-body ${isOwnex ? "text-white/80" : "text-text-secondary"}`}>{node.does}</p>
                <ul className="relative mt-5 flex flex-wrap gap-2">
                  {t.highlights[selected].map((h) => (
                    <li
                      key={h}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-caption ${
                        isOwnex ? "bg-white/10 text-white" : "border border-border bg-background text-foreground"
                      }`}
                    >
                      <Check aria-hidden="true" size={12} strokeWidth={3} className={isOwnex ? "" : "text-accent-ink"} style={isOwnex ? { color: "#A7F3D0" } : undefined} />
                      {h}
                    </li>
                  ))}
                </ul>
                <p className={`relative mt-auto pt-6 text-caption ${isOwnex ? "text-white/60" : "text-text-tertiary"}`}>{t.hint}</p>
              </div>
            );
          })()}
        </Reveal>

      </div>
    </section>
  );
}
