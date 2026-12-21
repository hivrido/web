"use client";

import { useState, type CSSProperties } from "react";
import { MESES_ANUAL, PLANES, ROLES, T, agentesDe, lista, planCubre, usd, wa, whatsappNumber, type Lang, type Plan } from "../../lib/oferta";
import "../../components/ui/boton-flujo.css";

/**
 * Los planes del hero como monedas —plata, oro y diamante— con el
 * corona en relieve. Arriba se marcan los «fichajes» (los puestos que se
 * quieren cubrir, uno o varios) y el período; la moneda elegida gira y se
 * levanta, y abajo se lee qué trae y se contrata por WhatsApp con el plan, el
 * período y los fichajes ya escritos en el mensaje.
 *
 * Precios, agentes y roles salen de PLANES y ROLES en app/lib/oferta.ts.
 */

/* El emblema: la corona. */
const CORONA = "M2 7.5l5.2 4.2L12 4l4.8 7.7L22 7.5l-2.3 12H4.3L2 7.5Z";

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
  /* Los fichajes marcados, por índice en ROLES: siempre al menos uno. */
  const [roles, setRoles] = useState<number[]>([0]);

  const p = PLANES[plan];
  const elegidos = roles.map((i) => ROLES[i]);
  const cubreTodo = (x: Plan) => elegidos.every((r) => planCubre(x, r));
  const faltan = elegidos.filter((r) => !planCubre(p, r));
  const desde = PLANES.find(cubreTodo);
  const nombres = elegidos.map((r) => r.nombre[lang]);
  const alternar = (i: number) =>
    setRoles((xs) => (xs.includes(i) ? (xs.length > 1 ? xs.filter((x) => x !== i) : xs) : [...xs, i].sort((a, b) => a - b)));
  const precio = anual ? p.mes * MESES_ANUAL : p.mes;
  const periodo = anual ? tp.periodos.anio : tp.periodos.mes;
  const href = wa(whatsappNumber, t.msj.plan(p.nombre[lang], periodo, lista(nombres, lang)));

  return (
    <div className="ofx-mon">
      {/* El fichaje: el puesto que se quiere cubrir primero */}
      <div className="ofx-mon-fichaje">
        <p className="ofx-mon-rot" id="ofx-fichaje">{tp.fichaje}</p>
        <p className="ofx-mon-ayuda">{tp.fichajeAyuda}</p>
        <div className="ofx-mon-roles" role="group" aria-labelledby="ofx-fichaje">
          {ROLES.map((x, i) => {
            const on = roles.includes(i);
            return (
              <button key={x.id} type="button" role="checkbox" aria-checked={on} className={on ? "is-activo" : ""} onClick={() => alternar(i)}>
                <span className="ofx-mon-tilde" aria-hidden="true" />
                {x.nombre[lang]}
              </button>
            );
          })}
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
              className={`ofx-moneda is-${x.metal}${i === plan ? " is-activa" : ""}${cubreTodo(x) ? "" : " is-sin"}`}
              style={{ "--i": i } as CSSProperties}
              onClick={() => setPlan(i)}
            >
              {x.destacado ? <span className="ofx-mon-badge">{tp.masElegido}</span> : null}
              <span className="ofx-moneda-disco" key={`${i === plan}-${anual}`}>
                <span className="ofx-moneda-cara">
                  <svg viewBox="0 0 24 24" className="ofx-moneda-emblema" aria-hidden="true">
                    <path d={CORONA} />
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
              <li key={x.id} className={`${si ? "" : "is-no"}${elegidos.includes(x) ? " is-elegido" : ""}`}>
                <Check si={si} />
                {x.nombre[lang]}
              </li>
            );
          })}
        </ul>
        <p className="ofx-mon-rot">{tp.todosIncluyen}</p>
        <ul className="ofx-mon-limites">
          {tp.limites.map((x) => <li key={x}>{x}</li>)}
        </ul>
        {faltan.length && desde ? <p className="ofx-mon-aviso">{tp.noCubre(faltan.map((r) => r.nombre[lang]), desde.nombre[lang])}</p> : null}
        {href ? (
          <a className="boton-flujo ofx-mon-cta" href={href} target="_blank" rel="noopener noreferrer" data-medir="quote_click" data-medir-item={`plan:${p.id}:${anual ? "anual" : "mensual"}:${elegidos.map((r) => r.id).join("+")}`}>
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
