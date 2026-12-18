"use client";

import { useEffect } from "react";

/**
 * Las entradas al desplazar en /artistas.
 *
 * `[data-rv]` entra animado la primera vez que aparece en pantalla:
 * "titulo" se levanta en 3D mientras un barrido lo carga de izquierda a
 * derecha, "sube" asoma desde abajo, "carta" se endereza desde atrás. El
 * retardo de cada uno va en `--rv-d`. (La inclinación de las tarjetas de
 * oficios vive en OficioCarta.tsx.)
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

    return () => {
      io.disconnect();
      raiz.classList.remove("rv-on");
    };
  }, []);

  return null;
}
