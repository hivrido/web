/**
 * La tarjeta para compartir /casting con el casting terminado.
 *
 *     node scripts/build-casting-finalizado.mjs
 *
 * Parte de la tarjeta del selftape (`casting-rytmos-selftape.jpg`, que sale
 * de build-casting-assets.mjs): conserva el flyer de la izquierda, apagado y
 * cruzado por un sello "FINALIZADO", y rehace la mitad derecha con el cierre.
 * Así quien pega el link en WhatsApp lee de un vistazo que la convocatoria
 * terminó, en lugar de un "Casting abierto" que ya no es verdad.
 *
 * Los textos son los de REVISION en app/casting/contenido.ts, copiados a mano:
 * este script es Node puro y no importa TypeScript. Igual que el original,
 * no corre en `prebuild`: la salida está commiteada.
 */
import { fileURLToPath } from "node:url";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const dir = path.join(root, "public", "images", "casting");
const fuente = path.join(dir, "casting-rytmos-selftape.jpg");
const salida = path.join(dir, "casting-rytmos-finalizado.jpg");

const W = 1200;
const H = 630;
const FLYER = 420; // ancho de la franja del flyer en la tarjeta original

/* El flyer, en blanco y negro y más oscuro: es el recuerdo de la convocatoria. */
const flyer = await sharp(fuente)
  .extract({ left: 0, top: 0, width: FLYER, height: H })
  .modulate({ saturation: 0.25, brightness: 0.55 })
  .toBuffer();

const sello = `
<svg width="${FLYER}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <g transform="translate(${FLYER / 2} ${H / 2}) rotate(-18)">
    <rect x="-190" y="-46" width="380" height="92" rx="8" fill="rgba(10,6,16,.55)" stroke="#E8C97A" stroke-width="5"/>
    <rect x="-178" y="-34" width="356" height="68" rx="4" fill="none" stroke="#E8C97A" stroke-width="1.5" stroke-opacity=".7"/>
    <text x="0" y="17" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900"
          font-size="46" letter-spacing="5" fill="#F7D98A">FINALIZADO</text>
  </g>
</svg>`;

const derecha = `
<svg width="${W - FLYER}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="g" cx="78%" cy="8%" r="95%">
      <stop offset="0" stop-color="#3a1a6e"/>
      <stop offset=".55" stop-color="#140a26"/>
      <stop offset="1" stop-color="#05040a"/>
    </radialGradient>
    <linearGradient id="oro" x1="0" x2="1">
      <stop offset="0" stop-color="#C9A84C" stop-opacity="0"/>
      <stop offset=".5" stop-color="#E8C97A"/>
      <stop offset="1" stop-color="#C9A84C" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <g font-family="Arial, Helvetica, sans-serif" text-anchor="middle">
    <text x="390" y="150" font-size="36" font-weight="700" letter-spacing="8" fill="#cfc8dc">CASTING FINALIZADO</text>
    <text x="390" y="250" font-size="96" font-weight="900" letter-spacing="2" fill="#ffffff">RYTMOS</text>
    <rect x="240" y="290" width="300" height="3" fill="url(#oro)"/>
    <text x="390" y="362" font-size="38" font-weight="900" letter-spacing="3" fill="#E8C97A">GRACIAS POR PARTICIPAR</text>
    <text x="390" y="418" font-size="24" fill="#e9e4f2">Las personas seleccionadas ya fueron notificadas.</text>
    <text x="390" y="452" font-size="24" fill="#e9e4f2">Todos los que participaron serán tenidos en cuenta</text>
    <text x="390" y="486" font-size="24" fill="#e9e4f2">para futuros proyectos.</text>
    <text x="390" y="560" font-size="20" letter-spacing="2" fill="#8f86a6">Una serie argentina de Hivrido PLAY</text>
  </g>
</svg>`;

await sharp({ create: { width: W, height: H, channels: 3, background: "#05040a" } })
  .composite([
    { input: flyer, left: 0, top: 0 },
    { input: Buffer.from(sello), left: 0, top: 0 },
    { input: Buffer.from(derecha), left: FLYER, top: 0 },
  ])
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(salida);

console.log(`✓ ${path.relative(root, salida)}`);
