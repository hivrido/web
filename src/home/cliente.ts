/**
 * Lo que se mueve en el contenido de debajo del anillo (src/home/secciones.tsx).
 *
 * El HTML llega escrito y completo: esto solo suma movimiento. Es la versión
 * sin React de lo que en la app hacen Revelar, LogoAnimated (startOnView),
 * HMark y Hive. Las dos escenas 3D se piden recién cuando su elemento llega a
 * verse y el navegador queda libre, y quedan en archivos aparte: quien no baja
 * del anillo no las descarga.
 */

import { deviceTier, lowBattery, reducedMotion, whenIdle } from "../../app/components/immersive/quality";

const raiz = document.querySelector<HTMLElement>(".hh");
const quieto = reducedMotion();

/* ── Entradas al scroll ──
   `.hh-rv` se pone recién acá: sin JavaScript todo queda a la vista. */
if (raiz && !quieto) {
  raiz.classList.add("hh-rv");
  const io = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      }
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.08 },
  );
  raiz.querySelectorAll("[data-rv]").forEach((el) => io.observe(el));
}

/* ── El logo que se dibuja al entrar en pantalla ──
   Cada vez que vuelve a verse, no una sola vez por visita. */
if (!quieto) {
  const io = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        const el = e.target as SVGSVGElement;
        if (!e.isIntersecting || el.dataset.corriendo) continue;
        el.dataset.corriendo = "1";
        el.classList.remove("is-go");
        void el.getBoundingClientRect();   // reinicia las animaciones CSS
        el.classList.add("is-go");
      }
    },
    { threshold: 0.4 },
  );
  document.querySelectorAll<SVGSVGElement>(".hh .hv-logo--view").forEach((el) => {
    io.observe(el);
    el.addEventListener("animationend", (ev) => {
      const t = ev.target as Element;
      if (ev.animationName === "hv-logo-stroke" && t.matches(".hv-logo-stroke:last-of-type")) delete el.dataset.corriendo;
    });
  });
}

/* ── El glitch del logo, solo mientras se ve ── */
document.querySelectorAll<HTMLElement>(".hh-rayo").forEach((el) =>
  new IntersectionObserver(([e]) => el.classList.toggle("is-viendo", e.isIntersecting)).observe(el),
);

/* ── H▷ y colmena en 3D ──
   Encima del SVG y del patrón CSS que ya se ven, mismo encuadre: el lienzo
   funde sin salto. Con ahorro de datos o equipos que no dan, queda el
   estático. */
type Escena = { setRunning(v: boolean): void; dispose(): void };
type Crear = (cv: HTMLCanvasElement, o: { tier: 1 | 2; still: boolean; onReady: () => void }) => Promise<Escena | null>;

function montar3D(caja: HTMLElement, cargar: () => Promise<Crear>, margen = "0px") {
  const cv = caja.querySelector("canvas");
  const tier = deviceTier();
  if (!cv || tier === 0) return;
  let escena: Escena | null = null;
  let visible = false;
  let pedido = false;
  const sync = () => escena?.setRunning(visible && !document.hidden);

  const arrancar = async () => {
    if (escena || (await lowBattery())) return;
    const crear = await cargar();
    escena = await crear(cv, { tier, still: quieto, onReady: () => caja.classList.add("is-live") });
    sync();
  };

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !pedido) {
      pedido = true;
      whenIdle(arrancar, { waitForGesture: tier < 2 });
    }
    sync();
  }, { rootMargin: margen }).observe(caja);
  document.addEventListener("visibilitychange", sync);
}

document.querySelectorAll<HTMLElement>(".hh .hm").forEach((el) =>
  montar3D(el, async () => (await import("../../app/components/immersive/hmark-gl")).createHMark as unknown as Crear, "80px"),
);
document.querySelectorAll<HTMLElement>(".hh .hive").forEach((el) =>
  montar3D(el, async () => (await import("../../app/components/immersive/hive-gl")).createHive as unknown as Crear),
);

/* ── Volver al anillo ──
   Los enlaces van a #arriba, que sin JavaScript igual funciona; acá el viaje
   es suave y no deja el ancla en la dirección. */
document.addEventListener("click", (e) => {
  const a = (e.target as Element).closest?.("[data-arriba]");
  if (!a) return;
  e.preventDefault();
  scrollTo({ top: 0, behavior: quieto ? "auto" : "smooth" });
});
