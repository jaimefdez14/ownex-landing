import { env } from "./env";
import { sourceProperties } from "./analytics";
import { PERMISSION } from "./permission";
import type { Locale } from "../i18n/locale";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const isEmail = (value: string) => EMAIL.test(value.trim());

type Lead = {
  origen: "contacto" | "reserva" | "boletin" | "institucional";
  email: string;
  nombre?: string;
  apellido?: string;
  marca?: string;
  mensaje?: string;
  novedades: boolean;
  locale: Locale;
};

/** Envio unico del contacto, de la reserva y de la suscripcion. Lanza si no ha quedado guardado. */
export async function sendLead({ locale, ...lead }: Lead) {
  const response = await fetch(env.formEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      ...lead,
      /* Idioma en el que hay que contestar. Entra como etiqueta en la audiencia. */
      idioma: locale,
      pagina: window.location.pathname,
      permiso_texto: lead.novedades ? PERMISSION[locale] : "",
      ...sourceProperties(),
    }),
  });
  if (!response.ok) throw new Error(String(response.status));
}
