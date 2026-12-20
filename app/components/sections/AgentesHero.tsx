"use client";

import { useEffect, useRef, useState } from "react";
import MascotCards, { type MascotCard } from "../ui/mascot-cards";
import HMark from "../immersive/HMark";
import { deviceTier, whenIdle } from "../immersive/quality";
import { medir } from "../../lib/medir";
import { AGENTES_MASCOTA, type AgenteId } from "../../lib/agentes-mascotas";
import "./agentes-hero.css";

/**
 * El agente de cada landing de servicio, en el arranque y en el lugar del
 * símbolo H▷: uno por página. PUNY, la gota de ojos cerrados, es el cerebro
 * de la colmena y vive en /colmena-agentes; ADS, Agente de Diseño y Agente Programador son los
 * agentes de publicidad, branding y diseño web.
 *
 * El botón de la tarjeta baja a los servicios de la página. Sin WebGL
 * suficiente (deviceTier 0) queda el símbolo de siempre.
 */

/** La ficha de la tarjeta, armada desde la fuente única de los agentes. */
const tarjeta = (id: AgenteId): MascotCard => {
  const a = AGENTES_MASCOTA[id];
  return { name: a.nombre, shape: a.shape, tagline: a.rol, description: a.funcion, color: a.color, colors: a.colors };
};

export default function AgentesHero({ agente, ancla }: { agente: AgenteId; ancla: string }) {
  /* null: todavía sin decidir (el servidor y el primer pintado). */
  const [modo, setModo] = useState<"agente" | "simbolo" | null>(null);

  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (deviceTier() === 0) {
      const id = requestAnimationFrame(() => setModo("simbolo"));
      return () => cancelAnimationFrame(id);
    }
    /* Se monta cerca de la pantalla y con el navegador libre: en escritorio
       ya está a la vista y el título pinta primero; en el teléfono va debajo
       del texto y espera a que se acerque. */
    let cancelar = () => {};
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      cancelar = whenIdle(() => setModo("agente"), { timeout: 1200 });
    }, { rootMargin: "200px 0px" });
    if (caja.current) io.observe(caja.current);
    return () => { io.disconnect(); cancelar(); };
  }, []);

  if (modo === "simbolo") return <HMark className="dw-hero-mark" />;

  return (
    <div ref={caja} className={`dw-agente${modo === "agente" ? " is-listo" : ""}`}>
      {modo === "agente" && (
        <MascotCards
          cards={[tarjeta(agente)]}
          dock={false}
          relieve
          demo
          interval={5200}
          tilt={16}
          label={"COLMENA\nHIVRIDO"}
          ariaLabel={`${AGENTES_MASCOTA[agente].nombre.toUpperCase()}, agente de la colmena Hivrido`}
          actionLabel="Ver qué hace"
          nameFont="var(--font-display)"
          font="var(--font-body)"
          onAction={() => {
            medir("agente_tarjeta", { agente });
            document.querySelector(ancla)?.scrollIntoView({ behavior: "smooth" });
          }}
        />
      )}
    </div>
  );
}
