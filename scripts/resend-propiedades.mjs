/**
 * Crea en Resend las propiedades de los contactos que falten. Se puede repetir.
 * Una propiedad sin crear hace que Resend rechace el detalle del contacto.
 *
 * Uso: npm run resend:propiedades (lee RESEND_API_KEY de .env.local)
 */
import { readFileSync } from "node:fs";

const clave = process.env.RESEND_API_KEY;
if (!clave) throw new Error("Falta RESEND_API_KEY en .env.local");

const fuente = readFileSync(new URL("../api/_resend.ts", import.meta.url), "utf8");
const bloque = fuente.slice(fuente.indexOf("export type Propiedades"), fuente.indexOf("}>;"));
const nombres = [...bloque.matchAll(/^ {2}(\w+): /gm)].map((m) => m[1]);

const pedir = async (ruta, opciones = {}) => {
  await new Promise((resolve) => setTimeout(resolve, 200));
  const r = await fetch(`https://api.resend.com${ruta}`, {
    ...opciones,
    headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json" },
  });
  const cuerpo = await r.json();
  if (!r.ok) throw new Error(`Resend respondió ${r.status}: ${cuerpo.message}`);
  return cuerpo;
};

const { data } = await pedir("/contact-properties?limit=100");
const hay = new Set(data.map((p) => p.key));
for (const key of nombres.filter((n) => !hay.has(n))) {
  await pedir("/contact-properties", { method: "POST", body: JSON.stringify({ key, type: "string" }) });
  console.log(`Creada: ${key}`);
}
console.log(`${nombres.length} propiedades listas`);
