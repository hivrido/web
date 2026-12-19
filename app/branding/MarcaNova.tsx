import type { CSSProperties } from "react";
import BrandDemo from "../../src/home/brand-demo";
import { CAPITULOS } from "../../src/home/capitulos";
import ObservaDemo from "../diseno-web/ObservaDemo";
import { whatsapp } from "../lib/contacto";
import "../../src/home/app-demo.css";
import "../../src/home/brand-demo.css";
/* La sección (.gd-sec y su grilla) es la de GROW DIGITAL en /diseno-web:
   las dos landings presentan su capítulo de la home con el mismo marco. */
import "../diseno-web/grow.css";
import "./marca.css";

/**
 * El capítulo 04 de la home, BRANDING, debajo de la cinta: la mesa de diseño
 * donde se construye NOVA (src/home/brand-demo.tsx) con el texto de su ficha
 * en el anillo. No hay copy propio: sale de public/cosmos/projects.js (id
 * `oraculo`), así la home y esta página nunca se contradicen.
 */

const CAP = CAPITULOS.find((c) => c.id === "oraculo")!;

const WA = whatsapp("Hola Hivrido! Quiero un presupuesto de branding para mi marca.");

export default function MarcaNova() {
  return (
    <section className="gd-sec mn-sec" style={{ "--ac": CAP.acento } as CSSProperties} aria-labelledby="mn-titulo">
      <div className="section-container gd-grid">
        <ObservaDemo>
          {/* La mesa apunta a los trabajos: la prueba de lo que dibuja */}
          <BrandDemo href="#sec-trabajos" />
        </ObservaDemo>

        <div className="gd-copy">
          <p className="gd-kicker">
            <span className="gd-linea" aria-hidden="true" />
            {CAP.n} — {CAP.kicker}
          </p>
          <h2 id="mn-titulo" className="gd-titulo">{CAP.titulo}</h2>
          {CAP.meta && <p className="mn-meta">{CAP.meta}</p>}
          <p className="gd-cuerpo">{CAP.cuerpo}</p>
          <ul className="mn-tags" aria-label="Qué incluye">
            {CAP.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <a className="gd-cta" href={WA} target="_blank" rel="noopener noreferrer">
            Pedir presupuesto
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
