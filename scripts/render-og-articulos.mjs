/**
 * Genera la imagen de compartir de cada articulo (1200x630), con su titulo y su
 * ilustracion, y apunta a ella las etiquetas del HTML. 27/12/2026.
 *
 * Uso: npm run og:articulos            todos
 *      npm run og:articulos -- slug    solo los que contengan ese texto
 *
 * Como `render-og.mjs`, no forma parte de `npm run build`: se ejecuta al publicar
 * un articulo o al cambiar su titulo. Usa el Chrome instalado en la maquina.
 */

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, dirname, basename } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
/* Cambia esta fecha al rehacer las tarjetas: las redes guardan la imagen por su direccion. */
const VERSION = "2026-12-27";
const DIRS = ["public/articulos", "public/en/articles"];
const only = process.argv[2];

const executablePath = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((path) => path && existsSync(path));

if (!executablePath) {
  console.error("No se ha encontrado un Chrome instalado. Indica la ruta con CHROME_PATH=...");
  process.exit(1);
}

const logo = readFileSync(resolve(root, "scripts/assets/og-image.html"), "utf8").match(/<svg class="logo"[\s\S]*?<\/svg>/)[0];
const asset = (path) => pathToFileURL(resolve(root, "public", path)).href;

const template = (title, art, section) => `<!doctype html><html><head><meta charset="utf-8" /><style>
  @font-face { font-family: Inter; font-weight: 400; src: url("${asset("fonts/inter-latin-400-normal.woff2")}") format("woff2"); }
  @font-face { font-family: Inter; font-weight: 500; src: url("${asset("fonts/inter-latin-500-normal.woff2")}") format("woff2"); }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; background: #0e0f0c; color: #f4f5f1; font-family: Inter, sans-serif; position: relative; overflow: hidden; }
  .art { position: absolute; right: -150px; top: 0; height: 630px; width: 1260px; object-fit: cover; opacity: .5;
         -webkit-mask-image: linear-gradient(90deg, transparent 34%, #000 78%); }
  .in { position: absolute; inset: 0; padding: 68px 76px; display: flex; flex-direction: column; justify-content: space-between; }
  .logo { height: 36px; width: auto; align-self: flex-start; }
  h1 { font-size: 64px; line-height: 1.08; font-weight: 500; letter-spacing: -.03em; max-width: 800px; text-wrap: balance; }
  .foot { display: flex; gap: 14px; font-size: 22px; color: #a8ada4; }
  .foot b { font-weight: 500; color: #10b981; }
</style></head><body><img class="art" src="${asset(art)}" alt="" />
<div class="in">${logo}<h1>${title}</h1><p class="foot"><b>${section}</b><span>ownex.co</span></p></div>
<script>
  const h = document.querySelector("h1"); let s = 64;
  while (h.offsetHeight > 330 && s > 40) h.style.fontSize = --s + "px";
</script></body></html>`;

const jobs = DIRS.flatMap((dir) =>
  readdirSync(resolve(root, dir))
    .filter((file) => file.endsWith(".html") && file !== "index.html" && (!only || file.includes(only)))
    .map((file) => ({ dir, file })),
);

const browser = await puppeteer.launch({ executablePath, headless: "new", args: ["--allow-file-access-from-files"] });

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  const temp = resolve(tmpdir(), "ownex-og-articulo.html");

  for (const { dir, file } of jobs) {
    const path = resolve(root, dir, file);
    const html = readFileSync(path, "utf8");
    const title = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/\s+/g, " ").trim();
    const art = html.match(/\/articulos\/portadas\/[\w-]+\.svg/)[0].slice(1);
    const name = `${basename(file, ".html")}.jpg`;
    const outDir = resolve(root, dir, "compartir");
    mkdirSync(outDir, { recursive: true });

    writeFileSync(temp, template(title, art, dir.includes("/en/") ? "Resources" : "Recursos"));
    await page.goto(pathToFileURL(temp).href, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await page.screenshot({ path: resolve(outDir, name), type: "jpeg", quality: 86 });

    const url = `https://ownex.co/${dir.replace("public/", "")}/compartir/${name}?v=${VERSION}`;
    writeFileSync(path, html.replace(/https:\/\/ownex\.co\/(?:og-image(?:-en)?\.png|[\w/]+\/compartir\/[\w-]+\.jpg)(?:\?v=[\d-]+)?/g, url));
    console.log(`${dir}/compartir/${name}`);
  }
} finally {
  await browser.close();
}
