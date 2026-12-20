import BrandDemo from "../../src/home/brand-demo";
import CapituloHome from "../components/sections/CapituloHome";
import "../../src/home/brand-demo.css";

/** El capítulo 04 de la home, BRANDING: la mesa donde se construye NOVA. */
export default function MarcaNova() {
  return (
    <CapituloHome
      id="oraculo"
      /* La mesa apunta a los trabajos: la prueba de lo que dibuja */
      demo={<BrandDemo href="#sec-trabajos" />}
      mensaje="Hola Hivrido! Quiero un presupuesto de branding para mi marca."
    />
  );
}
