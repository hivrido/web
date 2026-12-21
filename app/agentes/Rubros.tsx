"use client";

/**
 * Pestañas de rubros de /agentes: cada rubro muestra tres ejemplos de lo que
 * hacen sus agentes. Es lo único de la página con estado.
 *
 * Teclado: flechas izquierda/derecha (y Inicio/Fin) recorren las pestañas,
 * como pide el patrón de pestañas de ARIA.
 */

import { useRef, useState, type KeyboardEvent } from "react";
import { RUBROS, RUBRO_CIERRE, waRubro } from "./contenido";

export default function Rubros() {
  const [activo, setActivo] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const rubro = RUBROS[activo];

  const teclas = (e: KeyboardEvent) => {
    const n = RUBROS.length;
    const destino =
      e.key === "ArrowRight" ? (activo + 1) % n
      : e.key === "ArrowLeft" ? (activo - 1 + n) % n
      : e.key === "Home" ? 0
      : e.key === "End" ? n - 1
      : -1;
    if (destino < 0) return;
    e.preventDefault();
    setActivo(destino);
    tabs.current[destino]?.focus();
  };

  return (
    <div className="ag-rubros">
      <div className="ag-rubros-tabs" role="tablist" aria-label="Rubros" onKeyDown={teclas}>
        {RUBROS.map((r, i) => (
          <button
            key={r.rubro}
            ref={(el) => { tabs.current[i] = el; }}
            type="button"
            role="tab"
            id={`ag-rubro-tab-${i}`}
            aria-selected={activo === i}
            aria-controls="ag-rubro-panel"
            tabIndex={activo === i ? 0 : -1}
            className={activo === i ? "is-activo" : undefined}
            onClick={() => setActivo(i)}
          >
            {r.rubro}
          </button>
        ))}
      </div>

      <div id="ag-rubro-panel" role="tabpanel" aria-labelledby={`ag-rubro-tab-${activo}`} className="ag-rubro-panel">
        {/* `key`: al cambiar de rubro los ejemplos entran de nuevo */}
        <ol key={activo} className="ag-rubro-ejemplos">
          {rubro.ejemplos.map((ej, i) => (
            <li key={ej} style={{ "--i": i } as React.CSSProperties}>
              <span className="ag-num">0{i + 1}</span>
              {ej}
            </li>
          ))}
        </ol>
        <a className="dw-hero-link ag-rubro-cta" href={waRubro(rubro.rubro)} target="_blank" rel="noopener noreferrer">
          Quiero el equipo para {rubro.rubro.toLowerCase()}
        </a>
      </div>

      <p className="ag-rubros-cierre">{RUBRO_CIERRE}</p>
    </div>
  );
}
