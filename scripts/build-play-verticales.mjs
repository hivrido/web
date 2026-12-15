/**
 * Miniaturas verticales (9:16) de los afiches de Hivrido PLAY, para la
 * animación de la home (src/home/play-demo.tsx).
 *
 * Los afiches son horizontales y traen el título pintado: el recorte vertical
 * lo corta, así que la tarjeta de la animación lleva el título en texto
 * encima. El recorte lo elige sharp por "atención" (lo que más contraste y
 * piel tiene), que en estos afiches cae en la figura y no en el borde.
 *
 * Lee id y `poster` de app/lib/catalog.ts. NO corre en el build: usa `sharp`,
 * que no es dependencia declarada (ver build-poster-variants.mjs). Se corre a
 * mano al sumar un afiche y las miniaturas se commitean:
 *
 *   node scripts/build-play-verticales.mjs
 */
import { readFile, mkdir, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const catalogo = await readFile(path.join(root, "app/lib/catalog.ts"), "utf8");
const out = path.join(root, "public/images/verticales");
await mkdir(out, { recursive: true });

/* Cada ficha es un objeto con su `id` y, si la tiene, su `poster` */
const fichas = [...catalogo.matchAll(/id: "([^"]+)"[\s\S]*?(?=\n\s{2}\},?\n|\n\s{4}id: ")/g)]
  /* Las ocultas no están en PLAY: tampoco se publican sus miniaturas */
  .filter((m) => !/oculto: true/.test(m[0]))
  .map((m) => [m[1], m[0].match(/poster: "([^"]+)"/)?.[1]])
  .filter(([, poster]) => poster);

let total = 0;
for (const [id, poster] of fichas) {
  const dst = path.join(out, `${id}.webp`);
  await sharp(path.join(root, "public", poster))
    .resize(360, 640, { fit: "cover", position: sharp.strategy.attention })
    .webp({ quality: 70, effort: 6 })
    .toFile(dst);
  const kb = (await stat(dst)).size / 1024;
  total += kb;
  console.log(`/images/verticales/${id}.webp ${kb.toFixed(0)} KB`);
}
console.log(`verticales -> ${fichas.length} miniaturas, ${total.toFixed(0)} KiB`);
