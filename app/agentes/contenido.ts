import { whatsapp } from "../lib/contacto";

/**
 * Texto y datos de /agentes. La página solo arma: agentes, rubros,
 * integraciones y planes se editan acá.
 *
 * `estado` decide la etiqueta: lo que está en "proximamente" se muestra con
 * una marca discreta y no se ofrece como listo. Antes de pasar algo a
 * "disponible", confirmar que el equipo ya lo entrega.
 *
 * Los planes no llevan precios ni cantidades a propósito: los nombres son
 * provisorios y cada propuesta se arma por consulta.
 */

export type Estado = "disponible" | "proximamente";

export const WA_EQUIPO = whatsapp("Hola Hivrido! Quiero mi equipo de agentes.");
export const WA_CIERRE = whatsapp("Hola Hivrido! Quiero hablar sobre los Agentes Hivrido.");
export const waRubro = (rubro: string) =>
  whatsapp(`Hola Hivrido! Quiero un equipo de agentes para ${rubro.toLowerCase()}.`);
export const waPlan = (plan: string) =>
  whatsapp(`Hola Hivrido! Quiero consultar por el ${plan} de Agentes Hivrido.`);

export const SEO = {
  title: "Agentes Hivrido | Un equipo de agentes de IA para tu negocio | Hivrido",
  description:
    "Un equipo de agentes de IA que crea tu contenido, publica, hace la pauta, atiende a tus clientes y ordena tu administración. Personalizado por rubro, conectado al CRM de Hivrido y dirigido por vos desde WhatsApp.",
};

export const HERO = {
  eyebrow: "Agentes Hivrido",
  titulo: ["Un equipo de agentes de IA", "trabajando para tu negocio"],
  texto:
    "Crean tu contenido, publican, hacen la pauta, atienden a tus clientes y ordenan tu administración. Vos aprobás todo desde WhatsApp.",
  cta: "Quiero mi equipo de agentes",
  secundario: "Ver cómo funciona",
  prueba: ["Personalizado por rubro", "Todo pasa por el CRM de Hivrido", "Nada sale sin tu OK"],
};

export const TICKER = [
  "Agentes Hivrido",
  "Contenido",
  "Publicación",
  "Pauta",
  "Atención 24/7",
  "Agenda",
  "Cobranzas",
  "Administración",
  "CRM de Hivrido",
  "Todo por WhatsApp",
];

export const PASOS: { titulo: string; texto: string }[] = [
  { titulo: "Pedís por WhatsApp", texto: "Una pieza, una campaña o un trámite." },
  { titulo: "El CRM lo organiza", texto: "El CRM de Hivrido crea la tarea y la asigna a los agentes." },
  { titulo: "Los agentes lo resuelven", texto: "Diseño, video, textos, pauta o administración." },
  { titulo: "Vos aprobás", texto: "Aprobás o pedís cambios desde WhatsApp. Nada sale sin tu OK." },
  { titulo: "Se ejecuta y te reportamos", texto: "Se publica o se ejecuta, y recibís el reporte por WhatsApp." },
];

export type Agente = { nombre: string; texto: string; estado: Estado };
export type Area = { area: string; agentes: Agente[] };

export const EQUIPO: Area[] = [
  {
    area: "Creatividad",
    agentes: [
      { nombre: "Diseño", texto: "Piezas gráficas y carruseles con la identidad de tu marca.", estado: "disponible" },
      {
        nombre: "Video",
        texto:
          "Guiones, edición y videos cortos. Los videos con avatar usan solo avatares y voces con licencia, y con consentimiento de las personas reales. Cuando hace falta filmar, se suma la producción audiovisual de Hivrido.",
        estado: "disponible",
      },
      { nombre: "Textos", texto: "Copys para cada red, artículos para la web y newsletters.", estado: "disponible" },
    ],
  },
  {
    area: "Redes y pauta",
    agentes: [
      {
        nombre: "Publicación",
        texto:
          "Calendario y publicación de historias, reels y posts en Instagram, Facebook, TikTok, LinkedIn, YouTube, X y Pinterest.",
        estado: "disponible",
      },
      { nombre: "Pauta", texto: "Campañas en Meta, Google y TikTok con tope de presupuesto y reporte.", estado: "disponible" },
      { nombre: "Comunidad", texto: "Responde comentarios y mensajes con tu tono, con tu aprobación.", estado: "disponible" },
    ],
  },
  {
    area: "Atención y ventas",
    agentes: [
      {
        nombre: "Recepcionista 24/7",
        texto:
          "Responde consultas en tu web y en WhatsApp con la información de tu negocio, toma los datos y te avisa. Siempre aclara que es un asistente de IA.",
        estado: "disponible",
      },
      {
        nombre: "Agenda y turnos",
        texto: "El cliente reserva, se carga en tu calendario y recibe confirmación y recordatorio.",
        estado: "disponible",
      },
      { nombre: "Seguimiento de prospectos", texto: "Vuelve a contactar a quien consultó y no respondió.", estado: "disponible" },
    ],
  },
  {
    area: "Administración",
    agentes: [
      {
        nombre: "Secretaria de correo",
        texto: "Lee tu bandeja, prioriza lo urgente, resume el día y prepara borradores que vos aprobás.",
        estado: "disponible",
      },
      { nombre: "Cobranzas", texto: "Recordatorios antes y después del vencimiento.", estado: "disponible" },
      { nombre: "Reseñas", texto: "Pide reseñas en Google a los clientes satisfechos.", estado: "disponible" },
      { nombre: "Documentos y tareas", texto: "Ordena archivos, tareas y registros en el CRM.", estado: "disponible" },
    ],
  },
  {
    area: "Inteligencia de negocio",
    agentes: [
      {
        nombre: "Monitores programados",
        texto:
          "Competencia, precios, novedades del rubro y oportunidades, con informes con fuentes en el horario que elijas.",
        estado: "disponible",
      },
      { nombre: "Agentes a medida", texto: "Describís una tarea en palabras y armamos el agente.", estado: "disponible" },
    ],
  },
];

export type Rubro = { rubro: string; ejemplos: [string, string, string] };

export const RUBROS: Rubro[] = [
  {
    rubro: "Estudios de abogados",
    ejemplos: [
      "Contenido legal explicado simple.",
      "Publicidad lista para la revisión del colegio profesional.",
      "Recepción y agenda de consultas.",
    ],
  },
  {
    rubro: "Inmobiliarias",
    ejemplos: ["Fichas y videos de propiedades.", "Pauta por zona.", "Seguimiento de interesados."],
  },
  {
    rubro: "Salud y bienestar",
    ejemplos: ["Turnos y recordatorios.", "Contenido educativo.", "Reseñas."],
  },
  {
    rubro: "Servicios profesionales",
    ejemplos: ["Agenda.", "Cobranzas.", "Contenido de autoridad."],
  },
  {
    rubro: "Comercios y e-commerce",
    ejemplos: ["Catálogo en redes.", "Promociones.", "Seguimiento de pedidos."],
  },
];

export const RUBRO_CIERRE = "¿Tu rubro no está? Armamos el equipo a medida.";

export type Integracion = { nombre: string; estado: Estado };

export const INTEGRACIONES: Integracion[] = [
  "WhatsApp Business",
  "Instagram",
  "Facebook",
  "TikTok",
  "LinkedIn",
  "YouTube",
  "X",
  "Pinterest",
  "Google Calendar",
  "Calendly",
  "Gmail / Outlook",
  "HubSpot",
  "Pipedrive",
  "Mailchimp",
  "Shopify",
  "WooCommerce",
  "WordPress",
  "Notion",
  "Airtable",
  "Trello",
  "Slack",
  "Stripe",
  "Zapier",
  "Make",
  "APIs propias",
].map((nombre) => ({ nombre, estado: "disponible" as Estado }));

export const INTEGRACIONES_TEXTO = "Nosotros hacemos la configuración. Vos no tenés que tocar nada técnico.";

export const CONFIANZA: { titulo: string; texto: string }[] = [
  { titulo: "Nada sale sin tu aprobación", texto: "Cada pieza, respuesta o campaña espera tu OK por WhatsApp." },
  { titulo: "Tus datos, protegidos", texto: "Accesos cifrados. Nunca vendemos información." },
  { titulo: "Solo canales oficiales", texto: "Trabajamos con las herramientas oficiales de cada plataforma." },
  {
    titulo: "Revisión humana",
    texto: "La IA puede equivocarse: por eso cada pieza pasa por revisión humana.",
  },
];

export type Plan = { nombre: string; bajada: string; incluye: string[]; destacado?: boolean };

/** Provisorio: nombres y alcance a confirmar. Sin precios ni cantidades. */
export const PLANES: Plan[] = [
  {
    nombre: "Plan Inicial",
    bajada: "Para empezar a delegar lo de todos los días.",
    incluye: ["Diseño y textos", "Publicación en tus redes", "Recepcionista 24/7", "Aprobación y reportes por WhatsApp"],
  },
  {
    nombre: "Plan Crecimiento",
    bajada: "Para sumar pauta y ventas al equipo.",
    incluye: [
      "Todo lo del Plan Inicial",
      "Video",
      "Pauta con tope de presupuesto",
      "Comunidad",
      "Agenda y seguimiento de prospectos",
    ],
    destacado: true,
  },
  {
    nombre: "Plan Empresa",
    bajada: "El equipo completo, armado a tu medida.",
    incluye: [
      "Todo lo del Plan Crecimiento",
      "Administración: correo, cobranzas, reseñas y documentos",
      "Monitores programados",
      "Agentes a medida",
      "Integraciones con tus sistemas",
    ],
  },
];

export const PLAN_PRECIO = "Consultá tu plan";

export const CIERRE = {
  garantias: [
    ["Canal", "Todo desde WhatsApp"],
    ["Control", "Nada sale sin tu OK"],
    ["Configuración", "La hacemos nosotros"],
    ["Rubro", "Equipo a tu medida"],
  ] as [string, string][],
  titulo: "Tu negocio, con un equipo que no duerme y que vos dirigís desde WhatsApp.",
  texto: "Contanos qué hace tu negocio y te proponemos el equipo de agentes que necesita.",
  boton: "Hablemos por WhatsApp",
};
