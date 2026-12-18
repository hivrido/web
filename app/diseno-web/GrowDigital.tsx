import AppDemo from "../../src/home/app-demo";
import ObservaDemo from "./ObservaDemo";
import { whatsapp } from "../lib/contacto";
import "../../src/home/app-demo.css";
import "./grow.css";

/**
 * GROW DIGITAL: el mismo capítulo que en la home —el celular que muestra
 * cobros, envíos con geolocalización y un CRM con agente— en lugar de la
 * colmena de agentes, que no es lo que busca quien llega por "diseño web".
 *
 * El celular es el componente de la home (src/home/app-demo.tsx) con su CSS:
 * un solo dibujo para las dos rutas. El texto es el de su ficha en el anillo
 * (public/cosmos/projects.js, id `nebula`).
 */

const WA = whatsapp("Hola Hivrido! Quiero desarrollar un sistema a medida.");
const TAGS = ["Diseño Web", "Apps", "CRM", "Engagement"];

export default function GrowDigital() {
  return (
    <section className="gd-sec" aria-labelledby="gd-titulo">
      <div className="section-container gd-grid">
        <ObservaDemo>
          {/* El celular apunta a los trabajos: es la prueba de lo que dibuja */}
          <AppDemo href="#sec-trabajos" />
        </ObservaDemo>

        <div className="gd-copy">
          <p className="gd-kicker">
            <span className="gd-linea" aria-hidden="true" />
            Diseño web &amp; app
          </p>
          <h2 id="gd-titulo" className="gd-titulo">
            Grow
            <br />
            Digital
          </h2>
          <p className="gd-meta">
            Desarrollamos <span>sistemas personalizados</span>
          </p>
          <p className="gd-cuerpo">
            Diseño web y aplicaciones a medida, con el software que hace falta
            detrás: sistemas CRM, integraciones y automatizaciones que conectan lo
            que ya usás. Desarrollo de programación a medida personalizada, con
            Python y las últimas tecnologías, para que cada pieza escale con el
            negocio.
          </p>
          <ul className="gd-tags" aria-label="Qué incluye">
            {TAGS.map((t) => (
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
