/**
 * Circuito del lead (§8.5). Funcion serverless, formato Vercel (runtime edge).
 *
 * Cada envio hace dos cosas a la vez, y basta con que UNA salga bien para no perder
 * a la persona:
 *   1. guarda el contacto en Resend (`_resend.ts`), de donde lo lee el CRM;
 *   2. manda un aviso al equipo con todos los datos (`_correos.ts`).
 *
 * Ninguna clave vive en el cliente: todas las variables de este archivo se leen
 * del entorno del servidor y ninguna lleva el prefijo VITE_.
 */
import { correoAviso } from "./_correos.js";
import { buscarContacto, enviarCorreo, guardarContacto, propiedad, type Novedades } from "./_resend.js";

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

    Va como campo propio y no solo dentro de `mensaje` (04/09/2026): un dato metido
    en un parrafo no se puede filtrar despues.
  */
  modalidad?: string;
  /*
    "es" o "en": el idioma de la pagina desde la que se envio (16/09/2026). Es el
    idioma en el que hay que CONTESTAR al lead.
  */
  idioma?: string;
  /*
    `true` solo si marco la casilla opcional de novedades (24/12/2026). Son las UNICAS
    personas a las que se les puede mandar publicidad (art. 21 de la Ley 34/2002).
    Escribir por la propia solicitud no lo necesita.
  */
  novedades?: boolean;
  /** Texto exacto de la casilla aceptada y pagina del envio. Se guardan en el contacto como prueba. */
  permiso_texto?: string;
  pagina?: string;
  [key: string]: unknown;
};

const clean = (value: unknown, max = 2000) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

type Lead = {
  nombre: string;
  apellido: string;
  email: string;
  marca: string;
  mensaje: string;
  origen: string;
  modalidad: string;
  idioma: string;
  novedades: boolean;
  permiso_texto: string;
  pagina: string;
  referrer: string;
  campana: string;
  fecha: string;
};

/**
 * Alta o actualizacion del contacto. EL ESTADO SIGUE AL PERMISO:
 *
 *   casilla marcada   `subscribed`, puede recibir novedades
 *   sin casilla       `transactional`, guardado y sin recibir novedades
 *
 * Marcar la casilla basta, sin correo de confirmacion (29/12/2026, decision de Jaime).
 * La ley pide un consentimiento expreso y poder acreditarlo, y por eso se guardan el
 * texto, la fecha y la pagina. No marcarla no da de baja a quien ya estaba suscrito.
 */
async function guardar(lead: Lead) {
  const previo = await buscarContacto(lead.email);
  const novedades: Novedades | undefined = lead.novedades ? "subscribed" : previo ? undefined : "transactional";

  const vias = new Set([...propiedad(previo, "vias").split(","), lead.origen].filter(Boolean));
  await guardarContacto(
    previo?.id ?? null,
    {
      ...(previo ? {} : { email: lead.email }),
      unsubscribed: novedades && novedades !== "subscribed",
      first_name: lead.nombre,
      last_name: lead.apellido,
    },
    {
      empresa: lead.marca,
      mensaje: lead.mensaje,
      vias: [...vias].join(","),
      modalidad: lead.modalidad,
      idioma: lead.idioma,
      novedades,
      ...(lead.novedades
        ? { permiso_texto: lead.permiso_texto, permiso_fecha: lead.fecha, permiso_pagina: lead.pagina }
        : {}),
      pagina: lead.pagina,
      referrer: lead.referrer,
      campana: lead.campana,
      ultima_actividad: lead.fecha,
    },
  );
}

/** Devuelve `false` si no hay a quien avisar. */
async function avisar(lead: Lead, guardado: boolean): Promise<boolean> {
  const equipo = process.env.AVISO_CONTACTOS;
  if (!equipo) return false;
  await enviarCorreo({ to: equipo, reply_to: lead.email, ...correoAviso(lead, guardado) }, `aviso-${lead.email.slice(0, 200)}-${lead.fecha}`);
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
  const email = clean(body.email, 200).toLowerCase();
  const marca = clean(body.marca, 160);
  const mensaje = clean(body.mensaje);
  /* Es la via del contacto en el CRM: solo letras, numeros y guiones. */
  const origen = clean(body.origen, 40).toLowerCase().replace(/[^a-z0-9-]/g, "") || "contacto";

  /*
    Lista blanca, no texto libre: es un dato por el que se filtra. Cualquier otro
    valor se descarta en silencio y el lead entra igual, sin modalidad.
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

  const lead: Lead = {
    nombre,
    apellido,
    email,
    marca,
    mensaje,
    origen,
    modalidad,
    idioma,
    novedades,
    permiso_texto: novedades ? clean(body.permiso_texto, 300) : "",
    pagina: clean(body.pagina, 200),
    referrer: clean(body.referrer, 300),
    campana: ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]
      .map((campo) => clean(body[campo], 120))
      .filter(Boolean)
      .join(" / "),
    fecha: new Date().toISOString(),
  };

  /* Primero se guarda, para que el aviso diga la verdad si la lista ha fallado. */
  let guardado = true;
  try {
    await guardar(lead);
  } catch (error) {
    guardado = false;
    console.error("Fallo al guardar el contacto", error);
  }

  let avisado = false;
  try {
    avisado = await avisar(lead, guardado);
  } catch (error) {
    console.error("Fallo al avisar al equipo", error);
  }

  /* Solo se pide a la persona que reintente cuando no ha quedado en ningun sitio. */
  const recibido = guardado || avisado;

  return new Response(
    JSON.stringify(recibido ? { ok: true } : { error: "No se ha podido procesar la solicitud" }),
    { status: recibido ? 200 : 502, headers: { "Content-Type": "application/json" } },
  );
}
