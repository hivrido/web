/**
 * La única isla de React de la portada estática: el globo de testimonios.
 * El HTML llega con su versión renderizada (secciones.tsx); cuando el
 * visitante se acerca, cliente.ts pide este módulo —React y cobe en un
 * archivo aparte— y lo monta encima, ya interactivo. No hay que vaciar la caja
 * antes: React cambia el contenido en el mismo cuadro, y vaciarla la dejaba sin
 * alto un instante, con el pie saltando a la vista.
 */
import { createRoot } from "react-dom/client";
import TestimoniosGlobo from "../../app/components/sections/TestimoniosGlobo";

export function montarTestimonios(caja: HTMLElement) {
  createRoot(caja).render(<TestimoniosGlobo />);
}
