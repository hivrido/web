/**
 * La única isla de React de la portada estática: el globo de testimonios.
 * El HTML llega con su versión renderizada (secciones.tsx); cuando el
 * visitante se acerca, cliente.ts pide este módulo —React y cobe en un
 * archivo aparte— y lo monta encima, ya interactivo.
 */
import { createRoot } from "react-dom/client";
import TestimoniosGlobo from "../../app/components/sections/TestimoniosGlobo";

export function montarTestimonios(caja: HTMLElement) {
  caja.replaceChildren();
  createRoot(caja).render(<TestimoniosGlobo />);
}
