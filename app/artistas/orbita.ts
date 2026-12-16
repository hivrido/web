import { ARTISTAS } from "../lib/artistas";

/**
 * Qué gira en la órbita del índice (OrbitaRoster.tsx).
 *
 * Al centro, de a uno, los artistas que tienen una foto de frente; alrededor,
 * la ficha de cada artista del roster —su nombre en su color— y fotos de sus
 * galerías. Cuando la ficha de uno de los del centro pasa por delante, él
 * pasa a ser quien está al frente.
 *
 * Las fotos son variantes chicas que genera scripts/build-orbita-images.mjs
 * a partir de las galerías: ese script lee la lista entre los marcadores, así
 * que una foto nueva se suma acá y nada más.
 */

/* imagenes:inicio */
const IMAGENES = [
  // Al centro: primeros planos con la cara al medio
  { src: "amplax/post-6.webp", tam: "retrato" },
  { src: "kareen/foto-3.webp", tam: "retrato" },
  { src: "nicolas/img-4.webp", tam: "retrato" },
  { src: "zurdo/post-4.webp", tam: "retrato" },
  // En el anillo
  { src: "amplax/post-4.webp", tam: "ficha" },
  { src: "kareen/foto-2.webp", tam: "ficha" },
  { src: "nicolas/img-2.webp", tam: "ficha" },
  { src: "zurdo/post-3.webp", tam: "ficha" },
  { src: "amplax/post-5.webp", tam: "ficha" },
  { src: "kareen/foto-6.webp", tam: "ficha" },
  { src: "nicolas/img-5.webp", tam: "ficha" },
  { src: "amplax/post-7.webp", tam: "ficha" },
  { src: "kareen/foto-7.webp", tam: "ficha" },
  { src: "nicolas/img-3.webp", tam: "ficha" },
];
/* imagenes:fin */

/** De qué artista es cada carpeta de galería. */
const CARPETA: Record<string, string> = {
  amplax: "amplax",
  kareen: "kareen-nahirr",
  nicolas: "nicolas",
  zurdo: "zurdosound",
};

const variante = (src: string) => `/images/artistas/orbita/${src.replace("/", "-")}`;

export type OrbitaFicha = { slug: string; nombre: string; alias: string; hex: string };
export type OrbitaFoto = { slug: string; img: string; hex: string };
export type OrbitaDatos = {
  fichas: OrbitaFicha[];
  protagonistas: (OrbitaFoto & { nombre: string; alias: string })[];
  fotos: OrbitaFoto[];
};

/** Lo justo para el cliente: sin manifiestos, enlaces ni métricas. */
export function datosOrbita(): OrbitaDatos {
  const porSlug = new Map(ARTISTAS.map((a) => [a.slug, a]));
  const foto = (src: string): OrbitaFoto => {
    const a = porSlug.get(CARPETA[src.split("/")[0]])!;
    return { slug: a.slug, img: variante(src), hex: a.acento.hex };
  };
  return {
    fichas: ARTISTAS.map((a) => ({ slug: a.slug, nombre: a.nombre, alias: a.alias, hex: a.acento.hex })),
    protagonistas: IMAGENES.filter((i) => i.tam === "retrato").map((i) => {
      const f = foto(i.src);
      const a = porSlug.get(f.slug)!;
      return { ...f, nombre: a.nombre, alias: a.alias };
    }),
    fotos: IMAGENES.filter((i) => i.tam === "ficha").map((i) => foto(i.src)),
  };
}
