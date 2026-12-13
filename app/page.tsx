import type { Metadata, Viewport } from "next";
import PlayPortada, { playMetadata } from "./components/play/PlayPortada";
import RytmosHome, { rytmosMetadata } from "./components/rytmos/RytmosHome";
import HivridoHome, { hivridoMetadata } from "./components/home/HivridoHome";
import { PORTADA } from "./lib/portada";

/* La raíz del dominio. Qué se sirve lo decide app/lib/portada.ts:
   - "hivrido": la home de la casa, con el anillo y las siete disciplinas;
   - "rytmos": la home de lanzamiento de la serie;
   - "play": el catálogo.
   El anillo institucional vive en /web (public/web/index.html, servido por
   el rewrite de next.config.ts). */

export const viewport: Viewport = { themeColor: PORTADA === "hivrido" ? "#04040a" : "#0a0a0b" };

export const metadata: Metadata =
  PORTADA === "play" ? playMetadata("/") : PORTADA === "rytmos" ? rytmosMetadata : hivridoMetadata;

export default function Page() {
  if (PORTADA === "play") return <PlayPortada canonical="/" />;
  if (PORTADA === "rytmos") return <RytmosHome />;
  return <HivridoHome />;
}
