"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

/* three.js y la moneda llegan en un archivo aparte, recién cuando hace falta */
const EmblemCoin = dynamic(() => import("../components/ui/emblem-coin"), { ssr: false });

/** Mezcla dos #rrggbb: el acento del artista con un metal claro, para que
 *  la moneda se lea como metal teñido y no como plástico de color. */
function mezclar(a: string, b: string, t: number) {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  if (x.some(Number.isNaN) || y.some(Number.isNaN)) return b;
  return "#" + x.map((v, i) => Math.round(v * t + y[i] * (1 - t)).toString(16).padStart(2, "0")).join("");
}

/**
 * El sello de la ficha como moneda acuñada (ui/emblem-coin): la leyenda del
 * artista en relieve al centro, su nombre y HIVRIDO grabados en el borde, en
 * metal teñido con su acento.
 *
 * Cada moneda es un contexto WebGL, y el navegador corta los contextos de
 * más (~16 por página): por eso se monta solo mientras su ficha está cerca
 * de la pantalla y se desmonta al alejarse. La cara calculada queda guardada,
 * así que volver a montarla es inmediato. Hasta que está lista —y si no hay
 * WebGL— se ve la moneda CSS de siempre (`onLista` la retira).
 */
export default function MonedaArtista({
  leyenda,
  nombre,
  acento,
  onLista,
}: {
  leyenda: string;
  nombre: string;
  acento: string;
  onLista: (lista: boolean) => void;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [cerca, setCerca] = useState(false);
  const [fuente, setFuente] = useState("");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        const raiz = getComputedStyle(document.documentElement);
        setFuente(raiz.getPropertyValue("--font-orbitron").trim() || "sans-serif");
      }
      setCerca(e.isIntersecting);
      if (!e.isIntersecting) onLista(false);
    }, { rootMargin: "250px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [onLista]);

  return (
    <span ref={ref} className="art-moneda" aria-hidden>
      {cerca && fuente && (
        <EmblemCoin
          logoText={leyenda}
          logoScale={1.1}
          topText={nombre.toUpperCase()}
          bottomText="HIVRIDO"
          roundness={2}
          color={mezclar(acento, "#efe6d2", 0.55)}
          fontFamily={fuente}
          detail={512}
          interactive={false}
          spinOnClick={false}
          onReady={() => onLista(true)}
        />
      )}
    </span>
  );
}
