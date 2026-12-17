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
    connected: ["Análisis", "Redes", "Ads"],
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
    connected: ["Ventas", "Email", "Procesos"],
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
    connected: ["Atención", "CRM", "Reportes"],
  },
  {
    id: 6, label: "Redes",
    headline: "Presencia que no se apaga",
    desc: "Publica, programa y adapta cada pieza al formato de cada red. La marca aparece todos los días con el mismo tono.",
    stat: "Diario", statLabel: "Publicación constante", energy: 95,
    connected: ["Contenido", "Ads", "Atención"],
  },
  {
    id: 7, label: "Email",
    headline: "Cada mensaje, a su momento",
    desc: "Secuencias que se disparan solas según lo que hace cada contacto. Bienvenida, recordatorio y reactivación sin enviar nada a mano.",
    stat: "1:1", statLabel: "Mensajes personalizados", energy: 94,
    connected: ["SEO", "CRM", "Ventas"],
  },
  {
    id: 8, label: "Atención",
    headline: "Respuesta en el primer minuto",
    desc: "Atiende WhatsApp, la web y los mensajes directos al instante. Entiende la consulta, responde y pasa el lead calificado.",
    stat: "24/7", statLabel: "Respuesta inmediata", energy: 98,
    connected: ["Redes", "Ventas", "Agenda"],
  },
  {
    id: 9, label: "Agenda",
    headline: "Turnos que se confirman solos",
    desc: "Ofrece horarios, agenda reuniones y envía recordatorios. Menos ausencias y ninguna cita perdida entre mensajes.",
    stat: "Auto", statLabel: "Reservas y recordatorios", energy: 96,
    connected: ["Atención", "Ventas", "CRM"],
  },
  {
    id: 10, label: "Procesos",
    headline: "Automatización de punta a punta",
    desc: "Conecta tus sistemas y dispara acciones sin intervención. Facturas, altas, avisos y tareas que antes eran manuales.",
    stat: "0", statLabel: "Tareas repetitivas a mano", energy: 97,
    connected: ["CRM", "Reportes", "Agenda"],
  },
  {
    id: 11, label: "Reportes",
    headline: "Resultados sin pedirlos",
    desc: "Junta los números de campañas, ventas y canales en un solo tablero. Cada semana sabés qué funcionó y qué ajustar.",
    stat: "Live", statLabel: "Métricas en tiempo real", energy: 96,
    connected: ["Ventas", "Procesos", "Análisis"],
  },
];
