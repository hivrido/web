"use client";

import { useEffect, useState } from "react";
import MascotCards, { type MascotCard } from "../ui/mascot-cards";
import HMark from "../immersive/HMark";
import { deviceTier, whenIdle } from "../immersive/quality";
import { medir } from "../../lib/medir";
import { AGENTES_MASCOTA, type AgenteId } from "../../lib/agentes-mascotas";
import "./agentes-hero.css";

/**
 * El agente de cada landing de servicio, en el arranque y en el lugar del
 * símbolo H▷: uno por página. PUNY, la gota de ojos cerrados, es el cerebro
 * de la colmena y vive en /colmena-agentes; Nimbo, Brote y Pixel son los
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

  useEffect(() => {
    if (deviceTier() === 0) {
      const id = requestAnimationFrame(() => setModo("simbolo"));
      return () => cancelAnimationFrame(id);
    }
    /* El shader se compila con el navegador libre: el título pinta primero. */
    return whenIdle(() => setModo("agente"), { timeout: 1200 });
  }, []);

  if (modo === "simbolo") return <HMark className="dw-hero-mark" />;

  return (
    <div className={`dw-agente${modo === "agente" ? " is-listo" : ""}`}>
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
