"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import "./reveal-text.css";

/**
 * Título de letras que se revelan.
 *
 * Al entrar en pantalla, cada letra salta con rebote, una detrás de otra; al
 * terminar, un barrido de color las recorre de punta a punta. Con el puntero
 * encima, la letra se vuelve ventana: deja ver una foto que se desplaza
 * despacio adentro del trazo.
 *
 * Adaptado de un componente de framer-motion. Acá va en CSS con un
 * IntersectionObserver: la página que lo usa no cargaba esa librería y
 * sumarla por un título eran ~40 KB de JavaScript. Además el original se
 * animaba al montar; en la mitad de una página eso ocurre sin que nadie lo
 * vea, así que acá arranca cuando el título aparece.
 *
 * - Las fotos no se descargan hasta que el puntero entra al título (o un dedo
 *   lo toca): quien solo pasa de largo no las paga.
 * - En táctil no hay hover: el toque enciende la letra un momento.
 * - Mejora progresiva: sin JavaScript el título se ve entero y quieto; con
 *   «reducir movimiento», sin saltos ni barrido.
 */

export type RevealTextProps = {
  /** Una entrada por línea. */
  lineas: string[];
  /** Palabras que van chicas, como nexo entre las grandes (p. ej. «de»). */
  menores?: string[];
  /** Una foto por letra grande, en orden; si son menos, se repiten. */
  fotos: string[];
  /** Texto accesible del título completo. */
  label: string;
  id?: string;
  className?: string;
};

export default function RevealText({ lineas, menores = [], fotos, label, id, className }: RevealTextProps) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let io: IntersectionObserver | null = null;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add("rt-armado");
      io = new IntersectionObserver(
        (es) => {
          if (!es[0]?.isIntersecting) return;
          el.classList.add("rt-on");
          io?.disconnect();
        },
        { threshold: 0.35 },
      );
      io.observe(el);
    }

    // Las fotos: recién con la primera intención de tocar el título.
    const cargar = () => el.classList.add("rt-fotos");
    el.addEventListener("pointerenter", cargar, { once: true });

    // Táctil: el toque enciende la letra un momento.
    let timer = 0;
    const tocar = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      cargar();
      const letra = (e.target as HTMLElement).closest<HTMLElement>(".rt-l");
      el.querySelectorAll(".rt-l.is-tocada").forEach((l) => l.classList.remove("is-tocada"));
      if (!letra) return;
      letra.classList.add("is-tocada");
      clearTimeout(timer);
      timer = window.setTimeout(() => letra.classList.remove("is-tocada"), 1800);
    };
    el.addEventListener("pointerdown", tocar);

    return () => {
      io?.disconnect();
      el.removeEventListener("pointerenter", cargar);
      el.removeEventListener("pointerdown", tocar);
      clearTimeout(timer);
    };
  }, []);

  // Índices corridos sobre las letras grandes: sirven para escalonar la
  // entrada y el barrido, y para cortar el degradado en tajadas.
  const total = lineas.reduce(
    (n, l) => n + l.split(" ").filter((p) => !menores.includes(p)).join("").length,
    0,
  );
  let i = 0;

  return (
    <h2
      ref={ref}
      id={id}
      className={`rt${className ? ` ${className}` : ""}`}
      aria-label={label}
      style={{ "--n": total } as CSSProperties}
    >
      {lineas.map((linea, li) => (
        <span className="rt-linea" key={li} aria-hidden="true">
          {linea.split(" ").map((palabra, pi) =>
            menores.includes(palabra) ? (
              <span className="rt-menor" key={pi}>
                {palabra}
              </span>
            ) : (
              <span className="rt-palabra" key={pi}>
                {[...palabra].map((letra, k) => {
                  const idx = i++;
                  const estilo = {
                    "--i": idx,
                    "--foto": `url("${fotos[idx % fotos.length]}")`,
                    "--tajada": total > 1 ? `${((idx / (total - 1)) * 100).toFixed(2)}%` : "50%",
                  } as CSSProperties;
                  return (
                    <span className="rt-l" key={k} style={estilo}>
                      <span className="rt-base">{letra}</span>
                      <span className="rt-foto">{letra}</span>
                      <span className="rt-barrido">{letra}</span>
                    </span>
                  );
                })}
              </span>
            ),
          )}
        </span>
      ))}
    </h2>
  );
}
