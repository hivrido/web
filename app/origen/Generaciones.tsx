"use client";

/**
 * Generaciones de ORIGEN: el texto, las pestañas GEN 001 · 002 · 003 y el
 * parche de la chaqueta. Las pestañas cambian el parche: la 001 es la que se
 * está formando; las siguientes todavía no existen, así que su parche se
 * muestra bloqueado y sin datos que no hay.
 *
 * Es lo único de la sección que necesita estado: el resto de /origen sigue
 * siendo de servidor.
 */
import { useState } from "react";
import ScrollReveal from "../components/ui/ScrollReveal";

const GENERACIONES = ["001", "002", "003"] as const;

export default function Generaciones() {
  const [gen, setGen] = useState(0);
  const num = GENERACIONES[gen];
  const abierta = gen === 0;

  return (
    <div className="og-gen">
      <ScrollReveal className="og-gen-copy">
        <p className="web-lead">
          ORIGEN no hace ediciones: forma <strong>generaciones</strong>. Cada artista
          seleccionado recibe la chaqueta con el número de su generación. Se fabrica
          una sola vez y nunca vuelve a producirse.
        </p>
        <p className="og-texto">
          Con los años, haber sido parte de la Generación 001 va a significar haber
          estado desde el principio.
        </p>
        <div className="og-gen-badges" role="tablist" aria-label="Generaciones de ORIGEN">
          {GENERACIONES.map((g, i) => (
            <button
              key={g}
              type="button"
              role="tab"
              id={`og-gen-tab-${g}`}
              aria-selected={gen === i}
              aria-controls="og-parche"
              className={gen === i ? "is-activa" : undefined}
              onClick={() => setGen(i)}
            >
              GEN {g}
            </button>
          ))}
        </div>
      </ScrollReveal>

      <ScrollReveal from="scale" className="og-parche-wrap">
        <div
          id="og-parche"
          role="tabpanel"
          aria-labelledby={`og-gen-tab-${num}`}
          className={`og-parche${abierta ? "" : " is-futura"}`}
        >
          {/* `key`: al cambiar de generación el contenido entra de nuevo */}
          <div key={num} className="og-parche-cuerpo">
            <div className="og-parche-top">
              <span>ORIGEN</span>
              <span>{abierta ? "Edición única" : "Próximamente"}</span>
            </div>
            <svg className="og-parche-mark" viewBox="0 0 200 200" aria-hidden="true">
              <path d="M78 176A78 78 0 1 1 122 176" fill="none" stroke="#C4B5FD" strokeWidth="14" />
              <rect x="93" y="86" width="14" height="92" fill="#FF1B8D" />
            </svg>
            <div className="og-parche-num">
              <small>Generación</small>
              {num}
            </div>
            <div className="og-parche-foot">
              {abierta ? (
                <>
                  <span>Todo artista tiene un origen</span>
                  <span>Nunca vuelve a fabricarse</span>
                </>
              ) : (
                <>
                  <span>Todavía no convocada</span>
                  <span>Llega después de la {GENERACIONES[gen - 1]}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
}
