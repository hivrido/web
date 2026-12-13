/**
 * Contenido de /casting.
 *
 * Todo el texto de la página vive acá: se corrige sin abrir el JSX ni
 * entender React. Si algo se lee en pantalla, se edita en este archivo.
 *
 * Desde el 25/11 el casting de RYTMOS es por selftape: la jornada presencial
 * del lunes 23/11 en Parque Centenario ya se hizo, y la convocatoria sigue
 * con un video de hasta un minuto que se manda por mail. Las consignas se
 * publican completas: quien sabe exactamente qué grabar, graba y lo manda.
 */

import { MAIL } from "../lib/contacto";

/* ── La convocatoria vigente ───────────────────────────────────────────
   RYTMOS. Antes fue la de Cuchillo Paz; sus textos siguen en el historial de
   git y su afiche en public/images/casting/cuchillo-paz-poster-*.webp. */

export const CONVOCATORIA = {
  serie: "RYTMOS",
  slug: "rytmos",
  /* La jornada presencial, ya hecha. La sigue citando /cesion, que es la
     cesión que se firmó ese día. */
  fecha: "Lunes 23 de noviembre",
  hora: "15:00 hs",
  lugar: "Parque Centenario",
  ciudad: "Buenos Aires",
  /* La convocatoria de ahora. */
  modalidad: "Selftape",
  /* Dura 72 hs. La cuenta regresiva de la home usa RYTMOS.casting.cierre
     (app/lib/rytmos.ts): si cambia uno, cambia el otro. */
  cierre: "sábado 28 de noviembre a las 22 hs",
  cierreCorto: "Cierra sáb 28/11 · 22 hs",
  duracion: "1 minuto",
  mail: MAIL,
} as const;

/* ── El selftape: la consigna, tal cual la dio la producción ──────────── */

/** Lo que hace quien manda el video: decide qué improvisa. */
export const PERFILES = ["Freestyler", "Actor / actriz"] as const;

export const SELFTAPE = {
  kicker: "Selftape",
  titulo: "Mandá tu video",
  /* Los pasos, en el orden en que pasan en el video. */
  pasos: [
    {
      titulo: "Grabate con el celu en horizontal",
      texto: "Con el fondo más neutro que puedas: una pared lisa, sin cosas atrás.",
    },
    {
      titulo: "Decinos tu nombre y apellido",
      texto: "Mirando a cámara, y contanos un poco sobre vos.",
    },
    {
      titulo: "Elegí una de las 3 opciones",
      texto:
        "Si sos freestyler, freestyleá. Si sos actor o actriz, improvisá lo que te haga sentir más cómodx, o hacé un monólogo que te sepas muy bien.",
    },
    {
      titulo: "Máximo 1 minuto",
      texto: "Y mandalo por mail. Si pesa mucho, como link de Drive o WeTransfer.",
    },
  ],
  /* Asunto y cuerpo del mail que arma el botón: un asunto parejo es lo que
     permite encontrar los selftapes en la bandeja entre todo lo demás. */
  asunto: (perfil: string, nombre: string) => `Selftape RYTMOS · ${perfil} · ${nombre}`,
  cuerpo: (perfil: string, nombre: string) =>
    [
      "Hola Hivrido!",
      "",
      "Les mando mi selftape para el casting de RYTMOS.",
      "",
      `Nombre y apellido: ${nombre}`,
      `Perfil: ${perfil}`,
      "Edad: ",
      "Teléfono / WhatsApp: ",
      "Instagram: ",
      "",
      "(Adjuntá el video o pegá acá el link de Drive o WeTransfer.)",
    ].join("\n"),
  fino:
    "Gmail admite adjuntos de hasta 25 MB. Si el video pesa más, subilo a Google Drive o WeTransfer y pegá el link con acceso abierto.",
} as const;

/* ── Lo que falta definir ─────────────────────────────────────────────── */

/** Respuesta a "¿cuándo me avisan?". Cambiala cuando haya fecha real. */
export const AVISO_RESPUESTA =
  "Miramos todos los selftapes y nos comunicamos con las personas seleccionadas por mail o por el WhatsApp que nos dejes. Si no te llamamos no significa que no sirvas: cada personaje tiene una edad y un perfil, y muchas veces la búsqueda se reabre.";

/* ── Después del cierre ─────────────────────────────────────────────────
   Pasado RYTMOS.casting.cierre, el build muestra esto en lugar de la
   convocatoria: en la home (Revision.tsx) y en /casting. No promete fechas
   ni cantidades que no tenemos: dice qué está pasando y cómo sigue. */

export type Etapa = { titulo: string; detalle: string; estado: "hecho" | "en-curso" | "pendiente" };

/* Desde el 13/12 el casting está terminado: las personas seleccionadas ya
   fueron notificadas. Las tres etapas quedan hechas y el panel deja de
   "estar mirando" (ver `finalizado`). */
const GRACIAS =
  "Terminó el casting. Todas las personas seleccionadas para los papeles del proyecto ya fueron notificadas. Agradecemos de corazón tu participación: vas a ser tenidx en cuenta para futuros proyectos.";

export const REVISION = {
  finalizado: true,
  estado: "Casting finalizado",
  cerro: "Seleccionados notificados",
  titulo: "Gracias por participar",
  texto: GRACIAS,
  gracias: GRACIAS,
  /* La página de /casting, ya cerrada. */
  kicker: "Casting finalizado",
  antetitulo: "Gracias",
  lead: `El casting por selftape de ${CONVOCATORIA.serie} terminó. Todas las personas seleccionadas para los papeles ya fueron notificadas. Gracias a cada persona que mandó su video: van a ser tenidas en cuenta para futuros proyectos.`,
  etapas: [
    { titulo: "Recepción", detalle: "Cerró el sábado 28/11 a las 22 hs", estado: "hecho" },
    { titulo: "Revisión", detalle: "Vimos cada video completo", estado: "hecho" },
    { titulo: "Contacto", detalle: "Las personas seleccionadas ya fueron notificadas", estado: "hecho" },
  ] satisfies Etapa[],
  enlace: "Ver el casting",
  sello: "Finalizado",
  avisame: "Avisame del estreno",
  /* La puerta para la próxima: quien no quedó deja su nombre por WhatsApp. */
  futuras: "Quiero estar en el próximo casting",
  futurasMensaje:
    "Hola Hivrido! Participé del casting de RYTMOS y quiero que me tengan en cuenta para las próximas convocatorias.",
  puntos: ["Casting finalizado", "Seleccionados notificados", "Gracias por participar"],
  /* El anuncio de arriba de la home: la novedad de la etapa, en grande. */
  anuncio: {
    etiqueta: "Actualización",
    fecha: "13/12",
    titulo: "Casting finalizado",
    remate: "Gracias",
    texto:
      "Todas las personas seleccionadas para los papeles ya fueron notificadas. Agradecemos tu participación: vas a ser tenidx en cuenta para futuros proyectos.",
  },
} as const;

/* ── El arte ────────────────────────────────────────────────────────── */

export const ARTE = {
  titulo: "La serie",
  texto:
    "RYTMOS es una serie argentina y buscamos caras nuevas. Si nunca actuaste, mejor: el casting está pensado para eso. Para escapar del infierno tenés que atravesarlo.",
  /* El flyer del selftape. Sale de scripts/build-casting-assets.mjs; el de
     la jornada presencial sigue en rytmos-poster-*.webp. */
  alt: "Flyer del casting por selftape de RYTMOS: una claqueta, un celular grabando en horizontal sobre un trípode y la entrada del Parque Centenario al atardecer. Pide grabarse con el celu en horizontal, decir nombre y apellido, contar algo de uno e improvisar: freestyle, una improvisación o un monólogo. Máximo un minuto, por mail a Hivrido.",
  poster400: "/images/casting/rytmos-selftape-poster-400.webp",
  poster800: "/images/casting/rytmos-selftape-poster-800.webp",
} as const;

/* ── 2 · Datos clave ────────────────────────────────────────────────────── */

export type Icono = "fila" | "dni" | "gratis" | "menores" | "camara" | "ojo" | "mensaje";

export const DATOS_CLAVE: {
  icono: Icono;
  titulo: string;
  texto: string;
  destacado?: boolean;
}[] = [
  {
    icono: "camara",
    titulo: "Es por selftape",
    texto:
      "Un video de hasta 1 minuto, grabado con tu celular en horizontal. No hace falta ir a ningún lado. Tenés 72 horas: se recibe hasta el sábado 28 de noviembre a las 22 hs.",
  },
  {
    icono: "fila",
    titulo: "Se manda por mail",
    texto: `A ${MAIL}, con tu nombre en el asunto. El botón de arriba arma el mail solo: adjuntás el video y listo.`,
  },
  {
    icono: "gratis",
    titulo: "Es gratis, siempre",
    texto:
      "Si alguien te pide plata en nuestro nombre, es mentira. No cobramos por participar, ni antes ni después.",
    destacado: true,
  },
  {
    icono: "menores",
    titulo: "Menores de 18",
    texto:
      "Pueden mandar su selftape con autorización de su madre, padre o responsable. Poné sus datos en el mail.",
  },
];

/** Lo que hay que saber con el casting ya cerrado. */
export const DATOS_REVISION: typeof DATOS_CLAVE = [
  {
    icono: "camara",
    titulo: "Ya no se reciben videos",
    texto:
      "La convocatoria por selftape cerró el sábado 28 de noviembre a las 22 hs.",
  },
  {
    icono: "ojo",
    titulo: "Vimos todos",
    texto:
      "El equipo de casting vio cada video completo, uno por uno. Gracias por el tiempo y la entrega que pusiste en el tuyo.",
  },
  {
    icono: "mensaje",
    titulo: "Seleccionados notificados",
    texto:
      "Todas las personas seleccionadas para los papeles ya fueron notificadas. Quienes no quedaron esta vez van a ser tenidas en cuenta para futuros proyectos.",
  },
  {
    icono: "gratis",
    titulo: "Es gratis, siempre",
    texto:
      "Nadie de la producción te va a pedir plata para avanzar en el casting. Si alguien lo hace en nuestro nombre, es mentira.",
    destacado: true,
  },
];

/* ── 3 · Qué grabar ─────────────────────────────────────────────────── */

export const COMO_VA_A_SER = {
  titulo: "Qué grabar",
  lead: "Arrancá diciendo tu nombre y apellido y contanos un poco sobre vos. Después, elegí una de estas 3 opciones:",
  momentos: [
    {
      etiqueta: "Freestyler",
      titulo: "Freestyleá",
      duracion: "",
      texto: "Improvisá a tu manera: es tu momento para mostrar cómo fluís.",
      nota: "",
    },
    {
      etiqueta: "Actor · Actriz",
      titulo: "Improvisá",
      duracion: "",
      texto: "Lo que te haga sentir más cómodx.",
      nota: "",
    },
    {
      etiqueta: "Monólogo",
      titulo: "Uno que te sepas muy bien",
      duracion: "",
      texto: "Si preferís llevar algo armado, que sea un texto que tengas en el cuerpo.",
      nota: "",
    },
  ],
  aclaraciones: [
    "Máximo 1 minuto en total.",
    "No hace falta experiencia.",
    "No hace falta book ni currículum.",
  ],
} as const;

/* ── 4 · Cómo grabarte ──────────────────────────────────────────────── */

export const GRABACION = {
  titulo: "Cómo grabarte",
  items: [
    { cosa: "Horizontal", nota: "El celular acostado, nunca vertical" },
    { cosa: "Fondo neutro", nota: "Pared lisa, sin cosas atrás" },
    { cosa: "Luz de frente", nota: "Una ventana delante tuyo alcanza" },
    { cosa: "Silencio", nota: "Sin tele ni música de fondo" },
    { cosa: "Celu quieto", nota: "Apoyado, a la altura de tus ojos" },
  ],
  cierre: "Con el celular que tengas alcanza.",
} as const;

/* ── 5 · Cómo prepararte ────────────────────────────────────────────────
   La sección existe para desarmar el ensayo, no para pedirlo. Por eso abre
   con la prohibición y recién después da los consejos: si el orden se
   invierte, se lee como una lista de tareas y la gente graba actuando.    */

export const PREPARACION = {
  titulo: "Cómo prepararte",
  advertencia: "No ensayes frente al espejo. No sirve.",
  texto:
    "Lo que buscamos no es que salga perfecto, es que salga verdadero. Si traés algo preparado, que sea tuyo. Si vas a improvisar, alcanza con saber qué querés contar. Eso es todo.",
  subtitulo: "Tres cosas que sí ayudan",
  consejos: [
    {
      titulo: "Hablale a alguien",
      texto:
        "La cámara no es un público: imaginá a una persona del otro lado y contale a ella. La diferencia se nota enseguida.",
    },
    {
      titulo: "No te apures",
      texto:
        "Un minuto alcanza. Los silencios están permitidos: un silencio bien aguantado dice más que tres frases.",
    },
    {
      titulo: "Una buena toma alcanza",
      texto:
        "No hace falta editar ni sumar efectos. Si te trabás, cortá y grabá de nuevo: mandanos la toma en la que más te reconozcas.",
    },
  ],
} as const;

/* ── 6 · Preguntas ──────────────────────────────────────────────────────── */

export const FAQ: { pregunta: string; respuesta: string }[] = [
  {
    pregunta: "¿Puedo participar si no fui al casting presencial?",
    respuesta:
      "Sí. La jornada en Parque Centenario ya pasó, pero el casting sigue abierto por selftape durante 72 horas, hasta el sábado 28 de noviembre a las 22 hs. Grabá tu video y mandalo por mail.",
  },
  {
    pregunta: "¿Tengo que tener experiencia?",
    respuesta:
      "No. Buscamos caras nuevas. Mucha gente que queda nunca actuó antes, y esa es justamente la idea.",
  },
  {
    pregunta: "¿Qué pongo en el mail?",
    respuesta: `Mandalo a ${MAIL} con el asunto "Selftape RYTMOS", tu perfil y tu nombre. En el cuerpo: edad, teléfono o WhatsApp e Instagram. El botón de arriba lo arma solo.`,
  },
  {
    pregunta: "¿Y si el video pesa mucho?",
    respuesta:
      "Gmail admite adjuntos de hasta 25 MB. Si pesa más, subilo a Google Drive o WeTransfer y pegá el link en el mail, con acceso abierto para que lo podamos ver.",
  },
  {
    pregunta: "¿Puedo participar si no soy de Buenos Aires?",
    respuesta: "Sí. Al ser por selftape, lo podés mandar desde donde estés.",
  },
  {
    pregunta: "¿Cuánto cuesta?",
    respuesta:
      "Nada. Nunca. No cobramos por participar, ni por el casting, ni por cursos, ni por fotos. Si alguien te cobra diciendo que es de la producción, no es de la producción.",
  },
  {
    pregunta: "¿Cuándo me avisan?",
    respuesta: AVISO_RESPUESTA,
  },
];

/** Las preguntas con el casting ya cerrado. */
export const FAQ_REVISION: typeof FAQ = [
  {
    pregunta: "¿Todavía puedo mandar mi selftape?",
    respuesta:
      "No. La convocatoria por selftape cerró el sábado 28 de noviembre a las 22 hs. Las próximas convocatorias de Hivrido se anuncian en esta página y en nuestro Instagram.",
  },
  {
    pregunta: "¿Quedé seleccionadx?",
    respuesta:
      "El casting terminó y todas las personas seleccionadas para los papeles ya fueron notificadas. Si no recibiste nuestro mensaje, esta vez no quedaste, pero eso no significa que no sirvas: cada personaje tiene una edad y un perfil, y vas a ser tenidx en cuenta para futuros proyectos.",
  },
  {
    pregunta: "¿Cuánto cuesta?",
    respuesta:
      "Nada. Nunca. No cobramos por participar, ni por el casting, ni por cursos, ni por fotos. Si alguien te cobra diciendo que es de la producción, no es de la producción.",
  },
];

/* ── Metadata ───────────────────────────────────────────────────────────── */

export const SEO = {
  title: "Casting abierto RYTMOS por selftape, serie argentina | Hivrido",
  share: "Casting RYTMOS: mandá tu selftape | Hivrido",
  description:
    "Casting abierto y gratuito para RYTMOS, una serie argentina. Grabá un selftape de hasta 1 minuto y mandalo por mail. No hace falta experiencia.",
  /* El que se ve al pegar el link en WhatsApp. Sale de scripts/build-casting-assets.mjs. */
  ogImage: "/images/casting/casting-rytmos-selftape.jpg",
  ogImageAlt: "Casting abierto de RYTMOS, serie argentina",
} as const;

/** La metadata con el casting cerrado, con su propia imagen para compartir. */
export const SEO_REVISION = {
  title: "Casting RYTMOS finalizado, serie argentina | Hivrido",
  share: "Casting RYTMOS finalizado: gracias por participar | Hivrido",
  description:
    "Terminó el casting de RYTMOS, serie argentina de Hivrido PLAY. Las personas seleccionadas ya fueron notificadas. Gracias a quienes participaron: serán tenidas en cuenta para futuros proyectos.",
  /* Sale de scripts/build-casting-finalizado.mjs: el flyer con el sello. */
  ogImage: "/images/casting/casting-rytmos-finalizado.jpg",
  ogImageAlt: "Casting de RYTMOS finalizado: gracias por participar",
} as const;
