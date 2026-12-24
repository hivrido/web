/**
 * Los agentes del hero, sueltos: dibuja en cada lienzo de `[data-agentes-hero]`
 * su personaje con el sombreador de Mascot Cards (mascot-gloss.ts).
 *
 * Un solo contexto WebGL para los cuatro: cada cuadro se dibuja en el lienzo
 * oculto del renderer y se copia al de cada agente. Miran hacia el puntero,
 * parpadean cada uno a su ritmo, flotan desfasados y se aplastan al pasar o
 * al tocarlos. El bucle duerme fuera de pantalla; con movimiento reducido se
 * dibuja un solo cuadro, y sin WebGL quedan con el respaldo en 2D.
 */
import { GlossRenderer, SHAPES, drawFallback, hexRgb, paletteOf, type CharParams } from "../../app/components/ui/mascot-gloss";
import { AGENTES_MASCOTA, type AgenteId } from "../../app/lib/agentes-mascotas";

type Resorte = { v: number; x: number };
interface Uno {
  cv: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  id: AgenteId;
  fase: number;
  lx: Resorte; ly: Resorte; sq: Resorte; hov: Resorte;
  encima: boolean;
}

const resorte = (s: Resorte, meta: number, k: number, c: number, dt: number) => {
  s.v += ((meta - s.x) * k - s.v * c) * dt;
  s.x += s.v * dt;
};

export function montarAgentes(lista: HTMLElement, { quieto, tier }: { quieto: boolean; tier: 0 | 1 | 2 }) {
  let gl: GlossRenderer | null = null;
  /* Sin WebGL (o en equipos que no dan) va el respaldo en 2D; con WebGL,
     nada se dibuja hasta que el sombreador terminó de compilar en otro hilo. */
  let listo = tier === 0;
  if (tier > 0) {
    GlossRenderer.crear().then((r) => {
      gl = r;
      if (r) r.alPerder = () => { gl = null; despertar(); };
      listo = true;
      despertar();
    });
  }
  const unos: Uno[] = [];
  lista.querySelectorAll<HTMLAnchorElement>("[data-agente]").forEach((a, i) => {
    const cv = a.querySelector("canvas");
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const u: Uno = {
      cv, ctx, id: a.dataset.agente as AgenteId, fase: i * 1.37,
      lx: { v: 0, x: 0 }, ly: { v: 0, x: 0 }, sq: { v: 0, x: 0 }, hov: { v: 0, x: 0 }, encima: false,
    };
    const aplastar = () => { u.sq.v -= 9; despertar(); };
    a.addEventListener("pointerenter", () => { u.encima = true; aplastar(); });
    a.addEventListener("pointerleave", () => { u.encima = false; despertar(); });
    a.addEventListener("pointerdown", aplastar);
    unos.push(u);
  });
  if (!unos.length) return;

  /* La resolución del lienzo sigue a su tamaño en pantalla */
  const dpr = Math.min(tier === 2 ? 1.5 : 1, devicePixelRatio || 1);
  const medir = () => {
    for (const u of unos) {
      const r = u.cv.getBoundingClientRect();
      const w = Math.max(40, Math.round(r.width * dpr)), h = Math.max(32, Math.round(r.height * dpr));
      if (u.cv.width !== w || u.cv.height !== h) { u.cv.width = w; u.cv.height = h; }
    }
    despertar();
  };

  const ptr = { x: 0, y: 0, hay: false, cuando: -1 };
  addEventListener("pointermove", (e) => {
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.hay = true; ptr.cuando = performance.now();
    if (!visible) return;
    despertar();
  }, { passive: true });

  let visible = false;
  let raf = 0;
  let t0 = -1;
  let ultimo = -1;
  let ultimoPintado = -1;
  /* 30 cuadros alcanzan para un personaje que flota; con mouse moviéndose
     cerca, en equipos que dan, sube a 60 para que la mirada lo siga sin saltos. */
  const paso = (now: number) => (tier === 2 && now - ptr.cuando < 1500) || unos.some((u) => u.encima) ? 0 : 1 / 31;

  const cuadro = (now: number) => {
    raf = 0;
    if (!visible) { ultimo = -1; return; }
    if (t0 < 0) t0 = now;
    const t = (now - t0) / 1000;
    if (!quieto) raf = requestAnimationFrame(cuadro);
    if (!listo) return;
    const p = paso(now);
    if (p && ultimoPintado >= 0 && t - ultimoPintado < p) return;
    const dt = ultimo < 0 ? 1 / 60 : Math.min(0.05, (now - ultimo) / 1000);
    ultimo = now;
    ultimoPintado = t;

    for (const u of unos) {
      const ag = AGENTES_MASCOTA[u.id];
      /* Hacia dónde mira: el puntero, relativo al centro de su lienzo */
      let mx = 0, my = 0;
      if (ptr.hay && !quieto) {
        const r = u.cv.getBoundingClientRect();
        mx = Math.max(-1, Math.min(1, (ptr.x - (r.left + r.width / 2)) / (innerWidth * 0.35)));
        my = Math.max(-1, Math.min(1, (r.top + r.height / 2 - ptr.y) / (innerHeight * 0.45)));
      } else if (!quieto) {
        mx = 0.35 * Math.sin(t * 0.45 + u.fase);
        my = 0.18 * Math.sin(t * 0.7 + u.fase * 2);
      }
      resorte(u.lx, mx, 60, 11, dt);
      resorte(u.ly, my, 60, 11, dt);
      resorte(u.hov, u.encima ? 1 : 0, 40, 12, dt);
      resorte(u.sq, 0, 260, 9, dt);
      const lx = quieto ? 0 : u.lx.x, ly = quieto ? 0 : u.ly.x;
      const tb = (t + u.fase * 1.3) % 4.4;
      const cp: CharParams = {
        shape: SHAPES[ag.shape],
        phase: quieto ? 0.6 : t * 0.9 + u.fase,
        look: [lx, ly],
        blink: quieto ? 0 : Math.max(0, 1 - Math.abs(tb - 0.25) / 0.085),
        squish: quieto ? 0 : Math.max(-1.2, Math.min(1.2, u.sq.x * 0.12)),
        bob: quieto ? 0 : Math.sin(t * 1.6 + u.fase),
        hue: (quieto ? 0 : 0.12 * Math.sin(t * 0.5 + u.fase)) + 0.4 * lx + 0.3 * ly,
        glint: Math.max(0, Math.min(1, u.hov.x)) * 0.8,
        cols: paletteOf(ag).map(hexRgb) as [number, number, number][],
      };
      const { width: w, height: h } = u.cv;
      if (gl) {
        gl.draw(cp, w, h);
        u.ctx.clearRect(0, 0, w, h);
        u.ctx.drawImage(gl.canvas, 0, 0);
      } else {
        drawFallback(u.ctx, w, h, paletteOf(ag), cp.squish, cp.bob);
      }
    }
  };
  function despertar() {
    if (!raf && visible) raf = requestAnimationFrame(cuadro);
  }

  const sync = (enPantalla: boolean) => {
    visible = enPantalla && !document.hidden;
    despertar();
  };
  let enPantalla = false;
  new IntersectionObserver(([e]) => { enPantalla = e.isIntersecting; sync(enPantalla); }).observe(lista);
  document.addEventListener("visibilitychange", () => sync(enPantalla));
  new ResizeObserver(medir).observe(lista);
  medir();
}
