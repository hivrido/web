import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import PlayPortada, { playMetadata } from "./components/play/PlayPortada";
import RytmosHome, { rytmosMetadata } from "./components/rytmos/RytmosHome";
import { PORTADA } from "./lib/portada";

/* La raíz del dominio. Qué se sirve lo decide app/lib/portada.ts:
   - "web": el anillo (public/web/index.html). Lo sirve el rewrite
     `beforeFiles` de next.config.ts, que gana sobre esta página: acá nunca
     se llega. Si el rewrite faltara, la página manda a /web/ en lugar de
     mostrar otra cosa;
   - "rytmos": la home de lanzamiento de la serie;
   - "play": el catálogo. */

export const viewport: Viewport = { themeColor: "#0a0a0b" };

export const metadata: Metadata =
  PORTADA === "play" ? playMetadata("/") : PORTADA === "rytmos" ? rytmosMetadata : {};

export default function Page() {
  if (PORTADA === "play") return <PlayPortada canonical="/" />;
  if (PORTADA === "rytmos") return <RytmosHome />;
  redirect("/web/");
}
