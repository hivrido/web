"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent as RPointerEvent } from "react";
import { medir } from "../../lib/medir";
import "./pendulum-wipe.css";

/**
 * Péndulo con barrido.
 *
 * Un dije cuelga de un cordón cuyo pivote está muy por encima del cuadro, y
 * la línea del cordón es un borde de corte entre dos caras de la misma
 * banda: «noche» a la derecha y «luz» a la izquierda. Cada vaivén invierte lo
 * que queda debajo del cordón, y cada cara carga su frase siguiente solo
 * mientras está tapada entera, así el texto nunca salta a la vista.
 *
 * Física: péndulo doble amortiguado (cordón + dije que gira en su argolla),
 * pasos fijos de 240 Hz. Se arrastra y se lanza el dije, un toque le da un
 * tirón, el mouse que roza el cordón lo empuja, y con foco responde a las
 * flechas. Sin nadie tocando, una bomba de energía lo mantiene oscilando lo
 * justo para despejar el título.
 *
 * Adaptado de un hero de tienda: se quitaron nav, bolsa y menú (el sitio
 * tiene los suyos), las fuentes incrustadas (usa la display del sitio) y la
 * imagen remota del dije (es un SVG en línea: cero peticiones).
 */

// #region física
// Ángulos en radianes desde la vertical, positivo = dije a la derecha.
// Largos en unidades de cordón: la sensación no cambia con el tamaño.
type Swing = { a1: number; w1: number; a2: number; w2: number };

const SWING = {
  g: 4.6,
  l1: 1,
  l2: 0.08,
  m1: 1.5,
  m2: 1,
  /** Roce del aire en el cordón: ~0,86 de la amplitud por medio vaivén. */
  c1: 0.2,
  /** Roce en la argolla: el bamboleo del dije se calma en menos de un segundo. */
  c2: 3,
  /** Rigidez de la mano al arrastrar (rad/s² por rad). */
  hand: 70,
  /** Cuánto puede girar el dije respecto del cordón antes de que lo frene la argolla. */
  lagMax: 1.05,
  stop: 900,
  dt: 1 / 240,
};

function swingAcc(s: Swing, torque: number): [number, number] {
  const { g, l1, l2, m1, m2, c1, c2 } = SWING;
  const d = s.a1 - s.a2;
  const den = 2 * m1 + m2 - m2 * Math.cos(2 * d);
  const acc1 =
    (-g * (2 * m1 + m2) * Math.sin(s.a1) -
      m2 * g * Math.sin(s.a1 - 2 * s.a2) -
      2 * Math.sin(d) * m2 * (s.w2 * s.w2 * l2 + s.w1 * s.w1 * l1 * Math.cos(d))) /
    (l1 * den);
  const acc2 =
    (2 *
      Math.sin(d) *
      (s.w1 * s.w1 * l1 * (m1 + m2) + g * (m1 + m2) * Math.cos(s.a1) + s.w2 * s.w2 * l2 * m2 * Math.cos(d))) /
    (l2 * den);
  return [acc1 - c1 * s.w1 + torque, acc2 - c2 * (s.w2 - s.w1)];
}

/** El dije solo, colgando de una argolla que la mano está moviendo. */
function charmAcc(s: Swing, acc1: number): number {
  const { g, l1, l2, c2 } = SWING;
  const ax = l1 * (acc1 * Math.cos(s.a1) - s.w1 * s.w1 * Math.sin(s.a1));
  const ay = l1 * (acc1 * Math.sin(s.a1) + s.w1 * s.w1 * Math.cos(s.a1));
  return -((g + ay) * Math.sin(s.a2) + ax * Math.cos(s.a2)) / l2 - c2 * (s.w2 - s.w1);
}

/** Un paso fijo (Euler semi-implícito). Libre salvo que haya destino de arrastre. */
function stepSwing(s: Swing, torque: number, dragTo: number | null): void {
  const dt = SWING.dt;
  let acc1: number;
  let acc2: number;
  if (dragTo === null) {
    [acc1, acc2] = swingAcc(s, torque);
  } else {
    // La mano sostiene el cordón con un resorte rígido críticamente amortiguado.
    acc1 = SWING.hand * (dragTo - s.a1) - 2 * Math.sqrt(SWING.hand) * s.w1;
    acc2 = charmAcc(s, acc1);
  }
  const lag = s.a2 - s.a1;
  const over = Math.abs(lag) - SWING.lagMax;
  if (over > 0) acc2 -= Math.sign(lag) * (SWING.stop * over + 14 * Math.abs(s.w2 - s.w1));
  s.w1 += acc1 * dt;
  s.w2 += acc2 * dt;
  // Topes blandos muy lejos de lo que hace falta: un lanzamiento loco no se desarma.
  const lim = 1.25;
  if (s.a1 > lim && s.w1 > 0) s.w1 *= 0.9;
  if (s.a1 < -lim && s.w1 < 0) s.w1 *= 0.9;
  s.a1 += s.w1 * dt;
  s.a2 += s.w2 * dt;
}

/** Energía del vaivén expresada como la amplitud (rad) que alcanzaría. */
function amplitudeOf(s: Swing): number {
  const w0sq = SWING.g / (SWING.l1 + SWING.l2);
  const e = (s.w1 * s.w1) / (2 * w0sq) + (1 - Math.cos(s.a1));
  return Math.acos(Math.max(-1, 1 - e));
}

/** Torque de bombeo que lleva el vaivén hacia una amplitud objetivo. */
function pumpTorque(s: Swing, target: number): number {
  const err = target - amplitudeOf(s);
  const k = Math.max(-0.7, Math.min(0.9, 9 * err));
  return (k * s.w1) / (Math.abs(s.w1) + 0.25);
}
// #endregion

// #region barrido
type Pt = [number, number];

function angleFrom(p: Pt, x: Pt): number {
  return Math.atan2(x[0] - p[0], x[1] - p[1]);
}

/** La parte de una caja w×h a la derecha de la línea, como polígono. */
function rightOfLine(p: Pt, a: number, w: number, h: number): Pt[] {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const f = (q: Pt) => (q[0] - p[0]) * c - (q[1] - p[1]) * s;
  const box: Pt[] = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  const out: Pt[] = [];
  for (let i = 0; i < 4; i++) {
    const A = box[i];
    const B = box[(i + 1) % 4];
    const fa = f(A);
    const fb = f(B);
    if (fa >= 0) out.push(A);
    if (fa >= 0 !== fb >= 0) {
      const t = fa / (fa - fb);
      out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]);
    }
  }
  return out;
}

/** Abanico angular [mín, máx] de un rectángulo visto desde el pivote. */
function spanOf(p: Pt, x0: number, y0: number, x1: number, y1: number): [number, number] {
  const as = [angleFrom(p, [x0, y0]), angleFrom(p, [x1, y0]), angleFrom(p, [x1, y1]), angleFrom(p, [x0, y1])];
  return [Math.min(...as), Math.max(...as)];
}

/** Qué cara está tapada entera sobre la zona del título: L (luz) o R (noche). */
function hiddenSide(a: number, span: [number, number]): "L" | "R" | null {
  if (a < span[0]) return "L";
  if (a > span[1]) return "R";
  return null;
}

/** Caída inicial: el cordón se larga del 55 % al largo completo con un rebote. */
function dropIn(t: number) {
  const u = Math.max(0, t - 0.15);
  if (u <= 0) return 0.55;
  const k = 1 - Math.exp(-5.2 * u) * Math.cos(7.5 * u);
  return 0.55 + 0.45 * Math.min(1.04, k);
}
// #endregion

const lines = (s: string) => s.split("\n");
const gutter = (w: number) => Math.max(16, Math.min(48, w * 0.034));
/** Alto del dije respecto de su ancho (viewBox 240×292). */
const CHARM_RATIO = 292 / 240;
/** Centro vertical del título, en fracción del alto (igual que el CSS). */
const HEAD_Y = 0.42;

type Fit = { L: number[]; R: number[]; w: number; h: number };

/**
 * A dónde lleva una frase enlace: un destino fijo, o uno que depende de la
 * frase que se lee en la otra cara en ese momento (`segun`), con `resto`
 * para cualquier otra. Es dato y no función para que lo pueda declarar un
 * componente de servidor.
 */
export type DestinoPendulo = string | { segun: Record<string, string>; resto: string };

export type PendulumWipeProps = {
  /** Frases de la cara noche (derecha del cordón). `\n` corta la línea. */
  noche: string[];
  /** Frases de la cara luz (izquierda del cordón). `\n` corta la línea. */
  luz: string[];
  /** Etiqueta chica arriba a la izquierda. */
  eyebrow?: string;
  /** Línea de apoyo abajo. */
  tagline?: string;
  /** Lo que lee un lector de pantalla en lugar de las frases que rotan. */
  label: string;
  /**
   * Frases que son enlace, con su destino. Mientras una está a la vista, el
   * título se toca: el recorte del cordón recorta también los clics, así que
   * solo responde la parte que se ve. Las caras están fuera del árbol de
   * accesibilidad: el mismo destino tiene que estar en un botón de la página.
   */
  enlaces?: Record<string, DestinoPendulo>;
  /** Seguir oscilando sin nadie tocando. */
  autoplay?: boolean;
  className?: string;
};

/** El dije: un hexágono de colmena en metal, con argolla arriba al centro. */
function Dije() {
  return (
    <svg viewBox="0 0 240 292" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="pw-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4f1ea" />
          <stop offset=".38" stopColor="#bdb6c9" />
          <stop offset=".62" stopColor="#8a8299" />
          <stop offset="1" stopColor="#d9cfae" />
        </linearGradient>
        <linearGradient id="pw-cara" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a2238" />
          <stop offset="1" stopColor="#0c0a14" />
        </linearGradient>
        <radialGradient id="pw-gema" cx=".38" cy=".32" r=".8">
          <stop offset="0" stopColor="#ffd2ec" />
          <stop offset=".35" stopColor="#ff1b8d" />
          <stop offset="1" stopColor="#5b21b6" />
        </radialGradient>
      </defs>
      {/* Argolla */}
      <circle cx="120" cy="22" r="15" fill="none" stroke="url(#pw-metal)" strokeWidth="7" />
      <rect x="113" y="34" width="14" height="22" rx="5" fill="url(#pw-metal)" />
      {/* Cuerpo: hexágono con bisel */}
      <polygon points="120,58 214,112 214,220 120,274 26,220 26,112" fill="url(#pw-metal)" />
      <polygon points="120,76 198,121 198,211 120,256 42,211 42,121" fill="url(#pw-cara)" />
      <polygon
        points="120,76 198,121 198,211 120,256 42,211 42,121"
        fill="none"
        stroke="#ffffff"
        strokeOpacity=".22"
        strokeWidth="1.5"
      />
      {/* Celda interna grabada y gema */}
      <polygon
        points="120,118 162,142 162,190 120,214 78,190 78,142"
        fill="none"
        stroke="url(#pw-metal)"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <polygon points="120,140 143,153 143,179 120,192 97,179 97,153" fill="url(#pw-gema)" />
      <path d="M106 152 L120 144 L130 150" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" />
      {/* Brillo especular del metal */}
      <path d="M40 110 L120 64 L150 81" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export default function PendulumWipe({
  noche,
  luz,
  eyebrow,
  tagline,
  label,
  enlaces,
  autoplay = true,
  className,
}: PendulumWipeProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const faceRRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const ropeRef = useRef<SVGLineElement>(null);
  const ropeShRef = useRef<SVGLineElement>(null);
  const ropeHiRef = useRef<SVGLineElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const charmRef = useRef<HTMLButtonElement>(null);

  const [faces, setFaces] = useState({ L: 0, R: 0 });
  const [fit, setFit] = useState<Fit | null>(null);
  const [charmSize, setCharmSize] = useState(80);

  // Todo lo que lee el bucle vive acá, así el bucle no se reinicia nunca.
  const live = useRef({
    s: { a1: -0.5, w1: 0, a2: -0.5, w2: 0 } as Swing,
    faces: { L: 0, R: 0 },
    armed: { L: false, R: false },
    w: 0,
    h: 0,
    fit: null as Fit | null,
    drag: null as null | { id: number; to: number; hist: [number, number][]; moved: number; x0: number; y0: number },
    lastUser: -1e9,
    t0: 0,
    reduced: false,
    autoplay,
    nL: luz.length,
    nR: noche.length,
    hover: null as null | [number, number, number],
    medido: false,
  });
  useEffect(() => {
    live.current.autoplay = autoplay;
    live.current.nL = luz.length;
    live.current.nR = noche.length;
  }, [autoplay, luz.length, noche.length]);

  // Geometría: el pivote arriba al centro, fuera del cuadro; el dije descansa al 66 %.
  const geo = useCallback((w: number, h: number, reduced: boolean) => {
    const base = Math.max(0.72 * h, Math.min(1.9 * h, 1.25 * w));
    // Con movimiento reducido el cordón descansa en el margen izquierdo, lejos del texto.
    const px = reduced ? gutter(w) * 0.5 : w / 2;
    const py = Math.min(0.66 * h - base, -(w / 2) / Math.tan(0.72));
    return { L: 0.66 * h - py, p: [px, py] as Pt, charm: Math.max(56, Math.min(104, h * 0.1, w * 0.17)) };
  }, []);

  // Cada frase a su tamaño, con la fuente real ya cargada.
  useLayoutEffect(() => {
    const el = rootRef.current;
    const head = el?.querySelector<HTMLElement>(".pw-head");
    if (!el || !head) return;
    let alive = true;
    const ctx = document.createElement("canvas").getContext("2d");
    const measure = () => {
      if (!alive || !ctx) return;
      const r = el.getBoundingClientRect();
      const w = r.width;
      const h = r.height;
      if (!w || !h) return;
      const g = gutter(w);
      ctx.font = `900 100px ${getComputedStyle(head).fontFamily}`;
      const avail = w - 2 * g - 8;
      const sizeOf = (t: string) => {
        const ls = lines(t);
        let widest = 0;
        for (const l of ls) widest = Math.max(widest, ctx.measureText(l).width);
        const s = Math.max(26, Math.min((avail / widest) * 100, w * 0.11, (h * 0.28) / (ls.length * 0.95)));
        return { s, w: (widest * s) / 100, h: ls.length * 0.98 * s };
      };
      const R = noche.map(sizeOf);
      const L = luz.map(sizeOf);
      const all = R.concat(L);
      // La zona de cambio es la caja más grande de todas: una cara solo se
      // reescribe cuando cualquier candidata quedaría tapada.
      const out: Fit = {
        R: R.map((x) => x.s),
        L: L.map((x) => x.s),
        w: Math.max(...all.map((x) => x.w)),
        h: Math.max(...all.map((x) => x.h)),
      };
      live.current.fit = out;
      live.current.w = w;
      live.current.h = h;
      setFit(out);
      setCharmSize(geo(w, h, false).charm);
    };
    measure();
    document.fonts?.ready.then(measure).catch(() => {});
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, [noche, luz, geo]);

  // El bucle. Fuera de pantalla no corre: ni física ni requestAnimationFrame.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const st = live.current;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    st.reduced = mq.matches;
    if (st.reduced) st.s = { a1: 0, w1: 0, a2: 0, w2: 0 };

    let raf = 0;
    let last = 0;
    let acc = 0;
    let started = false;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dtw = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { w, h, fit: f } = st;
      if (!w || !h || !f) return;
      const { L, p, charm: cs } = geo(w, h, st.reduced);
      const s = st.s;
      const t = (now - st.t0) / 1000;

      // Control: con el visitante quieto, bombear apenas más allá del título.
      const cx = w / 2;
      const cy = h * HEAD_Y;
      const zone = spanOf(p, cx - f.w / 2, cy - f.h / 2, cx + f.w / 2, cy + f.h / 2);
      const copyAmp = Math.max(-zone[0], zone[1]) + 0.06;
      const idle = now - st.lastUser > 3200 && !st.drag;
      let torque = 0;
      if (!st.reduced && !st.drag && st.autoplay && idle && t > 1.6) torque = pumpTorque(s, Math.min(1.05, copyAmp + 0.03));

      if (!st.reduced || st.drag) {
        acc += dtw;
        let steps = 0;
        while (acc >= SWING.dt && steps < 40) {
          stepSwing(s, torque, st.drag ? st.drag.to : null);
          acc -= SWING.dt;
          steps++;
        }
        if (steps >= 40) acc = 0;
      }

      // Texto: una cara cambia solo mientras está tapada sobre toda la zona.
      const a = s.a1;
      const hid = hiddenSide(a, zone);
      let changed = false;
      if (hid === "L") {
        if (st.armed.L) {
          st.faces = { L: (st.faces.L + 1) % st.nL, R: st.faces.R };
          st.armed.L = false;
          changed = true;
        }
      } else st.armed.L = true;
      if (hid === "R") {
        if (st.armed.R) {
          st.faces = { L: st.faces.L, R: (st.faces.R + 1) % st.nR };
          st.armed.R = false;
          changed = true;
        }
      } else st.armed.R = true;
      if (changed) setFaces({ ...st.faces });

      // Dibujo.
      const rl = L * (st.reduced ? 1 : dropIn(t));
      const rx = p[0] + rl * Math.sin(a);
      const ry = p[1] + rl * Math.cos(a);
      const fr = faceRRef.current;
      if (fr) {
        const poly = rightOfLine(p, a, w, h);
        fr.style.clipPath = poly.length
          ? "polygon(" + poly.map((q) => q[0].toFixed(1) + "px " + q[1].toFixed(1) + "px").join(",") + ")"
          : "polygon(0 0,0 0,0 0)";
      }
      const sh = shadeRef.current;
      if (sh) {
        sh.style.height = (L + h * 2).toFixed(0) + "px";
        sh.style.transform =
          "translate(" + p[0].toFixed(1) + "px," + p[1].toFixed(1) + "px) rotate(" + (-a).toFixed(5) + "rad) translateX(-100%)";
      }
      const rope = ropeRef.current;
      const ropeSh = ropeShRef.current;
      const ropeHi = ropeHiRef.current;
      if (rope && ropeSh && ropeHi) {
        const hx = -0.7 * Math.cos(a);
        const hy = 0.7 * Math.sin(a);
        for (const [ln, dx, dy] of [
          [rope, 0, 0],
          [ropeSh, 7, 11],
          [ropeHi, hx, hy],
        ] as [SVGLineElement, number, number][]) {
          ln.setAttribute("x1", (p[0] + dx).toFixed(1));
          ln.setAttribute("y1", (p[1] + dy).toFixed(1));
          ln.setAttribute("x2", (rx + dx).toFixed(1));
          ln.setAttribute("y2", (ry + dy).toFixed(1));
        }
      }
      const box = boxRef.current;
      const ch = charmRef.current;
      if (box && ch) {
        box.style.transform = "translate(" + (rx - cs / 2).toFixed(1) + "px," + (ry - cs * 0.012).toFixed(1) + "px)";
        ch.style.transform = "rotate(" + (-s.a2).toFixed(4) + "rad)";
      }
    };

    const play = () => {
      if (raf) return;
      last = performance.now();
      // La caída de entrada arranca la primera vez que la banda se ve, no al cargar.
      if (!started) {
        st.t0 = last;
        started = true;
      }
      acc = 0;
      raf = requestAnimationFrame(frame);
    };
    const pause = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const io = new IntersectionObserver((es) => (es[0]?.isIntersecting ? play() : pause()));
    io.observe(el);
    const onMq = () => {
      st.reduced = mq.matches;
    };
    mq.addEventListener("change", onMq);
    return () => {
      pause();
      io.disconnect();
      mq.removeEventListener("change", onMq);
    };
  }, [geo]);

  // --- entrada del usuario --------------------------------------------------
  const local = (e: { clientX: number; clientY: number }): Pt => {
    const r = rootRef.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const kick = (dir: number, amount: number) => {
    const st = live.current;
    st.s.w1 += dir * amount;
    st.lastUser = performance.now();
  };
  // Una sola vez por visita: alcanza para saber si la banda engancha.
  const marcarInteraccion = (via: string) => {
    if (live.current.medido) return;
    live.current.medido = true;
    medir("pendulo_interaccion", { via });
  };
  const tugDir = () => {
    const s = live.current.s;
    return s.w1 !== 0 ? Math.sign(s.w1) : -Math.sign(s.a1 || 1);
  };

  const onCharmDown = (e: RPointerEvent<HTMLButtonElement>) => {
    const st = live.current;
    if (!st.w) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    marcarInteraccion(e.pointerType === "mouse" ? "mouse" : "tactil");
    const { p } = geo(st.w, st.h, st.reduced);
    const q = local(e);
    const a = angleFrom(p, q);
    st.drag = { id: e.pointerId, to: a, hist: [[performance.now(), a]], moved: 0, x0: q[0], y0: q[1] };
    st.lastUser = performance.now();
  };
  const onCharmMove = (e: RPointerEvent<HTMLButtonElement>) => {
    const st = live.current;
    const d = st.drag;
    if (!d || d.id !== e.pointerId) return;
    const { p } = geo(st.w, st.h, st.reduced);
    const q = local(e);
    const a = Math.max(-1.2, Math.min(1.2, angleFrom(p, q)));
    d.to = a;
    d.moved = Math.max(d.moved, Math.hypot(q[0] - d.x0, q[1] - d.y0));
    const now = performance.now();
    d.hist.push([now, a]);
    while (d.hist.length > 2 && now - d.hist[0][0] > 90) d.hist.shift();
    st.lastUser = now;
  };
  const onCharmUp = (e: RPointerEvent<HTMLButtonElement>) => {
    const st = live.current;
    const d = st.drag;
    if (!d || d.id !== e.pointerId) return;
    st.drag = null;
    st.lastUser = performance.now();
    // En táctil, un pulso corto confirma que el dije se soltó (donde el
    // navegador lo permite: Safari en iPhone no vibra y no pasa nada).
    if (e.pointerType !== "mouse") navigator.vibrate?.(d.moved < 6 ? 8 : 16);
    if (d.moved < 6) {
      // Un toque es un tirón, en el sentido en que ya iba.
      kick(tugDir(), 0.75);
      return;
    }
    const h0 = d.hist[0];
    const h1 = d.hist[d.hist.length - 1];
    const dt = (h1[0] - h0[0]) / 1000;
    if (dt > 0.008) st.s.w1 = Math.max(-3.2, Math.min(3.2, (h1[1] - h0[1]) / dt));
  };

  // Rozar el cordón o el dije con el mouse lo empuja.
  const onRootMove = (e: RPointerEvent<HTMLDivElement>) => {
    const st = live.current;
    if (st.drag || e.pointerType !== "mouse" || !st.w || st.reduced) return;
    const { L, p } = geo(st.w, st.h, st.reduced);
    const q = local(e);
    const prev = st.hover;
    const now = performance.now();
    st.hover = [q[0], q[1], now];
    if (!prev || now - prev[2] > 80) return;
    const a = st.s.a1;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const along = (q[0] - p[0]) * s + (q[1] - p[1]) * c;
    const across = (q[0] - p[0]) * c - (q[1] - p[1]) * s;
    if (along < 0 || along > L * 1.08 || Math.abs(across) > 26) return;
    const mv = (q[0] - prev[0]) * c - (q[1] - prev[1]) * s;
    st.s.w1 += Math.max(-0.12, Math.min(0.12, (mv / L) * 1.6));
    st.lastUser = now;
  };

  const onCharmKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      marcarInteraccion("teclado");
      kick(e.key === "ArrowLeft" ? -1 : 1, 0.6);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      marcarInteraccion("teclado");
      kick(tugDir(), 0.75);
    }
  };

  const renderFace = (side: "L" | "R") => {
    const list = side === "L" ? luz : noche;
    const idx = faces[side] % list.length;
    const fs = fit ? fit[side][idx] : 0;
    // La primera frase entra escalonada; las siguientes se cargan tapadas y no esperan.
    const delay = faces.L === 0 && faces.R === 0 ? 0.45 : 0;
    const otra = side === "L" ? noche : luz;
    const junto = otra[faces[side === "L" ? "R" : "L"] % otra.length];
    const destino = enlaces?.[list[idx]];
    const href = typeof destino === "object" ? (destino.segun[junto] ?? destino.resto) : destino;
    const ls = lines(list[idx]);
    const contenido = ls.map((l, i) => (
      <span key={`${idx}-${i}`} className="pw-line" style={{ animationDelay: `${(delay + i * 0.09).toFixed(2)}s` }}>
        {l}
        {href && i === ls.length - 1 && (
          <svg className="pw-ir" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 17L17 7M8 7h9v9" />
          </svg>
        )}
      </span>
    ));
    // Antes de medir, un tamaño estimado por cantidad de letras (Orbitron
    // ocupa ~0,93 em por letra en mayúscula): el título se ve desde el HTML,
    // sin esperar a JavaScript, y la medición después solo lo afina.
    const letras = Math.max(...ls.map((l) => l.length));
    const headStyle: CSSProperties = {
      fontSize: fs ? `${fs.toFixed(1)}px` : `min(11vw, calc((100vw - 48px) / ${(letras * 0.93).toFixed(2)}))`,
    };
    return (
      <div
        ref={side === "R" ? faceRRef : undefined}
        className={`pw-face pw-face-${side === "L" ? "luz" : "noche"}`}
        aria-hidden="true"
      >
        {eyebrow && <span className="pw-eyebrow">{eyebrow}</span>}
        {href ? (
          <a
            className="pw-head pw-head-link"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={-1}
            style={headStyle}
            /* WhatsAppConversion mide el clic como contacto con este lugar, y
               data-medir suma qué frase y qué rol se leían al tocarlo. */
            data-wa-origen="pendulo"
            data-medir="pendulo_enlace"
            data-medir-frase={list[idx].replace("\n", " ")}
            data-medir-junto={junto.replace("\n", " ")}
          >
            {contenido}
          </a>
        ) : (
          <p className="pw-head" style={headStyle}>
            {contenido}
          </p>
        )}
        {tagline && (
          <span className="pw-foot">
            <span className="pw-tagline">{tagline}</span>
            <svg className="pw-flecha" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 5v14M6 13l6 6 6-6" />
            </svg>
          </span>
        )}
      </div>
    );
  };

  return (
    <div
      ref={rootRef}
      className={`pw-root${className ? ` ${className}` : ""}`}
      onPointerMove={onRootMove}
      data-lumen="off"
    >
      <h2 className="pw-sr">{label}</h2>
      {renderFace("L")}
      <div ref={shadeRef} className="pw-shade" />
      {renderFace("R")}
      <svg className="pw-rope" aria-hidden="true">
        <line ref={ropeShRef} stroke="rgba(0,0,0,.35)" strokeWidth={3} strokeLinecap="round" />
        <line ref={ropeRef} stroke="#9b93ab" strokeWidth={2} strokeLinecap="round" />
        <line ref={ropeHiRef} stroke="rgba(255,255,255,.4)" strokeWidth={0.8} strokeLinecap="round" />
      </svg>
      <div ref={boxRef} className="pw-charmbox" style={{ width: charmSize, height: charmSize * CHARM_RATIO } as CSSProperties}>
        <button
          ref={charmRef}
          type="button"
          className="pw-charm"
          aria-label="Hamacar el péndulo para dar vuelta la banda"
          onPointerDown={onCharmDown}
          onPointerMove={onCharmMove}
          onPointerUp={onCharmUp}
          onPointerCancel={onCharmUp}
          onKeyDown={onCharmKey}
        >
          <Dije />
        </button>
      </div>
    </div>
  );
}
