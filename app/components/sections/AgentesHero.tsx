"use client";

import { useEffect, useState } from "react";
import MascotCards, { type MascotCard } from "../ui/mascot-cards";
import HMark from "../immersive/HMark";
import { deviceTier, whenIdle } from "../immersive/quality";
import { medir } from "../../lib/medir";
import "./agentes-hero.css";

/**
 * El mazo de agentes de la colmena en el arranque de cada landing de
 * servicio, en el lugar del símbolo H▷. Cada página abre con su agente al
 * frente (publicidad → Ads, branding → Contenido, diseño web → Atención,
 * agentes → Ventas) y el mazo deja pasar a los otros tres. El botón de la
 * tarjeta lleva a la página de ese agente; en la propia, baja a los servicios.
 *
 * Los textos resumen los de app/lib/agentes.ts. Sin WebGL suficiente
 * (deviceTier 0) queda el símbolo de siempre.
 */

export type AgenteId = "ads" | "contenido" | "atencion" | "ventas";

interface Ficha extends MascotCard {
  id: AgenteId;
  href: string;
}

const AGENTES: Ficha[] = [
  {
    id: "ads", href: "/publicidad/", name: "ads", shape: "cloud",
    tagline: "Publicidad\nColmena Hivrido",
    description: "Optimiza tus campañas\nen Meta y Google\nen tiempo real.",
    color: "#A78BFA", colors: ["#7C3AED", "#FF1B8D", "#E8C97A"],
  },
  {
    id: "contenido", href: "/branding/", name: "contenido", shape: "sprout",
    tagline: "Branding\nColmena Hivrido",
    description: "Piezas, copies y\nvariaciones con el\ntono de tu marca.",
    color: "#FF1B8D", colors: ["#9D174D", "#FF1B8D", "#A78BFA"],
  },
  {
    id: "atencion", href: "/diseno-web/", name: "atención", shape: "pebble",
    tagline: "Diseño web\nColmena Hivrido",
    description: "Responde la web\ny WhatsApp en el\nprimer minuto.",
    color: "#E8C97A", colors: ["#B07A1E", "#E8C97A", "#FF1B8D"],
  },
  {
    id: "ventas", href: "/colmena-agentes/", name: "ventas", shape: "drop",
    tagline: "Agentes IA\nColmena Hivrido",
    description: "Sigue cada lead\ny cierra la venta,\n24/7.",
    color: "#8B5CF6", colors: ["#4C1D95", "#8B5CF6", "#E8C97A"],
  },
];

export default function AgentesHero({ agente, ancla }: { agente: AgenteId; ancla: string }) {
  /* null: todavía sin decidir (el servidor y el primer pintado). */
  const [modo, setModo] = useState<"mazo" | "simbolo" | null>(null);
  const inicio = Math.max(0, AGENTES.findIndex((a) => a.id === agente));

  useEffect(() => {
    if (deviceTier() === 0) {
      const id = requestAnimationFrame(() => setModo("simbolo"));
      return () => cancelAnimationFrame(id);
    }
    /* El shader se compila con el navegador libre: el título pinta primero. */
    return whenIdle(() => setModo("mazo"), { timeout: 1200 });
  }, []);

  if (modo === "simbolo") return <HMark className="dw-hero-mark" />;

  return (
    <div className={`dw-agente${modo === "mazo" ? " is-listo" : ""}`}>
      {modo === "mazo" && (
        <MascotCards
          cards={AGENTES}
          defaultIndex={inicio}
          demo
          interval={5200}
          tilt={16}
          ariaLabel="Agentes de la colmena Hivrido"
          actionLabel="Conocer al agente"
          nameFont="var(--font-display)"
          font="var(--font-body)"
          onAction={(c) => {
            const f = c as Ficha;
            medir("agente_tarjeta", { agente: f.id, desde: agente });
            if (f.id === agente) document.querySelector(ancla)?.scrollIntoView({ behavior: "smooth" });
            else window.location.href = f.href;
          }}
        />
      )}
    </div>
  );
}
