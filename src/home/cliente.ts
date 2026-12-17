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

/* ── El glitch del logo, solo mientras se ve ── */
document.querySelectorAll<HTMLElement>(".hh-rayo").forEach((el) =>
  new IntersectionObserver(([e]) => el.classList.toggle("is-viendo", e.isIntersecting)).observe(el),
);

/* ── La colmena del capítulo de agentes ──
   La onda es CSS; acá, elegir un agente, llenar su ficha y encender sus
   vecinos. Hay dos panales (ancho y vertical) con los mismos agentes: todo
   va por data-i, así que tocar en cualquiera de los dos es lo mismo. */
type Agente = { id: number; label: string; headline: string; desc: string; stat: string; statLabel: string; energy: number; connected: string[]; wa: string };

document.querySelectorAll<HTMLElement>("[data-colmena]").forEach((caja) => {
  const datos = JSON.parse(caja.querySelector("[data-agentes]")?.textContent || "[]") as Agente[];
  const ficha = caja.querySelector<HTMLElement>("[data-ficha]")!;
  const nodos = [...caja.querySelectorAll<SVGGElement>(".hh-col-nodo")];
  const puentes = [...caja.querySelectorAll<SVGGElement>(".hh-col-puente")];
  const indice = (n: Element) => Number(n.getAttribute("data-i"));
  const idDe = (i: number) => String(datos[i]?.id);
  /* Puentes que tocan al agente i y agentes con los que trabaja. */
  const marcar = (i: number, clase: string) => {
    const id = idDe(i);
    puentes.forEach((l) => l.classList.toggle(clase, i >= 0 && (l.dataset.a === id || l.dataset.b === id)));
    const rel = i >= 0 ? datos[i].connected : [];
    nodos.forEach((n) => n.classList.toggle(clase, rel.includes(datos[indice(n)].label)));
  };
  const campo = (k: string) => ficha.querySelector<HTMLElement>(`[data-f="${k}"]`)!;
  let sel = -1;

  const elegir = (i: number) => {
    sel = sel === i ? -1 : i;
    nodos.forEach((n) => n.setAttribute("aria-pressed", String(indice(n) === sel)));
    marcar(sel, "is-sel");
    caja.classList.toggle("is-abierta", sel >= 0);
    ficha.hidden = sel < 0;
    if (sel < 0) return;
    const a = datos[sel];
    campo("rot").textContent = `Agente · ${a.label}`;
    campo("headline").textContent = a.headline;
    // Cada oración en su renglón (white-space: pre-line en home.css)
    campo("desc").textContent = a.desc.replace(/\.\s+/g, ".\n");
    campo("stat").textContent = a.stat;
    campo("statLabel").textContent = a.statLabel;
    campo("energy").textContent = `${a.energy}%`;
    const barra = campo("barra");
    barra.style.width = "0";
    requestAnimationFrame(() => requestAnimationFrame(() => { barra.style.width = `${a.energy}%`; }));
    (campo("wa") as HTMLAnchorElement).href = a.wa;
    campo("connected").replaceChildren(...a.connected.map((nombre) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = nombre;
      b.addEventListener("click", () => { sel = -1; elegir(datos.findIndex((d) => d.label === nombre)); });
      return b;
    }));
  };

  nodos.forEach((n) => {
    const i = indice(n);
    n.addEventListener("click", () => elegir(i));
    n.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); elegir(i); }
    });
    n.addEventListener("mouseenter", () => marcar(i, "is-on"));
    n.addEventListener("mouseleave", () => marcar(-1, "is-on"));
  });
  ficha.querySelector("[data-cerrar]")?.addEventListener("click", () => { sel = -1; elegir(-1); nodos.find((n) => n.getClientRects().length)?.focus({ preventScroll: true }); });
  /* Despliegue: las celdas salen del núcleo la primera vez que se ve. */
  const mueve = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (mueve) caja.classList.add("is-lista");
  new IntersectionObserver(([e]) => {
    caja.classList.toggle("is-viendo", e.isIntersecting);
    if (e.isIntersecting && e.intersectionRatio > 0.25) caja.classList.add("is-desplegada");
  }, { threshold: [0, 0.3] }).observe(caja);

  /* El panal se inclina hacia el puntero (solo mouse: en táctil no hay hover). */
  if (mueve && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let cuadro = 0;
    caja.addEventListener("pointermove", (e) => {
      if (cuadro) return;
      cuadro = requestAnimationFrame(() => {
        cuadro = 0;
        const r = caja.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        caja.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
        caja.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`);
      });
    });
    caja.addEventListener("pointerleave", () => { caja.style.removeProperty("--rx"); caja.style.removeProperty("--ry"); });
  }
});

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

/* ── El pie: el haz que atraviesa HIVRIDO ──
   Las variables las lee home.css (.hh-pie). El haz deriva con dos senos
   lentos que no se repiten a la vista, se inclina hacia el puntero y solo
   corre mientras el pie está en pantalla. Con movimiento reducido queda
   quieto; el brillo del puntero sigue, porque solo se mueve si uno se mueve. */
document.querySelectorAll<HTMLElement>("[data-pie]").forEach((pie) => {
  const letras = [...pie.querySelectorAll<HTMLElement>(".hh-pie-l")];
  if (!letras.length) return;
  const ptr = { u: 0.5, x: 0, y: 0, dentro: false };
  const poner = (b: number, x: number, y: number, g: number) => {
    pie.style.setProperty("--pb", b.toFixed(2) + "%");
    pie.style.setProperty("--ppx", x.toFixed(1) + "px");
    pie.style.setProperty("--ppy", y.toFixed(1) + "px");
    pie.style.setProperty("--pg", g.toFixed(3));
  };

  /* Dónde cae cada letra dentro del pie. La cadena de offsets ignora el
     translate de la entrada: el haz ya está alineado mientras suben. */
  const ubicar = () => {
    pie.style.setProperty("--pie-w", pie.offsetWidth + "px");
    pie.style.setProperty("--pie-h", pie.offsetHeight + "px");
    letras.forEach((l, i) => {
      let x = 0;
      let y = 0;
      let el: HTMLElement | null = l;
      while (el && el !== pie) {
        x += el.offsetLeft;
        y += el.offsetTop;
        el = el.offsetParent as HTMLElement | null;
      }
      l.style.setProperty("--lx", x + "px");
      l.style.setProperty("--ly", y + "px");
      if (i === 0) {
        pie.style.setProperty("--pie-top", y + "px");
        pie.style.setProperty("--pie-bot", y + l.offsetHeight * 0.92 + "px");
      }
    });
  };
  ubicar();
  new ResizeObserver(ubicar).observe(pie);
  document.fonts?.ready.then(ubicar);

  const alPuntero = (e: PointerEvent) => {
    const r = pie.getBoundingClientRect();
    ptr.x = e.clientX - r.left;
    ptr.y = e.clientY - r.top;
    ptr.u = r.width ? ptr.x / r.width : 0.5;
    ptr.dentro = e.type !== "pointerleave";
    if (quieto) poner(58, ptr.x, ptr.y, ptr.dentro ? 1 : 0);
  };
  pie.addEventListener("pointermove", alPuntero, { passive: true });
  pie.addEventListener("pointerenter", alPuntero, { passive: true });
  pie.addEventListener("pointerleave", alPuntero, { passive: true });

  /* La letra salta al tocarla */
  pie.addEventListener("click", (e) => {
    const l = (e.target as Element).closest?.<HTMLElement>(".hh-pie-l");
    if (!l || quieto) return;
    l.classList.remove("is-salto");
    void l.offsetWidth;
    l.classList.add("is-salto");
  });
  pie.addEventListener("animationend", (e) => (e.target as Element).classList?.remove("is-salto"));

  /* Las letras suben la primera vez que se ve el pie */
  if (!quieto) pie.classList.add("is-oculto");

  const acercar = (de: number, a: number, k: number, dt: number) => a + (de - a) * Math.pow(1 - k, dt * 60);
  let raf = 0;
  let previo = 0;
  let t = performance.now() / 1000;
  let b = 58;
  let px = 0;
  let py = 0;
  let g = 0;
  const cuadro = (ahora: number) => {
    const dt = Math.min(0.1, Math.max(0, (ahora - previo) / 1000));
    previo = ahora;
    t += dt;
    const deriva = 58 + 9 * (0.7 * Math.sin(t * 0.21) + 0.3 * Math.sin(t * 0.077 + 1.3));
    const meta = ptr.dentro ? (30 + 52 * Math.min(1, Math.max(0, ptr.u))) * 0.75 + deriva * 0.25 : deriva;
    b = acercar(b, meta, 0.035, dt);
    px = acercar(px, ptr.x, 0.16, dt);
    py = acercar(py, ptr.y, 0.16, dt);
    g = acercar(g, ptr.dentro ? 1 : 0, 0.06, dt);
    poner(b, px, py, g);
    raf = requestAnimationFrame(cuadro);
  };
  new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting) pie.classList.remove("is-oculto");
      if (quieto) return;
      cancelAnimationFrame(raf);
      raf = 0;
      if (e.isIntersecting) {
        previo = performance.now();
        raf = requestAnimationFrame(cuadro);
      }
    },
    { threshold: 0.12 },
  ).observe(pie);
});

/* ── Volver al anillo ──
   Los enlaces van a #arriba, que sin JavaScript igual funciona; acá el viaje
   es suave y no deja el ancla en la dirección. */
document.addEventListener("click", (e) => {
  const a = (e.target as Element).closest?.("[data-arriba]");
  if (!a) return;
  e.preventDefault();
  scrollTo({ top: 0, behavior: quieto ? "auto" : "smooth" });
});
