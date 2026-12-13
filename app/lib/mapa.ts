/**
 * El mapa de Hivrido: las puertas que salen de la home. Lo leen el hub
 * "Todo Hivrido", el menú y el pie de la home, así que una sección nueva se
 * suma acá una sola vez.
 *
 * Las bajadas son los rótulos que cada sección ya usa en el anillo de /web/
 * (public/cosmos/projects.js): no hay copy nuevo.
 *
 * Contacto no es una ruta: el hub lo resuelve con WhatsApp y mail.
 */
export type Puerta = {
  n: string;
  label: string;
  bajada: string;
  /** El dibujo de fondo de la puerta en el hub (PuertaFondo.tsx). Fijo:
      no cambia si las puertas se renumeran. */
  fondo: string;
  /** Sin href: es la puerta de contacto. */
  href?: string;
};

export const PUERTAS: Puerta[] = [
  /* El casting de RYTMOS terminó el 13/12/2026 y salió del mapa: /casting
     sigue publicado como cierre, enlazado solo desde la ficha de la serie. */
  { n: "01", label: "Hivrido PLAY", fondo: "01", bajada: "Series y películas", href: "/play/" },
  { n: "02", label: "El anillo", fondo: "03", bajada: "Inteligencia creativa", href: "/web/" },
  { n: "03", label: "Artistas", fondo: "04", bajada: "Representación", href: "/artistas/" },
  { n: "04", label: "Grow Digital", fondo: "05", bajada: "Diseño web & app", href: "/diseno-web/" },
  { n: "05", label: "Branding", fondo: "06", bajada: "Identidad de marca", href: "/branding/" },
  { n: "06", label: "Publicidad", fondo: "07", bajada: "Partner de Google y Meta", href: "/publicidad/" },
  { n: "07", label: "Agentes IA", fondo: "08", bajada: "Automatización", href: "/colmena-agentes/" },
  { n: "08", label: "Equipo", fondo: "09", bajada: "Quiénes hacemos Hivrido", href: "/equipo/" },
  { n: "09", label: "Contacto", fondo: "10", bajada: "WhatsApp y mail" },
];

/** Rutas que no son puertas del hub pero sí van en el mapa completo del pie. */
export const MAS_RUTAS = [
  { label: "ORIGEN", href: "/origen/" },
  { label: "Okupas", href: "/okupas/" },
];
