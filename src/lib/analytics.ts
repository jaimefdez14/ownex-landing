/**
 * Analitica (§11). PostHog en host europeo.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * MEDICION COMPLETA, CON CONSENTIMIENTO - 02/09/2026, decision de Jaime
 * ══════════════════════════════════════════════════════════════════════════
 *
 * Hasta hoy este fichero iniciaba PostHog con `persistence: "memory"`,
 * `autocapture: false`, `capture_pageview: false` y la grabacion de sesion
 * desactivada. Esa configuracion no escribia nada en el equipo de nadie, y por
 * eso el sitio no necesitaba banner. Tambien significaba que solo se veian los
 * catorce eventos manuales de esta lista: ni una pagina vista, ni un segundo de
 * duracion, ni un clic fuera de los botones instrumentados a mano.
 *
 * Se cambia a proposito y sabiendo lo que cuesta: vuelve el banner de
 * consentimiento que se habia evitado, y las paginas legales se reescriben para
 * decir la verdad. A cambio se obtiene duracion de la visita, mapa de clics,
 * profundidad de scroll, visitante recurrente, atribucion de campana y
 * grabacion de sesion.
 *
 * LA REGLA QUE NO SE NEGOCIA: mientras no haya un si explicito, este modulo NO
 * escribe nada en el navegador, no graba y no reconoce a nadie. Ver `consent.ts`.
 *
 * QUIEN RECHAZA SE CUENTA, NADA MAS - 30/12/2026, decision de Jaime. Hasta hoy un
 * rechazo era indistinguible de no tener analitica. Desde hoy suma una visita
 * anonima, sin cookies ni almacenamiento (`loadAnonymous`). Quien todavia no ha
 * contestado al banner sigue sin cargar PostHog. Lo que se envia esta en
 * `ANONYMOUS_PROPS` y lo que se dice de ello, en `public/privacidad.html` §4.
 *
 * DOS DECISIONES QUE SE MANTIENEN DE LA VERSION ANTERIOR:
 * 1. Se carga de forma diferida, despues del primer pintado, para no penalizar
 *    el LCP. Ahora ademas se carga despues de una interaccion humana, asi que
 *    nunca compite con la primera pantalla.
 * 2. `posthog-js` sigue siendo una importacion dinamica, o sea que quien no ha
 *    contestado al banner no descarga ni un byte de la libreria.
 */

import { env } from "./env";
import { readConsent, subscribeConsent } from "./consent";
import { isTeamDevice } from "./teamDevice";

type Props = Record<string, unknown>;

export type AnalyticsEvent =
  | "landing_view"
  /* WEB NUEVA 13/12/2026: calculadora de planes y apertura de la ventana de solicitud. */
  | "pricing_calc"
  | "request_open"
  | "cta_click"
  | "section_view"
  | "faq_open"
  | "form_start"
  | "form_submit_success"
  | "form_submit_error"
  | "calendar_click"
  /* Alta en las comunicaciones por email (26/12/2026). */
  | "subscribe_success"
  | "calculator_interaction"
  /* Atajo de la calculadora para salir del estado de cobertura insuficiente. */
  | "calculator_shortcut"
  /*
    Modalidad elegida en el conmutador equity / deuda del simulador (04/09/2026).
    Es la senal que dice cual de los dos instrumentos interesa de verdad, y es
    barata: llega en cuanto alguien toca el control, mucho antes del correo. Se
    manda en cada cambio, no solo en el primero, porque lo que interesa es sobre
    cual se acaba parando y no que alguien lo probara.
  */
  | "calculator_mode"
  | "calculator_lead_submit"
  /*
    Tramo elegido en el cebo del hero. Es la unica senal que da la primera
    pantalla sobre el TAMANO de comunidad que se reconoce en la propuesta, y llega
    antes de que nadie rellene nada. Se manda en cada pulsacion, no solo en la
    primera: lo que interesa es el ultimo tramo elegido, no que alguien lo tocara.
  */
  | "hero_estimate"
  /*
    Sector elegido en las fichas de "En la practica". Es el unico dato de la
    pagina que dice a QUE sector pertenece quien la visita, asi que vale para
    saber cual mover al principio de la lista y cuales sobran.
  */
  | "sector_select"
  /*
    Acceso elegido en "Como funciona". Se retiro el 27/08 al desaparecer la barra
    de pestañas y vuelve el 28/08 con el escaparate anclado, que tiene sus tres
    puntos pulsables. Dice si al visitante le interesa mas la parte regulatoria,
    la operativa o la del accionista, que es la senal mas barata que da la pagina
    sobre por donde entrar en la conversacion.

    OJO: solo se dispara al PULSAR un punto, no cuando el escaparate cambia solo
    al desplazarse. Si se disparara con el scroll, cada visita mandaria los tres y
    el dato dejaria de decir nada.
  */
  | "surface_select"
  /*
    Respuesta al banner de consentimiento. Solo se envia el "acepto". Quien
    rechaza suma una visita anonima (`loadAnonymous`), sin un evento propio.
  */
  | "consent_granted"
  /*
    Cambio de idioma desde el conmutador (16/09/2026). Lleva `from` y `to`. Junto con
    la propiedad `idioma` que viaja en TODOS los eventos (ver `track`), es lo que dice
    cuanto trafico usa la version inglesa y si convierte distinto.
  */
  | "language_switch";

type PostHogClient = {
  init: (key: string, config: Props) => void;
  capture: (event: string, props?: Props) => void;
  opt_out_capturing: () => void;
  reset: () => void;
};

let client: PostHogClient | null = null;
let loading = false;
/** El cliente en marcha es el del recuento anonimo, que solo manda la visita. */
let anonymous = false;
const queue: Array<[AnalyticsEvent, Props | undefined]> = [];

const isBrowser = () => typeof window !== "undefined";

/*
  SOLO SE MIDE EN LA WEB PUBLICADA - 29/12/2026. Las pruebas en local, las vistas
  previas y la direccion de `vercel.app` iban al mismo proyecto que las visitas.
  Van escritos a mano y no leidos de `VITE_SITE_URL`: un valor mal puesto en Vercel
  apagaria la medicion en silencio.
*/
const MEASURED_HOSTS = new Set(["ownex.co", "www.ownex.co"]);

/** Esta visita se mide, siempre que ademas haya consentimiento. */
const isMeasured = () =>
  isBrowser() && MEASURED_HOSTS.has(window.location.hostname) && !isTeamDevice();

/** Parametros de campana y procedencia, adjuntos a la vista inicial. */
export function sourceProperties(): Props {
  if (!isBrowser()) return {};
  const params = new URLSearchParams(window.location.search);
  const props: Props = { referrer: document.referrer || "directo" };
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
    const value = params.get(key);
    if (value) props[key] = value;
  }
  return props;
}

function flush() {
  if (!client) return;
  while (queue.length > 0) {
    const next = queue.shift();
    if (next) client.capture(next[0], next[1]);
  }
}

/** Despues del primer pintado y con plazo maximo. */
function whenIdle(cb: () => void) {
  /*
    EL `timeout` NO ES DECORATIVO - 02/09/2026.

    `requestIdleCallback` solo dispara cuando el navegador encuentra un hueco
    libre, y esta pagina no se lo da: el hero lleva un lienzo WebGL
    (`GradientWaves`) pintando en cada fotograma mientras esta a la vista. Sin
    plazo maximo, la llamada se puede quedar esperando indefinidamente, y eso es
    lo que pasaba: al aceptar el banner, PostHog no llegaba a cargarse hasta la
    siguiente recarga de la pagina. Se detecto probandolo en el navegador, no
    leyendo el codigo.

    Con `timeout` el navegador se compromete a ejecutarlo pasado ese plazo aunque
    nunca haya estado ocioso. Sigue siendo posterior al primer pintado, que es
    para lo que estaba puesto el `requestIdleCallback`, asi que el LCP no se
    resiente.

    El fallo venia de antes de este cambio: la version sin consentimiento tenia
    la misma llamada sin plazo. Alli se notaba menos porque `initAnalytics`
    corria al montar, cuando el lienzo todavia no habia arrancado.
  */
  const idle = (
    window as unknown as {
      requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => void;
    }
  ).requestIdleCallback;

  if (typeof idle === "function") {
    idle(cb, { timeout: 2000 });
  } else {
    window.setTimeout(cb, 1200);
  }
}

function load() {
  if (!isBrowser() || loading || client) return;
  if (!env.posthogKey) return;
  loading = true;

  const start = () => {
    /* El consentimiento se pudo retirar entre la programacion y la ejecucion. */
    if (readConsent() !== "granted") {
      loading = false;
      return;
    }

    import("posthog-js")
      .then((mod) => {
        if (readConsent() !== "granted") {
          loading = false;
          return;
        }

        const posthog = mod.default as unknown as PostHogClient;
        posthog.init(env.posthogKey, {
          api_host: env.posthogHost,

          /*
            Con cookie, que es lo que cambia respecto a la version anterior.
            `localStorage+cookie` es lo que permite reconocer al visitante
            recurrente y coser la sesion entre la landing y las paginas legales,
            que son documentos HTML sueltos y cargan de cero.
          */
          persistence: "localStorage+cookie",

          /*
            Cookie de este host y nada mas. Por defecto PostHog la escribe en el
            dominio padre para compartirla entre subdominios, y aqui eso no
            aporta nada (solo hay un sitio) pero complica borrarla: una cookie de
            `.ownex.co` no se elimina desde una pagina de `ownex.co` si no se
            acierta con el dominio exacto. Retirar el consentimiento tiene que
            funcionar siempre, asi que se renuncia a esa funcion.
          */
          cross_subdomain_cookie: false,

          /*
            NADIE INICIA SESION EN ESTA PAGINA, asi que no hay una sola persona
            que identificar: `identified_only` evita que PostHog cree una ficha
            de persona por cada visitante anonimo. Encaja con lo que dice la
            politica de privacidad (que PostHog no recibe tu nombre ni tu correo,
            ni siquiera al enviar el formulario) y de paso evita pagar por fichas
            que no sirven para nada. Nunca se llama a `identify`.
          */
          person_profiles: "identified_only",

          /* Paginas vistas y, sobre todo, `$pageleave`: sin el segundo evento
             no hay forma de calcular cuanto ha durado una visita. */
          capture_pageview: true,
          capture_pageleave: true,

          /* Clics, envios y cambios de campo sin instrumentar nada a mano. Es
             la base sobre la que PostHog dibuja el mapa de calor. */
          autocapture: true,
          enable_heatmaps: true,

          /*
            GRABACION DE SESION, con las mascaras puestas.

            `maskAllInputs` es el valor por defecto de PostHog, pero va escrito
            a proposito: en esta pagina el formulario recoge nombre, correo y
            marca, o sea datos personales de un tercero, y una grabacion que los
            capturase convertiria un problema de analitica en uno de proteccion
            de datos. `maskTextSelector` extiende la mascara a cualquier nodo
            marcado con `data-ph-mask`, para tapar tambien texto que no sea un
            campo de formulario.
          */
          disable_session_recording: false,
          session_recording: {
            maskAllInputs: true,
            maskTextSelector: "[data-ph-mask]",
          },
        });

        client = posthog;
        flush();
      })
      .catch(() => {
        loading = false;
      });
  };

  whenIdle(start);
}

/* ═══════════════════ RECUENTO ANONIMO DE QUIEN RECHAZA ════════════════════
 *
 * `cookieless_mode: "always"` no crea cookie ni toca el almacenamiento. PostHog
 * separa unas visitas de otras en su servidor, con un codigo que sale de la IP y
 * del navegador, cambia cada dia y no se puede deshacer.
 *
 * Exige «Cookieless tracking» activado en el proyecto de PostHog (Settings > Web
 * analytics). Apagado, PostHog descarta estas visitas sin avisar.
 */

/** Lo unico que sale del navegador. Una propiedad nueva se queda fuera hasta que se anada aqui. */
const ANONYMOUS_PROPS = new Set([
  /* Las que PostHog necesita para aceptar el evento y calcular el codigo del dia. */
  "token", "distinct_id", "$cookieless_mode", "$raw_user_agent", "$host", "$lib", "$lib_version",
  "$process_person_profile", "$insert_id", "$time",
  /* Pagina, procedencia y tipo de aparato. */
  "$pathname", "$current_url", "$referrer", "$referring_domain",
  "utm_source", "utm_medium", "utm_campaign",
  "$device_type", "$os", "$browser",
]);

const withoutQuery = (value: unknown) =>
  typeof value === "string" ? value.split(/[?#]/)[0] : value;

type Captured = { event: string; properties: Props; $set?: Props; $set_once?: Props };

/** Deja pasar la visita y su final, recortados. Exportada para poder probarla. */
export function anonymise(captured: Captured | null): Captured | null {
  if (!captured || (captured.event !== "$pageview" && captured.event !== "$pageleave")) return null;

  const properties: Props = {};
  for (const [key, value] of Object.entries(captured.properties)) {
    if (ANONYMOUS_PROPS.has(key)) properties[key] = value;
  }

  /* Sin parametros en ninguna direccion: ahi puede viajar un codigo que identifique. */
  properties.$current_url = withoutQuery(properties.$current_url);
  properties.$referrer = withoutQuery(properties.$referrer);

  /* El codigo de un enlace personal dice de quien es la visita, asi que no sale. */
  if (properties.utm_medium === "personal") {
    delete properties.utm_source;
    delete properties.utm_medium;
    delete properties.utm_campaign;
  }

  properties.sin_cookies = true;
  properties.idioma = document.documentElement.lang || "es";

  const clean = { ...captured, properties };
  delete clean.$set;
  delete clean.$set_once;
  return clean;
}

function loadAnonymous() {
  if (!isBrowser() || loading || client || !env.posthogKey) return;
  loading = true;

  whenIdle(() => {
    /* Pudo cambiar de idea entre la programacion y la ejecucion. */
    if (readConsent() !== "denied") {
      loading = false;
      return;
    }

    import("posthog-js")
      .then((mod) => {
        if (readConsent() !== "denied") {
          loading = false;
          return;
        }

        const posthog = mod.default as unknown as PostHogClient;
        posthog.init(env.posthogKey, {
          api_host: env.posthogHost,
          cookieless_mode: "always",
          disable_persistence: true,
          person_profiles: "identified_only",
          capture_pageview: true,
          capture_pageleave: true,
          before_send: anonymise,

          /* Todo lo demas, apagado aqui y no solo en los ajustes del proyecto. */
          autocapture: false,
          rageclick: false,
          enable_heatmaps: false,
          capture_dead_clicks: false,
          capture_performance: false,
          capture_exceptions: false,
          disable_session_recording: true,
          disable_surveys: true,
          disable_web_experiments: true,
          disable_external_dependency_loading: true,
          advanced_disable_flags: true,
        });
        client = posthog;
        anonymous = true;
      })
      .catch(() => {
        loading = false;
      });
  });
}

/* ═══════════════════════════ GOOGLE ANALYTICS 4 ═══════════════════════════
 *
 * Anadido el 16/09/2026, a peticion de Jaime, junto a PostHog y NO en su lugar.
 *
 * El fragmento que da Google se pega en el `<head>` y empieza a medir al cargar
 * la pagina. Aqui no puede ir asi: escribe la cookie `_ga` antes de que nadie
 * haya contestado al banner, que es exactamente lo que `consent.ts` existe para
 * impedir. Por eso se reproduce el mismo fragmento, linea a linea, pero solo se
 * ejecuta despues del si, con las mismas reglas que PostHog: nada antes del
 * permiso, cookie de este host y borrado real al retirarlo.
 */

type Gtag = (...args: unknown[]) => void;

let gaStarted = false;

function gtagFn(): Gtag | null {
  const w = window as unknown as { gtag?: Gtag };
  return typeof w.gtag === "function" ? w.gtag : null;
}

function loadGoogle() {
  if (!isBrowser() || gaStarted || !env.gaId) return;
  gaStarted = true;

  /*
    La cola (`dataLayer` y `gtag`) se define en el acto: no descarga nada ni
    escribe cookies, y asi el `consent_granted` que manda el banner justo despues
    del si no se pierde. Lo unico que espera al hueco libre es la libreria.
  */
  const w = window as unknown as { dataLayer: unknown[]; gtag: Gtag };
  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag() {
    // gtag.js exige el objeto `arguments`, no un array: con `...args` no mide.
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer.push(arguments);
  };
  w.gtag("js", new Date());
  w.gtag("config", env.gaId, {
    /*
      `none` escribe la cookie sin atributo `domain`, o sea solo para este host.
      Con el `auto` por defecto iria a `.ownex.co` y el borrado de
      `wipeStoredIdentifiers` fallaria en silencio, igual que se explica para
      PostHog con `cross_subdomain_cookie`.
    */
    cookie_domain: "none",
    /* 12 meses, lo mismo que declara la politica de cookies. El defecto son 24. */
    cookie_expires: 60 * 60 * 24 * 365,
    /* Sin senales publicitarias: la politica dice que no hay remarketing. */
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  whenIdle(() => {
    if (readConsent() !== "granted") return;

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(env.gaId)}`;
    document.head.appendChild(script);
  });
}

/**
 * Borra todo lo que PostHog haya escrito en este navegador.
 *
 * POR QUE A MANO. `opt_out_capturing()` no borra el identificador: apunta la
 * negativa DENTRO de la misma persistencia y la deja donde estaba, y `reset()`
 * genera un identificador nuevo en lugar de quitarlo. Se comprobo en el
 * navegador: tras retirar el consentimiento, la cookie `ph_..._posthog` seguia
 * ahi. Eso convertiria en falsa la frase de la politica de cookies que promete
 * que al retirarlo el identificador se elimina, asi que se elimina de verdad.
 *
 * Se barre por prefijo `ph_` y no por nombre exacto porque PostHog escribe
 * varias claves (el identificador, el id de ventana, la marca de sesion) y la
 * lista cambia entre versiones. El prefijo es suyo y de nadie mas. Desde el
 * 16/09/2026 barre tambien `_ga` y `_ga_<id>`, las dos cookies de Google Analytics.
 */
function wipeStoredIdentifiers() {
  if (!isBrowser()) return;

  try {
    for (const raw of document.cookie.split(";")) {
      const name = raw.split("=")[0].trim();
      if (name.startsWith("ph_") || name === "_ga" || name.startsWith("_ga_")) {
        document.cookie = `${name}=; max-age=0; path=/`;
      }
    }
  } catch {
    /* Sin cookies que recorrer, no hay nada que borrar. */
  }

  for (const store of [window.localStorage, window.sessionStorage]) {
    try {
      for (const key of Object.keys(store)) {
        if (key.startsWith("ph_")) store.removeItem(key);
      }
    } catch {
      /* Almacenamiento no disponible: tampoco habia nada escrito. */
    }
  }
}

/**
 * Corta la medicion y borra el identificador guardado por PostHog.
 *
 * TERMINA RECARGANDO LA PAGINA, y no por comodidad. Se probo la version sin
 * recarga y no funcionaba: mientras la instancia de PostHog sigue viva vuelve a
 * escribir su almacenamiento por su cuenta, asi que la cookie reaparecia unos
 * milisegundos despues de borrarla. `opt_out_capturing()` no ayuda, porque su
 * forma de recordar la negativa es precisamente guardarla en esa misma cookie.
 *
 * La libreria no ofrece ninguna manera de descargarse. Recargar es la unica que
 * garantiza lo que promete la politica de cookies: que al retirar el permiso el
 * identificador desaparece del navegador. En la pagina siguiente el
 * consentimiento ya es nulo, PostHog no se inicia y no queda nada que escriba.
 *
 * Solo se recarga si PostHog o Google Analytics llegaron a arrancar. Quien nunca acepto no tiene nada
 * que borrar, y ahi el enlace del pie se limita a reabrir el banner.
 */
function unload() {
  queue.length = 0;

  /*
    `loading` vuelve a cero, y no es un detalle. Es el pestillo que impide cargar
    la libreria dos veces; si `unload` lo dejara puesto, un visitante que rechaza
    y luego acepta se quedaria sin medir hasta recargar la pagina, en silencio.
    Aparecio probando ese recorrido exacto en el navegador.
  */
  loading = false;

  const wasRunning = client !== null || gaStarted;
  gaStarted = false;

  if (client) {
    try {
      /* Corta la captura y la grabacion en el acto, antes de la recarga. */
      client.opt_out_capturing();
      client.reset();
    } catch {
      /* Si la libreria ya no responde, basta con soltarla y limpiar. */
    }
    client = null;
    anonymous = false;
  }

  wipeStoredIdentifiers();

  if (wasRunning) window.location.reload();
}

/**
 * Punto de entrada unico, llamado una vez desde `App`.
 *
 * Arranca la medicion si ya hay consentimiento y se queda escuchando, para que
 * aceptar o retirar el permiso surta efecto en el acto y sin recargar.
 */
export function initAnalytics() {
  if (!isBrowser()) return;

  /* Fuera de la web publicada o en un dispositivo del equipo (`teamDevice.ts`) no se
     carga nada, tampoco si se acepta el banner, y se borra el identificador que
     hubiera de antes. */
  if (!isMeasured()) {
    wipeStoredIdentifiers();
    return;
  }

  if (readConsent() === "granted") {
    load();
    loadGoogle();
  } else {
    /*
      Sin permiso, toda carga de pagina empieza barriendo lo que PostHog hubiera
      dejado. Cubre el rastro que la propia libreria escribe al descargarse la
      pagina anterior (su evento de salida) y el de quien retiro el permiso desde
      otra pestaña. Aqui es seguro porque no hay ninguna instancia viva que pueda
      volver a escribirlo.
    */
    wipeStoredIdentifiers();
    if (readConsent() === "denied") loadAnonymous();
  }

  subscribeConsent((state) => {
    if (state === "granted") {
      load();
      loadGoogle();
    } else {
      unload();
      if (state === "denied") loadAnonymous();
    }
  });
}

export function track(event: AnalyticsEvent, props?: Props) {
  if (!isMeasured()) return;

  /*
    EL IDIOMA VA EN CADA EVENTO - 16/09/2026. Los rotulos que se mandan (`label`) se
    quedan en espanol a proposito, como identificadores estables: si cambiaran con el
    idioma, el mismo boton contaria como dos en cada embudo. Lo que separa las dos
    versiones es esta propiedad, que se lee del `lang` del documento.
  */
  props = { idioma: document.documentElement.lang || "es", ...props };

  /*
    GA recibe los mismos eventos. Antes de que cargue `gtag.js` la funcion ya
    existe y apila en `dataLayer`, asi que no hace falta cola propia. `gtag` solo
    existe si hubo consentimiento, porque solo lo define `loadGoogle`.
  */
  const gtag = gtagFn();
  if (gtag && readConsent() === "granted") gtag("event", event, props);

  if (client) {
    /* De quien rechaza no se mide lo que hace, solo que ha entrado. */
    if (!anonymous) client.capture(event, props);
    return;
  }

  /*
    La cola solo existe para el hueco entre el si y el momento en que la
    libreria termina de cargar. Sin consentimiento no se acumula nada: un evento
    guardado antes del si acabaria enviandose despues, o sea midiendo un
    comportamiento anterior al permiso, que es justo lo que el permiso impide.
  */
  if (readConsent() !== "granted") return;

  queue.push([event, props]);
  if (queue.length > 40) queue.shift();
}
