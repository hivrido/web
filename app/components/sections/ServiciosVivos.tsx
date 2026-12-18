"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { Servicio } from "./WebDesign";
import "./servicios-vivos.css";

/**
 * «Qué hacemos» de las landings de servicio: cada servicio es una pieza
 * maciza en 3D, no una fila.
 *
 * - El cuerpo: canto de sombras apiladas (el relieve de la casa), un haz que
 *   recorre el borde y un foil que sigue al puntero.
 * - La profundidad: las capas se despegan a distinta altura —el número de
 *   fondo, la cifra holográfica, el título, el texto y las etiquetas— y la
 *   pieza se inclina hacia el puntero con inercia (persigue el valor, no
 *   salta). En el teléfono cabecea con el scroll.
 * - La entrada: las piezas se levantan del piso de a una al llegar.
 * - Todo el texto está a la vista: antes la descripción solo aparecía con el
 *   puntero encima y en el teléfono no se leía nunca.
 *
 * Fuera de pantalla las animaciones se pausan; con «reducir movimiento» no
 * hay inclinación ni entrada y el haz queda quieto.
 */

/** Inclinación máxima con el puntero y con el scroll, en grados. */
const GIRO_X = 9;
const GIRO_Y = 12;
const GIRO_SCROLL = 4;
/** Cuánto se acerca el valor pintado al buscado en cada cuadro (0–1). */
const SEGUIMIENTO = 0.12;

function Pieza({ sv, indice, onAbrir }: { sv: Servicio; indice: number; onAbrir: () => void }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const fino = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const ahora = { rx: 0, ry: 0, z: 0 };
    const meta = { rx: 0, ry: 0, z: 0 };
    let cuadro = 0;
    let visible = false;

    const pintar = () => {
      ahora.rx += (meta.rx - ahora.rx) * SEGUIMIENTO;
      ahora.ry += (meta.ry - ahora.ry) * SEGUIMIENTO;
      ahora.z += (meta.z - ahora.z) * SEGUIMIENTO;
      el.style.setProperty("--rx", `${ahora.rx.toFixed(2)}deg`);
      el.style.setProperty("--ry", `${ahora.ry.toFixed(2)}deg`);
      el.style.setProperty("--z", ahora.z.toFixed(3));
      const quieto =
        Math.abs(meta.rx - ahora.rx) < 0.01 && Math.abs(meta.ry - ahora.ry) < 0.01 && Math.abs(meta.z - ahora.z) < 0.001;
      cuadro = quieto ? 0 : requestAnimationFrame(pintar);
    };
    const mover = () => { if (!cuadro) cuadro = requestAnimationFrame(pintar); };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      el.classList.toggle("is-dormida", !visible);
      if (visible && !fino) cabecear();
    });
    io.observe(el);

    /* Puntero: la pieza se inclina hacia él y se acerca */
    const alMover = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      meta.rx = (0.5 - y) * 2 * GIRO_X;
      meta.ry = (x - 0.5) * 2 * GIRO_Y;
      meta.z = 1;
      el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
      mover();
    };
    const alSalir = () => { meta.rx = 0; meta.ry = 0; meta.z = 0; mover(); };

    /* Teléfono: cabecea según dónde cruza la pantalla */
    const cabecear = () => {
      if (!visible) return;
      const r = el.getBoundingClientRect();
      const centro = (r.top + r.height / 2) / innerHeight - 0.5;
      meta.rx = Math.max(-1, Math.min(1, centro * 2)) * GIRO_SCROLL;
      mover();
    };

    if (fino) {
      el.addEventListener("pointermove", alMover);
      el.addEventListener("pointerleave", alSalir);
    } else {
      addEventListener("scroll", cabecear, { passive: true });
    }

    return () => {
      io.disconnect();
      cancelAnimationFrame(cuadro);
      el.removeEventListener("pointermove", alMover);
      el.removeEventListener("pointerleave", alSalir);
      removeEventListener("scroll", cabecear);
    };
  }, []);

  return (
    <article
      ref={ref}
      className="svx-pieza"
      style={{ "--haz-delay": `${-indice * 0.6}s` } as CSSProperties}
      onClick={onAbrir}
    >
      <span className="svx-foil" aria-hidden />
      <span className="svx-piso" aria-hidden />
      <span className="svx-fondo" aria-hidden>{sv.num}</span>

      <div className="svx-cab">
        <span className="svx-num">{sv.num}</span>
        <span className="svx-cifra" data-cifra={sv.stat[0]} aria-hidden>
          {sv.stat[0]}
        </span>
      </div>

      <h3 className="svx-titulo">{sv.title}</h3>
      <p className="svx-desc">{sv.desc}</p>

      <ul className="svx-tags" aria-label="Incluye">
        {sv.tags.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>

      <button
        type="button"
        className="svx-ver"
        data-lumen="off"
        onClick={(e) => { e.stopPropagation(); onAbrir(); }}
        aria-label={`Ver detalle de ${sv.title}`}
      >
        Ver detalle
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </button>
    </article>
  );
}

export default function ServiciosVivos({ servicios, onAbrir }: { servicios: Servicio[]; onAbrir: (i: number) => void }) {
  const lista = useRef<HTMLUListElement>(null);

  /* La entrada: cada pieza se levanta del piso al llegar a la pantalla. Sin
     JavaScript (o con movimiento reducido) quedan a la vista desde el vamos. */
  useEffect(() => {
    const ul = lista.current;
    if (!ul || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    ul.classList.add("svx-js");
    const io = new IntersectionObserver(
      (entradas) =>
        entradas.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    ul.querySelectorAll(".svx-marco").forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, []);

  return (
    <ul className="svx-lista" ref={lista}>
      {servicios.map((sv, i) => (
        <li className="svx-marco" key={sv.num} style={{ "--i": i } as CSSProperties}>
          <Pieza sv={sv} indice={i} onAbrir={() => onAbrir(i)} />
        </li>
      ))}
    </ul>
  );
}
