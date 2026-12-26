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
import { instalarLumen } from "../../app/components/immersive/lumen";
import { montarPie } from "./pie";
import { montarColmena } from "./colmena";
import { montarAgentes } from "./agentes";

/* La luz de los botones al presionarlos: los de esta página y los del anillo */
instalarLumen();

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

  /* Títulos y textos principales entran de a uno al desplazar (home.css,
     `.hh-tx`): los títulos se descubren, los párrafos suben. Se observa el
     bloque que los contiene y no el texto: un título recortado por clip-path
     no cuenta como visible para el observador y nunca entraría. */
  const TITULOS = ".hh-sec-t, .hh-cap-t";
  const TEXTOS = ".hh-rot, .hh-cap-kicker, .hh-sec-p, .hh-cap-meta, .hh-cap-cuerpo, .hh-mani-p";
  const bloques = new Map<Element, HTMLElement[]>();
  raiz.querySelectorAll<HTMLElement>(`${TITULOS}, ${TEXTOS}`).forEach((el) => {
    const padre = el.parentElement ?? raiz;
    const hijos = bloques.get(padre) ?? [];
    el.style.setProperty("--tx-i", String(hijos.length));
    el.classList.add("hh-tx", el.matches(TITULOS) ? "is-t" : "is-p");
    bloques.set(padre, [...hijos, el]);
  });
  const ioTx = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        bloques.get(e.target)?.forEach((el) => el.classList.add("is-in"));
        ioTx.unobserve(e.target);
      }
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0 },
  );
  bloques.forEach((_, padre) => ioTx.observe(padre));
}

/* ── Las cifras del manifiesto suben de 0 a su valor ──
   El HTML trae el número final, así que sin JavaScript o con movimiento
   reducido se lee igual. Arrancan en 00 y cuentan cuando la fila entra, a la
   par del fundido de `data-rv`, una detrás de otra. */
if (raiz && !quieto) {
  const cifras = [...raiz.querySelectorAll<HTMLElement>("[data-cuenta]")];
  const fila = cifras[0]?.closest("ul");
  if (fila) {
    const pintar = (el: HTMLElement, n: number) => { el.textContent = String(n).padStart(2, "0"); };
    cifras.forEach((el) => pintar(el, 0));
    const DURA = 1600;
    const PASO = 180;
    // Frena al final: los últimos números se ven pasar de a uno
    const salida = (t: number) => 1 - Math.pow(1 - t, 4);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const fin = cifras.map((el) => Number(el.dataset.cuenta) || 0);
        const cuadro = (ahora: number) => {
          let quedan = false;
          cifras.forEach((el, i) => {
            const t = Math.min(1, Math.max(0, (ahora - t0 - i * PASO) / DURA));
            pintar(el, Math.round(fin[i] * salida(t)));
            if (t < 1) quedan = true;
          });
          if (quedan) requestAnimationFrame(cuadro);
        };
        requestAnimationFrame(cuadro);
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.3 },
    );
    io.observe(fila);
  }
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

/* ── El celular de GROW DIGITAL: el ciclo corre solo mientras se ve ── */
document.querySelectorAll<HTMLElement>("[data-app]").forEach((el) =>
  new IntersectionObserver(([e]) => el.classList.toggle("is-viendo", e.isIntersecting)).observe(el),
);

/* ── Los bloques lejos de la pantalla no animan (home.css, .is-quieto) ── */
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entradas) => entradas.forEach((e) => e.target.classList.toggle("is-quieto", !e.isIntersecting)),
    { rootMargin: "300px 0px" },
  );
  document.querySelectorAll(".hh > main > *, .hh > footer").forEach((el) => io.observe(el));
}

/* ── El glitch del logo, solo mientras se ve ── */
document.querySelectorAll<HTMLElement>(".hh-rayo").forEach((el) =>
  new IntersectionObserver(([e]) => el.classList.toggle("is-viendo", e.isIntersecting)).observe(el),
);

/* ── La colmena del capítulo de agentes (colmena.ts) ── */
document.querySelectorAll<HTMLElement>("[data-colmena]").forEach(montarColmena);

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

/* ── Manifiesto: la palabra en humo ──
   El solver y sus sombreadores se piden recién cuando la sección se acerca. */
document.querySelectorAll<HTMLElement>("[data-humo]").forEach((caja) => {
  const tier = deviceTier();
  if (tier === 0) return;
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    whenIdle(async () => {
      if (await lowBattery()) return;
      const { montarHumo } = await import("./humo");
      montarHumo(caja, { quieto, tier });
    }, { timeout: 800 });
  }, { rootMargin: "400px 0px" });
  io.observe(caja);
});

/* ── Selección Hivrido: flechas para el mouse ──
   En táctil la fila se desliza con el dedo; con mouse la rueda es vertical y
   la fila no se movía. Las flechas aparecen solo con puntero fino y si la
   fila desborda; en cada punta se apaga la que ya no lleva a nada. */
if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
  document.querySelectorAll<HTMLElement>("[data-carril]").forEach((carril) => {
    const fila = carril.querySelector<HTMLElement>("ol")!;
    const flechas = [...carril.querySelectorAll<HTMLButtonElement>("[data-carril-paso]")];
    const marcar = () => {
      const sobra = fila.scrollWidth - fila.clientWidth > 4;
      for (const b of flechas) {
        b.hidden = !sobra;
        const tope = Number(b.dataset.carrilPaso) < 0 ? fila.scrollLeft <= 4 : fila.scrollLeft >= fila.scrollWidth - fila.clientWidth - 4;
        b.toggleAttribute("data-tope", tope);
      }
    };
    for (const b of flechas) {
      b.addEventListener("click", () => {
        const item = fila.querySelector("li");
        const paso = item ? item.getBoundingClientRect().width + parseFloat(getComputedStyle(fila).columnGap || "0") : fila.clientWidth * 0.8;
        /* De a tantas como entren enteras, mínimo una */
        const n = Math.max(1, Math.floor(fila.clientWidth / paso));
        fila.scrollBy({ left: Number(b.dataset.carrilPaso) * paso * n, behavior: quieto ? "auto" : "smooth" });
      });
    }
    fila.addEventListener("scroll", marcar, { passive: true });
    new ResizeObserver(marcar).observe(fila);
    marcar();
  });
}

/* ── El pie: el haz que atraviesa HIVRIDO (pie.ts, compartido con Next) ── */
document.querySelectorAll<HTMLElement>("[data-pie]").forEach((pie) => montarPie(pie, quieto));

/* ── Volver al anillo ──
   Los enlaces van a #arriba, que sin JavaScript igual funciona; acá el viaje
   es suave y no deja el ancla en la dirección. */
document.addEventListener("click", (e) => {
  const a = (e.target as Element).closest?.("[data-arriba]");
  if (!a) return;
  e.preventDefault();
  scrollTo({ top: 0, behavior: quieto ? "auto" : "smooth" });
});

/* El globo de testimonios, la única isla de React: llega renderizado y se
   monta interactivo (React y cobe en un archivo aparte) al acercarse. */
document.querySelectorAll<HTMLElement>("[data-testimonios]").forEach((caja) => {
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    import("./testimonios-isla").then(({ montarTestimonios }) => montarTestimonios(caja));
  }, { rootMargin: "600px 0px" });
  io.observe(caja);
});

/* ── Los agentes del hero ──
   Van en este mismo archivo (6 KB) y no en uno aparte: si esa descarga
   fallaba, sus lienzos quedaban vacíos toda la visita, porque Chrome recuerda
   un import() fallido y no lo vuelve a pedir. */
document.querySelectorAll<HTMLElement>("[data-agentes-hero]").forEach((lista) => {
  /* Viven debajo del anillo: el sombreador se compila recién cuando la fila
     se acerca a la pantalla, no al cargar la portada. */
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    montarAgentes(lista, { quieto, tier: deviceTier() });
  }, { rootMargin: "400px 0px" });
  io.observe(lista);
});
