/**
 * Los agentes de la colmena: fuente única de la órbita de /colmena-agentes
 * (OrbitalHive) y de la del capítulo 07 en la portada (src/home/).
 */

export interface Agente {
  id: number;
  label: string;
  headline: string;
  desc: string;
  stat: string;
  statLabel: string;
  energy: number;
  connected: string[];
}

export const AGENTES: Agente[] = [
  {
    id: 0, label: "Análisis",
    headline: "Inteligencia en tiempo real",
    desc: "Monitoreo continuo de mercado, competencia y audiencia. Cada señal se convierte en decisión sin intervención manual.",
    stat: "24/7", statLabel: "Monitoreo activo", energy: 96,
    connected: ["Contenido", "Ads", "SEO"],
  },
  {
    id: 1, label: "Contenido",
    headline: "Producción sin límite",
    desc: "Creatividades, copies y variaciones en masa a partir de datos reales. La visión es humana — la producción es de la colmena.",
    stat: "×10", statLabel: "Velocidad de producción", energy: 94,
    connected: ["Análisis", "Ads", "Ventas"],
  },
  {
    id: 2, label: "Ads",
    headline: "Inversión que se convierte",
    desc: "Optimización continua de campañas en Meta y Google. Segmentación, creativos y presupuesto ajustados en tiempo real.",
    stat: "ROAS+", statLabel: "Retorno medible", energy: 97,
    connected: ["Análisis", "Contenido", "CRM"],
  },
  {
    id: 3, label: "CRM",
    headline: "Seguimiento que no falla",
    desc: "Gestión de leads y clientes integrada. Cada interacción queda registrada y el seguimiento nunca se pierde.",
    stat: "100%", statLabel: "Cobertura de pipeline", energy: 98,
    connected: ["Ads", "SEO", "Ventas"],
  },
  {
    id: 4, label: "SEO",
    headline: "Visibilidad que escala",
    desc: "Posicionamiento orgánico optimizado de forma continua. Contenido, técnica y autoridad alineados sin esfuerzo manual.",
    stat: "TOP", statLabel: "Posicionamiento orgánico", energy: 95,
    connected: ["Análisis", "CRM", "Contenido"],
  },
  {
    id: 5, label: "Ventas",
    headline: "Pipeline en piloto automático",
    desc: "Nurturing, seguimiento y cierre automatizados. El agente trabaja 24/7 sin perder ninguna oportunidad.",
    stat: "×3", statLabel: "Conversión de leads", energy: 99,
    connected: ["Contenido", "CRM", "Ads"],
  },
];
