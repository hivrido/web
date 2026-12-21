"use client";

import { useState, type CSSProperties } from "react";
import { MESES_ANUAL, PLANES, ROLES, T, agentesDe, lista, planCubre, usd, wa, whatsappNumber, type Lang, type Plan } from "../../lib/oferta";
import "../../components/ui/boton-flujo.css";

/**
 * Los planes del hero como monedas —plata, oro, diamante y black— con la corona
 * en relieve. Arriba se marcan los «fichajes» (los puestos que se quieren
 * cubrir, uno o varios): los que el plan elegido no trae se ven atenuados,
 * así que no hace falta repetir la lista abajo. La moneda elegida gira y se
 * levanta, y el detalle —precio, qué trae, límites— se contrata por WhatsApp
 * con el plan, el período y los fichajes ya escritos en el mensaje.
 *
 * Va compacto a propósito: comparte fila con el texto del hero y no debe
 * quedar mucho más alto que él.
 *
 * Precios, agentes y roles salen de PLANES y ROLES en app/lib/oferta.ts.
 */

/* El emblema: la corona. */
const CORONA = "M2 7.5l5.2 4.2L12 4l4.8 7.7L22 7.5l-2.3 12H4.3L2 7.5Z";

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
  /* El anual se muestra como precio por mes: nunca aparece un número mayor
     que el del plan. */
  const porMes = (x: Plan) => (anual ? Math.round((x.mes * MESES_ANUAL) / 12) : x.mes);
  const precio = porMes(p);
  const periodo = anual ? tp.periodos.anio : tp.periodos.mes;
  const href = wa(whatsappNumber, t.msj.plan(p.nombre[lang], periodo, lista(nombres, lang)));

  return (
    <div className="ofx-mon">
      {/* El fichaje: el puesto que se quiere cubrir primero */}
      <div className="ofx-mon-fichaje">
        <p className="ofx-mon-rot" id="ofx-fichaje">{tp.fichaje}</p>
        <p className="ofx-mon-ayuda">{tp.fichajeAyuda} <span>{tp.leyenda}</span></p>
        <div className="ofx-mon-roles" role="group" aria-labelledby="ofx-fichaje">
          {ROLES.map((x, i) => {
            const on = roles.includes(i);
            const dentro = planCubre(p, x);
            return (
              <button key={x.id} type="button" role="checkbox" aria-checked={on} className={`${on ? "is-activo" : ""}${dentro ? "" : " is-fuera"}`} onClick={() => alternar(i)}>
                <span className="ofx-mon-tilde" aria-hidden="true" />
                {x.nombre[lang]}
                {dentro ? null : <span className="sr-only">, {tp.fuera(p.nombre[lang])}</span>}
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
          const monto = porMes(x);
          return (
            <button
              key={x.id}
              type="button"
              role="radio"
              aria-checked={i === plan}
              data-lumen="off"
              aria-label={`${tp.plan(x.nombre[lang])}, ${usd(monto, lang)} ${tp.porMes}${anual ? `, ${tp.facturado}` : ""}`}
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
              <b>{usd(precio, lang)}</b> <span>{tp.porMes}</span>
            </p>
            {anual ? <p className="ofx-mon-equiv">{tp.facturado}</p> : null}
          </div>
          <span className="ofx-mon-cuenta">{p.agentes === "todos" ? tp.todos : tp.agentes(agentesDe(p))}</span>
        </div>
        <p className="ofx-mon-texto">{p.texto[lang]}</p>
        <p className="ofx-mon-limites"><b>{tp.todosIncluyen}:</b> {tp.limites.join(" · ")}. {tp.herramientas}</p>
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
