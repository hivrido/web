import type { NextConfig } from "next";
import { PORTADA } from "./app/lib/portada";

const nextConfig: NextConfig = {
  trailingSlash: true,
  images: {
    /* Las imágenes ya vienen dimensionadas por los scripts de prebuild y los
       fondos se pintan por CSS, así que el optimizador no tiene nada que
       hacer: dejarlo apagado mantiene el render idéntico al del export. */
    unoptimized: true,
  },
  devIndicators: false,
  experimental: {
    /* El CSS va en <link>, no dentro del HTML. Incrustado, Next lo escribe
       dos veces (en el <style> y en los datos de React) y cada página pesaba
       más del doble (22/12/2026). */
    inlineCss: false,
  },
  /* El anillo institucional es public/web/index.html, no una página de Next:
     Next no resuelve el index de una carpeta de public/, y sin una página que
     responda "/web" el rewrite lo sirve desde el archivo.

     Antes vivía solo en desarrollo porque `output: "export"` no admite
     rewrites y en producción el export copiaba el archivo a out/.
     Al salir del export el sitio pasa a modo servidor —que es lo que habilita
     los route handlers de /api/cesion, imposibles en un export— y el rewrite
     vale en los dos lados. */
  rewrites: async () => ({
    /* La raíz es el anillo (app/lib/portada.ts). `beforeFiles` porque tiene
       que ganarle a app/page.tsx, que como página de Next se resolvería
       antes que cualquier rewrite común. */
    beforeFiles: PORTADA === "web" ? [{ source: "/", destination: "/web/index.html" }] : [],
    afterFiles: [{ source: "/web", destination: "/web/index.html" }],
    fallback: [],
  }),
};

export default nextConfig;
