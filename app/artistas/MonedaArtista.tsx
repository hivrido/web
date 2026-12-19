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

/* ─── Turnos ───────────────────────────────────────────────────────────────
   Acuñar una moneda es caro: compila los sombreadores de metal, arma el
   estudio de luces y calcula el relieve de la cara. Hecho al cargar, con
   tres monedas a la vez, trababa el hilo principal varios segundos en un
   teléfono. Por eso esperan a que la página termine de cargar y quede
   quieta, y se acuñan de a una: la siguiente arranca cuando la anterior ya
   brilla. Mientras tanto se ve la moneda CSS, así que nadie espera nada. */

type Turno = { go: () => void };
const espera: Turno[] = [];
let enCurso: Turno | null = null;
let quieta: Promise<void> | null = null;

function cuandoQuieta() {
  quieta ??= new Promise<void>((listo) => {
    const ocioso = () => {
      if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(() => listo(), { timeout: 2500 });
      else setTimeout(listo, 300);
    };
    if (document.readyState === "complete") ocioso();
    else window.addEventListener("load", ocioso, { once: true });
  });
  return quieta;
}

function siguiente() {
  if (enCurso) return;
  const t = espera.shift();
  if (!t) return;
  enCurso = t;
  cuandoQuieta().then(() => {
    if (enCurso !== t) return;
    const correr = () => enCurso === t && t.go();
    if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(correr, { timeout: 1500 });
    else setTimeout(correr, 50);
  });
}

function pedirTurno(go: () => void): Turno {
  const t = { go };
  espera.push(t);
  siguiente();
  return t;
}

function soltarTurno(t: Turno | null) {
  if (!t) return;
  const i = espera.indexOf(t);
  if (i >= 0) espera.splice(i, 1);
  if (enCurso === t) {
    enCurso = null;
    siguiente();
  }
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
  const turno = useRef<Turno | null>(null);
  const reserva = useRef(0);
  const [montada, setMontada] = useState(false);
  const [fuente, setFuente] = useState("");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const soltar = () => {
      window.clearTimeout(reserva.current);
      soltarTurno(turno.current);
      turno.current = null;
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (turno.current) return;
        turno.current = pedirTurno(() => {
          const raiz = getComputedStyle(document.documentElement);
          setFuente(raiz.getPropertyValue("--font-orbitron").trim() || "sans-serif");
          setMontada(true);
          // Si la moneda no llega a estar lista (sin WebGL), no frena a las demás.
          reserva.current = window.setTimeout(() => soltarTurno(turno.current), 4000);
        });
      } else {
        soltar();
        setMontada(false);
        onLista(false);
      }
    }, { rootMargin: "250px 0px" });
    io.observe(el);
    return () => {
      io.disconnect();
      soltar();
    };
  }, [onLista]);

  return (
    <span ref={ref} className="art-moneda" aria-hidden>
      {montada && fuente && (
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
          onReady={() => {
            onLista(true);
            // Un cuadro de respiro antes de acuñar la siguiente.
            window.clearTimeout(reserva.current);
            requestAnimationFrame(() => soltarTurno(turno.current));
          }}
        />
      )}
    </span>
  );
}
