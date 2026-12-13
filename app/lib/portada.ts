/**
 * Qué se sirve en la raíz del dominio. Es el único interruptor de la portada:
 *
 * - "hivrido": la home de la casa (desde el 13/12/2026). Las siete
 *   disciplinas del anillo de /web/ contadas en una sola página, con el anillo
 *   en el hero y la puerta de entrada a /web/ al final. El catálogo de PLAY
 *   vive en /play/.
 * - "rytmos": la home de lanzamiento de RYTMOS (22/11 al 13/12/2026). Cerró
 *   su ciclo con el casting: queda para volver a encenderla si la serie
 *   vuelve a ser la noticia.
 * - "play": la portada de antes de RYTMOS, el catálogo. /play/ sigue
 *   respondiendo con el mismo catálogo, pero declara "/" como canónica para
 *   que Google no vea dos páginas iguales.
 *
 * Para cambiarla alcanza con uno de los dos, y un deploy:
 *   1. cargar `PORTADA=rytmos` o `PORTADA=play` en las variables de Vercel, o
 *   2. cambiar el valor por defecto de abajo.
 *
 * Se lee en el build (todas las páginas se prerenderizan), así que el cambio
 * llega con el deploy siguiente, no en caliente. Ver docs/HOME-HIVRIDO.md.
 */
export type Portada = "hivrido" | "rytmos" | "play";

const pedida = process.env.PORTADA;

export const PORTADA: Portada = pedida === "play" || pedida === "rytmos" ? pedida : "hivrido";

/** La URL canónica del catálogo según la portada vigente. */
export const CATALOGO_CANONICO = PORTADA === "play" ? "/" : "/play/";
