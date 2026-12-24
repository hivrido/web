"use client";
// Mascot Cards by Louis Studios.
// 345 more hand-made React components at https://studios.lou15.com/?ref=21st-code
//
// Adaptado para Hivrido: paleta oscura configurable (también el dock), textos
// en español, el bucle de cuadros se detiene fuera de pantalla y en pestañas
// ocultas, y nada lee `window` durante el render (sin desajustes al hidratar).
import * as React from "react";

import { GlossRenderer, SHAPES, drawFallback, hexRgb, paletteOf, type CharParams, type MascotShape } from "./mascot-gloss";

export type { MascotShape };

/** One card in the deck. */
export interface MascotCard {
  /** Name shown large in lowercase on the card. */
  name: string;
  /** Small line under the heading, top left of the card. Use "\n" for a line break. */
  tagline?: string;
  /** Short description under the name. Use "\n" for line breaks. */
  description?: string;
  /** Main colour of the character and the name. */
  color: string;
  /** Three colours the glossy skin shifts through. Defaults to shades of `color`. */
  colors?: [string, string, string];
  /** Built in character body. Defaults to "cloud". */
  shape?: MascotShape;
}

export interface MascotCardsProps {
  cards: MascotCard[];
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number, card: MascotCard) => void;
  /** Called with the card when its round button is pressed. */
  onAction?: (card: MascotCard, index: number) => void;
  /** Cycles through the cards on its own and moves a virtual pointer over the card. */
  demo?: boolean;
  /** Milliseconds each card stays in front while cycling. */
  interval?: number;
  /** Two line heading at the top left of every card. */
  label?: string;
  actionLabel?: string;
  ariaLabel?: string;
  background?: string;
  cardColor?: string;
  textColor?: string;
  mutedColor?: string;
  /** Dock surface. */
  dockColor?: string;
  /** Dock border / divider / progress track. */
  dockLine?: string;
  /** Icons and progress fill in the dock. */
  dockInk?: string;
  /** Colour of the cards that are not in front, in the dock. */
  inactiveColor?: string;
  tilt?: number;
  glare?: boolean;
  font?: string;
  /** Font for the big name. Defaults to `font`. */
  nameFont?: string;
  /** The thumbnail dock under the card. Without it the stage ends below the card. */
  dock?: boolean;
  /** Card with a thick edge (stacked shadows) and a light running round its border. */
  relieve?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const FONT = '"Rubik", system-ui, sans-serif';

/* ---------------------------------------------------------------- layout (base px) */
const STAGE_W = 440;
const STAGE_H = 833;
const STAGE_H_SOLO = 660;
const CARD_W = 375;
const CARD_H = 580;
const CARD_X = (STAGE_W - CARD_W) / 2;
const CARD_Y = 36;
const CHAR_TOP = 96;
const CHAR_H = 300;
const DOCK_Y = CARD_Y + CARD_H + 117;
const DOCK_H = 80;
const TRANS = 0.95; // seconds a card switch takes

/* ---------------------------------------------------------------- motion helpers */
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIn = (t: number) => t * t * t;
const easeOutBack = (t: number) => {
  const c1 = 1.35, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

interface Pose { y: number; rx: number; rz: number; s: number; grey: number; op: number; front: boolean }
/** Pose of a card during a switch. role 0 = leaving, 1 = arriving. dir 1 = forward, -1 = backward. */
function switchPose(p: number, role: 0 | 1, dir: number): Pose {
  if (dir < 0) {
    if (role === 1) {
      const up = easeOut(seg(p, 0, 0.36));
      const down = easeOutBack(seg(p, 0.4, 0.86));
      const y = p < 0.4 ? lerp(-0.2, -1.12, up) : lerp(-1.12, 0, down);
      const rx = p < 0.4 ? lerp(-6, -24, up) : lerp(-24, 0, easeOut(seg(p, 0.4, 0.86)));
      return { y, rx, rz: p < 0.4 ? lerp(0, 5, up) : lerp(5, 0, down), s: p < 0.4 ? lerp(0.9, 0.94, up) : lerp(0.94, 1, down), grey: p < 0.4 ? lerp(0.4, 0.1, up) : lerp(0.1, 0, seg(p, 0.4, 0.7)), op: clamp01(p / 0.06), front: p > 0.38 };
    }
    const k = easeInOut(seg(p, 0.05, 0.75));
    return { y: lerp(0, 0.7, k), rx: lerp(0, 16, k), rz: lerp(0, -3, k), s: lerp(1, 0.88, k), grey: lerp(0, 0.42, seg(p, 0.1, 0.6)), op: 1 - seg(p, 0.7, 0.86), front: p <= 0.38 };
  }
  if (role === 0) {
    const up = easeIn(seg(p, 0, 0.4)) * 0.6 + easeInOut(seg(p, 0, 0.4)) * 0.4;
    const down = easeOut(seg(p, 0.42, 0.8));
    const y = p < 0.42 ? lerp(0, -1.02, up) : lerp(-1.02, -0.1, down);
    const rx = p < 0.42 ? lerp(0, 26, up) : lerp(26, 8, down);
    return { y, rx, rz: p < 0.42 ? lerp(0, -6, up) : lerp(-6, -2, down), s: p < 0.42 ? lerp(1, 0.92, up) : lerp(0.92, 0.88, down), grey: lerp(0, 0.45, seg(p, 0.08, 0.6)), op: 1 - seg(p, 0.82, 0.97), front: p < 0.42 };
  }
  const rise = seg(p, 0.4, 0.84);
  const y = p < 0.4 ? lerp(0.78, 0.64, easeOut(seg(p, 0, 0.4))) : lerp(0.64, 0, easeOutBack(rise));
  return { y, rx: lerp(-12, 0, easeOut(seg(p, 0.3, 0.9))), rz: lerp(2, 0, easeOut(rise)), s: lerp(0.88, 1, easeOut(seg(p, 0.35, 0.88))), grey: lerp(0.3, 0, seg(p, 0.3, 0.75)), op: clamp01(p / 0.05), front: p >= 0.42 };
}

/* El canto de la tarjeta: sombras apiladas que hacen el volumen (como el
   panel 3D de f2incorporate), teñidas con el color del personaje. */
function relieveDe(color: string) {
  const canto = (k: number) => `color-mix(in srgb, ${color} ${Math.round(22 - k * 4)}%, #0c0b10)`;
  return [
    "inset 0 1px 0 rgba(255,255,255,0.18)",
    "inset 0 -1px 0 rgba(0,0,0,0.7)",
    ...[0, 1, 2, 3, 4].map((k) => `0 ${2 + k * 2}px 0 ${canto(k)}`),
    `0 26px 50px -14px color-mix(in srgb, ${color} 48%, transparent)`,
    "0 50px 80px -30px rgba(0,0,0,0.95)",
  ].join(", ");
}

/* ---------------------------------------------------------------- component */
export function MascotCards({
  cards,
  index,
  defaultIndex = 0,
  onIndexChange,
  onAction,
  demo = false,
  interval = 2500,
  label = "AGENTE\nPUNY",
  actionLabel = "Ver",
  ariaLabel = "Tarjetas",
  background = "transparent",
  cardColor = "#111111",
  textColor = "#f0f0f0",
  mutedColor = "#a1a1aa",
  dockColor = "rgba(17,17,17,0.82)",
  dockLine = "rgba(255,255,255,0.12)",
  dockInk = "#f0f0f0",
  inactiveColor = "#26262b",
  tilt = 18,
  glare = true,
  font = FONT,
  nameFont,
  dock = true,
  relieve = false,
  className,
  style,
}: MascotCardsProps) {
  const list = cards;
  const stageH = dock ? STAGE_H : STAGE_H_SOLO;
  const n = list.length;
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const controlled = typeof index === "number";
  const [inner, setInner] = React.useState(() => Math.max(0, Math.min(n - 1, defaultIndex)));
  const cur = ((((controlled ? (index as number) : inner) % n) + n) % n);
  const [firstCur] = React.useState(cur);
  const [playing, setPlaying] = React.useState(demo);
  const [scale, setScale] = React.useState(0.8);
  const [dpr, setDpr] = React.useState(1);

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const slotRef = React.useRef<HTMLDivElement | null>(null);
  const cardRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const shadowRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const glareRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const canvasRefs = React.useRef<(HTMLCanvasElement | null)[]>([]);
  const thumbRefs = React.useRef<(HTMLCanvasElement | null)[]>([]);
  const nameRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const barRef = React.useRef<HTMLSpanElement | null>(null);

  // everything the frame loop reads lives here, so the loop never restarts on a prop change
  const S = React.useRef({
    t0: -1, t: 0, shown: cur, from: -1, dir: 1, ts: -10,
    nextAuto: 0, playing: demo, demo, interval, n, reduced: false,
    ptr: { x: 0, y: 0, inside: false, last: -10 },
    rx: { v: 0, x: 0 }, ry: { v: 0, x: 0 }, lx: { v: 0, x: 0 }, ly: { v: 0, x: 0 }, hov: { v: 0, x: 0 },
    sq: { v: 0, x: 0 }, tapT: -10, dirty: true, visible: false, tilt, glare, list, scale: 0.8,
    renderer: null as GlossRenderer | null, sinGL: false, thumbsDone: "", lastPaint: -1,
    swipe: null as null | { x: number; y: number; id: number; moved: boolean },
    kick: () => {},
    go: (i: number) => { void i; },
    cur,
  });

  // the latest props for the loop, written after render
  React.useLayoutEffect(() => {
    const st = S.current;
    st.playing = playing; st.demo = demo; st.interval = Math.max(800, interval); st.n = n;
    st.tilt = tilt; st.glare = glare; st.list = list; st.scale = scale; st.dirty = true;
    st.kick();
  });

  const go = React.useCallback((i: number) => {
    const next = ((i % n) + n) % n;
    if (next === cur) return;
    if (!controlled) setInner(next);
    onIndexChange?.(next, list[next]);
  }, [n, cur, controlled, onIndexChange, list]);
  React.useLayoutEffect(() => {
    S.current.go = go;
    S.current.cur = cur;
  }, [go, cur]);

  // start a switch whenever the card in front changes
  const lastCur = React.useRef(cur);
  React.useEffect(() => {
    if (lastCur.current === cur) return;
    const st = S.current;
    const from = lastCur.current;
    lastCur.current = cur;
    let dir = cur > from ? 1 : -1;
    if (from === n - 1 && cur === 0 && n > 2) dir = 1;
    if (from === 0 && cur === n - 1 && n > 2) dir = -1;
    st.from = st.reduced ? -1 : from;
    st.shown = cur;
    st.dir = dir;
    st.ts = st.t;
    st.nextAuto = st.t + st.interval / 1000;
    st.dirty = true;
    st.kick();
    const old = cardRefs.current[from], next = cardRefs.current[cur];
    if (old && next && old.contains(document.activeElement)) {
      next.style.visibility = "visible";
      next.focus({ preventScroll: true });
    }
  }, [cur, n]);

  const tap = React.useCallback(() => {
    const st = S.current;
    st.tapT = st.t;
    st.sq.v -= 9;
    st.dirty = true;
    st.kick();
  }, []);

  // reduced motion
  React.useEffect(() => {
    const st = S.current;
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const f = () => { st.reduced = m.matches; st.dirty = true; st.kick(); };
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);

  // fit the stage into whatever box we get
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const fit = () => {
      const r = el.getBoundingClientRect();
      const s = Math.min(r.width / STAGE_W, Math.max(360, r.height) / stageH);
      setScale(Math.max(0.2, Math.min(1.6, s)));
      setDpr(Math.min(matchMedia("(pointer: coarse)").matches ? 1.25 : 1.5, window.devicePixelRatio || 1));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [stageH]);

  // the frame loop: runs only while the deck is on screen and the tab is visible
  React.useEffect(() => {
    const st = S.current;
    let raf = 0;
    let last = -1;
    let vivo = true;
    /* El sombreador se compila en otro hilo; hasta que esté, no se dibuja */
    GlossRenderer.crear().then((r) => {
      if (!vivo) { r?.dispose(); return; }
      st.renderer = r;
      st.sinGL = !r;
      if (r) r.alPerder = () => {
        r.canvas.remove();
        st.renderer = null;
        st.sinGL = true;
        st.thumbsDone = "";
        for (const c of canvasRefs.current) if (c) c.style.visibility = "";
        st.dirty = true;
        st.kick();
      };
      st.thumbsDone = "";
      st.dirty = true;
      st.kick();
    });
    const spring = (s: { v: number; x: number }, target: number, k: number, c: number, dt: number) => {
      const a = (target - s.x) * k - s.v * c;
      s.v += a * dt;
      s.x += s.v * dt;
    };
    const charParams = (i: number, t: number, P: number, look: [number, number], squish: number, hue: number, glint: number): CharParams => {
      const card = st.list[i];
      const pal = paletteOf(card);
      const th = (2 * Math.PI * t) / P;
      const per = P / Math.max(1, st.n);
      const tb = ((t % per) + per) % per;
      const blink = st.reduced ? 0 : Math.max(0, 1 - Math.abs(tb - per * 0.26) / 0.085);
      return {
        shape: SHAPES[card.shape || "cloud"] ?? 0,
        phase: st.reduced ? 0.6 : th,
        look, blink, squish,
        bob: st.reduced ? 0 : Math.sin(th * st.n),
        hue, glint,
        cols: pal.map(hexRgb) as [number, number, number][],
      };
    };
    const paintChar = (i: number, canvas: HTMLCanvasElement | null, cp: CharParams) => {
      if (!canvas) return;
      const w = canvas.width, h = canvas.height;
      /* Con una sola tarjeta y sin miniaturas, el lienzo del motor se muestra
         tal cual en lugar del 2D: copiarlo cuadro a cuadro con drawImage le
         pedía los píxeles a la GPU en cada cuadro y frenaba el hilo principal. */
      const gl = st.renderer?.canvas;
      if (gl && st.list.length === 1 && !thumbRefs.current.some(Boolean) && canvas === canvasRefs.current[0]) {
        if (gl.parentNode !== canvas.parentNode) {
          gl.style.cssText = canvas.style.cssText;
          gl.setAttribute("aria-hidden", "true");
          canvas.after(gl);
          canvas.style.visibility = "hidden";
        }
        st.renderer!.draw(cp, w, h);
        return;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      if (st.renderer) {
        st.renderer.draw(cp, w, h);
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(st.renderer.canvas, 0, 0);
      } else if (st.sinGL) {
        drawFallback(ctx, w, h, paletteOf(st.list[i]), cp.squish, cp.bob);
      }
    };
    const paintThumbs = () => {
      const key = st.list.map((c) => c.name + c.color + (c.shape || "") + (c.colors || []).join()).join("|") + ":" + thumbRefs.current.map((c) => (c ? c.width : 0)).join();
      if (st.thumbsDone === key) return;
      st.thumbsDone = key;
      st.list.forEach((_, i) => {
        const c = thumbRefs.current[i];
        if (c) paintChar(i, c, charParams(i, 0.8, 10, [0.1, 0.05], 0, 0.05, 0));
      });
    };

    const frame = (now: number) => {
      raf = 0;
      if (!st.visible) { last = -1; return; }
      if (st.t0 < 0) st.t0 = now;
      const t = (now - st.t0) / 1000;
      st.t = t;
      const animate = !st.reduced;
      if (!animate && !st.dirty) return;
      raf = requestAnimationFrame(frame);
      if (!st.renderer && !st.sinGL) return;
      /* A 30 cuadros mientras nadie lo toca y no cambia de tarjeta: el
         personaje flota igual de suave y la GPU trabaja la mitad. */
      const quieto = t - st.ptr.last > 1.5 && st.from < 0 && Math.abs(st.sq.v) < 0.5;
      if (quieto && !st.dirty && st.lastPaint >= 0 && now - st.lastPaint < 32) return;
      st.lastPaint = now;
      st.dirty = false;
      const dt = last < 0 ? 1 / 60 : Math.min(0.05, (now - last) / 1000);
      last = now;
      const N = st.n;
      const P = (N * st.interval) / 1000;

      if (st.playing && animate) {
        if (st.nextAuto === 0) st.nextAuto = t + st.interval / 1000;
        if (t >= st.nextAuto && t - st.ts > TRANS) {
          st.nextAuto += st.interval / 1000;
          if (st.nextAuto < t) st.nextAuto = t + st.interval / 1000;
          st.go(st.cur + 1);
        }
      } else {
        st.nextAuto = 0;
      }

      const virtual = st.demo && animate && t - st.ptr.last > 2.5;
      const th = (2 * Math.PI * t) / P;
      let px = st.ptr.x, py = st.ptr.y, inside = st.ptr.inside ? 1 : 0;
      if (virtual) {
        px = 0.62 * Math.sin(th * N * 0.5 + 0.5) + 0.18 * Math.sin(th * 3 + 1.2);
        py = 0.34 * Math.sin(th * N + 1.9) + 0.1 * Math.cos(th * 2);
        inside = 1;
      }
      const T = st.tilt;
      const restRx = 3, restRy = 5;
      const tRy = animate ? restRy + inside * px * T : restRy;
      const tRx = animate ? restRx - inside * py * T * 0.8 : restRx;
      const tLx = animate ? inside * px : 0;
      const tLy = animate ? -inside * py : 0;
      let squish = 0;
      if (virtual) {
        spring(st.rx, tRx, 60, 11, dt);
        spring(st.ry, tRy, 60, 11, dt);
        spring(st.lx, tLx, 50, 12, dt);
        spring(st.ly, tLy, 50, 12, dt);
        spring(st.hov, 1, 40, 12, dt);
        const per = st.interval / 1000;
        const tl = (((t - per * 0.55) % per) + per) % per;
        squish = tl < 1.1 ? -Math.exp(-tl * 6.5) * Math.sin(tl * 21) * 0.9 : 0;
      } else if (animate) {
        spring(st.rx, tRx, 120, 13, dt);
        spring(st.ry, tRy, 120, 13, dt);
        spring(st.lx, tLx, 90, 14, dt);
        spring(st.ly, tLy, 90, 14, dt);
        spring(st.hov, inside, 40, 12, dt);
        spring(st.sq, 0, 260, 9, dt);
        squish = Math.max(-1.2, Math.min(1.2, st.sq.x * 0.12));
      } else {
        st.rx.x = tRx; st.ry.x = tRy; st.lx.x = 0; st.ly.x = 0; st.hov.x = 0;
      }
      const rx = st.rx.x, ry = st.ry.x, lx = st.lx.x, ly = st.ly.x;
      const hue = (animate ? 0.12 * Math.sin(th) : 0) + 0.6 * lx + 0.4 * ly;
      const gd = Math.hypot(lx, ly * 1.2 + 0.1);
      const glint = Math.pow(Math.max(0, 1 - gd / 0.62), 1.4) * clamp01(st.hov.x);

      const p = st.from >= 0 ? clamp01((t - st.ts) / TRANS) : 1;
      if (p >= 1) st.from = -1;
      const poses: Record<number, Pose> = {};
      if (st.from >= 0) {
        poses[st.from] = switchPose(p, 0, st.dir);
        poses[st.shown] = switchPose(p, 1, st.dir);
      } else {
        poses[st.shown] = { y: 0, rx: 0, rz: 0, s: 1, grey: 0, op: 1, front: true };
      }
      const settle = st.from < 0 ? 0 : 1 - p;
      for (let i = 0; i < N; i++) {
        const el = cardRefs.current[i];
        const sh = shadowRefs.current[i];
        const pose = poses[i];
        if (!el || !sh) continue;
        if (!pose || pose.op <= 0.001) {
          if (el.style.visibility !== "hidden") { el.style.visibility = "hidden"; sh.style.visibility = "hidden"; }
          continue;
        }
        el.style.visibility = "visible";
        sh.style.visibility = "visible";
        const isFront = i === st.shown;
        const crx = (isFront ? rx * (1 - settle * 0.6) : rx * 0.3) + pose.rx;
        const cry = isFront ? ry * (1 - settle * 0.6) : ry * 0.3;
        const crz = pose.rz + (isFront ? lx * 1.2 : 0);
        const yPx = pose.y * CARD_H;
        el.style.transform = `translate3d(0, ${yPx.toFixed(2)}px, 0) perspective(950px) rotateX(${crx.toFixed(3)}deg) rotateY(${cry.toFixed(3)}deg) rotateZ(${crz.toFixed(3)}deg) scale(${pose.s.toFixed(4)})`;
        el.style.opacity = pose.op.toFixed(3);
        el.style.zIndex = pose.front ? "3" : "2";
        el.style.setProperty("--grey", pose.grey.toFixed(3));
        const sx = 30 + cry * 1.7, sy = 32 - crx * 1.1;
        sh.style.transform = `translate3d(${sx.toFixed(1)}px, ${(yPx + sy).toFixed(1)}px, 0) perspective(1100px) rotateX(${(crx * 0.5).toFixed(2)}deg) rotateY(${(cry * 0.5).toFixed(2)}deg) rotateZ(${crz.toFixed(2)}deg) scale(${(pose.s * 0.97).toFixed(4)})`;
        sh.style.opacity = (pose.op * (1 - pose.grey * 0.6) * (0.85 + 0.15 * Math.min(1, Math.abs(cry) / 14))).toFixed(3);
        sh.style.zIndex = pose.front ? "1" : "0";
        const g = glareRefs.current[i];
        if (g) {
          const gx = 50 + (isFront ? lx : 0) * 48, gy = 50 - (isFront ? ly : 0) * 48;
          g.style.background = `radial-gradient(circle at ${gx.toFixed(1)}% ${gy.toFixed(1)}%, rgba(255,255,255,${(0.025 + 0.05 * clamp01(st.hov.x)).toFixed(3)}), rgba(255,255,255,0) 50%), linear-gradient(${(115 + ry * 2).toFixed(1)}deg, rgba(255,255,255,0) 30%, rgba(255,255,255,${(0.02 + Math.abs(ry - restRy) * 0.0015).toFixed(3)}) 48%, rgba(255,255,255,0) 64%)`;
          g.style.opacity = st.glare ? "1" : "0";
        }
        const nm = nameRefs.current[i];
        if (nm) nm.style.backgroundPosition = `${(50 + hue * 120 + (animate ? 18 * Math.sin(th) : 0)).toFixed(1)}% 50%`;
        const cp = charParams(i, t, P, isFront ? [lx, ly] : [0, 0], isFront ? squish : 0, hue, isFront ? glint : 0);
        paintChar(i, canvasRefs.current[i], cp);
      }
      if (barRef.current) {
        const prog = st.playing && animate && st.nextAuto > 0 ? clamp01((t - (st.nextAuto - st.interval / 1000)) / (st.interval / 1000)) : 1;
        barRef.current.style.transform = `scaleX(${prog.toFixed(3)})`;
      }
      paintThumbs();
    };
    st.kick = () => { if (!raf && st.visible) raf = requestAnimationFrame(frame); };

    // visibility: the loop sleeps offscreen and in hidden tabs
    const el = rootRef.current;
    let onScreen = false;
    const upd = () => {
      st.visible = onScreen && !document.hidden;
      st.dirty = true;
      st.kick();
    };
    const io = new IntersectionObserver((e) => { onScreen = e[0].isIntersecting; upd(); });
    if (el) io.observe(el);
    document.addEventListener("visibilitychange", upd);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", upd);
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      st.kick = () => {};
      vivo = false;
      st.renderer?.canvas.remove();
      st.renderer?.dispose();
      st.renderer = null;
      st.thumbsDone = "";
    };
  }, []);

  const cw = Math.max(32, Math.round(CARD_W * scale * dpr));
  const ch = Math.max(32, Math.round(CHAR_H * scale * dpr));
  const tw = Math.max(16, Math.round(30 * scale * dpr * 1.6));
  React.useEffect(() => {
    const st = S.current;
    st.dirty = true;
    st.thumbsDone = "";
    st.kick();
  }, [cw, ch, tw, list]);

  // the card answers the pointer anywhere near it, also outside the component's own box
  React.useEffect(() => {
    const st = S.current;
    const toCard = (e: { clientX: number; clientY: number }) => {
      const r = slotRef.current?.getBoundingClientRect();
      if (!r) return null;
      return { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 };
    };
    const move = (e: PointerEvent) => {
      if (!st.visible) return;
      const c = toCard(e);
      if (!c) return;
      const inside = Math.abs(c.x) < 2.4 && Math.abs(c.y) < 1.7;
      if (!inside && !st.ptr.inside) return;
      st.ptr.x = Math.max(-1.3, Math.min(1.3, c.x));
      st.ptr.y = Math.max(-1.3, Math.min(1.3, c.y));
      st.ptr.inside = inside;
      st.ptr.last = st.t;
      st.dirty = true;
      st.kick();
      const sw = st.swipe;
      if (sw && sw.id === e.pointerId && Math.hypot(e.clientX - sw.x, e.clientY - sw.y) > 8) sw.moved = true;
    };
    const out = (e: PointerEvent) => { if (!e.relatedTarget) { st.ptr.inside = false; st.ptr.last = st.t; st.dirty = true; st.kick(); } };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerout", out);
    return () => { window.removeEventListener("pointermove", move); document.removeEventListener("pointerout", out); };
  }, []);

  const onCardDown = (e: React.PointerEvent) => {
    const st = S.current;
    st.swipe = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false };
    st.ptr.last = st.t;
  };
  const onCardUp = (e: React.PointerEvent) => {
    const st = S.current;
    const sw = st.swipe;
    st.swipe = null;
    if (!sw || sw.id !== e.pointerId) return;
    const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
    if (Math.abs(dx) > 40 * Math.max(0.5, scale) && Math.abs(dx) > Math.abs(dy) * 1.2) go(cur + (dx < 0 ? 1 : -1));
    else if (!sw.moved) tap();
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); go(cur + 1); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); go(cur - 1); }
    else if (e.key === "Home") { e.preventDefault(); go(0); }
    else if (e.key === "End") { e.preventDefault(); go(n - 1); }
  };

  const descPx = Math.max(15.5, 11 / scale);
  const tagPx = Math.max(12.5, 11 / scale);
  const labelPx = Math.max(15, 11.5 / scale);
  const cls = "mc" + uid;
  const card = list[cur];

  return (
    <div
      ref={rootRef}
      className={[cls, className].filter(Boolean).join(" ")}
      onKeyDown={onKey}
      role="region"
      aria-roledescription="mazo de tarjetas"
      aria-label={ariaLabel}
      style={{ position: "relative", width: "100%", height: "100%", minHeight: 360, overflow: "hidden", background, fontFamily: font, textAlign: "left", touchAction: "pan-y", userSelect: "none", WebkitUserSelect: "none", ...style }}
    >
      <style>{`
.${cls} button{font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.${cls} .mc-focus:focus-visible{outline:2px solid ${card.color};outline-offset:3px}
.${cls} .mc-card:focus-visible{outline:none}
.${cls} .mc-card:focus-visible .mc-ring{opacity:1}
.${cls} .mc-thumb{transition:transform .35s cubic-bezier(.3,1.6,.5,1)}
.${cls} .mc-thumb:hover{transform:translateY(-3px) scale(1.06)}
.${cls} .mc-thumb:active{transform:scale(.94)}
.${cls} .mc-act{transition:transform .3s cubic-bezier(.3,1.7,.5,1),background .2s}
.${cls} .mc-act:hover{transform:scale(1.08);background:rgba(255,255,255,.16)}
.${cls} .mc-act:active{transform:scale(.9)}
@property --mc-haz{syntax:"<angle>";initial-value:0deg;inherits:false}
@keyframes mc-haz{to{--mc-haz:360deg}}
.${cls} .mc-haz{position:absolute;inset:0;border-radius:24px;padding:2px;pointer-events:none;
background:conic-gradient(from var(--mc-haz),transparent 0deg,transparent 190deg,var(--mc-c) 292deg,#fff 340deg,transparent 360deg),
conic-gradient(from calc(var(--mc-haz) + 180deg),transparent 0deg,transparent 250deg,#e8c97a 330deg,transparent 360deg);
-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;
mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude}
.${cls} .mc-haz.is-halo{padding:7px;filter:blur(7px);opacity:.75}
@media (prefers-reduced-motion:no-preference){.${cls} .mc-haz{animation:mc-haz 3.4s linear infinite}}
`}</style>
      <div
        style={{ position: "absolute", left: "50%", top: "50%", width: STAGE_W, height: stageH, marginLeft: -STAGE_W / 2, marginTop: -stageH / 2, transform: `scale(${scale})`, transformOrigin: "50% 50%" }}
      >
        <div ref={slotRef} aria-hidden style={{ position: "absolute", left: CARD_X, top: CARD_Y, width: CARD_W, height: CARD_H, pointerEvents: "none" }} />
        {list.map((c, i) => {
          const pal = paletteOf(c);
          const active = i === cur;
          return (
            <React.Fragment key={c.name}>
              <div
                ref={(el) => { shadowRefs.current[i] = el; }}
                aria-hidden
                style={{ position: "absolute", left: CARD_X + 14, top: CARD_Y + 20, width: CARD_W - 20, height: CARD_H - 24, borderRadius: 40, background: `color-mix(in srgb, ${c.color} 28%, rgba(0,0,0,0.6))`, filter: "blur(30px)", visibility: i === firstCur ? "visible" : "hidden", pointerEvents: "none", willChange: "transform" }}
              />
              <div
                ref={(el) => { cardRefs.current[i] = el; }}
                className="mc-card"
                role="group"
                aria-roledescription="tarjeta"
                aria-label={`${c.name}, ${i + 1} de ${n}`}
                aria-hidden={!active}
                tabIndex={active ? 0 : -1}
                onPointerDown={active ? onCardDown : undefined}
                onPointerUp={active ? onCardUp : undefined}
                onPointerCancel={() => { S.current.swipe = null; }}
                style={{ position: "absolute", left: CARD_X, top: CARD_Y, width: CARD_W, height: CARD_H, borderRadius: 24, background: `radial-gradient(120% 70% at 50% 38%, color-mix(in srgb, ${c.color} 16%, ${cardColor}), ${cardColor} 70%)`, overflow: "hidden", visibility: i === firstCur ? "visible" : "hidden", willChange: "transform", transformOrigin: "50% 50%", boxShadow: relieve ? relieveDe(c.color) : "0 1px 2px rgba(0,0,0,0.25)", outline: "none", cursor: "grab" }}
              >
                <canvas
                  ref={(el) => { canvasRefs.current[i] = el; }}
                  width={cw}
                  height={ch}
                  aria-hidden
                  style={{ position: "absolute", left: 0, top: CHAR_TOP, width: CARD_W, height: CHAR_H }}
                />
                <div style={{ position: "absolute", left: 40, top: 34, color: textColor, fontSize: labelPx, fontWeight: 700, letterSpacing: "0.14em", lineHeight: 1.18, whiteSpace: "pre-line" }}>{label}</div>
                <div style={{ position: "absolute", left: 40, top: 34 + labelPx * 2.36 + 9, color: mutedColor, fontSize: tagPx, fontWeight: 500, letterSpacing: "0.03em", lineHeight: 1.3, whiteSpace: "pre-line" }}>{c.tagline ?? ""}</div>
                <div style={{ position: "absolute", left: 38, right: 30, bottom: 34, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
                  <div
                    ref={(el) => { nameRefs.current[i] = el; }}
                    style={{ fontFamily: nameFont ?? font, fontSize: 42, fontWeight: 800, letterSpacing: "0.01em", lineHeight: 1.1, paddingRight: 6, backgroundImage: `linear-gradient(100deg, ${pal[1]}, ${c.color} 30%, ${pal[2]} 55%, ${pal[1]} 80%, ${c.color})`, backgroundSize: "260% 100%", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextFillColor: "transparent", textTransform: "lowercase" }}
                  >{c.name}</div>
                  <div aria-hidden style={{ marginTop: 10, marginLeft: 3, width: 26, height: 3, borderRadius: 2, background: `linear-gradient(90deg, ${c.color}, ${pal[1]})` }} />
                  <div style={{ marginTop: 16, marginLeft: 2, color: textColor, opacity: 0.9, fontSize: descPx, fontWeight: 400, lineHeight: 1.42, letterSpacing: "0.01em", whiteSpace: "pre-line" }}>{c.description ?? ""}</div>
                </div>
                <button
                  type="button"
                  className="mc-act mc-focus"
                  aria-label={`${actionLabel}: ${c.name}`}
                  tabIndex={active ? 0 : -1}
                  onPointerDown={(e) => e.stopPropagation()}
                  onPointerUp={(e) => e.stopPropagation()}
                  onClick={() => { tap(); onAction?.(c, i); }}
                  style={{ position: "absolute", right: 28, top: 28, width: 42, height: 42, borderRadius: 21, border: "1px solid rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.07)", display: "grid", placeItems: "center", padding: 0 }}
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d="M4 2.6v8.8c0 .5.5.8.9.5l6.6-4.4c.4-.3.4-.8 0-1.1L4.9 2c-.4-.2-.9 0-.9.6z" fill={textColor} /></svg>
                </button>
                <div ref={(el) => { glareRefs.current[i] = el; }} aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", mixBlendMode: "screen" }} />
                <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "#3a3a3d", opacity: "var(--grey, 0)" as unknown as number, mixBlendMode: "screen" }} />
                <div aria-hidden style={{ position: "absolute", inset: 0, borderRadius: 24, pointerEvents: "none", boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${c.color} 30%, rgba(255,255,255,0.06))` }} />
                {relieve && (
                  <>
                    <div className="mc-haz is-halo" aria-hidden style={{ "--mc-c": c.color } as React.CSSProperties} />
                    <div className="mc-haz" aria-hidden style={{ "--mc-c": c.color } as React.CSSProperties} />
                  </>
                )}
                <div className="mc-ring" aria-hidden style={{ position: "absolute", inset: 3, borderRadius: 21, pointerEvents: "none", boxShadow: `inset 0 0 0 2px ${c.color}`, opacity: 0, transition: "opacity .2s" }} />
              </div>
            </React.Fragment>
          );
        })}

        {/* dock */}
        {dock && <div
          role="toolbar"
          aria-label="Elegir tarjeta"
          style={{ position: "absolute", left: "50%", top: DOCK_Y, height: DOCK_H, transform: "translateX(-50%)", zIndex: 10, display: "flex", alignItems: "center", gap: 6, padding: "0 14px 0 16px", borderRadius: 28, background: dockColor, backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", boxShadow: `0 12px 34px rgba(0,0,0,0.4), inset 0 0 0 1px ${dockLine}` }}
        >
          {list.map((c, i) => {
            const active = i === cur;
            return (
              <button
                key={c.name}
                type="button"
                className="mc-thumb mc-focus"
                data-lumen="off"
                aria-label={`Ver ${c.name}`}
                aria-pressed={active}
                onClick={() => go(i)}
                style={{ position: "relative", width: 58, height: 64, border: 0, background: "transparent", padding: 0, borderRadius: 10, display: "grid", placeItems: "center" }}
              >
                <span aria-hidden style={{ position: "relative", display: "block", width: 30, height: 46, borderRadius: 5, background: active ? cardColor : inactiveColor, overflow: "hidden", boxShadow: active ? `0 3px 10px color-mix(in srgb, ${c.color} 45%, transparent), inset 0 0 0 1px ${c.color}` : `inset 0 0 0 1px ${dockLine}`, transition: "background .4s" }}>
                  <span style={{ position: "absolute", left: 4, top: 4, width: 9, height: 2, borderRadius: 1, background: dockLine }} />
                  <canvas ref={(el) => { thumbRefs.current[i] = el; }} width={tw} height={tw} style={{ position: "absolute", left: 1, top: 7, width: 28, height: 28, opacity: active ? 1 : 0.55, filter: active ? "none" : "saturate(0.35)" }} />
                  <span style={{ position: "absolute", left: 4, top: 35, width: 14, height: 2.5, borderRadius: 1, background: c.color, opacity: active ? 1 : 0.5 }} />
                  <span style={{ position: "absolute", left: 4, top: 39.5, width: 19, height: 1.5, borderRadius: 1, background: dockLine }} />
                </span>
                {active && (
                  <span aria-hidden style={{ position: "absolute", left: 22, bottom: 2, width: 14, height: 3, borderRadius: 2, background: dockLine, overflow: "hidden" }}>
                    <span ref={barRef} style={{ position: "absolute", inset: 0, background: c.color, transformOrigin: "0 50%" }} />
                  </span>
                )}
              </button>
            );
          })}
          <span aria-hidden style={{ width: 1, height: 38, background: dockLine, margin: "0 10px 0 8px" }} />
          <button
            type="button"
            className="mc-focus"
            data-lumen="off"
            aria-label={playing ? "Pausar" : "Reproducir"}
            aria-pressed={playing}
            onClick={() => setPlaying((v) => !v)}
            style={{ width: 40, height: 40, borderRadius: 20, border: 0, background: "transparent", display: "grid", placeItems: "center", padding: 0 }}
          >
            {playing ? (
              <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden><rect x="1.5" y="1" width="3" height="12" rx="1" fill={dockInk} /><rect x="7.5" y="1" width="3" height="12" rx="1" fill={dockInk} /></svg>
            ) : (
              <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden><path d="M2 1.8v10.4c0 .6.6.9 1.1.6l8-5.2c.4-.3.4-.9 0-1.2l-8-5.2C2.6.9 2 1.2 2 1.8z" fill={dockInk} /></svg>
            )}
          </button>
        </div>}
      </div>
      <div aria-live="polite" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }}>
        {`${card.name}, ${cur + 1} de ${n}. ${(card.description || "").replace(/\n/g, " ")}`}
      </div>
    </div>
  );
}

export default MascotCards;
