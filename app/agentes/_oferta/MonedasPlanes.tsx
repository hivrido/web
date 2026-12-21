"use client";

import { useState, type CSSProperties } from "react";
import { MESES_ANUAL, PLANES, ROLES, T, agentesDe, planCubre, usd, wa, whatsappNumber, type Lang } from "../../lib/oferta";
import "../../components/ui/boton-flujo.css";

/**
 * Los planes del hero como monedas de metal —bronce, plata y oro— con el
 * emblema de la colmena en relieve. Arriba se elige el primer «fichaje» (el
 * puesto que se quiere cubrir) y el período; la moneda elegida gira y se
 * levanta, y abajo se lee qué trae y se contrata por WhatsApp con el plan, el
 * período y el fichaje ya escritos en el mensaje.
 *
 * Precios, agentes y roles salen de PLANES y ROLES en app/lib/oferta.ts.
 */

/* El emblema: un hexágono de colmena con un destello en el centro. */
const HEX = "M12 1.6 21 6.8v10.4L12 22.4 3 17.2V6.8L12 1.6Z";
const DESTELLO = "M12 6.2c.4 3.3 2.5 5.4 5.8 5.8-3.3.4-5.4 2.5-5.8 5.8-.4-3.3-2.5-5.4-5.8-5.8 3.3-.4 5.4-2.5 5.8-5.8Z";

function Check({ si }: { si: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={si ? "is-si" : "is-no"}>
      {si ? <path d="m5 12.5 4.2 4.2L19 7" /> : <path d="M7 7l10 10M17 7 7 17" />}
    </svg>
  );
}

export default function MonedasPlanes({ lang }: { lang: Lang }) {
  const t = T[lang];
  const tp = t.planes;
  const [plan, setPlan] = useState(PLANES.findIndex((p) => p.destacado));
  const [anual, setAnual] = useState(false);
  const [rol, setRol] = useState(0);

  const p = PLANES[plan];
  const r = ROLES[rol];
  const cubre = planCubre(p, r);
  const desde = PLANES.find((x) => planCubre(x, r));
  const precio = anual ? p.mes * MESES_ANUAL : p.mes;
  const periodo = anual ? tp.periodos.anio : tp.periodos.mes;
  const href = wa(whatsappNumber, t.msj.plan(p.nombre[lang], periodo, r.nombre[lang]));

  return (
    <div className="ofx-mon">
      {/* El fichaje: el puesto que se quiere cubrir primero */}
      <div className="ofx-mon-fichaje">
        <p className="ofx-mon-rot" id="ofx-fichaje">{tp.fichaje}</p>
        <div className="ofx-mon-roles" role="radiogroup" aria-labelledby="ofx-fichaje">
          {ROLES.map((x, i) => (
            <button
              key={x.id}
              type="button"
              role="radio"
              aria-checked={i === rol}
              className={i === rol ? "is-activo" : ""}
              onClick={() => setRol(i)}
            >
              {x.nombre[lang]}
            </button>
          ))}
        </div>
      </div>

      <div className="ofx-mon-periodo" role="group" aria-label={tp.titulo}>
        <button type="button" aria-pressed={!anual} className={!anual ? "is-activo" : ""} onClick={() => setAnual(false)}>
          {tp.periodos.mes}
        </button>
        <button type="button" aria-pressed={anual} className={anual ? "is-activo" : ""} onClick={() => setAnual(true)}>
          {tp.periodos.anio} <span className="ofx-mon-regalo">{tp.regalo}</span>
        </button>
      </div>

      {/* Las monedas */}
      <div className="ofx-mon-fila" role="radiogroup" aria-label={tp.titulo}>
        {PLANES.map((x, i) => {
          const monto = anual ? x.mes * MESES_ANUAL : x.mes;
          return (
            <button
              key={x.id}
              type="button"
              role="radio"
              aria-checked={i === plan}
              data-lumen="off"
              aria-label={`${tp.plan(x.nombre[lang])}, ${usd(monto, lang)} ${anual ? tp.porAnio : tp.porMes}`}
              className={`ofx-moneda is-${x.metal}${i === plan ? " is-activa" : ""}${planCubre(x, r) ? "" : " is-sin"}`}
              style={{ "--i": i } as CSSProperties}
              onClick={() => setPlan(i)}
            >
              {x.destacado ? <span className="ofx-mon-badge">{tp.masElegido}</span> : null}
              <span className="ofx-moneda-disco" key={`${i === plan}-${anual}`}>
                <span className="ofx-moneda-cara">
                  <svg viewBox="0 0 24 24" className="ofx-moneda-emblema" aria-hidden="true">
                    <path d={HEX} />
                    <path d={DESTELLO} />
                  </svg>
                  <span className="ofx-moneda-monto"><small>USD</small>{monto.toLocaleString(lang === "es" ? "es-AR" : "en-US")}</span>
                </span>
              </span>
              <span className="ofx-moneda-nombre">{x.nombre[lang]}</span>
            </button>
          );
        })}
      </div>

      {/* El detalle del plan elegido */}
      <div className={`ofx-mon-detalle is-${p.metal}`} aria-live="polite">
        <div className="ofx-mon-cab">
          <div>
            <p className="ofx-mon-rot">{tp.plan(p.nombre[lang])}</p>
            <p className="ofx-mon-precio">
              <b>{usd(precio, lang)}</b> <span>{anual ? tp.porAnio : tp.porMes}</span>
            </p>
            {anual ? <p className="ofx-mon-equiv">{tp.equivale(usd(Math.round((p.mes * MESES_ANUAL) / 12), lang))}</p> : null}
          </div>
          <span className="ofx-mon-cuenta">{p.agentes === "todos" ? tp.todos : tp.agentes(agentesDe(p))}</span>
        </div>
        <p className="ofx-mon-texto">{p.texto[lang]}</p>
        <p className="ofx-mon-rot">{tp.incluye}</p>
        <ul className="ofx-mon-lista">
          {ROLES.map((x) => {
            const si = planCubre(p, x);
            return (
              <li key={x.id} className={`${si ? "" : "is-no"}${x.id === r.id ? " is-elegido" : ""}`}>
                <Check si={si} />
                {x.nombre[lang]}
              </li>
            );
          })}
        </ul>
        {!cubre && desde ? <p className="ofx-mon-aviso">{tp.noCubre(r.nombre[lang], desde.nombre[lang])}</p> : null}
        {href ? (
          <a className="boton-flujo ofx-mon-cta" href={href} target="_blank" rel="noopener noreferrer" data-medir="quote_click" data-medir-item={`plan:${p.id}:${anual ? "anual" : "mensual"}:${r.id}`}>
            {tp.cta(p.nombre[lang])}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </a>
        ) : null}
      </div>
    </div>
  );
}
