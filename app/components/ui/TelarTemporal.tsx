"use client";

import { useEffect, useRef } from "react";
import type { LoomSettings } from "./telar/motor";

/**
 * El telar temporal como fondo de una sección.
 *
 * Va absoluto detrás del contenido y no tiene textos ni controles propios: la
 * sección ya tiene los suyos. El puntero se escucha en el padre —el canvas
 * queda debajo del contenido y nunca lo recibiría—: los hilos se apartan a su
 * paso y un clic que no cae en un link o un botón manda una oleada de luz.
 *
 * Presupuesto:
 *  - three y el motor llegan con import() recién al montar, fuera del bundle
 *    inicial: la página pinta primero su texto.
 *  - Como mucho calidad media: es un fondo, no la página.
 *  - Corre solo mientras la sección está en pantalla, y la resolución baja
 *    sola si los cuadros no alcanzan.
 *  - Con "reducir movimiento" se dibuja un único cuadro ya encendido.
 *  - Sin WebGL2 queda el fondo de la sección, sin error.
 */

const AJUSTES: Partial<LoomSettings> = {
  exposure: 0.92,
  rays: 0.34,
  ghosts: 0.35,
  streak: 0.3,
  vignette: 0.5,
};

export default function TelarTemporal({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = ref.current;
    const seccion = stage?.parentElement;
    if (!stage || !seccion) return;

    let vivo = true;
    let limpiar = () => {};

    import("./telar/motor").then(({ LoomEngine, INTRO, isSoftwareRenderer, pickQuality }) => {
      if (!vivo) return;
      const software = isSoftwareRenderer();
      const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const calidad = pickQuality(software);

      let motor: InstanceType<typeof LoomEngine>;
      try {
        motor = new LoomEngine(stage, {
          quality: calidad === "high" ? "medium" : calidad,
          settings: AJUSTES,
          eventTarget: seccion,
        });
      } catch {
        return;
      }
      // A pocos cuadros por segundo la intro quedaría un minuto en negro.
      if (software || quieto) motor.seek(4, INTRO.settle);
      stage.dataset.listo = "";

      let io: IntersectionObserver | null = null;
      if (quieto) {
        motor.renderOnce();
      } else {
        io = new IntersectionObserver(([e]) => (e.isIntersecting ? motor.start() : motor.stop()));
        io.observe(stage);
      }

      limpiar = () => {
        io?.disconnect();
        motor.dispose();
        motor.renderer.forceContextLoss();
      };
    });

    return () => {
      vivo = false;
      limpiar();
    };
  }, []);

  return <div ref={ref} className={`telar ${className}`} aria-hidden="true" />;
}
