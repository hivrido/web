"use client";

import { Fragment, useEffect, useRef, type CSSProperties } from "react";
import OficioIcono, { type Oficio } from "./OficioIcono";

/**
 * Una tarjeta del bloque «Cada oficio pide otra cosa».
 *
 * La pieza vive en tres planos:
 * - El borde: un haz que lo recorre sin parar (CSS, `::after`) y un filo que
 *   se enciende del lado donde está el puntero (`::before`).
 * - El cuerpo: se inclina hacia el puntero con inercia —no salta al valor,
 *   lo persigue— y las capas se despegan a distinta profundidad: título,
 *   texto, etiquetas y la mira de las esquinas. El dibujo del fondo va en
 *   contra, como paralaje.
 * - El contenido: al entrar, el título y el número se descifran letra por
 *   letra; bajo el puntero aparece la grilla y un escáner barre la cara; un
 *   toque o clic suelta una onda desde ese punto.
 *
 * El texto real se renderiza en el servidor y no cambia nunca: lo que se
 * descifra es una capa encima de cada letra (`data-g`), así el renglón no
 * cambia de ancho y el lector de pantalla lee el título tal cual.
 *
 * Con «reducir movimiento» no hay inclinación, ni cifrado, ni onda.
 */

export type DatosOficio = { titulo: string; texto: string; tags: string[]; icono: Oficio };

const GLIFOS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*/<>+=";
const DIGITOS = "0123456789";
/** Inclinación máxima, en grados. */
const GIRO_X = 10;
const GIRO_Y = 14;
/** Cuánto se acerca el valor pintado al buscado en cada cuadro (0–1). */
const SEGUIMIENTO = 0.12;

export default function OficioCarta({ oficio, indice }: { oficio: DatosOficio; indice: number }) {
  const carta = useRef<HTMLDivElement>(null);
  const numero = String(indice + 1).padStart(2, "0");

  useEffect(() => {
    const el = carta.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const puntero = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const letras = Array.from(el.querySelectorAll<HTMLElement>("[data-c]"));
    const onda = el.querySelector<HTMLElement>(".art-oficio-onda");

    /* ── Inclinación con inercia ── */
    let raf = 0;
    const meta = { x: 0.5, y: 0.5, giro: 0 };
    const hoy = { x: 0.5, y: 0.5, giro: 0 };
    const pintar = () => {
      hoy.x += (meta.x - hoy.x) * SEGUIMIENTO;
      hoy.y += (meta.y - hoy.y) * SEGUIMIENTO;
      hoy.giro += (meta.giro - hoy.giro) * SEGUIMIENTO;
      const px = (hoy.x - 0.5) * 2;
      const py = (hoy.y - 0.5) * 2;
      const s = el.style;
      s.setProperty("--ry", `${(px * GIRO_Y * hoy.giro).toFixed(2)}deg`);
      s.setProperty("--rx", `${(-py * GIRO_X * hoy.giro).toFixed(2)}deg`);
      s.setProperty("--px", px.toFixed(3));
      s.setProperty("--py", py.toFixed(3));
      s.setProperty("--mx", `${(hoy.x * 100).toFixed(1)}%`);
      s.setProperty("--my", `${(hoy.y * 100).toFixed(1)}%`);
      const quieto =
        Math.abs(meta.x - hoy.x) < 0.001 &&
        Math.abs(meta.y - hoy.y) < 0.001 &&
        Math.abs(meta.giro - hoy.giro) < 0.001;
      raf = quieto ? 0 : requestAnimationFrame(pintar);
    };
    const animar = () => {
      if (!raf) raf = requestAnimationFrame(pintar);
    };
    const apuntar = (ev: PointerEvent) => {
      const r = el.getBoundingClientRect();
      meta.x = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width));
      meta.y = Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height));
    };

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
      const r = el.getBoundingClientRect();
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
      cancelAnimationFrame(raf);
      cancelAnimationFrame(rafCifra);
      clearTimeout(apagar);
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
      {/* El fondo recorta lo que sobresale; la tarjeta no puede llevar
          overflow:hidden porque aplanaría sus capas 3D. */}
      <span className="art-oficio-fondo" aria-hidden>
        <span className="art-oficio-visual">
          <OficioIcono tipo={oficio.icono} />
        </span>
        <span className="art-oficio-grilla" />
        <span className="art-oficio-luz" />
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

      {/* La mira: cuatro esquinas que flotan delante de la cara */}
      <span className="art-oficio-hud" aria-hidden />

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
