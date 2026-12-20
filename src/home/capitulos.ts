/**
 * Las siete disciplinas de Hivrido, tal como giran en el anillo.
 *
 * No hay copy propio acá: todo sale de public/cosmos/projects.js, la misma
 * lista que alimenta las tarjetas 3D del anillo. Si una sección cambia su
 * texto, su color o su destino allá, la home lo toma en el próximo build y
 * las dos portadas nunca se contradicen.
 */
import { PROJECTS } from "../../public/cosmos/projects.js";

export type Capitulo = {
  id: string;
  n: string;
  titulo: string;
  /** La palabra grande de la tarjeta del anillo ("Marcas", "Ads"…). */
  palabra: string;
  kicker: string;
  meta: string;
  cuerpo: string;
  tags: string[];
  acento: string;
  imagen?: string;
  /** Proporción propia de la imagen ("3 / 4") cuando no va en la caja horizontal. */
  proporcion?: string;
  href: string;
  cta: string;
};

type Proyecto = {
  id: string;
  index: string;
  title: string;
  cardTitle?: string[];
  kicker?: string | string[];
  meta?: string;
  body: string;
  tags: string[];
  accent: string;
  image?: string;
  imageRatio?: string;
  href?: string;
  cta?: string;
  link?: { label: string; href: string };
};

/** "Identidad de" vive en la tarjeta arriba de "Marcas": acá va completo. */
function kickerDe(p: Proyecto): string {
  const k = [p.kicker ?? ""].flat().join(" ").trim();
  const palabra = p.cardTitle?.[0];
  return /\bde$/i.test(k) && palabra ? `${k} ${palabra.toLowerCase()}` : k;
}

/** El capítulo de los agentes IA (la colmena): en la portada va primero,
 *  justo debajo de los agentes del hero, y abre la numeración. */
export const COLMENA_ID = "docke";

/* El orden de debajo del anillo: la colmena primero y el resto como en
   projects.js. El número sale de ese orden, no del índice de la tarjeta del
   anillo. */
const ORDENADOS = [...(PROJECTS as Proyecto[])].sort((a, b) => Number(b.id === COLMENA_ID) - Number(a.id === COLMENA_ID));

export const CAPITULOS: Capitulo[] = ORDENADOS.map((p, i) => ({
  id: p.id,
  n: String(i + 1).padStart(2, "0"),
  titulo: p.title,
  palabra: p.cardTitle?.[0] ?? p.title,
  kicker: kickerDe(p),
  meta: p.meta ?? "",
  cuerpo: p.body,
  tags: p.tags,
  acento: p.accent,
  imagen: p.image,
  proporcion: p.imageRatio,
  href: p.href ?? p.link?.href ?? "/",
  cta: p.cta ?? p.link?.label ?? "Ver más",
}));

/** Las etiquetas de todas las disciplinas, sin repetir: la marquesina. */
export const ETIQUETAS = [...new Set(CAPITULOS.flatMap((c) => c.tags))];
