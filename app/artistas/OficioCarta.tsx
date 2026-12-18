"use client";

import { Fragment, useEffect, useRef, type CSSProperties } from "react";
import OficioIcono, { type Oficio } from "./OficioIcono";

/**
 * Una tarjeta del bloque «Cada oficio pide otra cosa».
 *
 * Es una pieza maciza, no una lámina que se tuerce:
 * - El canto: láminas apiladas detrás de la cara (`.art-oficio-canto`). De
 *   frente no se ven; al inclinarse asoma el grosor, filoteado del acento.
 * - El circuito: pistas impresas que corren desde el borde hacia adentro,
 *   con sus vías, en un plano propio entre la cara y el texto. Se trazan a la
 *   medida de cada tarjeta y con su propia semilla, así ninguna repite el
 *   dibujo; cerca del puntero se encienden y por ellas corren pulsos.
 * - El borde: un haz que lo recorre sin parar (CSS, `::after`) y un filo que
 *   se enciende del lado donde está el puntero (`::before`).
 * - El cuerpo: se inclina hacia el puntero con inercia —no salta al valor,
 *   lo persigue— y al encenderse se acerca a quien la mira. Las capas se
 *   despegan a distinta profundidad: circuito, texto, título, etiquetas y la
 *   mira con su lectura de coordenadas. El dibujo del fondo va en contra.
 * - El contenido: al entrar, el título y el número se descifran letra por
 *   letra; bajo el puntero aparece la grilla y un escáner barre la cara; un
 *   toque o clic suelta una onda desde ese punto.
 *
 * En el teléfono no hay "pasar por encima": la pieza cabecea mientras cruza
 * la pantalla, y un toque la inclina hacia el dedo un rato.
 *
 * Fuera de pantalla todas sus animaciones se pausan (`.is-dormida`): son
 * cinco tarjetas con borde, flotación, dibujos y destellos en bucle, y no
 * tienen por qué gastar cuadros mientras se lee otra parte de la página.
 *
 * El texto real se renderiza en el servidor y no cambia nunca: lo que se
 * descifra es una capa encima de cada letra (`data-g`), así el renglón no
 * cambia de ancho y el lector de pantalla lee el título tal cual.
 *
 * Con «reducir movimiento» no hay inclinación, ni cifrado, ni onda: el
 * circuito queda dibujado y quieto.
 */

export type DatosOficio = { titulo: string; texto: string; tags: string[]; icono: Oficio };

const GLIFOS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*/<>+=";
const DIGITOS = "0123456789";
/** Inclinación máxima con el puntero, en grados. */
const GIRO_X = 10;
const GIRO_Y = 14;
/** Cabeceo máximo mientras la tarjeta cruza la pantalla. */
const GIRO_SCROLL = 6;
/** Cuánto se acerca el valor pintado al buscado en cada cuadro (0–1). */
const SEGUIMIENTO = 0.12;
/** Láminas del canto: cada una suma 2,4 px de grosor. */
const LAMINAS = 6;

/**
 * Las pistas del circuito, a la medida de la tarjeta.
 *
 * Cada pista nace en el borde, entra recta, dobla a 45° y corre paralela al
 * canto hasta una vía. A veces va en par, como un bus. Todo queda en una
 * franja de ~50 px junto al borde —el relleno de la tarjeta—, así que
 * enmarca el texto en vez de pasarle por debajo.
 *
 * Devuelve tres trazados (no cientos de nodos): las pistas, las vías y el
 * mismo trazado de pistas sirve para la sombra y para los pulsos.
 */
function trazarCircuito(w: number, h: number, semilla: number) {
  let s = (semilla * 7919 + 104729) % 2147483647;
  const azar = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };

  const M = 3; // desde dónde nace la pista: casi pegada al borde
  let pistas = "";
  let vias = "";
  const via = (x: number, y: number) => {
    vias += `M${(x - 2.4).toFixed(1)} ${y.toFixed(1)}a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0`;
  };

  // Cada lado se recorre en coordenadas propias: `u` a lo largo, `v` hacia
  // adentro. `a` lo devuelve a la tarjeta.
  const lados: [number, (u: number, v: number) => [number, number]][] = [
    [w, (u, v) => [u, v]],
    [w, (u, v) => [w - u, h - v]],
    [h, (u, v) => [v, h - u]],
    [h, (u, v) => [w - v, u]],
  ];

  for (const [largo, a] of lados) {
    const tramos = Math.floor(largo / 64);
    for (let t = 0; t < tramos; t++) {
      if (azar() > 0.58) continue;
      const u0 = ((t + 0.25 + azar() * 0.5) / tramos) * largo;
      if (u0 < 40 || u0 > largo - 40) continue;
      const recta = 6 + azar() * 14;
      const diag = 8 + azar() * 16;
      // La corrida paralela deja libre la esquina: ahí llegan las pistas del
      // lado vecino. Si hacia un lado no hay lugar, dobla hacia el otro.
      const libre = (d: number) => (d > 0 ? largo - 58 - (u0 + diag) : u0 - diag - 58);
      let dir = azar() > 0.5 ? 1 : -1;
      if (libre(dir) < 12) dir = -dir;
      if (libre(dir) < 12) continue;
      const corrida = Math.min(libre(dir), 18 + azar() * 60);

      const pista = (du: number, extra: number, k: number, fin: number) => {
        const p = [
          a(u0 + du, M),
          a(u0 + du, M + recta + k),
          a(u0 + du + dir * (diag + extra - k), M + recta + diag + extra),
          a(u0 + dir * (diag + corrida) - dir * fin, M + recta + diag + extra),
        ];
        pistas += p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
        via(...p[3]);
      };

      pista(0, 0, 0, 0);
      // El par del bus: corrido 5 px, con la diagonal paralela a la primera.
      if (azar() > 0.62) pista(-dir * 5, 5, 5 * 0.414, 5);
    }
  }
  return { pistas, vias };
}

export default function OficioCarta({ oficio, indice }: { oficio: DatosOficio; indice: number }) {
  const carta = useRef<HTMLDivElement>(null);
  const numero = String(indice + 1).padStart(2, "0");

  /* ── El circuito: se traza con la medida real y se rehace si cambia ── */
  useEffect(() => {
    const el = carta.current;
    const svg = el?.querySelector<SVGSVGElement>(".art-oficio-circuito");
    if (!el || !svg) return;

    let ancho = 0;
    let alto = 0;
    const trazar = () => {
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      // Un cambio de un par de píxeles (una fuente que termina de cargar)
      // no amerita redibujar.
      if (Math.abs(w - ancho) < 4 && Math.abs(h - alto) < 4) return;
      ancho = w;
      alto = h;
      const { pistas, vias } = trazarCircuito(w, h, indice + 1);
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      svg.innerHTML =
        `<path class="c-sombra" d="${pistas}"/>` +
        `<path class="c-pista" d="${pistas}"/>` +
        `<path class="c-pulso" pathLength="100" d="${pistas}"/>` +
        `<path class="c-via" d="${vias}"/>`;
    };
    trazar();
    const ro = new ResizeObserver(trazar);
    ro.observe(el);
    return () => ro.disconnect();
  }, [indice]);

  /* ── El movimiento ── */
  useEffect(() => {
    const el = carta.current;
    const marco = el?.parentElement;
    if (!el || !marco) return;

    /* Dormir fuera de pantalla: vale también con «reducir movimiento»,
       porque los dibujos del fondo siguen teniendo sus bucles. */
    let aLaVista = false;
    let medirScroll = () => {};
    const ioVista = new IntersectionObserver(([e]) => {
      aLaVista = e.isIntersecting;
      el.classList.toggle("is-dormida", !aLaVista);
      if (aLaVista) medirScroll();
    });
    ioVista.observe(marco);

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => ioVista.disconnect();
    }

    const puntero = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const letras = Array.from(el.querySelectorAll<HTMLElement>("[data-c]"));
    const onda = el.querySelector<HTMLElement>(".art-oficio-onda");

    /* La caja se mide sobre el marco, que no se inclina: la de la tarjeta
       girada es su proyección, y apuntar contra ella hacía que el giro se
       corrigiera a sí mismo y temblara en los bordes. Se mide una vez al
       entrar y de nuevo solo si hubo scroll. */
    let caja: DOMRect | null = null;
    const medir = () => (caja ??= marco.getBoundingClientRect());

    /* ── Inclinación con inercia ── */
    let raf = 0;
    const meta = { x: 0.5, y: 0.5, giro: 0, scroll: 0 };
    const hoy = { x: 0.5, y: 0.5, giro: 0, scroll: 0 };
    const pintar = () => {
      hoy.x += (meta.x - hoy.x) * SEGUIMIENTO;
      hoy.y += (meta.y - hoy.y) * SEGUIMIENTO;
      hoy.giro += (meta.giro - hoy.giro) * SEGUIMIENTO;
      hoy.scroll += (meta.scroll - hoy.scroll) * SEGUIMIENTO;
      const px = (hoy.x - 0.5) * 2;
      const py = (hoy.y - 0.5) * 2;
      const s = el.style;
      s.setProperty("--ry", `${(px * GIRO_Y * hoy.giro).toFixed(2)}deg`);
      s.setProperty(
        "--rx",
        `${(-py * GIRO_X * hoy.giro + hoy.scroll * GIRO_SCROLL).toFixed(2)}deg`,
      );
      s.setProperty("--px", px.toFixed(3));
      s.setProperty("--py", (py - hoy.scroll * 0.5).toFixed(3));
      s.setProperty("--mx", `${(hoy.x * 100).toFixed(1)}%`);
      s.setProperty("--my", `${(hoy.y * 100).toFixed(1)}%`);
      s.setProperty("--lev", hoy.giro.toFixed(3));
      // La lectura de la mira: enteros, para que el contador de CSS los muestre.
      s.setProperty("--cx", String(Math.round(hoy.x * 100)));
      s.setProperty("--cy", String(Math.round(hoy.y * 100)));
      const quieto =
        Math.abs(meta.x - hoy.x) < 0.001 &&
        Math.abs(meta.y - hoy.y) < 0.001 &&
        Math.abs(meta.giro - hoy.giro) < 0.001 &&
        Math.abs(meta.scroll - hoy.scroll) < 0.001;
      raf = quieto ? 0 : requestAnimationFrame(pintar);
    };
    const animar = () => {
      if (!raf) raf = requestAnimationFrame(pintar);
    };
    const apuntar = (ev: PointerEvent) => {
      const r = medir();
      meta.x = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width));
      meta.y = Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height));
    };

    /* ── El cabeceo con el scroll: solo mientras está a la vista ── */
    medirScroll = () => {
      caja = null;
      if (!aLaVista) return;
      const r = medir();
      const centro = (r.top + r.height / 2) / innerHeight; // 0 arriba, 1 abajo
      meta.scroll = Math.max(-1, Math.min(1, (centro - 0.5) * 2));
      animar();
    };
    medirScroll();
    addEventListener("scroll", medirScroll, { passive: true });

    /* ── El cifrado: cada letra resuelve un poco después que la anterior ── */
    let rafCifra = 0;
    const descifrar = () => {
      cancelAnimationFrame(rafCifra);
      const inicio = performance.now();
      let ultimo = 0;
      const paso = (t: number) => {
        const pasado = t - inicio;
        // Treinta cuadros por segundo alcanzan para leerse como ruido.
        if (t - ultimo > 33) {
          ultimo = t;
          let pendientes = 0;
          letras.forEach((l, i) => {
            if (pasado > 160 + i * 28) {
              l.classList.remove("is-cifra");
              return;
            }
            pendientes++;
            const set = l.dataset.c === "d" ? DIGITOS : GLIFOS;
            l.dataset.g = set[(Math.random() * set.length) | 0];
            l.classList.add("is-cifra");
          });
          if (!pendientes) {
            rafCifra = 0;
            return;
          }
        }
        rafCifra = requestAnimationFrame(paso);
      };
      rafCifra = requestAnimationFrame(paso);
    };

    /* ── La onda desde el punto tocado ── */
    const soltarOnda = (ev: PointerEvent) => {
      if (!onda) return;
      const r = medir();
      onda.style.setProperty("--ox", `${ev.clientX - r.left}px`);
      onda.style.setProperty("--oy", `${ev.clientY - r.top}px`);
      onda.classList.remove("is-viva");
      void onda.offsetWidth; // reinicia la animación aunque ya esté corriendo
      onda.classList.add("is-viva");
    };

    let apagar = 0;
    const entrar = (ev: PointerEvent) => {
      el.classList.add("is-activa");
      if (ev.pointerType === "mouse" || ev.pointerType === "pen") {
        caja = null;
        apuntar(ev);
        meta.giro = 1;
        animar();
      }
      descifrar();
    };
    const mover = (ev: PointerEvent) => {
      if (ev.pointerType === "touch") return;
      apuntar(ev);
      animar();
    };
    const salir = (ev: PointerEvent) => {
      if (ev.pointerType === "touch") return;
      el.classList.remove("is-activa");
      meta.x = 0.5;
      meta.y = 0.5;
      meta.giro = 0;
      animar();
    };
    const tocar = (ev: PointerEvent) => {
      soltarOnda(ev);
      if (ev.pointerType !== "touch") return;
      // En táctil no hay "encima": el toque enciende la tarjeta un rato y
      // la inclina hacia donde cayó el dedo.
      apuntar(ev);
      meta.giro = 0.7;
      animar();
      el.classList.add("is-activa");
      descifrar();
      clearTimeout(apagar);
      apagar = window.setTimeout(() => {
        el.classList.remove("is-activa");
        meta.x = 0.5;
        meta.y = 0.5;
        meta.giro = 0;
        animar();
      }, 2600);
    };

    if (puntero) {
      el.addEventListener("pointerenter", entrar);
      el.addEventListener("pointermove", mover, { passive: true });
      el.addEventListener("pointerleave", salir);
    }
    el.addEventListener("pointerdown", tocar, { passive: true });

    return () => {
      ioVista.disconnect();
      cancelAnimationFrame(raf);
      cancelAnimationFrame(rafCifra);
      clearTimeout(apagar);
      removeEventListener("scroll", medirScroll);
      el.removeEventListener("pointerenter", entrar);
      el.removeEventListener("pointermove", mover);
      el.removeEventListener("pointerleave", salir);
      el.removeEventListener("pointerdown", tocar);
    };
  }, []);

  // Contador global de letras: cada una sabe su turno en el cifrado.
  let n = 0;

  return (
    <div
      ref={carta}
      className="art-oficio"
      style={{ "--ofi-delay": `${-indice * 1.3}s`, "--ofi-fase": `${-indice * 1.7}s` } as CSSProperties}
    >
      {/* El grosor: láminas apiladas detrás de la cara. */}
      <span className="art-oficio-canto" aria-hidden>
        {Array.from({ length: LAMINAS }, (_, k) => (
          <span key={k} style={{ "--k": k + 1 } as CSSProperties} />
        ))}
      </span>

      {/* El fondo recorta lo que sobresale; la tarjeta no puede llevar
          overflow:hidden porque aplanaría sus capas 3D. */}
      <span className="art-oficio-fondo" aria-hidden>
        <span className="art-oficio-visual">
          <OficioIcono tipo={oficio.icono} />
        </span>
        <span className="art-oficio-grilla" />
        <span className="art-oficio-luz" />
        <span className="art-oficio-foil" />
        <span className="art-oficio-scan" />
        <span className="art-oficio-onda" />
        <span className="art-oficio-num">
          {numero.split("").map((d, i) => (
            <span key={i} className="ofi-c" data-c="d" data-g={d}>
              {d}
            </span>
          ))}
        </span>
      </span>

      {/* El circuito impreso: lo traza el efecto de arriba con la medida real. */}
      <svg className="art-oficio-circuito" aria-hidden focusable="false" />

      {/* La mira: cuatro esquinas que flotan delante de la cara, con la
          lectura de dónde está el puntero. */}
      <span className="art-oficio-hud" aria-hidden>
        <span className="art-oficio-lectura">{`MOD·${numero}`}</span>
      </span>

      <h3 data-rv="titulo">
        <span className="sr-only">{oficio.titulo}</span>
        <span aria-hidden>
          {/* Cada palabra no se corta; el espacio queda afuera para que el
              renglón pueda quebrar entre ellas. */}
          {oficio.titulo.split(" ").map((palabra, w) => (
            <Fragment key={w}>
              {w > 0 && " "}
              <span className="ofi-w">
                {palabra.split("").map((c, i) => (
                  <span key={i} className="ofi-c" data-c={n++} data-g={c}>
                    {c}
                  </span>
                ))}
              </span>
            </Fragment>
          ))}
        </span>
      </h3>
      <p>{oficio.texto}</p>
      <span className="art-oficio-tags">
        {oficio.tags.map((t, j) => (
          <span key={t} style={{ "--i": j } as CSSProperties}>
            {t}
          </span>
        ))}
      </span>
    </div>
  );
}
