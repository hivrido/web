/**
 * Qué se sirve en la raíz del dominio. Es el único interruptor de la portada:
 *
 * - "web": el anillo 3D de la casa (desde el 13/12/2026). Es
 *   public/web/index.html, HTML escrito a mano: next.config.ts lo sirve en /
 *   con un rewrite `beforeFiles`, que gana sobre app/page.tsx. /web/ sigue
 *   respondiendo con el mismo archivo y declara / como canónica.
 * - "rytmos": la home de lanzamiento de RYTMOS (22/11 al 13/12/2026). Cerró
 *   su ciclo con el casting; queda para volver a encenderla si la serie
 *   vuelve a ser la noticia.
 * - "play": el catálogo, como fue la portada antes de RYTMOS.
 *
 * Para cambiarla alcanza con uno de los dos, y un deploy:
 *   1. cargar `PORTADA=rytmos` o `PORTADA=play` en las variables de Vercel, o
 *   2. cambiar el valor por defecto de abajo.
 *
 * Se lee en el build y en next.config.ts, así que el cambio llega con el
 * deploy siguiente, no en caliente.
 */
export type Portada = "web" | "rytmos" | "play";

const pedida = process.env.PORTADA;

export const PORTADA: Portada = pedida === "play" || pedida === "rytmos" ? pedida : "web";

/** La URL canónica del catálogo según la portada vigente. */
export const CATALOGO_CANONICO = PORTADA === "play" ? "/" : "/play/";
