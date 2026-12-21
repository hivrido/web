/**
 * El cuerpo de /agentes: cómo funciona, el equipo, rubros, integraciones,
 * confianza, planes y cierre. El hero vive en page.tsx, como en /origen.
 *
 * Componente de servidor: el texto llega con el HTML. Hidratan solo los
 * títulos de sección (SectionTitle), las pestañas de rubros, las apariciones
 * al hacer scroll y el cierre. Todo el contenido sale de contenido.ts.
 */

import SectionTitle from "../components/ui/SectionTitle";
import ScrollReveal from "../components/ui/ScrollReveal";
import CierreServicio from "../components/sections/CierreServicio";
import Rubros from "./Rubros";
import {
  CIERRE,
  CONFIANZA,
  EQUIPO,
  INTEGRACIONES,
  INTEGRACIONES_TEXTO,
  PASOS,
  PLANES,
  PLAN_PRECIO,
  TICKER,
  WA_CIERRE,
  waPlan,
  type Estado,
} from "./contenido";

const Proximamente = ({ estado }: { estado: Estado }) =>
  estado === "proximamente" ? <span className="ag-pronto">Próximamente</span> : null;

function Cinta() {
  return (
    <div className="web-ticker" aria-hidden>
      <div className="web-ticker-track">
        {[0, 1].map((copia) => (
          <div className="web-ticker-run" key={copia}>
            {TICKER.map((t) => (
              <span className="web-ticker-item" key={t}>
                {t}
                <i className="web-ticker-dot" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Los cinco pasos, unidos por un hilo de luz: la tarea viaja de nodo en nodo. */
function ComoFunciona() {
  return (
    <section className="ag-sec" id="ag-como" aria-labelledby="ag-como-t">
      <div className="section-container">
        <SectionTitle id="ag-como-t" eyebrow="Cómo funciona" lines={["De tu WhatsApp", "a resuelto"]} />
        <ol className="ag-pasos">
          {PASOS.map((p, i) => (
            <ScrollReveal tag="li" className="ag-paso" key={p.titulo} delay={i * 0.08}>
              <span className="ag-paso-nodo" aria-hidden>
                <span>{String(i + 1).padStart(2, "0")}</span>
              </span>
              <div className="ag-paso-cuerpo">
                <h3>{p.titulo}</h3>
                <p>{p.texto}</p>
              </div>
            </ScrollReveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Equipo() {
  return (
    <section className="ag-sec ag-sec--alt" aria-labelledby="ag-equipo-t">
      <div className="section-container">
        <SectionTitle id="ag-equipo-t" eyebrow="El equipo" lines={["Un agente", "para cada tarea"]} />
        <p className="web-lead">
          Cada agente tiene una especialidad y todos trabajan conectados al <strong>CRM de Hivrido</strong>:
          lo que hace uno, el resto lo sabe.
        </p>

        <div className="ag-areas">
          {EQUIPO.map((a, ai) => (
            <div className="ag-area" key={a.area}>
              <h3 className="ag-area-t">
                <span className="ag-num">{String(ai + 1).padStart(2, "0")}</span>
                {a.area}
              </h3>
              <ul className="ag-agentes">
                {a.agentes.map((g, i) => (
                  <ScrollReveal
                    tag="li"
                    key={g.nombre}
                    delay={i * 0.06}
                    className={`ag-agente${g.estado === "proximamente" ? " is-pronto" : ""}`}
                  >
                    <span className="ag-agente-nodo" aria-hidden />
                    <h4>
                      {g.nombre}
                      <Proximamente estado={g.estado} />
                    </h4>
                    <p>{g.texto}</p>
                  </ScrollReveal>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function PorRubro() {
  return (
    <section className="ag-sec" aria-labelledby="ag-rubros-t">
      <div className="section-container">
        <SectionTitle id="ag-rubros-t" eyebrow="Personalizado por rubro" lines={["Tu rubro,", "tu equipo"]} />
        <Rubros />
      </div>
    </section>
  );
}

function Integraciones() {
  return (
    <section className="ag-sec ag-sec--alt" aria-labelledby="ag-int-t">
      <div className="section-container">
        <SectionTitle id="ag-int-t" eyebrow="Integraciones" lines={["Se conecta con", "lo que ya usás"]} />
        <p className="web-lead">{INTEGRACIONES_TEXTO}</p>
        <ul className="ag-integraciones">
          {INTEGRACIONES.map((it) => (
            <li key={it.nombre} className={it.estado === "proximamente" ? "is-pronto" : undefined}>
              {it.nombre}
              <Proximamente estado={it.estado} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Confianza() {
  return (
    <section className="ag-sec" aria-labelledby="ag-conf-t">
      <div className="section-container">
        <SectionTitle id="ag-conf-t" eyebrow="Confianza y control" lines={["Vos dirigís,", "ellos ejecutan"]} />
        <div className="ag-confianza">
          {CONFIANZA.map((c, i) => (
            <ScrollReveal tag="article" className="ag-conf" key={c.titulo} delay={i * 0.08}>
              <span className="ag-num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{c.titulo}</h3>
              <p>{c.texto}</p>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Planes() {
  return (
    <section className="ag-sec ag-sec--alt" aria-labelledby="ag-planes-t">
      <div className="section-container">
        <SectionTitle id="ag-planes-t" eyebrow="Planes" lines={["Elegí cómo", "empezar"]} />
        <div className="ag-planes">
          {PLANES.map((p, i) => (
            <ScrollReveal
              tag="article"
              key={p.nombre}
              delay={i * 0.08}
              className={`ag-plan${p.destacado ? " is-destacado" : ""}`}
            >
              <h3>{p.nombre}</h3>
              <p className="ag-plan-bajada">{p.bajada}</p>
              <p className="ag-plan-precio">{PLAN_PRECIO}</p>
              <ul>
                {p.incluye.map((x) => <li key={x}>{x}</li>)}
              </ul>
              <a
                className={p.destacado ? "dw-hero-btn ag-plan-btn" : "dw-hero-link ag-plan-btn"}
                href={waPlan(p.nombre)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Consultar el ${p.nombre} por WhatsApp`}
              >
                Consultar
              </a>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function AgentesSection() {
  return (
    <>
      <Cinta />
      <ComoFunciona />
      <Equipo />
      <PorRubro />
      <Integraciones />
      <Confianza />
      <Planes />
      <CierreServicio
        garantias={CIERRE.garantias}
        title={CIERRE.titulo}
        text={CIERRE.texto}
        href={WA_CIERRE}
        boton={CIERRE.boton}
      />
    </>
  );
}
