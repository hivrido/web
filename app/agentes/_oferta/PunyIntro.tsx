"use client";

import { useEffect, useId, useRef, useState } from "react";
import { deviceTier } from "../../components/immersive/quality";
import type { PeekBlob } from "../../components/ui/peek-blob";

/**
 * PUNY en la pantalla de inicio de «Armá tu colmena»: el mismo personaje del
 * núcleo de la colmena de la portada (app/components/ui/peek-blob.ts), en su
 * hexágono violeta. Respira, parpadea y mira solo; con mouse sigue al
 * puntero, y al tocarlo se agacha y vuelve a asomar.
 *
 * Debajo del lienzo va su dibujo fijo, en la pose de reposo: es lo que se ve
 * mientras el motor llega y lo único que queda en equipos sin WebGL o con
 * pocos recursos. El motor se pide recién con el celular a la vista y en un
 * momento libre, para no competir con la primera pintura de la página.
 */

const OPCIONES = {
  color: "#7c3aed",
  eyeColor: "#ffffff",
  background: "#7c3aed",
  glow: "#7c3aed",
  borde: 0,
  textColor: "#ffd1ea",
  wordmark: "PUNY",
  font: '"Orbitron", system-ui, sans-serif',
  energy: 0.62,
  aberration: 1.1,
  floor: 0.3,
  zoom: 1.85,
  alzarOjos: 80,
  alcance: 2.3,
};

/* La mirada hacia el puntero satura a esta distancia, en px. */
const ALCANCE_MIRADA = 200;
/* Sin moverse el puntero, vuelve a mirar por su cuenta. */
const MIRADA_LIBRE_MS = 2500;
/* Con el motor ya cargado —al volver al inicio desde otra pantalla—, PUNY
   se crea apenas se ve, sin esperar un momento libre. */
let motorCargado = false;

export default function PunyIntro() {
  const cv = useRef<HTMLCanvasElement>(null);
  const puny = useRef<PeekBlob | null>(null);
  const [vivo, setVivo] = useState(false);
  const ojo = useId();

  useEffect(() => {
    const canvas = cv.current;
    if (!canvas || deviceTier() === 0) return;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = false;
    let cancelado = false;
    let cancelarEspera: (() => void) | null = null;
    let libre = 0;

    const sync = () => puny.current?.setRunning(visible && !document.hidden);

    const crear = () => {
      import("../../components/ui/peek-blob").then(({ crearPeekBlob }) => {
        motorCargado = true;
        if (cancelado) return;
        puny.current = crearPeekBlob(canvas, { ...OPCIONES, quieto });
        if (!puny.current) return;
        setVivo(true);
        sync();
      });
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !cancelarEspera) {
        if (motorCargado) {
          crear();
          cancelarEspera = () => {};
        } else if (typeof window.requestIdleCallback === "function") {
          const id = window.requestIdleCallback(crear, { timeout: 1200 });
          cancelarEspera = () => window.cancelIdleCallback(id);
        } else {
          const id = window.setTimeout(crear, 400);
          cancelarEspera = () => window.clearTimeout(id);
        }
      }
      sync();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", sync);

    /* Con mouse, mira al puntero mientras se mueve. */
    const mueve = (e: PointerEvent) => {
      if (!puny.current || !visible || e.pointerType !== "mouse") return;
      const r = canvas.getBoundingClientRect();
      const lim = (v: number) => Math.max(-1, Math.min(1, v / ALCANCE_MIRADA));
      puny.current.mirar([lim(e.clientX - (r.left + r.width / 2)), lim(e.clientY - (r.top + r.height / 2))]);
      window.clearTimeout(libre);
      libre = window.setTimeout(() => puny.current?.mirar(null), MIRADA_LIBRE_MS);
    };
    if (!quieto) window.addEventListener("pointermove", mueve, { passive: true });

    return () => {
      cancelado = true;
      cancelarEspera?.();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", mueve);
      window.clearTimeout(libre);
      puny.current?.dispose();
      puny.current = null;
    };
  }, []);

  return (
    <div className={`ac-puny${vivo ? " is-vivo" : ""}`} aria-hidden="true" onPointerDown={() => puny.current?.agachar()}>
      <svg className="ac-puny-fijo" viewBox="0 0 96 110">
        <defs>
          <radialGradient id={ojo} cx="0.42" cy="0.36" r="0.7">
            <stop offset="0.55" stopColor="#ffffff" />
            <stop offset="1" stopColor="#d8c8ff" />
          </radialGradient>
        </defs>
        <polygon points="48,0 96,27.5 96,82.5 48,110 0,82.5 0,27.5" fill="#7c3aed" />
        <text x="48" y="35.5" textAnchor="middle">PUNY</text>
        <ellipse cx="36.1" cy="69.2" rx="13.2" ry="18.1" transform="rotate(-27.1 36.1 69.2)" fill={`url(#${ojo})`} />
        <ellipse cx="75.5" cy="64" rx="11.8" ry="17.3" transform="rotate(6 75.5 64)" fill={`url(#${ojo})`} />
      </svg>
      <canvas ref={cv} className="ac-puny-lienzo" />
      <svg className="ac-puny-marco" viewBox="0 0 96 110">
        <polygon points="48,1.2 95,28.1 95,81.9 48,108.8 1,81.9 1,28.1" />
      </svg>
    </div>
  );
}
