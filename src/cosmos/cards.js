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
// Resolución completa también en táctiles: en una pantalla de 3x la ficha
// enfocada ocupa más de 1000 px reales y cualquier escala menor se ve blanda.
const TEX_SCALE = 1;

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
    ctx.lineWidth = TRAZO * 1.5;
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
/* El dibujo es el fondo de la ficha, no un ícono: ocupa casi todo el alto y
   se apoya en la mitad derecha, detrás del título. Trazo fino (TRAZO, en
   unidades del viewBox de 120) para que a este tamaño se lea como línea de
   luz y no como un pictograma engordado. */
const DIBUJO_LADO = 600;
const DIBUJO_X = W * 0.69 - DIBUJO_LADO / 2;
const DIBUJO_Y = H * 0.44 - DIBUJO_LADO / 2;
const TRAZO = 0.55;
// El eco: el mismo dibujo más grande y tenue detrás, para dar profundidad
const ECO = 1.5;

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
      ctx.lineWidth = TRAZO;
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
  // Para la ficha con foco: el fondo sin letras y la cara vectorial encima
  tex.userData.base = texturaFondo(capaFondo);
  tex.userData.face = makeCardFace(project);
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

/* ──────────────────────── La cara vectorial ────────────────────────
   La textura de arriba es un mapa de bits pegado a una tarjeta inclinada: al
   girar se remuestrea y la letra y el trazo fino se ven pixelados, con
   cualquier resolución. La ficha con foco muestra encima esta cara: HTML y
   SVG de verdad, que scene.js monta con CSS3DRenderer alineada al plano.
   La dibuja el navegador como las puertas del hub (PuertaFondo.tsx): texto
   vectorial y dibujo animado por CSS. El fondo, el borde de color, el halo y
   la luz que corre por el contorno siguen siendo de la escena WebGL.

   Mismo sistema de coordenadas que la textura (W × H), así la cara calza
   exacta con lo que reemplaza. */

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* Copia literal de PuertaFondo.tsx: las clases pf-* animan en cosmos.styles.css. */
const DIBUJOS_SVG = {
  play: `<circle class="pf-gira" cx="60" cy="60" r="44" stroke-dasharray="3 9"/>
    <circle class="pf-onda" cx="60" cy="60" r="30"/>
    <circle class="pf-onda pf-d2" cx="60" cy="60" r="30"/>
    <path d="M52 44 L78 60 L52 76 Z"/>`,
  ecualizador: [0, 1, 2, 3, 4, 5, 6].map((i) =>
    `<line class="pf-barra" x1="${24 + i * 12}" y1="92" x2="${24 + i * 12}" y2="32" style="animation-delay:${(-i * 0.23).toFixed(2)}s"/>`
  ).join('') + `<line x1="16" y1="96" x2="104" y2="96"/>`,
  curva: `<path d="M18 98H102M18 98V20" stroke-opacity="0.5"/>
    <path class="pf-dibuja" pathLength="100" d="M20 90 L40 76 L54 82 L72 56 L86 60 L100 28"/>
    <circle class="pf-respira" cx="100" cy="28" r="4" fill="currentColor" stroke="none"/>`,
  construccion: `<circle class="pf-respira" cx="60" cy="60" r="34"/>
    <rect class="pf-gira-lento" x="36" y="36" width="48" height="48"/>
    <path d="M60 14V106M14 60H106" stroke-dasharray="2 6" stroke-opacity="0.6"/>`,
  orbitas: `<circle cx="60" cy="60" r="7"/>
    <circle cx="60" cy="60" r="26" stroke-opacity="0.5"/>
    <circle cx="60" cy="60" r="44" stroke-opacity="0.35"/>
    <g class="pf-gira"><circle cx="86" cy="60" r="4" fill="currentColor" stroke="none"/></g>
    <g class="pf-gira-lento"><circle cx="60" cy="16" r="4" fill="currentColor" stroke="none"/><circle cx="60" cy="104" r="3" fill="currentColor" stroke="none"/></g>`,
  senal: `<circle cx="60" cy="74" r="5" fill="currentColor" stroke="none"/>
    <path class="pf-senal" d="M46 60a20 20 0 0 1 28 0"/>
    <path class="pf-senal pf-d2" d="M36 50a34 34 0 0 1 48 0"/>
    <path class="pf-senal pf-d3" d="M26 40a48 48 0 0 1 68 0"/>
    <path d="M60 79V100M50 100H70"/>`,
  red: RED_ARISTAS.map(([x1, y1, x2, y2], i) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-opacity="0.45"/>` +
    `<line class="pf-pulso" pathLength="100" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="animation-delay:${(-i * 0.4).toFixed(1)}s"/>`
  ).join('') + RED_NODOS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#0d0717"/>`).join(''),
};

/** El dibujo centrado en su lugar de la ficha, a `k` veces su lado. */
function dibujoSvg(clase, dibujo, k) {
  const lado = DIBUJO_LADO * k;
  const x = DIBUJO_X + DIBUJO_LADO / 2 - lado / 2;
  const y = DIBUJO_Y + DIBUJO_LADO / 2 - lado / 2;
  return `<svg class="${clase}" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="${(TRAZO / k).toFixed(3)}" stroke-linecap="round" stroke-linejoin="round"
    style="left:${x}px;top:${y}px;width:${lado}px;height:${lado}px">${dibujo}</svg>`;
}

let medidor = null;
/** El cuerpo del título que entra en el ancho: el mismo cálculo que letras(). */
function cuerpoTitulo(titulo) {
  medidor ??= document.createElement('canvas').getContext('2d');
  let size = 168;
  medidor.font = `400 ${size}px ${DISPLAY}`;
  while (medidor.measureText(titulo).width > W - PAD * 2 && size > 60) {
    size -= 4;
    medidor.font = `400 ${size}px ${DISPLAY}`;
  }
  return size;
}

/**
 * La pastilla VER/PLAY en SVG, con el mismo dibujo que makePlayTexture y en
 * sus mismas unidades (ancho del lienzo × PLAY_TEX_H): scene.js la estira al
 * rectángulo que ocupa el plano de la pastilla.
 */
function pastillaSvg(label) {
  medidor ??= document.createElement('canvas').getContext('2d');
  medidor.font = '600 30px "Orbitron", sans-serif';
  const track = label.length > 6 ? 8 : 13;
  const chars = [...label];
  const textW = chars.reduce((a, c) => a + medidor.measureText(c).width, 0) + track * (chars.length - 1);
  const w = textW + 76;
  const h = 66;
  const cw = Math.max(PLAY_TEX_MIN_W, Math.ceil(w + 54));
  const x = cw / 2 - w / 2;
  const y = PLAY_TEX_H / 2 - h / 2;
  // text-anchor middle cuenta el interletrado después de la última letra
  const tx = cw / 2 + track / 2;
  return `<svg class="cf-pill" viewBox="0 0 ${cw} ${PLAY_TEX_H}" preserveAspectRatio="none" aria-hidden="true">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="rgba(10,7,16,0.5)" stroke="${GOLD}" stroke-width="1.4"/>
    <text x="${tx}" y="${PLAY_TEX_H / 2 + 1}" text-anchor="middle" dominant-baseline="central" letter-spacing="${track}" fill="${GOLD}">${esc(label)}</text>
  </svg>`;
}

/**
 * @param {object} project entrada de PROJECTS
 * @returns {HTMLElement} cara de W × H px, transparente salvo letra y dibujo
 */
export function makeCardFace(project) {
  const ficha = project.ficha ?? {};
  const titulo = (ficha.titulo ?? project.title).toUpperCase();
  const dibujo = DIBUJOS_SVG[ficha.dibujo];

  const el = document.createElement('div');
  el.className = 'cf';
  el.setAttribute('aria-hidden', 'true');
  el.style.setProperty('--ac', project.accent);
  el.innerHTML =
    (dibujo
      ? dibujoSvg('cf-dib cf-eco', dibujo, ECO) + dibujoSvg('cf-dib', dibujo, 1)
      : '') +
    `<svg class="cf-txt" viewBox="0 0 ${W} ${H}">
      <text class="cf-n" x="${PAD}" y="${PAD + 34}" letter-spacing="6">${esc(project.index)}</text>
      ${project.href ? '' : `<path class="cf-flecha" transform="translate(${W - PAD - 34} ${PAD + 4})" d="M4 30L30 4M10 4H30V24"/>`}
      <text class="cf-t" x="${PAD - 4}" y="${H - PAD - 64}" font-size="${cuerpoTitulo(titulo)}">${esc(titulo)}</text>
      ${ficha.bajada ? `<text class="cf-b" x="${PAD}" y="${H - PAD - 8}" letter-spacing="4.5">${esc(ficha.bajada.toUpperCase())}</text>` : ''}
    </svg>` +
    (project.href ? pastillaSvg(project.playLabel ?? 'PLAY') : '');
  return el;
}

/** El fondo solo, sin letra ni dibujo: lo que la tarjeta muestra debajo de la
 *  cara. Es la misma capa que estampa la ficha horneada, que no cambia nunca:
 *  se reusa en lugar de pintar el fondo otra vez. */
function texturaFondo(capaFondo) {
  const tex = new THREE.CanvasTexture(capaFondo);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = COARSE ? 2 : 8;
  return tex;
}
