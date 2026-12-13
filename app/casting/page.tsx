import type { Metadata } from "next";
import ClientShell from "../components/layout/ClientShell";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import CastingCall from "./CastingCall";
import SeccionesCasting from "./SeccionesCasting";
import { SEO, SEO_REVISION } from "./contenido";
import { castingAbierto } from "../lib/rytmos";
import "./casting.css";
import "./formulario.css";

/**
 * El casting vigente (RYTMOS, ver CONVOCATORIA en contenido.ts): la consigna y
 * el armado del mail del selftape arriba y, debajo, todo lo que hay que saber.
 * Cerrada la convocatoria, la misma página cuenta que los selftapes están en
 * revisión (REVISION en contenido.ts).
 * /suscribite, donde vivió el formulario un tiempo, redirige acá.
 */

/* La barra del navegador acompaña al fondo de la página. El link se abre casi
   siempre desde el navegador incrustado de WhatsApp o Instagram en Android,
   que sin esto pinta la barra de blanco arriba de un sitio negro. */
export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0a0a",
};

/* Se evalúa al construir, como la home: pasado el cierre del selftape, el
   próximo build publica la página en revisión. */
const cerrado = !castingAbierto();
const textos = cerrado ? { ...SEO, ...SEO_REVISION } : SEO;

export const metadata: Metadata = {
  title: textos.title,
  description: textos.description,
  alternates: { canonical: "/casting/" },
  openGraph: {
    title: textos.share,
    description: textos.description,
    url: "https://hivrido.com/casting/",
    siteName: "Hivrido",
    locale: "es_AR",
    type: "website",
    images: [{ url: textos.ogImage, width: 1200, height: 630, alt: textos.ogImageAlt }],
  },
  twitter: {
    card: "summary_large_image",
    title: textos.share,
    description: textos.description,
    images: [textos.ogImage],
  },
};

export default function CastingPage() {
  return (
    <ClientShell>
      <Header base="/" logoDelay={300} />
      <main className="sus-page">
        <CastingCall cerrado={cerrado} />
        <div className="cst-page sus-info">
          <SeccionesCasting cerrado={cerrado} />
        </div>
        <Footer />
      </main>
    </ClientShell>
  );
}
