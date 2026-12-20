import AdsDemo from "../../src/home/ads-demo";
import CapituloHome from "../components/sections/CapituloHome";
import "../../src/home/ads-demo.css";

/** El capítulo 06 de la home, PUBLICIDAD: la consola de campañas en tres escenas. */
export default function ConsolaAds() {
  return (
    <CapituloHome
      id="puny"
      /* La consola apunta a los casos pautados */
      demo={<AdsDemo href="#sec-trabajos" />}
      mensaje="Hola Hivrido! Quiero pautar y hacer crecer mis redes."
    />
  );
}
