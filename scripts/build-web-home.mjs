/**
 * Escribe el contenido de debajo del anillo dentro de public/web/index.html.
 *
 * La portada es el anillo 3D, una página escrita a mano que no es de Next.
 * Lo que sigue a la última ficha —hero, manifiesto, las siete disciplinas,
 * la selección de PLAY, el contacto y el pie— son componentes de React
 * (src/home/secciones.tsx) que acá se renderizan una vez a HTML estático:
 * la página llega completa en la primera respuesta, la leen buscadores y
 * lectores de pantalla sin ejecutar nada, y el visitante no baja React.
 *
 * Tres salidas:
 *   1. El HTML, entre los marcadores `contenido:estatico` de index.html.
 *   2. public/cosmos/home.css: src/home/home.css, colmena.css (el panal de
 *      agentes, que comparte con /agentes), pie.css (el pie, que
 *      comparte con las páginas de Next), app-demo.css (el celular
 *      de GROW DIGITAL), brand-demo.css (la mesa de BRANDING), play-demo.css
 *      (la pantalla de PLAY), ads-demo.css (la consola de PUBLICIDAD),
 *      el globo de testimonios (testimonial-globe.css + testimonios-globo.css),
 *      immersive.css (H▷ y colmena) y las reglas del logo que se dibuja,
 *      tomadas de globals.css.
 *   3. public/cosmos/home/: src/home/cliente.ts, lo que se mueve. Las escenas
 *      3D quedan en archivos aparte que se piden solo si se llega a verlas.
 *
 * Fuente única: textos y colores salen de public/cosmos/projects.js y del
 * catálogo de PLAY. Si cambian, cambia esto en el próximo build.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import * as esbuild from "esbuild";
import { NAVEGADORES } from "./lib/navegadores.mjs";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const home = path.join(root, "src", "home");
const cosmos = path.join(root, "public", "cosmos");
const indexPath = path.join(root, "public", "web", "index.html");

/* ── 1 · El HTML ──
   El render se empaqueta a un módulo temporal dentro de node_modules/.cache
   para que `react` y `react-dom` resuelvan desde el proyecto. Los .css que
   importan los componentes no hacen falta acá: los junta el paso 2. */
const tmp = path.join(root, "node_modules", ".cache", "hivrido");
await mkdir(tmp, { recursive: true });
const render = path.join(tmp, "home-render.mjs");
await esbuild.build({
  stdin: {
    contents: `import { renderToStaticMarkup } from "react-dom/server";
      import { createElement } from "react";
      import Secciones from "./secciones";
      export const html = renderToStaticMarkup(createElement(Secciones));`,
    resolveDir: home,
    loader: "tsx",
  },
  bundle: true,
  platform: "node",
  format: "esm",
  jsx: "automatic",
  loader: { ".css": "empty" },
  external: ["react", "react-dom"],
  define: { "process.env.NODE_ENV": '"production"' },
  outfile: render,
  logLevel: "error",
});
const { html: secciones } = await import(`${pathToFileURL(render).href}?v=${Date.now()}`);

const OPEN = "<!-- contenido:estatico -->";
const CLOSE = "<!-- /contenido:estatico -->";
let html = await readFile(indexPath, "utf8");
const a = html.indexOf(OPEN);
const b = html.indexOf(CLOSE);
if (a === -1 || b === -1) throw new Error(`No encontré ${OPEN} … ${CLOSE} en public/web/index.html`);
html = html.slice(0, a) + `${OPEN}\n${secciones}\n` + html.slice(b);

// El contador del HUD: "/ 07" sale de la misma lista que el anillo
const { PROJECTS } = await import(pathToFileURL(path.join(cosmos, "projects.js")).href);
const total = String(PROJECTS.length).padStart(2, "0");
html = html.replace(/(<b class="text-white">01<\/b> \/ )\d\d/, `$1${total}`);

/* ── 2 · El CSS ──
   El del logo vive en globals.css junto al resto de la app: se toma de ahí,
   del primer `.hv-logo {` hasta el fin de su bloque de movimiento reducido,
   para no tener dos copias que se desfasen. */
const globals = await readFile(path.join(root, "app", "globals.css"), "utf8");
const logoIni = globals.indexOf(".hv-logo {");
const logoFin = globals.indexOf("}", globals.indexOf(".hv-logo-fill, .hv-logo-stroke, .hv-logo-sweep { animation: none", logoIni));
if (logoIni === -1 || logoFin === -1) throw new Error("No encontré las reglas .hv-logo en app/globals.css");
const css = [
  await readFile(path.join(home, "home.css"), "utf8"),
  await readFile(path.join(home, "colmena.css"), "utf8"),
  await readFile(path.join(home, "pie.css"), "utf8"),
  await readFile(path.join(home, "app-demo.css"), "utf8"),
  await readFile(path.join(home, "brand-demo.css"), "utf8"),
  await readFile(path.join(home, "play-demo.css"), "utf8"),
  await readFile(path.join(home, "ads-demo.css"), "utf8"),
  await readFile(path.join(root, "app", "components", "ui", "testimonial-globe.css"), "utf8"),
  await readFile(path.join(root, "app", "components", "sections", "testimonios-globo.css"), "utf8"),
  await readFile(path.join(root, "app", "components", "immersive", "immersive.css"), "utf8"),
  globals.slice(logoIni, logoFin + 1) + "}",
].join("\n");
const { code: cssMin } = await esbuild.transform(css, { loader: "css", minify: true, target: NAVEGADORES });
await writeFile(path.join(cosmos, "home.css"), cssMin, "utf8");

/* ── 3 · El script ── */
const outdir = path.join(cosmos, "home");
await rm(outdir, { recursive: true, force: true });
await esbuild.build({
  entryPoints: { cliente: path.join(home, "cliente.ts") },
  bundle: true,
  splitting: true,
  format: "esm",
  platform: "browser",
  target: NAVEGADORES,
  minify: true,
  outdir,
  chunkNames: "parte-[hash]",
  // El globo de testimonios es React: su CSS ya va en home.css (paso 2)
  jsx: "automatic",
  loader: { ".css": "empty" },
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "error",
});

/* ── 4 · Las direcciones con versión ──
   /cosmos se cachea una hora con revalidación en segundo plano (vercel.json):
   sin versión en la URL, quien ya vino sigue viendo el CSS y el script viejos
   después de un deploy. Con el hash del contenido, cada cambio es una URL nueva. */
const huella = (txt) => createHash("sha256").update(txt).digest("hex").slice(0, 10);
const clienteJs = await readFile(path.join(outdir, "cliente.js"), "utf8");
html = html
  .replace(/\/cosmos\/home\.css(\?v=[0-9a-f]+)?/g, `/cosmos/home.css?v=${huella(cssMin)}`)
  .replace(/\/cosmos\/home\/cliente\.js(\?v=[0-9a-f]+)?/g, `/cosmos/home/cliente.js?v=${huella(clienteJs)}`);
await writeFile(indexPath, html, "utf8");

console.log(`home -> ${Math.round(secciones.length / 1024)} KiB de HTML, ${Math.round(cssMin.length / 1024)} KiB de CSS`);
