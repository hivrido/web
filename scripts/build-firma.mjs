/**
 * Genera src/home/firma.ts: "Lucas Manzano" en trazos SVG, para la firma que
 * se dibuja sola en el pie de la home. Se corre a mano solo si cambia el
 * texto o la fuente; el resultado queda versionado y el build no lo necesita.
 *
 *   npm i --no-save opentype.js
 *   node scripts/build-firma.mjs <fuente.ttf> ["Lucas Manzano"]
 *
 * Fuente: Herr Von Muellerhoff (SIL Open Font License),
 * https://github.com/google/fonts/tree/main/ofl/herrvonmuellerhoff
 */
import { readFileSync, writeFileSync } from "node:fs";
import opentype from "opentype.js";

const [, , fuente, texto = "Lucas Manzano"] = process.argv;
if (!fuente) throw new Error("Falta la ruta de la fuente .ttf");
const buf = readFileSync(fuente);
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const tam = 64;
let x = tam * 0.15, x1 = Infinity, x2 = -Infinity, y1 = Infinity, y2 = -Infinity;
const trazos = [];
for (const letra of texto) {
  const g = font.charToGlyph(letra);
  const p = g.getPath(x, tam * 1.05, tam);
  const d = p.toPathData(1);
  if (d) {
    trazos.push(d);
    const b = p.getBoundingBox();
    x1 = Math.min(x1, b.x1); x2 = Math.max(x2, b.x2); y1 = Math.min(y1, b.y1); y2 = Math.max(y2, b.y2);
  }
  x += (g.advanceWidth ?? font.unitsPerEm) * (tam / font.unitsPerEm);
}
const caja = [x1 - 6, y1 - 6, x2 - x1 + 12, y2 - y1 + 12].map((n) => +n.toFixed(1)).join(" ");
writeFileSync(
  "src/home/firma.ts",
  `/* Generado por scripts/build-firma.mjs: no editar a mano. */\n` +
    `export const FIRMA = {\n  texto: ${JSON.stringify(texto)},\n  viewBox: "${caja}",\n  /** Un trazo por letra, en orden: se dibujan de a uno. */\n  trazos: ${JSON.stringify(trazos, null, 4).replace(/\n\]$/, "\n  ]")},\n};\n`,
);
console.log(`src/home/firma.ts: ${trazos.length} trazos, viewBox ${caja}`);
