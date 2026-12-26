/**
 * Circuito del lead (§8.5). Funcion serverless, formato Vercel (runtime edge).
 *
 * Un envio da de alta al lead como contacto en la audiencia de Mailchimp
 * indicada por MAILCHIMP_AUDIENCE_ID, con marca y mensaje en los merge fields
 * COMPANY y MMERGE7 (creados a mano en Mailchimp, ver README). El aviso interno
 * al equipo sale del registro (LEAD_REGISTRY_WEBHOOK, `docs/aviso-solicitudes.gs`).
 * El correo de confirmacion al lead se configura dentro de Mailchimp.
 *
 * Ninguna clave vive en el cliente: todas las variables de este archivo se leen
 * del entorno del servidor y ninguna lleva el prefijo VITE_.
 *
 * Si se prefiere Formspree o Basin, basta con apuntar VITE_FORM_ENDPOINT a su URL
 * y este archivo deja de usarse.
 */

export const config = { runtime: "edge" };

type LeadPayload = {
  nombre?: string;
  apellido?: string;
  email?: string;
  marca?: string;
  mensaje?: string;
  referrer?: string;
  /** "calculadora" cuando el lead viene del lead magnet de CalculatorSection.tsx (§2.4). */
  origen?: string;
  /*
    "equity" o "deuda": con que instrumento simulo el lead antes de dejar el correo
    (CalculatorSection.tsx, §2.4). Solo llega desde la calculadora.

    VA COMO CAMPO PROPIO Y NO SOLO DENTRO DE `mensaje` - 04/09/2026. El mensaje ya
    lo dice, pero un dato metido en un parrafo no se puede filtrar despues: para
    saber cuantos leads llegan por cada modalidad habria que leer a mano el texto de
    cada contacto. Aqui abajo viaja ademas como ETIQUETA de Mailchimp, que es lo que
    permite segmentar una campana por instrumento sin tocar nada en la audiencia
    (las etiquetas se crean solas al usarlas por primera vez, a diferencia de los
    merge fields, que hay que dar de alta a mano).
  */
  modalidad?: string;
  /*
    "es" o "en": el idioma de la pagina desde la que se envio (16/09/2026). Es el
    idioma en el que hay que CONTESTAR al lead, asi que viaja como etiqueta igual que
    la modalidad, para poder segmentar sin leer contacto a contacto.
  */
  idioma?: string;
  /*
    `true` solo si marco la casilla opcional de novedades (24/12/2026). Viaja como
    etiqueta `acepta-novedades`: es la UNICA audiencia a la que se le puede mandar
    publicidad (art. 21 de la Ley 34/2002). Escribir por la propia solicitud no la
    necesita.
  */
  novedades?: boolean;
  /** Texto exacto de la casilla aceptada y pagina del envio. Van al registro como prueba. */
  permiso_texto?: string;
  pagina?: string;
  [key: string]: unknown;
};

const clean = (value: unknown, max = 2000) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

/**
 * Alta (o actualizacion silenciosa) del lead en la audiencia de Mailchimp.
 *
 * Usa el endpoint POST de alta directa en vez del PUT idempotente por hash MD5
 * del email: el runtime edge no trae las utilidades de hash de Node, y las del
 * navegador no ofrecen MD5, asi que calcular el subscriber_hash que pide el
 * PUT no es viable aqui sin anadir una libreria. El POST resuelve el caso normal
 * (lead nuevo) y, si la persona ya estaba en la audiencia, Mailchimp responde 400 "Member Exists".
 *
 * Hasta el 24/12/2026 ese caso se daba por bueno sin mas, y el mensaje nuevo se
 * perdia: quien volvia a escribir no dejaba rastro. Ahora se actualiza su ficha.
 * Las rutas de un miembro aceptan el email en lugar del hash. El estado no se
 * toca, asi que quien se dio de baja sigue de baja.
 */
async function upsertMailchimpMember(lead: {
  email: string;
  nombre: string;
  apellido: string;
  marca: string;
  mensaje: string;
  /** Marco la casilla de comunicaciones. */
  novedades: boolean;
  /** Alta desde el formulario de suscripcion: se confirma por email antes de quedar activa. */
  boletin: boolean;
  /** Etiquetas de segmentacion. Se crean solas la primera vez que se usan. */
  tags: string[];
}) {
  const apiKey = process.env.MAILCHIMP_API_KEY;
  const serverPrefix = process.env.MAILCHIMP_SERVER_PREFIX;
  const audienceId = process.env.MAILCHIMP_AUDIENCE_ID;

  if (!apiKey || !serverPrefix || !audienceId) {
    throw new Error("Mailchimp sin configurar (falta API key, server prefix o audience id)");
  }

  const auth = `Basic ${btoa(`anystring:${apiKey}`)}`;

  const members = `https://${serverPrefix}.api.mailchimp.com/3.0/lists/${audienceId}/members`;
  const send = (url: string, method: string, body: unknown) =>
    fetch(url, {
      method,
      headers: { Authorization: auth, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

  const mergeFields = {
    FNAME: lead.nombre,
    LNAME: lead.apellido,
    COMPANY: lead.marca,
    MMERGE7: lead.mensaje,
  };

  const response = await send(members, "POST", {
    email_address: lead.email,
    /*
      EL ESTADO SIGUE AL PERMISO - 26/12/2026. Antes todo contacto entraba como
      `subscribed`, tambien quien no habia marcado la casilla, y habria recibido
      cualquier campaña enviada a la audiencia entera.

        sin casilla       `transactional`, un contacto sin suscribir
        boletin           `pending`, Mailchimp manda el correo de confirmacion
        reserva + casilla `subscribed`
    */
    status: lead.boletin ? "pending" : lead.novedades ? "subscribed" : "transactional",
    merge_fields: mergeFields,
    tags: lead.tags,
  });

  if (response.ok) return;

  const details = await response.json().catch(() => null);

  if (response.status === 400 && details?.title === "Member Exists") {
    const member = `${members}/${encodeURIComponent(lead.email)}`;
    /* Un campo vacio no borra el dato que ya hubiera. */
    const filled = Object.fromEntries(Object.entries(mergeFields).filter(([, value]) => value));
    /*
      Quien ya estaba en la audiencia y acepta ahora pasa por el correo de confirmacion,
      que es la unica via que Mailchimp admite para quien se dio de baja. Quien ya esta
      suscrito se queda como esta, y no marcar la casilla no da de baja a nadie.
    */
    let status: string | undefined;
    if (lead.novedades) {
      const current = await fetch(`${member}?fields=status`, { headers: { Authorization: auth } });
      if (!current.ok) throw new Error(`Mailchimp no devolvio el contacto: ${current.status}`);
      const { status: before } = (await current.json()) as { status?: string };
      if (before !== "subscribed") status = "pending";
    }
    const results = await Promise.all([
      send(member, "PATCH", { merge_fields: filled, ...(status ? { status } : {}) }),
      send(`${member}/tags`, "POST", { tags: lead.tags.map((name) => ({ name, status: "active" })) }),
    ]);
    const failed = results.find((result) => !result.ok);
    if (failed) throw new Error(`Mailchimp no actualizo el contacto: ${failed.status}`);
    return;
  }

  throw new Error(`Mailchimp respondio ${response.status}: ${details?.detail ?? "sin detalle"}`);
}

/**
 * Copia del lead en un registro propio, que es tambien quien manda el aviso al
 * equipo (ver `docs/aviso-solicitudes.gs`). Devuelve `false` si no esta configurado.
 */
async function registerLead(lead: Record<string, unknown>): Promise<boolean> {
  const registry = process.env.LEAD_REGISTRY_WEBHOOK;
  if (!registry) return false;

  const response = await fetch(registry, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...lead, estado: "nuevo" }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`El registro respondio ${response.status}`);
  return true;
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: "Método no permitido" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  let body: LeadPayload;
  try {
    body = (await request.json()) as LeadPayload;
  } catch {
    return new Response(JSON.stringify({ error: "Cuerpo no válido" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const nombre = clean(body.nombre, 120);
  const apellido = clean(body.apellido, 120);
  const email = clean(body.email, 200);
  const marca = clean(body.marca, 160);
  const mensaje = clean(body.mensaje);
  const origen = clean(body.origen, 40);

  /*
    Lista blanca, no texto libre: la modalidad acaba siendo una etiqueta permanente
    en la audiencia, y una etiqueta que se puede escribir desde fuera es una
    etiqueta que alguien acaba llenando de basura. Cualquier otro valor se descarta
    en silencio y el lead entra igual, sin modalidad.
  */
  const modalidadCruda = clean(body.modalidad, 20).toLowerCase();
  const modalidad = modalidadCruda === "equity" || modalidadCruda === "deuda" ? modalidadCruda : "";

  /* Misma lista blanca: cualquier otro valor se descarta y el lead entra sin idioma. */
  const idiomaCrudo = clean(body.idioma, 5).toLowerCase();
  const idioma = idiomaCrudo === "es" || idiomaCrudo === "en" ? idiomaCrudo : "";

  // El lead magnet de la calculadora (CalculatorSection.tsx, §2.4) solo pide un
  // email: pedirle nombre/apellido/compañía ahí sería reintroducir la friccion
  // que ese componente existe para evitar.
  //
  // El apellido NO se exige (24/12/2026). El formulario tiene un solo campo de
  // nombre y acepta «Marta» a secas; aqui se rechazaba con un 422, la persona
  // veia un error de red y el lead se perdia.
  const isCalculator = origen === "calculadora";
  /* La suscripcion solo pide email, y sin la casilla no hay nada que dar de alta. */
  const isNewsletter = origen === "boletin";
  const novedades = body.novedades === true;

  if (
    (!isCalculator && !isNewsletter && (nombre.length < 2 || marca.length < 2)) ||
    (isNewsletter && !novedades) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
  ) {
    return new Response(JSON.stringify({ error: "Datos incompletos" }), {
      status: 422,
      headers: { "Content-Type": "application/json" },
    });
  }

  const lead = {
    nombre,
    apellido,
    email,
    marca,
    mensaje,
    origen: origen || "formulario",
    modalidad,
    idioma,
    novedades,
    permiso_texto: novedades ? clean(body.permiso_texto, 300) : "",
    pagina: clean(body.pagina, 200),
    referrer: clean(body.referrer, 300),
    utm_source: clean(body.utm_source, 120),
    utm_medium: clean(body.utm_medium, 120),
    utm_campaign: clean(body.utm_campaign, 120),
    utm_content: clean(body.utm_content, 120),
    utm_term: clean(body.utm_term, 120),
    fecha: new Date().toISOString(),
  };

  /*
    Los dos destinos a la vez, y basta con que UNO lo guarde: si Mailchimp se cae,
    el registro conserva la solicitud y avisa, y al reves. Solo se responde con
    error, para que la persona reintente, cuando no ha quedado en ninguno.
  */
  const [mailchimp, registry] = await Promise.allSettled([
    upsertMailchimpMember({
      email,
      nombre,
      apellido,
      marca,
      mensaje,
      novedades,
      boletin: isNewsletter,
      tags: [
        origen || "formulario",
        ...(modalidad ? [modalidad] : []),
        /* Con prefijo: una etiqueta "en" suelta no se entiende en la audiencia. */
        ...(idioma ? [`idioma-${idioma}`] : []),
        ...(lead.novedades ? ["acepta-novedades"] : []),
      ],
    }),
    registerLead(lead),
  ]);

  if (mailchimp.status === "rejected") console.error("Fallo en Mailchimp", mailchimp.reason);
  if (registry.status === "rejected") console.error("Fallo en el registro", registry.reason);

  /*
    La suscripcion exige Mailchimp: es quien manda el correo de confirmacion que la
    pagina le dice a la persona que busque en su buzon.
  */
  const saved =
    mailchimp.status === "fulfilled" ||
    (!isNewsletter && registry.status === "fulfilled" && registry.value);

  return new Response(
    JSON.stringify(saved ? { ok: true } : { error: "No se ha podido procesar la solicitud" }),
    { status: saved ? 200 : 502, headers: { "Content-Type": "application/json" } },
  );
}
