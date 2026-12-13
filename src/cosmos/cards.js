/**
 * Composición de las texturas de las tarjetas del anillo.
 *
 * Cada tarjeta es una "ficha" de la casa, como las puertas del hub que tuvo la
 * home: fondo violeta profundo teñido con el acento de la sección, el número
 * en mono, la flecha, el título grande en Anton, la bajada en mono y un dibujo
 * de trazo fino que se anima (DIBUJOS, abajo). Sin fotos: material vectorial
 * dibujado a la resolución de la textura, así se ve limpio y nítido.
 *
 * El dibujo animado obliga a redibujar la textura: para que eso sea barato,
 * el fondo y la tipografía se componen una sola vez en dos lienzos aparte y
 * cada cuadro solo los estampa con el dibujo en el medio. scene.js decide
 * cuándo y a qué ritmo (`texture.userData.tick`).
 */

import * as THREE from 'three';

// Apaisado, como las "tablets" de la referencia.
// W y H son unidades de diseño, no píxeles: todo el dibujo de abajo trabaja en
// este sistema y el mapa de bits real puede ser más chico sin mover una sola
// coordenada (ver TEX_SCALE).
const W = 1024;
const H = 768;

/* En un teléfono la tarjeta enfocada ocupa unos 340 px de ancho: 1024 son
   nueve veces los píxeles que se ven, y cada uno se paga al subir la textura
   a la GPU, que con el dibujo animado pasa varias veces por segundo. */
const COARSE = matchMedia('(pointer: coarse)').matches;
const TEX_SCALE = COARSE ? 0.75 : 1;  // 768 x 576 en táctiles: la letra queda nítida en pantallas densas

/* shadowBlur es la única medida del canvas que ignora la transformación: se
   aplica en píxeles del mapa de bits, no en unidades de diseño. */
const blur = (px) => px * TEX_SCALE;

const DISPLAY = '"Anton", "Impact", sans-serif';
const MONO = '"Geist Mono", ui-monospace, monospace';

/* Dorado de la pastilla PLAY: no usa el acento del proyecto a propósito.
   El acento identifica al proyecto; el dorado marca "esto se puede ver". */
const GOLD = '#E9B44C';

/** Rectángulo redondeado con fallback para navegadores sin roundRect. */
function roundRect(ctx, x, y, w, h, r) {
  if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); return; }
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/* La pastilla PLAY vive en su propia textura, no horneada en la tarjeta: así
   scene.js puede animarla (respiración, hover, foco) sin redibujar el canvas
   de 1024×768 en cada frame, que sería inviable con ocho tarjetas. */
/* Alto fijo: la pastilla siempre mide lo mismo de arriba abajo. El ancho lo
   decide la palabra, y scene.js saca la proporción del plano de la textura,
   así una etiqueta larga se estira en vez de apretarse. */
export const PLAY_TEX_H = 132;
const PLAY_TEX_MIN_W = 320;

/**
 * @param {string} [label] palabra de la pastilla.
 * @returns {THREE.CanvasTexture} pastilla dorada sobre fondo transparente.
 */
export function makePlayTexture(label = 'PLAY') {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  /* Fino: trazo de 1.4 en vez de 2.5, peso 600 y el doble de tracking. Una
     pastilla ancha y baja con la letra suelta se lee premium; la misma forma
     con borde grueso y letra apretada se lee como un botón de sistema. */
  const FONT = '600 30px "Orbitron", sans-serif';
  ctx.font = FONT;
  // El tracking se dibuja a mano: ctx.letterSpacing no está en todos lados.
  // Una palabra larga con el mismo interletrado se desparrama: se afloja.
  const track = label.length > 6 ? 8 : 13;
  const chars = [...label];
  const textW = chars.reduce((a, c) => a + ctx.measureText(c).width, 0) + track * (chars.length - 1);

  const w = textW + 76;
  const h = 66;
  /* El canvas se dimensiona recién ahora, con la palabra ya medida: fijar
     width resetea el contexto, así que la fuente se vuelve a declarar. El
     margen sobrante deja aire para el resplandor del borde. */
  canvas.width = Math.max(PLAY_TEX_MIN_W, Math.ceil(w + 54));
  canvas.height = PLAY_TEX_H;
  ctx.font = FONT;

  const cx = canvas.width / 2;
  const cy = PLAY_TEX_H / 2;
  const x = cx - w / 2;
  const y = cy - h / 2;

  ctx.fillStyle = 'rgba(10,7,16,0.5)';
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();

  ctx.shadowColor = GOLD;
  ctx.shadowBlur = 16;   // sin blur(): esta textura tiene su propio canvas, sin escalar
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.4;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.fillStyle = GOLD;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  // textW ya cuenta solo los huecos entre letras: arrancar en su mitad centra
  let px = cx - textW / 2;
  for (const c of chars) {
    ctx.fillText(c, px, cy + 1);
    px += ctx.measureText(c).width + track;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = COARSE ? 2 : 8;
  tex.needsUpdate = true;
  return tex;
}

/** Grano fino teselado — evita el banding de los degradados. */
let grainPattern = null;
function getGrain(ctx) {
  if (grainPattern) return grainPattern;
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const g = c.getContext('2d');
  const data = g.createImageData(96, 96);
  for (let i = 0; i < data.data.length; i += 4) {
    const v = 120 + Math.random() * 135;
    data.data[i] = data.data[i + 1] = data.data[i + 2] = v;
    data.data[i + 3] = 255;
  }
  g.putImageData(data, 0, 0);
  grainPattern = ctx.createPattern(c, 'repeat');
  return grainPattern;
}


/* ──────────────────────── Dibujos ────────────────────────
   Los mismos de las puertas del hub (app/components/rytmos/PuertaFondo.tsx),
   portados a canvas: viewBox de 120, trazo de 1,6 y la animación como función
   del tiempo `t` en segundos. Cada sección elige el suyo en projects.js
   (`ficha.dibujo`). */

const TAU = Math.PI * 2;
/** Fase 0..1 de un ciclo de `per` segundos, corrida en `off` ciclos. */
const fase = (t, per, off = 0) => (((t / per + off) % 1) + 1) % 1;
/** Ida y vuelta suave 0 → 1 → 0 a lo largo de una fase. */
const vaiven = (f) => 0.5 - 0.5 * Math.cos(f * TAU);

function circulo(ctx, x, y, r, fill = false) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  fill ? ctx.fill() : ctx.stroke();
}
function linea(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}
function hexagono(r, cx = 60, cy = 60) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
}
/** Arco de la señal: pasa por (x1,y) y (x2,y) con radio r, abierto hacia abajo. */
function arcoSenal(ctx, x1, x2, y, r) {
  const cx = (x1 + x2) / 2;
  const cy = y + Math.sqrt(r * r - ((x2 - x1) / 2) ** 2);
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.atan2(y - cy, x1 - cx), Math.atan2(y - cy, x2 - cx));
  ctx.stroke();
}

const RED_ARISTAS = [
  [24, 34, 60, 22], [24, 34, 60, 60], [24, 86, 60, 60], [24, 86, 60, 98],
  [60, 22, 96, 46], [60, 60, 96, 46], [60, 60, 96, 74], [60, 98, 96, 74],
];
const RED_NODOS = [[24, 34], [24, 86], [60, 22], [60, 60], [60, 98], [96, 46], [96, 74]];
const CURVA = [[20, 90], [40, 76], [54, 82], [72, 56], [86, 60], [100, 28]];
const CURVA_LARGO = CURVA.slice(1).reduce((a, [x, y], i) => a + Math.hypot(x - CURVA[i][0], y - CURVA[i][1]), 0);

const DIBUJOS = {
  /* Hivrido PLAY: el play, un anillo que gira y ondas que salen. */
  play(ctx, t) {
    ctx.save();
    ctx.translate(60, 60);
    ctx.rotate((t / 14) * TAU);
    ctx.setLineDash([3, 9]);
    circulo(ctx, 0, 0, 44);
    ctx.restore();
    for (const off of [0, 0.5]) {
      const f = fase(t, 2.8, off);
      ctx.globalAlpha = (1 - f) * 0.9;
      circulo(ctx, 60, 60, 30 + f * 24);
    }
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.moveTo(52, 44); ctx.lineTo(78, 60); ctx.lineTo(52, 76); ctx.closePath();
    ctx.stroke();
  },
  /* Artistas: el ecualizador. */
  ecualizador(ctx, t) {
    for (let i = 0; i < 7; i++) {
      const x = 24 + i * 12;
      const alto = 0.25 + 0.75 * vaiven(fase(t, 1.5, i * 0.17));
      linea(ctx, x, 92, x, 92 - 60 * alto);
    }
    linea(ctx, 16, 96, 104, 96);
  },
  /* Grow Digital: la curva que crece y se dibuja. */
  curva(ctx, t) {
    ctx.globalAlpha = 0.5;
    ctx.beginPath(); ctx.moveTo(18, 98); ctx.lineTo(102, 98); ctx.moveTo(18, 98); ctx.lineTo(18, 20); ctx.stroke();
    ctx.globalAlpha = 1;
    const f = Math.min(1, fase(t, 4) * 1.3);
    ctx.setLineDash([CURVA_LARGO * f, CURVA_LARGO]);
    ctx.beginPath();
    CURVA.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = f >= 1 ? 1 : 0.35;
    circulo(ctx, 100, 28, 4 + 1.2 * vaiven(fase(t, 1.4)), true);
    ctx.globalAlpha = 1;
  },
  /* Branding: la construcción geométrica de una marca. */
  construccion(ctx, t) {
    circulo(ctx, 60, 60, 34 * (1 + 0.07 * vaiven(fase(t, 3.2))));
    ctx.save();
    ctx.translate(60, 60);
    ctx.rotate((t / 24) * TAU);
    ctx.strokeRect(-24, -24, 48, 48);
    ctx.restore();
    ctx.globalAlpha = 0.6;
    ctx.setLineDash([2, 6]);
    linea(ctx, 60, 14, 60, 106);
    linea(ctx, 14, 60, 106, 60);
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  },
  /* Equipo: órbitas alrededor de un centro. */
  orbitas(ctx, t) {
    circulo(ctx, 60, 60, 7);
    ctx.globalAlpha = 0.5; circulo(ctx, 60, 60, 26);
    ctx.globalAlpha = 0.35; circulo(ctx, 60, 60, 44);
    ctx.globalAlpha = 1;
    const a = (t / 7) * TAU;
    circulo(ctx, 60 + 26 * Math.cos(a), 60 + 26 * Math.sin(a), 4, true);
    const b = -(t / 16) * TAU - Math.PI / 2;
    circulo(ctx, 60 + 44 * Math.cos(b), 60 + 44 * Math.sin(b), 4, true);
    circulo(ctx, 60 - 44 * Math.cos(b), 60 - 44 * Math.sin(b), 3, true);
  },
  /* Publicidad: la señal que sale en ondas. */
  senal(ctx, t) {
    circulo(ctx, 60, 74, 5, true);
    [[46, 74, 60, 20], [36, 84, 50, 34], [26, 94, 40, 48]].forEach(([x1, x2, y, r], k) => {
      ctx.globalAlpha = 0.2 + 0.8 * vaiven(fase(t, 1.8, -k * 0.18));
      arcoSenal(ctx, x1, x2, y, r);
    });
    ctx.globalAlpha = 1;
    linea(ctx, 60, 79, 60, 100);
    linea(ctx, 50, 100, 70, 100);
  },
  /* Agentes IA: la red, con pulsos que viajan por las conexiones. */
  red(ctx, t, acento) {
    ctx.globalAlpha = 0.45;
    for (const [x1, y1, x2, y2] of RED_ARISTAS) linea(ctx, x1, y1, x2, y2);
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.strokeStyle = '#fff4dc';
    ctx.lineWidth = 2.2;
    RED_ARISTAS.forEach(([x1, y1, x2, y2], i) => {
      const f = fase(t, 2.2, -i * 0.17);
      const g = Math.min(1, f + 0.1);
      linea(ctx, x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, x1 + (x2 - x1) * g, y1 + (y2 - y1) * g);
    });
    ctx.restore();
    for (const [x, y] of RED_NODOS) {
      ctx.fillStyle = '#0d0717';
      circulo(ctx, x, y, 4.5, true);
      ctx.fillStyle = acento;
      circulo(ctx, x, y, 4.5);
    }
  },
};

/* ──────────────────────── La ficha ──────────────────────── */

const RADIO = 70;                       // el CORNER de scene.js, en píxeles de textura
const PAD = 70;
const DIBUJO_LADO = 330;                // lado del dibujo, en unidades de la textura
const DIBUJO_X = W - PAD - DIBUJO_LADO;
const DIBUJO_Y = H * 0.4 - DIBUJO_LADO / 2;

function lienzo() {
  const c = document.createElement('canvas');
  c.width = Math.round(W * TEX_SCALE);
  c.height = Math.round(H * TEX_SCALE);
  const ctx = c.getContext('2d');
  if (TEX_SCALE !== 1) ctx.scale(TEX_SCALE, TEX_SCALE);
  return [c, ctx];
}

/** Texto con interletrado dibujado a mano (ctx.letterSpacing no está en todos lados). */
function espaciado(ctx, texto, x, y, track) {
  let px = x;
  for (const c of texto) {
    ctx.fillText(c, px, y);
    px += ctx.measureText(c).width + track;
  }
}

/** El fondo: el material de la ficha, teñido con el acento de la sección. */
function fondo(ctx, acento) {
  const base = ctx.createLinearGradient(0, 0, W * 0.55, H);
  base.addColorStop(0, '#241533');
  base.addColorStop(0.55, '#150d21');
  base.addColorStop(1, '#0d0717');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);

  // El acento entra por la esquina de arriba y sube desde abajo a la izquierda
  const arriba = ctx.createRadialGradient(0, 0, 0, 0, 0, W * 1.05);
  arriba.addColorStop(0, acento + '44');
  arriba.addColorStop(0.6, acento + '00');
  ctx.fillStyle = arriba;
  ctx.fillRect(0, 0, W, H);
  const abajo = ctx.createRadialGradient(0, H, 0, 0, H, W * 0.8);
  abajo.addColorStop(0, acento + '30');
  abajo.addColorStop(1, acento + '00');
  ctx.fillStyle = abajo;
  ctx.fillRect(0, 0, W, H);
  // Y un halo detrás del dibujo, para que el trazo tenga de dónde brillar
  const cx = DIBUJO_X + DIBUJO_LADO / 2;
  const cy = DIBUJO_Y + DIBUJO_LADO / 2;
  const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, DIBUJO_LADO * 0.75);
  halo.addColorStop(0, acento + '22');
  halo.addColorStop(1, acento + '00');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);

  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = 0.06;
  ctx.fillStyle = getGrain(ctx);
  ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';

  // El filo de vidrio: blanco muy tenue, como el borde de 1 px de las fichas
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 3;
  roundRect(ctx, 3, 3, W - 6, H - 6, RADIO - 3);
  ctx.stroke();
}

/** La tipografía: número, flecha, título y bajada. */
function letras(ctx, project) {
  const ficha = project.ficha ?? {};
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  ctx.font = `500 34px ${MONO}`;
  ctx.fillStyle = project.accent;
  espaciado(ctx, project.index, PAD, PAD + 34, 6);

  /* La flecha de las fichas. Con pastilla no va: el VER/PLAY ocupa esa
     esquina (scene.js) y es la misma promesa. */
  if (!project.href) {
    ctx.save();
    ctx.translate(W - PAD - 34, PAD + 4);
    ctx.strokeStyle = 'rgba(242,240,247,0.6)';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(4, 30); ctx.lineTo(30, 4); ctx.moveTo(10, 4); ctx.lineTo(30, 4); ctx.lineTo(30, 24);
    ctx.stroke();
    ctx.restore();
  }

  const titulo = (ficha.titulo ?? project.title).toUpperCase();
  let size = 168;
  const setFont = () => { ctx.font = `400 ${size}px ${DISPLAY}`; };
  setFont();
  while (ctx.measureText(titulo).width > W - PAD * 2 && size > 60) { size -= 4; setFont(); }
  const base = H - PAD - 64;
  ctx.fillStyle = '#f2f0f7';
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = blur(18);
  ctx.fillText(titulo, PAD - 4, base);
  ctx.shadowBlur = 0;

  if (ficha.bajada) {
    ctx.font = `400 30px ${MONO}`;
    ctx.fillStyle = 'rgba(207,199,222,0.78)';
    espaciado(ctx, ficha.bajada.toUpperCase(), PAD, H - PAD - 8, 4.5);
  }
}

/**
 * @param {object} project  entrada de PROJECTS
 * @returns {Promise<THREE.CanvasTexture>} con `userData.tick(t)`, que redibuja
 *   el dibujo animado al tiempo `t` (segundos) y marca la textura para subir.
 */
export async function makeCardTexture(project) {
  const acento = project.accent;
  const [capaFondo, cf] = lienzo();
  fondo(cf, acento);
  const [capaLetras, cl] = lienzo();
  letras(cl, project);

  const [canvas, ctx] = lienzo();
  const dibujo = DIBUJOS[project.ficha?.dibujo];
  const escala = DIBUJO_LADO / 120;

  const pintar = (t) => {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(capaFondo, 0, 0);
    ctx.restore();

    if (dibujo) {
      ctx.save();
      ctx.translate(DIBUJO_X, DIBUJO_Y);
      ctx.scale(escala, escala);
      ctx.strokeStyle = acento;
      ctx.fillStyle = acento;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = 1;
      // El resplandor del trazo, como el drop-shadow de las fichas. En el
      // teléfono no: cada cuadro lo pagaría entero.
      if (!COARSE) { ctx.shadowColor = acento; ctx.shadowBlur = blur(16); }
      dibujo(ctx, t, acento);
      ctx.restore();
    }

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(capaLetras, 0, 0);
    ctx.restore();
  };

  // Un instante con todo a la vista: la curva dibujada, las barras arriba
  pintar(3.4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = COARSE ? 2 : 8;
  tex.needsUpdate = true;
  tex.userData.tick = dibujo
    ? (t) => { pintar(t); tex.needsUpdate = true; }
    : null;
  return tex;
}

/** Espera a las webfonts: si no, los títulos se dibujan con la fuente de sistema. */
/* Las @font-face se declaran en línea en el <head>, así que ya están
   registradas cuando corre esto: document.fonts.load() las encuentra sin
   depender de que haya llegado ninguna hoja externa. Importa, porque una
   textura horneada con la tipografía de sistema no se rehace después. */
export async function waitForFonts() {
  if (!document.fonts) return;
  try {
    await Promise.all([
      document.fonts.load('900 34px "Orbitron"'),
      document.fonts.load('700 96px "Orbitron"'),
      document.fonts.load('500 21px "Orbitron"'),
      document.fonts.load('400 16px "Rubik"'),
      // Los de las fichas del anillo
      document.fonts.load('400 120px "Anton"'),
      document.fonts.load('400 30px "Geist Mono"'),
      document.fonts.load('500 34px "Geist Mono"'),
    ]);
    await document.fonts.ready;
  } catch {
    /* sin fuentes propias se dibuja igual, solo cambia el tipo */
  }
}
