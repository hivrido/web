/**
 * La imagen de BRANDING: una mesa de diseño donde se construye una marca de
 * ejemplo —NOVA— en las tres etapas del oficio: estrategia (dónde puede
 * ganar), identidad (la geometría de la que nace el signo, el nombre, la
 * paleta, la letra y la voz) e implementación (la misma marca en cada punto
 * de contacto, con su manual).
 *
 * Usa el ciclo y las piezas comunes de demo-base.tsx; el movimiento propio
 * está en brand-demo.css. NOVA es inventada: ilustra el proceso, no a un
 * cliente.
 */
import { Conector, DemoCaja, Entra, v } from "./demo-base";

const ESCENAS = ["Estrategia", "Identidad", "Implementación"];

/** El signo de NOVA: una estrella de cuatro puntas dentro de un aro. */
function Marca({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={`hh-br-signo ${className}`} aria-hidden="true">
      <circle cx="50" cy="50" r="40" className="hh-br-signo-aro" />
      <path d="M50 16C53 41 59 47 84 50 59 53 53 59 50 84 47 59 41 53 16 50 41 47 47 41 50 16Z" className="hh-br-signo-estrella" />
    </svg>
  );
}

function Cabecera({ kicker, titulo }: { kicker: string; titulo: string }) {
  return (
    <Entra t={0.2} className="hh-br-cab">
      <small>{kicker}</small>
      <b>{titulo}</b>
    </Entra>
  );
}

function Estrategia() {
  const competencia = [
    [24, 30], [36, 66], [18, 76], [58, 72], [44, 40], [30, 52],
  ];
  return (
    <>
      <Cabecera kicker="01 · Estrategia" titulo="¿Dónde puede ganar tu marca?" />
      <div className="hh-br-mapa">
        <span className="hh-br-eje is-x" style={v({ "--t": 0.5 })} />
        <span className="hh-br-eje is-y" style={v({ "--t": 0.5 })} />
        <Entra t={0.8} as="span" className="hh-br-rot is-arriba">Premium</Entra>
        <Entra t={0.8} as="span" className="hh-br-rot is-abajo">Accesible</Entra>
        <Entra t={0.8} as="span" className="hh-br-rot is-izq">Clásica</Entra>
        <Entra t={0.8} as="span" className="hh-br-rot is-der">Disruptiva</Entra>
        {competencia.map(([x, y], i) => (
          <span key={i} className="hh-br-pop hh-br-rival" style={v({ "--t": 1.1 + i * 0.18, left: `${x}%`, top: `${y}%` })} />
        ))}
        <Entra t={2.3} as="span" className="hh-br-leyenda"><span>Competencia</span></Entra>
        <span className="hh-br-aro" style={v({ "--t": 3.6 })} />
        <span className="hh-br-viaje hh-br-tu" style={v({ "--t": 2.6 })}>
          <i />
          <b>Tu marca</b>
        </span>
        <Entra t={4.1} as="span" className="hh-br-territorio"><span>Territorio propio</span></Entra>
      </div>
      <div className="hh-br-pills">
        <Entra t={4.5} as="span">Auditoría</Entra>
        <Entra t={4.8} as="span">Posicionamiento</Entra>
        <Entra t={5.1} as="span">Propósito</Entra>
      </div>
      <Entra t={5.5} className="hh-br-cita"><span>“Hacer simple lo que hoy es complicado.”</span></Entra>
    </>
  );
}

function Identidad() {
  /* La retícula de construcción: aros, cuadrado, diagonales y ejes. Cada
     trazo se dibuja en su segundo; el signo nace de esa geometría. */
  const trazos = [
    { d: "M50 10a40 40 0 1 1 0 80a40 40 0 1 1 0-80", t: 0.3 },
    { d: "M50 25a25 25 0 1 1 0 50a25 25 0 1 1 0-50", t: 0.55 },
    { d: "M16 16H84V84H16Z", t: 0.8 },
    { d: "M16 16L84 84M84 16L16 84", t: 1.05 },
    { d: "M50 4V96M4 50H96", t: 1.25 },
  ];
  const paleta = [
    { c: "#00e5ff", n: "#00E5FF" },
    { c: "#0b1b3a", n: "#0B1B3A" },
    { c: "#ff6b5b", n: "#FF6B5B" },
    { c: "#f4efe6", n: "#F4EFE6" },
  ];
  return (
    <>
      <Cabecera kicker="02 · Identidad" titulo="De la idea a un sistema" />
      <div className="hh-br-taller">
        <svg viewBox="0 0 100 100" className="hh-br-reticula" aria-hidden="true">
          {trazos.map((tr) => <path key={tr.d} d={tr.d} pathLength={1} className="hh-br-trazo" style={v({ "--t": tr.t })} />)}
        </svg>
        <span className="hh-br-marca" style={v({ "--t": 1.8 })}><Marca className="is-gira" /></span>
      </div>
      <div className="hh-br-nombre">
        {"NOVA".split("").map((l, i) => (
          <Entra key={l} t={2.3 + i * 0.15} as="span">{l}</Entra>
        ))}
      </div>
      <Entra t={2.95} className="hh-br-lema"><span>Claridad que se nota</span></Entra>
      <div className="hh-br-paleta">
        {paleta.map((p, i) => (
          <span key={p.n} className="hh-br-pop" style={v({ "--t": 3.3 + i * 0.18 })}>
            <i style={{ background: p.c }} />
            <small>{p.n}</small>
          </span>
        ))}
      </div>
      <Entra t={4.2} className="hh-br-ficha hh-br-tipo">
        <b>Aa</b>
        <div><small>Display</small><span>Orbitron</span><small>Texto</small><span>Rubik</span></div>
      </Entra>
      <Entra t={4.7} className="hh-br-ficha hh-br-voz">
        <small>Tono de voz</small>
        <div>
          <Entra t={4.95} as="span">Cercana</Entra>
          <Entra t={5.15} as="span">Segura</Entra>
          <Entra t={5.35} as="span">Clara</Entra>
        </div>
      </Entra>
    </>
  );
}

function Implementacion() {
  return (
    <>
      <Cabecera kicker="03 · Implementación" titulo="Una marca en cada punto de contacto" />
      <div className="hh-br-piezas">
        <span className="hh-br-pop hh-br-pieza" style={v({ "--t": 0.6 })}>
          <span className="hh-br-caja-pack"><i /><Marca /></span>
          <small>Packaging</small>
        </span>
        <span className="hh-br-pop hh-br-pieza" style={v({ "--t": 1.1 })}>
          <span className="hh-br-post"><Marca /><b>@nova</b></span>
          <small>Redes</small>
        </span>
        <span className="hh-br-pop hh-br-pieza" style={v({ "--t": 1.6 })}>
          <span className="hh-br-web"><i /><Marca /><em /><em /></span>
          <small>Web</small>
        </span>
        <span className="hh-br-pop hh-br-pieza" style={v({ "--t": 2.1 })}>
          <span className="hh-br-tarjeta"><Marca /><em /><em /></span>
          <small>Papelería</small>
        </span>
        <span className="hh-br-pop hh-br-pieza" style={v({ "--t": 2.6 })}>
          <span className="hh-br-cartel"><Marca /><b>NOVA</b></span>
          <small>Señalética</small>
        </span>
        <span className="hh-br-pop hh-br-pieza" style={v({ "--t": 3.1 })}>
          <span className="hh-br-manual"><Marca /><b>Manual de marca</b></span>
          <small>Manual</small>
        </span>
      </div>
      <div className="hh-br-consistencia">
        <div className="hh-app-par"><small>Consistencia</small><Entra t={4.6} as="span" className="hh-br-cien">100 %</Entra></div>
        <div className="hh-app-progreso"><i /></div>
      </div>
      <Entra t={5.1} className="hh-br-cita"><span>Un manual para que tu equipo la aplique sin depender de nadie.</span></Entra>
    </>
  );
}

export default function BrandDemo({ href }: { href: string }) {
  return (
    <DemoCaja href={href} escenas={ESCENAS} className="hh-br">
      <div className="hh-br-mesa">
        <div className="hh-br-barra"><i /><i /><i /><span>Sistema de marca · NOVA</span></div>
        <div className="hh-br-pant">
          <div className="hh-app-esc" style={v({ "--e": 0 })}><Estrategia /></div>
          <div className="hh-app-esc" style={v({ "--e": 1 })}><Identidad /></div>
          <div className="hh-app-esc" style={v({ "--e": 2 })}><Implementacion /></div>
        </div>
        <div className="hh-app-cons" style={v({ "--e": 0 })}>
          <Conector lado="izq" y={30} t={0.8} label="Audiencia" valor="Insights" envia />
          <Conector lado="izq" y={50} t={1.4} label="Competencia" valor="Mapa" envia />
          <Conector lado="der" y={29} t={3.9} label="Posicionamiento" valor="Territorio" />
        </div>
        <div className="hh-app-cons" style={v({ "--e": 1 })}>
          <Conector lado="izq" y={34} t={0.5} label="Geometría" valor="Retícula" envia />
          <Conector lado="der" y={22} t={2.4} label="Naming" valor="NOVA" />
          <Conector lado="der" y={38} t={3.4} label="Paleta" valor="4 colores" />
          <Conector lado="izq" y={66} t={4.3} label="Tipografía" valor="Aa" envia />
          <Conector lado="der" y={66} t={4.9} label="Tono de voz" valor="Cercana" />
        </div>
        <div className="hh-app-cons" style={v({ "--e": 2 })}>
          <Conector lado="izq" y={31} t={0.8} label="Físico" valor="Packaging" envia />
          <Conector lado="der" y={31} t={1.7} label="Digital" valor="Web y redes" />
          <Conector lado="izq" y={55} t={2.7} label="Espacio" valor="Señalética" envia />
          <Conector lado="der" y={55} t={3.3} label="Tu equipo" valor="Manual" />
        </div>
      </div>
    </DemoCaja>
  );
}
