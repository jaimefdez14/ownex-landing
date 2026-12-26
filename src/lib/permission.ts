import type { Localized } from "../i18n/locale";

/**
 * Permiso para recibir comunicaciones por email (26/12/2026).
 *
 * El texto de la casilla vive aqui y solo aqui. Viaja con cada envio y se guarda en
 * el registro junto a la fecha y la pagina, para poder acreditar que acepto cada
 * persona. Siempre sin marcar de inicio (art. 21 de la Ley 34/2002).
 */
export const PERMISSION: Localized<string> = {
  es: "Acepto recibir comunicaciones de Ownex por email, con guías, artículos y novedades. Puedo darme de baja cuando quiera.",
  en: "I agree to receive emails from Ownex, with guides, articles and news. I can unsubscribe at any time.",
};
