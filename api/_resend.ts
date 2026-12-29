/**
 * Contactos y correos de la web en Resend. Solo servidor.
 *
 * Los ficheros de `api/` que empiezan por guion bajo no son rutas publicas.
 *
 * Cada contacto guarda sus datos en propiedades. Tienen que existir antes en Resend,
 * porque una propiedad desconocida hace fallar la peticion entera. Las crea
 * `scripts/resend-propiedades.mjs`, que lee esta misma lista.
 */

const API = "https://api.resend.com";

/**
 * Estado de las novedades, con los nombres que ya usa el CRM. La baja no se guarda
 * aqui: es `unsubscribed` en un contacto que constaba como `subscribed`.
 */
export type Novedades = "subscribed" | "transactional";

export type Propiedades = Partial<{
  empresa: string;
  mensaje: string;
  /** Por donde ha llegado, separado por comas: contacto, reserva, boletin… */
  vias: string;
  modalidad: string;
  idioma: string;
  novedades: Novedades;
  permiso_texto: string;
  permiso_fecha: string;
  permiso_pagina: string;
  pagina: string;
  referrer: string;
  campana: string;
  ultima_actividad: string;
}>;

type Contacto = {
  id: string;
  unsubscribed: boolean;
  properties?: Record<string, { value: string | number | boolean | null } | undefined>;
};

export const clave = () => {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("Falta RESEND_API_KEY");
  return key;
};

class ErrorResend extends Error {
  constructor(
    readonly status: number,
    detalle: string,
  ) {
    super(`Resend respondio ${status}: ${detalle}`);
  }
}

/** Una peticion, con un reintento si Resend esta saturado o caido. */
async function pedir<T>(ruta: string, method = "GET", body?: unknown, cabeceras: Record<string, string> = {}): Promise<T> {
  for (let intento = 1; ; intento++) {
    let respuesta: Response;
    try {
      respuesta = await fetch(`${API}${ruta}`, {
        method,
        headers: { Authorization: `Bearer ${clave()}`, "Content-Type": "application/json", ...cabeceras },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(5000),
      });
    } catch (error) {
      if (intento === 1) continue;
      throw error;
    }
    if (respuesta.ok) return (await respuesta.json()) as T;
    if (intento === 1 && (respuesta.status === 429 || respuesta.status >= 500)) {
      await new Promise((resolve) => setTimeout(resolve, 1100));
      continue;
    }
    const detalle = (await respuesta.json().catch(() => null)) as { message?: string } | null;
    throw new ErrorResend(respuesta.status, detalle?.message ?? "sin detalle");
  }
}

export async function buscarContacto(email: string): Promise<Contacto | null> {
  try {
    return await pedir<Contacto>(`/contacts/${encodeURIComponent(email)}`);
  } catch (error) {
    if (error instanceof ErrorResend && error.status === 404) return null;
    throw error;
  }
}

/** Resend rechaza los valores de mas de 2048 bytes. El mensaje entero va en el aviso al equipo. */
function recortar(valor: string, maximo = 2048) {
  const bytes = new TextEncoder().encode(valor);
  if (bytes.length <= maximo) return valor;
  /* `stream` descarta la ultima letra si el corte la parte por la mitad. */
  return `${new TextDecoder().decode(bytes.slice(0, maximo - 3), { stream: true })}…`;
}

export const propiedad = (contacto: Contacto | null, nombre: keyof Propiedades) =>
  String(contacto?.properties?.[nombre]?.value ?? "");

/**
 * Crea o actualiza un contacto y devuelve su id. Si Resend rechaza las propiedades
 * (una sin crear, un valor que no admite), guarda al menos la persona: perder el
 * detalle es malo, perder el contacto es peor.
 */
export async function guardarContacto(
  idPrevio: string | null,
  datos: { email?: string; first_name?: string; last_name?: string; unsubscribed?: boolean },
  propiedades: Propiedades,
): Promise<string> {
  const ruta = idPrevio ? `/contacts/${idPrevio}` : "/contacts";
  const method = idPrevio ? "PATCH" : "POST";
  /* Un campo vacio no borra el dato que ya hubiera. */
  const limpio = (objeto: object) => Object.fromEntries(Object.entries(objeto).filter(([, valor]) => valor !== "" && valor !== undefined));
  const properties = Object.fromEntries(Object.entries(limpio(propiedades)).map(([nombre, valor]) => [nombre, recortar(valor)]));
  try {
    const { id } = await pedir<{ id: string }>(ruta, method, { ...limpio(datos), properties });
    return id;
  } catch (error) {
    if (!(error instanceof ErrorResend) || (error.status !== 400 && error.status !== 422)) throw error;
    console.error("Resend rechazo las propiedades; se guarda el contacto sin ellas", error.message);
    const { id } = await pedir<{ id: string }>(ruta, method, limpio(datos));
    return id;
  }
}

export async function enviarCorreo(
  correo: { to: string; subject: string; text: string; html?: string; reply_to?: string },
  idempotencia: string,
) {
  const from = process.env.CORREO_REMITENTE || "Ownex <hola@ownex.co>";
  await pedir("/emails", "POST", { from, ...correo, to: [correo.to] }, { "Idempotency-Key": idempotencia });
}
