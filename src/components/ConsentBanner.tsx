import { useEffect, useRef, useState } from "react";
import { readConsent, setConsent, subscribeConsent } from "../lib/consent";
import { hasConsentedAnalytics } from "../lib/env";
import { isTeamDevice } from "../lib/teamDevice";
import { track } from "../lib/analytics";
import { useCopy } from "../i18n/locale";
import { LEGAL } from "../i18n/routes";

/*
  El texto ingles dice lo MISMO que el espanol, ni mas ni menos, y eso aqui no es
  estilo: la primera capa del consentimiento tiene que declarar la finalidad (guia de
  la AEPD), y una version que dijera menos dejaria el consentimiento cojo en un idioma
  y no en el otro. El enlace apunta a la politica de cookies del mismo idioma.
*/
const COPY = {
  es: {
    title: "Uso de cookies",
    body: "Usamos cookies propias y de terceros para medir el uso de la web, solo si las aceptas.",
    policy: "Política de cookies",
    reject: "Rechazar",
    accept: "Aceptar",
  },
  en: {
    title: "Use of cookies",
    body: "We use our own and third-party cookies to measure how the site is used, only if you accept.",
    policy: "Cookie policy",
    reject: "Reject",
    accept: "Accept",
  },
};

/**
 * Banner de consentimiento de analitica.
 *
 * Aparece el 02/09/2026, cuando la medicion pasa a usar cookies (ver
 * `lib/analytics.ts`). Hasta entonces el sitio presumia, con razon, de no
 * necesitarlo.
 *
 * LAS CUATRO REGLAS QUE LO GOBIERNAN, y de donde salen:
 *
 *  - Rechazar cuesta lo mismo que aceptar. Los dos botones son la MISMA
 *    variante, el mismo tamano y estan uno al lado del otro. Por eso "Aceptar"
 *    no usa el esmeralda solido del resto de la pagina: seria el unico boton
 *    con resplandor de toda la interfaz, y la guia de la AEPD sobre patrones
 *    enganosos va exactamente contra eso. Aqui el acento de marca se cede a
 *    proposito.
 *  - No hay muro. El banner no bloquea el contenido, no atenua el fondo y no
 *    atrapa el foco: se puede leer la pagina entera sin contestar. Lo unico que
 *    no ocurre mientras tanto es la medicion.
 *  - No hay tercera opcion disfrazada. Ni "seguir navegando", ni una X que
 *    equivalga a un si. Cerrar sin decidir no existe: o se acepta o se rechaza.
 *  - Se puede cambiar de idea. El pie lleva "Preferencias de cookies", que
 *    borra la decision y vuelve a abrir esto (`clearConsent`).
 *
 * SIN JAVASCRIPT NO SE PINTA, y es correcto: sin JavaScript tampoco se carga
 * PostHog, asi que no hay nada que consentir.
 *
 * TARJETA PEQUENA, NO FRANJA - 22/12/2026, peticion de Jaime. Antes era una
 * franja oscura de lado a lado que en un movil tapaba la mitad inferior de la
 * primera pantalla. Ahora es una tarjeta clara que flota abajo: de margen a
 * margen en el telefono y de 380 px abajo a la izquierda desde `sm`, lejos del
 * boton de contacto, que vive abajo a la derecha. El titulo "Uso de cookies"
 * deja de pintarse y pasa a ser el nombre accesible del dialogo. Las cuatro
 * reglas de arriba no cambian: dos botones identicos, sin muro, sin X.
 *
 * TAPA LA BARRA MOVIL. `MobileCtaBar` vive tambien abajo del todo, en `z-40`.
 * Este banner va en `z-50` y la cubre mientras haya una decision pendiente. Es
 * el orden que toca: primero se contesta, despues se convierte. En la practica
 * casi nunca coinciden, porque la barra movil no entra hasta haber dejado atras
 * la primera pantalla, y el banner suele contestarse antes de eso.
 */
export function ConsentBanner() {
  const t = useCopy(COPY);
  const legal = useCopy(LEGAL);
  /*
    `null` significa "todavia no se ha leido el almacenamiento", que es el estado
    del prerenderizado y el del primer pintado. Se distingue del "no hay decision
    guardada" con `open`, y por eso el servidor y el cliente coinciden en pintar
    nada: sin esto, la hidratacion no cuadraria.
  */
  const [open, setOpen] = useState(false);
  const [focusOnOpen, setFocusOnOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    /*
      SIN HERRAMIENTA NO HAY BANNER. `initAnalytics` no carga nada cuando
      `VITE_POSTHOG_KEY` esta vacia y Google Analytics esta apagado (`VITE_GA_ID=off`), asi que un banner ahi seria pedir
      permiso para algo que no va a ocurrir: friccion pura y, encima,
      consentimientos guardados que no consienten nada. Mientras la clave no
      este puesta, el sitio se comporta exactamente como antes de este cambio.
    */
    if (!hasConsentedAnalytics) return;

    /* A un dispositivo del equipo no se le mide, asi que tampoco se le pregunta. */
    setOpen(readConsent() === null && !isTeamDevice());

    return subscribeConsent((state) => {
      setOpen(state === null);
      /*
        Solo se roba el foco cuando el banner REAPARECE por haberse borrado la
        decision desde el pie. En la primera visita el foco se queda donde
        estaba: mover el foco al banner nada mas cargar dejaria a un usuario de
        teclado empezando la pagina por el final.
      */
      if (state === null) setFocusOnOpen(true);
    });
  }, []);

  useEffect(() => {
    if (open && focusOnOpen) {
      panel.current?.focus();
      setFocusOnOpen(false);
    }
  }, [open, focusOnOpen]);

  if (!open) return null;

  const accept = () => {
    setConsent("granted");
    /*
      Se envia despues de guardar el si, asi que ya hay permiso cuando el evento
      entra en la cola. Es el primer evento de la sesion.
    */
    track("consent_granted");
  };

  /*
    Los dos botones comparten ESTA cadena, letra por letra: es lo que garantiza
    que rechazar pese lo mismo que aceptar. 44 px de alto en el telefono, que es
    el minimo para el dedo, y 36 px con raton.
  */
  const boton =
    "min-h-touch flex-1 rounded-md border border-border bg-background px-4 text-label font-medium " +
    "text-foreground transition-colors duration-200 hover:border-foreground/40 " +
    "max-sm:rounded-full sm:min-h-[36px] motion-reduce:transition-none";

  return (
    <div
      ref={panel}
      tabIndex={-1}
      role="dialog"
      aria-label={t.title}
      aria-describedby="consent-body"
      className="consent-banner theme-light fixed inset-x-3 bottom-3 z-50 animate-slide-in rounded-lg border border-border bg-card shadow-[0_1px_2px_rgb(14_15_12_/_6%),0_12px_32px_rgb(14_15_12_/_14%)] outline-none motion-reduce:animate-none sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[380px]"
    >
      {/*
        EL RELLENO VA EN ESTA CAJA, NO EN LA DE FUERA. La de fuera lleva
        `theme-light` y es hermana de otro bloque `theme-light`, y la regla que
        junta dos secciones del mismo tema (`.theme-light + .theme-light` en
        index.css) le pone `padding-top: 0`. El texto quedaba pegado al borde.
      */}
      <div className="p-4">
      {/*
        PRIMERA CAPA A NIVEL DE FINALIDAD - 02/09/2026, decision de Jaime, y
        acortada el 22/12/2026 al pasar a tarjeta.

        Dice lo que la guia de la AEPD pide de la primera capa: quien pone las
        cookies (propias y de terceros), para que (medir el uso), que no se
        instalan sin un si, las dos respuestas y el enlace a la segunda capa. La
        grabacion del recorrido es una TECNICA dentro de esa finalidad, no una
        finalidad distinta, asi que vive en la politica de cookies, que la
        describe entera en su apartado 3 y la anuncia ya en su entradilla.

        SE ADVIRTIO, y la advertencia sigue en pie: al quedarse en la finalidad,
        TODO el peso recae en que la segunda capa este a un clic y sea explicita.
        Si algun dia se toca el enlace de abajo, o la politica de cookies deja de
        hablar claro de la grabacion en su primer parrafo, este aviso se queda
        corto y hay que volver a subir el detalle aqui.

        LO QUE NO SE PUEDE HACER, y se planteo: juntar esto con unos terminos y
        condiciones. El consentimiento tiene que ser especifico (art. 4.11 del
        RGPD); un boton que acepta dos cosas a la vez no vale para ninguna.
      */}
      <p id="consent-body" className="text-[13px] font-normal leading-[19px] text-text-secondary">
        {t.body}{" "}
        <a
          href={legal.cookies}
          /* `whitespace-nowrap`: sin esto el enlace se parte y deja "de
             cookies" solo en una segunda linea. Que salte entero. */
          className="whitespace-nowrap text-foreground underline underline-offset-4"
        >
          {t.policy}
        </a>
      </p>

      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => setConsent("denied")} className={boton}>
          {t.reject}
        </button>
        <button type="button" onClick={accept} className={boton}>
          {t.accept}
        </button>
      </div>
      </div>
    </div>
  );
}
