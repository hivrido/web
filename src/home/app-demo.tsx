/**
 * La imagen de GROW DIGITAL: un celular que muestra, de a una, tres de las
 * cosas que desarrollamos —cobros, logística con geolocalización y un CRM con
 * agente IA— y conectores que dibujan por dónde circula la plata o el dato.
 *
 * Todo el movimiento es CSS (app-demo.css), en un ciclo de 21 s: 7 por
 * escena. Cada pieza lleva en `--t` el segundo en que entra dentro de su
 * escena y la escena lleva su número en `--e`; el retardo sale de los dos.
 * cliente.ts solo pausa el ciclo mientras la caja no se ve.
 *
 * Los montos y nombres son de muestra: ilustran un sistema, no a un cliente.
 */
import type { CSSProperties, ReactNode } from "react";

type Vars = CSSProperties & Record<`--${string}`, string | number>;
const v = (o: Record<string, string | number>) => o as Vars;

/** Entra en el segundo `t` de su escena y queda hasta que la escena se va. */
function Entra({ t, as: Tag = "div", className = "", children }: { t: number; as?: "div" | "span"; className?: string; children?: ReactNode }) {
  return <Tag className={`hh-app-in ${className}`} style={v({ "--t": t })}>{children}</Tag>;
}

/** Valores que se reemplazan uno a otro: el último queda. */
function Pasos({ valores, t, cada = 1.5, className = "" }: { valores: string[]; t: number; cada?: number; className?: string }) {
  return (
    <span className={`hh-app-pasos ${className}`}>
      {valores.map((val, i) => (
        <span
          key={val}
          className={i === valores.length - 1 ? "hh-app-in" : `hh-app-paso${cada > 2 ? " is-largo" : ""}`}
          style={v({ "--t": t + i * cada })}
        >
          {val}
        </span>
      ))}
    </span>
  );
}

/** Nodo externo unido al teléfono. `envia`: el brazo crece hacia el teléfono. */
function Conector({ lado, y, t, label, valor, envia = false }: { lado: "izq" | "der"; y: number; t: number; label: string; valor: string; envia?: boolean }) {
  return (
    <div className={`hh-app-con is-${lado}${envia ? " is-envia" : ""}`} style={v({ "--y": y, "--t": t })}>
      <span className="hh-app-chip">{label}</span>
      <span className="hh-app-brazo" />
      {/* Fuera del brazo: su animación de escala lo volvería el contenedor */}
      <span className="hh-app-monto">{valor}</span>
    </div>
  );
}

const ESCENAS = ["Pagos", "Geolocalización", "Automatización"];

function Cobros() {
  const filas = [
    { n: "#1007", m: "$ 35.000", t: -1 },
    { n: "#1008", m: "$ 43.000", t: 1.5 },
    { n: "#1009", m: "$ 28.000", t: 3 },
    { n: "#1010", m: "$ 9.000", t: 4.5 },
  ];
  return (
    <>
      <div className="hh-app-cab">
        <span className="hh-app-logo">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l-1 12H7L6 8Zm3 0a3 3 0 0 1 6 0" /></svg>
        </span>
        <b>Tu tienda</b>
        <span className="hh-app-avatar" />
      </div>
      <div className="hh-app-card hh-app-ventas">
        <small>Ventas de hoy</small>
        <div className="hh-app-total">
          <Pasos valores={["$ 350.000", "$ 393.000", "$ 421.000", "$ 430.000"]} t={0.5} />
          <svg viewBox="0 0 60 30" className="hh-app-spark" aria-hidden="true">
            <path pathLength={1} d="M1 24c6 0 8 4 13 4s6-6 11-6 5 4 9 4 5-9 10-9 4-8 8-8 4-6 7-7" />
          </svg>
        </div>
        <div className="hh-app-fila-sec"><span>En vivo</span><span>Ver informe</span></div>
      </div>
      <div className="hh-app-card hh-app-trans">
        <small>Transacciones</small>
        {filas.map((f) =>
          f.t < 0 ? (
            <div key={f.n} className="hh-app-tx"><i /><span>{f.n}</span><b>{f.m}</b></div>
          ) : (
            <Entra key={f.n} t={f.t} className="hh-app-tx"><i /><span>{f.n}</span><b>{f.m}</b></Entra>
          ),
        )}
      </div>
      <div className="hh-app-card hh-app-pago">
        <div className="hh-app-par"><small>Comisión</small><small>Cuenta</small></div>
        <div className="hh-app-par"><span>3 % por venta</span><span>●●●● 1234</span></div>
        <div className="hh-app-par"><small>Medios</small><span className="hh-app-tarjetas"><i /><i /><i /></span></div>
      </div>
    </>
  );
}

function Envio() {
  return (
    <>
      <svg viewBox="0 0 200 260" className="hh-app-mapa" aria-hidden="true">
        <g className="hh-app-manzanas">
          <rect x="-4" y="-4" width="58" height="34" rx="4" /><rect x="66" y="-4" width="74" height="34" rx="4" /><rect x="160" y="-4" width="50" height="34" rx="4" />
          <rect x="-4" y="42" width="54" height="46" rx="4" /><rect x="70" y="42" width="68" height="46" rx="4" /><rect x="162" y="56" width="44" height="32" rx="4" />
          <rect x="-4" y="112" width="44" height="46" rx="4" /><rect x="72" y="112" width="70" height="46" rx="4" /><rect x="162" y="112" width="44" height="74" rx="4" />
          <rect x="-4" y="182" width="32" height="44" rx="4" /><rect x="72" y="182" width="74" height="40" rx="4" />
          <rect x="-4" y="236" width="88" height="30" rx="4" /><rect x="100" y="236" width="104" height="30" rx="4" />
        </g>
        <path className="hh-app-ruta" pathLength={1} d="M150 40V100H60V170H40" />
        <g className="hh-app-pin is-local" transform="translate(150 40)"><circle r="9" /><path d="M-3-3h6v6h-6z" /></g>
        <g className="hh-app-pin is-casa" transform="translate(40 170)"><circle r="9" /><path d="M-4 1 0-3 4 1V4H-4Z" /></g>
        <g className="hh-app-auto"><circle className="hh-app-auto-halo" r="11" /><circle r="5.5" /></g>
      </svg>
      <div className="hh-app-etiqueta">Envíos en vivo</div>
      <div className="hh-app-cajon">
        <Pasos className="hh-app-estado" valores={["Preparando", "En camino", "A 3 minutos", "Entregado"]} t={0.4} cada={1.4} />
        <div className="hh-app-fila-sec"><span>Pedido #2041</span><span>Llega 21:45</span></div>
        <div className="hh-app-progreso"><i /></div>
        <Entra t={4.6} className="hh-app-recibo">
          <div className="hh-app-par"><span>Productos</span><span>$ 11.000</span></div>
          <div className="hh-app-par"><span>Envío</span><span>$ 2.000</span></div>
          <div className="hh-app-par"><span>Propina</span><span>$ 3.000</span></div>
          <div className="hh-app-par is-total"><b>Total</b><b>$ 16.000</b></div>
        </Entra>
      </div>
    </>
  );
}

function Crm() {
  return (
    <>
      <div className="hh-app-cab">
        <span className="hh-app-logo is-crm">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v10H9l-5 4V6Z" /></svg>
        </span>
        <b>Leads</b>
        <span className="hh-app-online">En línea</span>
      </div>
      <div className="hh-app-chat">
        <Entra t={0.6} className="hh-app-msj">Hola! Quiero cotizar una web para mi negocio</Entra>
        <div className="hh-app-escribe" style={v({ "--t": 1.5 })}><i /><i /><i /></div>
        <Entra t={2.4} className="hh-app-msj is-bot">¡Hola! Te ayudo ya mismo. ¿De qué rubro es tu negocio?</Entra>
      </div>
      <div className="hh-app-card hh-app-lead">
        <div className="hh-app-par">
          <b>Martina G.</b>
          <Pasos className="hh-app-tag" valores={["Nuevo", "Calificado"]} t={0.6} cada={3.6} />
        </div>
        <small>Web + tienda online · vía WhatsApp</small>
        <Entra t={4.9} className="hh-app-cita">Reunión agendada · Jue 10:00</Entra>
      </div>
      <div className="hh-app-kpis">
        <div className="hh-app-card"><small>Leads hoy</small><Pasos valores={["23", "24"]} t={0.6} cada={3.6} /></div>
        <div className="hh-app-card"><small>Respuesta</small><b>8 s</b></div>
      </div>
      <div className="hh-app-input">
        <span>Escribí un mensaje…</span>
        <i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12 20 4l-4 16-4-7-8-1Z" /></svg></i>
      </div>
    </>
  );
}

export default function AppDemo({ href }: { href: string }) {
  return (
    <div className="hh-app-caja" data-app>
      {/* Las pestañas van fuera del marco: arriba, sueltas, y no tapan la escena */}
      <ul className="hh-app-tabs" aria-hidden="true">
        {ESCENAS.map((e, i) => <li key={e} style={v({ "--e": i })}>{e}</li>)}
      </ul>
    <a href={href} className="hh-cap-media hh-app" tabIndex={-1} aria-hidden="true">
      <div className="hh-app-lienzo">
      <span className="hh-app-aros"><i /><i /><i /></span>
      <div className="hh-app-tel">
        <div className="hh-app-pant">
          <div className="hh-app-esc" style={v({ "--e": 0 })}><Cobros /></div>
          <div className="hh-app-esc is-mapa" style={v({ "--e": 1 })}><Envio /></div>
          <div className="hh-app-esc" style={v({ "--e": 2 })}><Crm /></div>
        </div>
        <div className="hh-app-cons" style={v({ "--e": 0 })}>
          <Conector lado="izq" y={44.4} t={1.2} label="Cliente" valor="$ 43.000" envia />
          <Conector lado="izq" y={50.4} t={2.7} label="Cliente" valor="$ 28.000" envia />
          <Conector lado="izq" y={56.4} t={4.2} label="Cliente" valor="$ 9.000" envia />
          <Conector lado="der" y={19.7} t={5.2} label="Tu negocio" valor="$ 430.000" />
        </div>
        <div className="hh-app-cons" style={v({ "--e": 1 })}>
          <Conector lado="izq" y={21} t={1.6} label="GPS" valor="Ubicación" envia />
          <Conector lado="izq" y={74} t={4.8} label="Cliente" valor="$ 16.000" envia />
          <Conector lado="der" y={64} t={5.3} label="Local" valor="$ 11.000" />
          <Conector lado="der" y={71} t={5.6} label="Repartidor" valor="$ 5.000" />
        </div>
        <div className="hh-app-cons" style={v({ "--e": 2 })}>
          <Conector lado="izq" y={14.6} t={0.3} label="WhatsApp" valor="Mensaje" envia />
          <Conector lado="der" y={24.6} t={2.2} label="Agente IA" valor="Responde" />
          <Conector lado="der" y={37.6} t={4.1} label="CRM" valor="Calificado" />
          <Conector lado="izq" y={46.2} t={4.8} label="Agenda" valor="Reunión" envia />
        </div>
      </div>
      </div>
    </a>
    </div>
  );
}
