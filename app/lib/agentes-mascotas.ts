import type { MascotShape } from "../components/ui/mascot-gloss";

/**
 * Los cuatro agentes con figura: PUNY, el cerebro de la colmena (la gota de
 * ojos cerrados), y los de publicidad, branding y diseño web. Fuente única de
 * la tarjeta de cada landing (AgentesHero) y de la fila de la portada
 * (src/home/secciones.tsx + agentes.ts).
 */

export type AgenteId = "puny" | "nimbo" | "brote" | "pixel";

export interface AgenteMascota {
  id: AgenteId;
  nombre: string;
  shape: MascotShape;
  /** Qué es, en dos líneas para la tarjeta ("\n"). */
  rol: string;
  /** Qué hace, en tres líneas para la tarjeta ("\n"). */
  funcion: string;
  color: string;
  colors: [string, string, string];
  href: string;
}

export const AGENTES_MASCOTA: Record<AgenteId, AgenteMascota> = {
  puny: {
    id: "puny", nombre: "puny", shape: "drop",
    rol: "El cerebro\nde la colmena",
    funcion: "Coordina a los agentes,\ndecide y ejecuta\nmientras dormís.",
    color: "#8B5CF6", colors: ["#4C1D95", "#8B5CF6", "#E8C97A"],
    href: "/colmena-agentes/",
  },
  nimbo: {
    id: "nimbo", nombre: "ADS", shape: "cloud",
    rol: "Agente de\npublicidad",
    funcion: "Optimiza tus campañas\nen Meta y Google\nen tiempo real.",
    color: "#A78BFA", colors: ["#7C3AED", "#FF1B8D", "#E8C97A"],
    href: "/publicidad/",
  },
  brote: {
    id: "brote", nombre: "Agente de Diseño", shape: "sprout",
    rol: "Agente de\nbranding",
    funcion: "Hace crecer tu marca\ncon piezas que llevan\nsu mismo tono.",
    color: "#FF1B8D", colors: ["#9D174D", "#FF1B8D", "#A78BFA"],
    href: "/branding/",
  },
  pixel: {
    id: "pixel", nombre: "Agente Programador", shape: "pebble",
    rol: "Agente de\ndiseño web",
    funcion: "Cuida tu web y\nresponde a cada visita\nen el primer minuto.",
    color: "#E8C97A", colors: ["#B07A1E", "#E8C97A", "#FF1B8D"],
    href: "/diseno-web/",
  },
};

/** El orden de la portada: PUNY primero. */
export const ORDEN_AGENTES: AgenteId[] = ["puny", "nimbo", "brote", "pixel"];
