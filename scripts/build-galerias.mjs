/**
 * Variantes de 480px de las galerías de artistas (CardFanCarousel).
 *
 * Las fotos son de 720×1080 y la tarjeta mide entre 136 y 256px: un teléfono
 * bajaba ~700 KB para pintar siete miniaturas. NO corre en el build: se corre
 * a mano al sumar o cambiar una foto, y las variantes se commitean:
 *
 *   node scripts/build-galerias.mjs
 */
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const datos = await readFile(path.join(root, "app/lib/artistas.ts"), "utf8");

/* Las fotos salen de los datos: solo lo que el sitio muestra. */
const bloques = datos.match(/^ {4}galeria: \[[\s\S]*?^ {4}\]/gm) ?? [];
const fotos = [...new Set(bloques.join("\n").match(/\/images\/[^"]+\.webp/g) ?? [])];

for (const foto of fotos) {
  const origen = path.join(root, "public", foto);
  const { size } = await sharp(origen)
    .resize({ width: 480 })
    .webp({ quality: 76, effort: 6 })
    .toFile(origen.replace(/\.webp$/, "-480.webp"));
  console.log(`${foto} -> ${(size / 1024).toFixed(0)} KB`);
}
