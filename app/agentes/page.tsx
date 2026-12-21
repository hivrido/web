import type { Metadata } from "next";
import { JsonLd, servicioLd } from "../lib/schema";
import ClientShell from "../components/layout/ClientShell";
import Header from "../components/layout/Header";
import PieHivrido from "../components/layout/PieHivrido";
import Hive from "../components/immersive/Hive";
import AgentesSection from "./AgentesSection";
import { HERO, SEO, WA_EQUIPO } from "./contenido";
import "./agentes.css";

/**
 * Agentes Hivrido: el equipo de agentes de IA que Hivrido arma para cada
 * negocio, conectado al CRM y dirigido desde WhatsApp.
 *
 * Mismo armado que /origen —hero .dw-*, cinta, títulos con barrido, cierre de
 * las landings— y la colmena de fondo de /colmena-agentes, para que se lea
 * como una página más de la casa. /colmena-agentes sigue existiendo como
 * destino de campañas; esta es la explicación completa del servicio.
 */

export const metadata: Metadata = {
  title: SEO.title,
  description: SEO.description,
  keywords: [
    "agentes de IA",
    "agentes de inteligencia artificial para empresas",
    "automatización con IA",
    "contenido con IA",
    "atención al cliente 24/7",
    "CRM",
    "WhatsApp",
  ],
  alternates: { canonical: "/agentes/" },
  openGraph: {
    title: "Agentes Hivrido | Un equipo de agentes de IA para tu negocio",
    description: SEO.description,
    url: "https://hivrido.com/agentes/",
    siteName: "Hivrido",
    locale: "es_AR",
    type: "website",
  },
};

export default function AgentesPage() {
  return (
    <ClientShell>
      <JsonLd
        data={servicioLd({
          nombre: "Agentes Hivrido",
          tipo: "Equipo de agentes de inteligencia artificial para negocios",
          descripcion: SEO.description,
          ruta: "/agentes/",
        })}
      />
      <Header base="/" logoDelay={300} conMail={false} />

      <main className="dw-page page-wrapper ag-page">
        <section className="dw-hero dw-hero--agente ag-hero">
          {/* Capa inmersiva: decorativa, detrás del texto. */}
          <Hive />
          <div className="section-container">
            <p className="dw-hero-eyebrow">{HERO.eyebrow}</p>

            <h1 className="dw-hero-title">
              {HERO.titulo.join(" ")}
            </h1>

            <p className="dw-hero-text">{HERO.texto}</p>

            <div className="dw-hero-actions">
              <a className="dw-hero-btn" href={WA_EQUIPO} target="_blank" rel="noopener noreferrer">
                {HERO.cta}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </a>
              <a className="dw-hero-link" href="#ag-como">
                {HERO.secundario}
              </a>
            </div>

            <ul className="dw-hero-proof">
              {HERO.prueba.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </div>
        </section>

        <AgentesSection />
        <PieHivrido ruta="/agentes/" conMail={false} />
      </main>
    </ClientShell>
  );
}
