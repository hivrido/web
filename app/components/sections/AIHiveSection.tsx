"use client";

import ScrollReveal from "../ui/ScrollReveal";
import SectionTitle from "../ui/SectionTitle";
import OrbitalHive from "../ui/OrbitalHive";
import ColmenaModulos from "./ColmenaModulos";
import { whatsapp } from "../../lib/contacto";

/**
 * `ctaHref` apunta al bloque de servicios de la página que la monta: en la home
 * es #sec4 y en la landing de diseño web #sec-diseno-web. Sin el parámetro
 * el botón mandaría al visitante a un ancla que en esa ruta no existe.
 */
export default function AIHiveSection({ ctaHref = "#sec4" }: { ctaHref?: string }) {
  return (
    <section
      id="sec-ai-hive"
      style={{
        background: "var(--bg)",
        padding: "120px 0",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "-5%",
          right: "-8%",
          width: "580px",
          height: "580px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,10,130,0.07) 0%, transparent 65%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "8%",
          left: "-6%",
          width: "420px",
          height: "420px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,10,130,0.04) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      <div className="section-container">

        <SectionTitle
          eyebrow="Puny · AI Agent System"
          lines={["Colmena", "de agentes"]}
        />

        <div className="aih-intro-grid">
          <ScrollReveal>
            <p
              style={{
                fontSize: "1.05rem",
                color: "var(--text)",
                lineHeight: 1.75,
                fontWeight: 500,
                marginBottom: "22px",
              }}
            >
              PUNY despliega colmenas de agentes IA que trabajan en paralelo —
              analizan datos, generan contenido, optimizan campañas y ejecutan
              procesos de forma autónoma, las 24 horas.
            </p>
            <p
              style={{
                fontSize: "0.92rem",
                color: "var(--text-muted)",
                lineHeight: 1.88,
                marginBottom: "16px",
              }}
            >
              No son chatbots. Son sistemas multi-agente conectados a tus
              plataformas reales — CRM, Meta Ads, Google, ecommerce, WhatsApp —
              que actúan, aprenden y escalan sin fricción.
            </p>
            <p
              style={{
                fontSize: "0.92rem",
                color: "var(--text-muted)",
                lineHeight: 1.88,
              }}
            >
              La dirección estratégica es humana. La ejecución es de la colmena.
              El resultado: más velocidad, menos costo operativo y crecimiento
              sostenido sin depender del volumen de tu equipo.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={150}>
            <div className="aih-network-wrap" style={{ overflow: "visible" }}>
              <OrbitalHive />
            </div>
          </ScrollReveal>
        </div>

        {/* Los seis módulos: panal 3D interactivo con su consola */}
        <ColmenaModulos />

        <ScrollReveal>
          <div
            style={{
              textAlign: "center",
              borderTop: "1px solid var(--border)",
              paddingTop: "70px",
            }}
          >
            {/* El mismo cuerpo y el mismo degradado que los títulos de sección:
                es el cierre de la colmena y pesa igual que ellos. */}
            <p className="aih-closing">
              <span className="aih-closing-line">La colmena trabaja.</span>
              <span className="aih-closing-line">Tu negocio escala.</span>
            </p>
            <div
              style={{
                display: "flex",
                gap: "20px",
                justifyContent: "center",
                flexWrap: "wrap",
              }}
            >
              {/* Forma, color y hover viven en la hoja de estilos: en línea no
                  podían tomar la píldora ni la luz del borde que comparte el
                  resto de los botones del sitio. */}
              <a
                className="aih-cta-btn aih-cta-btn--solid"
                href={whatsapp("Hola Hivrido! Me interesa activar la colmena de agentes PUNY.")}
                target="_blank"
                rel="noopener noreferrer"
              >
                Quiero evolucionar mi marca
              </a>
              <a href={ctaHref} className="aih-cta-btn aih-cta-btn--ghost">
                Conocer el sistema →
              </a>
            </div>
          </div>
        </ScrollReveal>

      </div>
    </section>
  );
}
