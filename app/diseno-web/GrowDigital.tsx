import AppDemo from "../../src/home/app-demo";
import type { CSSProperties } from "react";
import ObservaDemo from "./ObservaDemo";
import { RESERVAS } from "./EscenaReservas";
import { RUBROS } from "./reservas";
import { whatsapp } from "../lib/contacto";
import "../../src/home/app-demo.css";
import "./grow.css";

/**
 * GROW DIGITAL: el capítulo de la home —el celular que muestra cobros y
 * envíos con geolocalización— con una tercera escena propia: un sistema de
 * reservas, que se abre abajo en el catálogo completo por rubro.
 *
 * El celular es el componente de la home (src/home/app-demo.tsx) con su CSS:
 * un solo dibujo para las dos rutas. El texto es el de su ficha en el anillo
 * (public/cosmos/projects.js, id `nebula`).
 */

const WA = whatsapp("Hola Hivrido! Quiero desarrollar un sistema a medida.");

export default function GrowDigital() {
  return (
    <section className="gd-sec" aria-labelledby="gd-titulo">
      <div className="section-container gd-grid">
        <ObservaDemo>
          {/* El celular apunta a los trabajos, justo arriba: la prueba de lo que dibuja */}
          <AppDemo href="#sec-trabajos" tercera={RESERVAS} />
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
          <p className="gd-cuerpo">
            Diseño web y aplicaciones a medida, con el software que hace falta
            detrás: sistemas CRM, integraciones y automatizaciones que conectan lo
            que ya usás. Desarrollo de programación a medida personalizada, con
            Python y las últimas tecnologías, para que cada pieza escale con el
            negocio.
          </p>
          <a className="gd-cta" href={WA} target="_blank" rel="noopener noreferrer">
            Pedir presupuesto
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </a>
        </div>
      </div>

      {/* El catálogo que ilustra la tercera escena: cada rubro se despliega */}
      <div className="section-container gd-catalogo">
        <div className="gd-catalogo-cab">
          <h3 className="gd-catalogo-t">
            Sistemas de reservas y gestión <span>por rubro</span>
          </h3>
          <p className="gd-catalogo-p">
            {RUBROS.reduce((n, r) => n + r.sistemas.length, 0)} sistemas que desarrollamos a medida, de la reserva online a la
            gestión completa del negocio. Tocá un rubro para verlos.
          </p>
        </div>
        <div className="gd-rubros">
          {RUBROS.map((r, i) => (
            <details className="gd-rubro" key={r.rubro}>
              <summary>
                <span className="gd-rubro-n">{String(i + 1).padStart(2, "0")}</span>
                {r.rubro}
                <span className="gd-rubro-mas" aria-hidden="true" />
              </summary>
              <ul>
                {r.sistemas.map(([nombre, que], k) => (
                  <li key={nombre} style={{ "--k": k } as CSSProperties}>
                    <b>{nombre}</b>
                    <span>{que}</span>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
