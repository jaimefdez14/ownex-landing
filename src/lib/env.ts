/**
 * Lectura unica de las variables de entorno (§15).
 * Se lee de forma segura tambien durante el prerenderizado, donde no hay navegador.
 */

const raw = import.meta.env;

const read = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

export const env = {
  formEndpoint: read(raw.VITE_FORM_ENDPOINT) || "/api/lead",
  posthogKey: read(raw.VITE_POSTHOG_KEY),
  /* Host de INGESTA de la nube europea, no el del panel (`eu.posthog.com`). */
  posthogHost: read(raw.VITE_POSTHOG_HOST) || "https://eu.i.posthog.com",
  /*
    Google Analytics 4 (16/09/2026). El identificador de medicion es publico: va
    en el HTML de cualquier sitio que use GA. Se deja con valor por defecto para
    que funcione sin tocar Vercel, y vaciar la variable no lo apaga (usa "off").
  */
  gaId: read(raw.VITE_GA_ID) === "off" ? "" : read(raw.VITE_GA_ID) || "G-GC3B6M7C7S",
  contactEmail: read(raw.VITE_CONTACT_EMAIL),
  linkedinUrl: read(raw.VITE_LINKEDIN_URL),
  siteUrl: read(raw.VITE_SITE_URL) || "https://ownex.co",
};

/**
 * Agenda de citas de Google Calendar. Sin valor, o con una direccion que no sea de
 * Google, no hay calendario y el formulario se queda con su mensaje de siempre.
 *
 * Se puede poner la direccion larga (la del `src` del codigo de insercion) o el
 * enlace corto. El corto no se puede meter en un marco, asi que `embedUrl` queda
 * vacio y el boton lo abre en otra pestaña.
 */
function readCalendar(value: string) {
  const none = { url: "", embedUrl: "" };
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return none;
  }
  if (parsed.protocol !== "https:") return none;
  if (parsed.hostname === "calendar.app.google") return { url: parsed.href, embedUrl: "" };
  if (parsed.hostname !== "calendar.google.com" || !parsed.pathname.includes("/appointments/")) return none;

  parsed.searchParams.delete("gv");
  const url = parsed.href;
  /* Google solo deja incrustar la ruta con `/calendar` delante. La que se copia de
     la pagina de reservas no lo lleva y responde `X-Frame-Options: SAMEORIGIN`. */
  if (!parsed.pathname.startsWith("/calendar/")) parsed.pathname = `/calendar${parsed.pathname}`;
  parsed.searchParams.set("gv", "true");
  return { url, embedUrl: parsed.href };
}

export const calendar = readCalendar(read(raw.VITE_CALENDAR_URL));
export const hasCalendar = calendar.url.length > 0;
/** En desarrollo se enseña el paso 2 con un hueco de prueba aunque falte la agenda. */
export const showsCalendar = hasCalendar || import.meta.env.DEV;

/** Correo mostrado en la interfaz. Sin valor confirmado, no se inventa ninguno (§12.5). */
/** Hay alguna herramienta que pida consentimiento. Sin ninguna, no sale el banner. */
export const hasConsentedAnalytics = Boolean(env.posthogKey || env.gaId);

export const contactEmail = env.contactEmail;
export const hasContactEmail = contactEmail.length > 0;
