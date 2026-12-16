"use client";

import { useEffect } from "react";

/**
 * Las entradas al desplazar y el relieve que sigue al puntero en /artistas.
 *
 * - `[data-rv]` entra animado la primera vez que aparece en pantalla:
 *   "titulo" se levanta en 3D mientras un barrido lo carga de izquierda a
 *   derecha, "sube" asoma desde abajo, "carta" se endereza desde atrás. El
 *   retardo de cada uno va en `--rv-d`.
 * - `[data-relieve]` se inclina hacia el puntero y lleva su luz con él
 *   (`--rx`, `--ry`, `--mx`, `--my`); solo con mouse o trackpad.
 *
 * Mejora progresiva: el estado oculto existe solo bajo `.rv-on`, que se pone
 * acá. Sin JavaScript, o con «reducir movimiento», todo está visible desde
 * el primer cuadro y nada se mueve.
 */
export default function Revelar() {
  useEffect(() => {
    const raiz = document.querySelector<HTMLElement>(".art-page");
    if (!raiz || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    raiz.classList.add("rv-on");
    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-visto");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
    );
    raiz.querySelectorAll("[data-rv]").forEach((el) => io.observe(el));

    const limpiezas: Array<() => void> = [];
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      raiz.querySelectorAll<HTMLElement>("[data-relieve]").forEach((el) => {
        let raf = 0;
        let x = 0.5;
        let y = 0.5;
        const pintar = () => {
          raf = 0;
          el.style.setProperty("--ry", `${((x - 0.5) * 9).toFixed(2)}deg`);
          el.style.setProperty("--rx", `${((0.5 - y) * 7).toFixed(2)}deg`);
          el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
          el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
        };
        const mover = (ev: PointerEvent) => {
          const r = el.getBoundingClientRect();
          x = (ev.clientX - r.left) / r.width;
          y = (ev.clientY - r.top) / r.height;
          if (!raf) raf = requestAnimationFrame(pintar);
        };
        const salir = () => {
          cancelAnimationFrame(raf);
          raf = 0;
          for (const p of ["--rx", "--ry", "--mx", "--my"]) el.style.removeProperty(p);
        };
        el.addEventListener("pointermove", mover, { passive: true });
        el.addEventListener("pointerleave", salir);
        limpiezas.push(() => {
          cancelAnimationFrame(raf);
          el.removeEventListener("pointermove", mover);
          el.removeEventListener("pointerleave", salir);
        });
      });
    }

    return () => {
      io.disconnect();
      limpiezas.forEach((f) => f());
      raiz.classList.remove("rv-on");
    };
  }, []);

  return null;
}
