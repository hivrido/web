"use client";

import { useEffect, useState } from "react";
import MascotCards, { type MascotCard } from "../ui/mascot-cards";
import HMark from "../immersive/HMark";
import { deviceTier, whenIdle } from "../immersive/quality";
import { medir } from "../../lib/medir";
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

export type AgenteId = "nimbo" | "brote" | "pixel" | "puny";

const AGENTES: Record<AgenteId, MascotCard> = {
  nimbo: {
    name: "nimbo", shape: "cloud",
    tagline: "Agente de\npublicidad",
    description: "Optimiza tus campañas\nen Meta y Google\nen tiempo real.",
    color: "#A78BFA", colors: ["#7C3AED", "#FF1B8D", "#E8C97A"],
  },
  brote: {
    name: "brote", shape: "sprout",
    tagline: "Agente de\nbranding",
    description: "Hace crecer tu marca\ncon piezas que llevan\nsu mismo tono.",
    color: "#FF1B8D", colors: ["#9D174D", "#FF1B8D", "#A78BFA"],
  },
  pixel: {
    name: "pixel", shape: "pebble",
    tagline: "Agente de\ndiseño web",
    description: "Cuida tu web y\nresponde a cada visita\nen el primer minuto.",
    color: "#E8C97A", colors: ["#B07A1E", "#E8C97A", "#FF1B8D"],
  },
  puny: {
    name: "puny", shape: "drop",
    tagline: "El cerebro\nde la colmena",
    description: "Coordina a los agentes,\ndecide y ejecuta\nmientras dormís.",
    color: "#8B5CF6", colors: ["#4C1D95", "#8B5CF6", "#E8C97A"],
  },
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
          cards={[AGENTES[agente]]}
          dock={false}
          demo
          interval={5200}
          tilt={16}
          label={"COLMENA\nHIVRIDO"}
          ariaLabel={`${AGENTES[agente].name.toUpperCase()}, agente de la colmena Hivrido`}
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
