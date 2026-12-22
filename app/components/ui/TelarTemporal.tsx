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
 *  - three y el motor llegan con import() cuando el navegador queda libre,
 *    fuera del bundle inicial: la página pinta y responde primero.
 *  - Los shaders se compilan en paralelo (compileAsync) antes del primer
 *    cuadro, así el arranque no congela el hilo principal.
 *  - Perfiles de fondo ('min' en celular y equipos chicos, 'low' en el
 *    resto): es un fondo, no la página.
 *  - Corre solo mientras la sección está en pantalla. Si los cuadros no
 *    alcanzan baja la resolución y, como último escalón, dibuja a medio
 *    ritmo: nunca traba el scroll.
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
    let compilando: Promise<void> | null = null;

    const arrancar = async () => {
      const { LoomEngine, INTRO, isSoftwareRenderer, pickQuality } = await import("./telar/motor");
      if (!vivo) return;
      const software = isSoftwareRenderer();
      const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      let motor: InstanceType<typeof LoomEngine>;
      try {
        motor = new LoomEngine(stage, {
          quality: pickQuality(software),
          settings: AJUSTES,
          eventTarget: seccion,
        });
      } catch {
        return; // sin WebGL2: queda el fondo de la sección
      }
      let io: IntersectionObserver | null = null;
      limpiar = () => {
        io?.disconnect();
        motor.dispose();
        motor.renderer.forceContextLoss();
      };

      // A pocos cuadros por segundo la intro quedaría un minuto en negro.
      if (software || quieto) motor.seek(4, INTRO.settle);

      compilando = motor.renderer.compileAsync(motor.scene, motor.camera).then(() => {}, () => {});
      await compilando;
      compilando = null;
      if (!vivo) return;

      if (quieto) {
        motor.renderOnce();
      } else {
        io = new IntersectionObserver(([e]) => (e.isIntersecting ? motor.start() : motor.stop()));
        io.observe(stage);
      }
      stage.dataset.listo = "";
    };

    // Arranca con el navegador libre, nunca en medio de la carga de la página.
    const conIdle = typeof window.requestIdleCallback === "function";
    const espera = conIdle
      ? window.requestIdleCallback(() => void arrancar(), { timeout: 2500 })
      : window.setTimeout(() => void arrancar(), 600);

    return () => {
      vivo = false;
      if (conIdle) window.cancelIdleCallback(espera);
      else window.clearTimeout(espera);
      /* Con los shaders todavía compilando, three sigue consultándolos:
         liberar recién cuando termina. */
      if (compilando) void compilando.then(() => limpiar());
      else limpiar();
    };
  }, []);

  return <div ref={ref} className={`telar ${className}`} aria-hidden="true" />;
}
