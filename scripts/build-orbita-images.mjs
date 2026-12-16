/**
 * Variantes chicas de las fotos que usa la órbita del índice de artistas
 * (app/artistas/OrbitaRoster.tsx), a partir de las galerías de cada uno.
 *
 * La órbita pinta las fotos a unos 120 px (las fichas que giran) y a 420 px
 * (quien está al frente), y las galerías las tienen a 720 × 1080: bajarlas
 * enteras para eso es pagar varias veces el peso que se ve. Las variantes van
 * commiteadas; el manifiesto guarda el hash de cada fuente y, si coincide,
 * no se toca nada (el build de Vercel no tiene que generar, y git no conserva
 * fechas como para comparar mtimes). Si una foto cambia, se regenera acá.
 *
 * La lista sale de app/artistas/orbita.ts: cada ruta que figura ahí tiene que
 * existir en public/images/artistas/orbita/.
 *
 * Corre antes de `next build`, vía el script `prebuild`.
 */
import { readFile, writeFile, mkdir, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const fuente = path.join(root, "public", "images", "artistas");
const salida = path.join(fuente, "orbita");
const manifiestoRuta = path.join(root, "scripts", "orbita-images.manifest.json");

/* Quien ocupa el centro va grande; las fichas del anillo, chicas. */
const TAMANOS = { retrato: { ancho: 600, calidad: 80 }, ficha: { ancho: 280, calidad: 72 } };

/* [carpeta/archivo de la galería, tamaño] — el mismo par que declara orbita.ts */
const lista = JSON.parse(
  (await readFile(path.join(root, "app", "artistas", "orbita.ts"), "utf8"))
    .match(/\/\* imagenes:inicio \*\/[\s\S]*?(\[[\s\S]*\])[\s\S]*?\/\* imagenes:fin \*\//)[1]
    .replace(/\/\/.*$/gm, "")
    .replace(/(\w+):/g, '"$1":')
    .replace(/'/g, '"')
    .replace(/,\s*([\]}])/g, "$1"),
);

const sha = async (p) => createHash("sha256").update(await readFile(p)).digest("hex").slice(0, 16);
const existe = async (p) => { try { await stat(p); return true; } catch { return false; } };
const leer = async (p) => { try { return JSON.parse(await readFile(p, "utf8")); } catch { return {}; } };

await mkdir(salida, { recursive: true });
const manifiesto = await leer(manifiestoRuta);
const nuevo = {};
const pendientes = [];

for (const { src, tam } of lista) {
  const { ancho, calidad } = TAMANOS[tam];
  /* Una misma foto puede ir al centro y al anillo: el retrato lleva sufijo
     para que los dos tamaños no se pisen. Mismo nombre que arma orbita.ts. */
  const nombre = src.replace("/", "-").replace(/\.webp$/, tam === "retrato" ? "-retrato.webp" : ".webp");
  const dst = path.join(salida, nombre);
  const clave = `${src}@${ancho}q${calidad}`;
  const hash = await sha(path.join(fuente, src));
  nuevo[clave] = hash;
  if (manifiesto[clave] === hash && (await existe(dst))) continue;
  pendientes.push({ src: path.join(fuente, src), dst, ancho, calidad });
}

if (pendientes.length) {
  let sharp;
  try {
    sharp = (await import("sharp")).default;
  } catch {
    console.warn(`[orbita] ${pendientes.length} foto(s) cambiaron y no hay sharp para regenerarlas: quedan las variantes viejas.`);
    process.exit(0);
  }
  for (const { src, dst, ancho, calidad } of pendientes) {
    await sharp(src).resize({ width: ancho, withoutEnlargement: true }).webp({ quality: calidad }).toFile(dst);
  }
  await writeFile(manifiestoRuta, JSON.stringify(nuevo, null, 2) + "\n");
}
console.log(`orbita -> ${lista.length} fotos${pendientes.length ? `, ${pendientes.length} regeneradas` : ""}`);
