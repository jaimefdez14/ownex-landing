/**
 * Dispositivos del equipo, que no se miden (28/12/2026).
 *
 * Se abre una vez `https://ownex.co/?equipo=1` en cada navegador y desde ahi no se
 * envia nada a PostHog, Google Analytics ni Vercel Web Analytics. `?equipo=0` lo
 * deshace. La marca es la misma para todos y no dice de quien es el dispositivo.
 *
 * No es un control de acceso: quien abra el enlace solo consigue que no se le mida.
 *
 * Los articulos no pasan por React y leen la misma clave en
 * `public/articulos/medicion.js`. Si cambia aqui, cambia alli.
 *
 * LIMITE: Safari borra el almacenamiento de un sitio tras siete dias de uso del
 * navegador sin visitarlo. Ahi hay que volver a abrir el enlace.
 */

/* Sin el prefijo `ph_`, que `wipeStoredIdentifiers` borra en `analytics.ts`. */
const KEY = "ownex_equipo";
const PARAM = "equipo";

const isBrowser = () => typeof window !== "undefined";

export function isTeamDevice(): boolean {
  if (!isBrowser()) return false;
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export type TeamChange = "excluded" | "included" | "failed";

let change: TeamChange | null = null;

/**
 * Lee `?equipo=` y lo retira de la direccion, para que no se comparta sin querer.
 * Se llama en `main.tsx` antes de montar: el banner y la analitica ya encuentran la
 * marca puesta en sus primeros efectos.
 */
export function applyTeamLink() {
  if (!isBrowser()) return;

  const url = new URL(window.location.href);
  const value = url.searchParams.get(PARAM);
  if (value !== "1" && value !== "0") return;

  try {
    if (value === "1") window.localStorage.setItem(KEY, "1");
    else window.localStorage.removeItem(KEY);
    change = value === "1" ? "excluded" : "included";
  } catch {
    change = "failed";
  }

  url.searchParams.delete(PARAM);
  window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
}

/** Lo que acaba de cambiar el enlace en esta carga, o `null`. */
export const teamChange = () => change;
