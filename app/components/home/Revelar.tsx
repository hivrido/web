"use client";

import { useEffect } from "react";

/**
 * Las entradas al hacer scroll de la home. Marca `.hh-rv` en la raíz recién
 * al montar: sin JavaScript, o antes de hidratar, todo está a la vista.
 * Cada `[data-rv]` recibe `.is-in` la primera vez que entra en pantalla y el
 * CSS hace el resto. Con movimiento reducido no se arma nada.
 */
export default function Revelar() {
  useEffect(() => {
    const raiz = document.querySelector(".hh");
    if (!raiz || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = [...raiz.querySelectorAll<HTMLElement>("[data-rv]")];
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
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
