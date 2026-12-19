import { Conector, Entra, Pasos } from "../../src/home/demo-base";
import type { TerceraEscena } from "../../src/home/app-demo";

/**
 * La tercera escena del celular de GROW DIGITAL en /diseno-web: un sistema de
 * reservas. Pasa por cuatro rubros del catálogo (reservas.ts), elige un
 * horario libre, confirma la reserva y cobra la seña; los conectores muestran
 * por dónde entra (web, WhatsApp) y adónde sale (canales, pagos).
 *
 * Mismo ciclo que las otras dos escenas (demo-base.tsx): `t` es el segundo en
 * que entra cada pieza. Los datos son de muestra: ilustran un sistema.
 */

const HORARIOS = ["19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00", "22:30"];
const OCUPADOS = new Set(["19:00", "20:00", "21:30", "22:00"]);
const ELEGIDO = "20:30";

function Pantalla() {
  return (
    <>
      <div className="hh-app-cab">
        <span className="hh-app-logo hh-rv-logo">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6h14v14H5V6Zm0 4h14M9 3v5m6-5v5" /></svg>
        </span>
        <b>Reservas</b>
        <span className="hh-app-online">En línea</span>
      </div>

      <div className="hh-app-card hh-rv-rubro">
        <small>Rubro</small>
        <Pasos className="hh-rv-rubro-t" valores={["Hotelería", "Turismo", "Gastronomía", "Salud"]} t={0.3} cada={1.4} />
        <div className="hh-app-fila-sec">
          <Pasos valores={["Booking Engine", "Tour Booking", "Table Manager", "Turnos médicos"]} t={0.3} cada={1.4} />
          <span>Online</span>
        </div>
      </div>

      <div className="hh-app-card hh-rv-cal">
        <small>Disponibilidad · Sáb 14</small>
        <div className="hh-rv-slots">
          {HORARIOS.map((h) => (
            <span key={h} className={OCUPADOS.has(h) ? "is-ocupado" : undefined}>
              {h}
              {h === ELEGIDO && <Entra as="span" t={2.4} className="hh-rv-elegido">{h}</Entra>}
            </span>
          ))}
        </div>
      </div>

      <div className="hh-app-card hh-rv-ok">
        <div className="hh-app-par">
          <b>Reserva #3082</b>
          <Pasos className="hh-app-tag" valores={["Pendiente", "Confirmada"]} t={0.6} cada={3.6} />
        </div>
        <div className="hh-app-par"><span>Sáb 14 · 20:30</span><span>4 personas</span></div>
        <Entra t={4.8} className="hh-app-cita">Seña cobrada</Entra>
      </div>

      <div className="hh-app-kpis hh-rv-kpis">
        <div className="hh-app-card"><small>Ocupación</small><Pasos valores={["82 %", "87 %"]} t={0.6} cada={3.6} /></div>
        <div className="hh-app-card"><small>Canales</small><b>6</b></div>
      </div>

      <div className="hh-app-input hh-rv-canales">
        <span>Web · WhatsApp · Redes · Teléfono</span>
      </div>
    </>
  );
}

export const RESERVAS: TerceraEscena = {
  etiqueta: "Reservas",
  pantalla: <Pantalla />,
  conectores: (
    <>
      <Conector lado="izq" y={17} t={0.5} label="Web" valor="Reserva" envia />
      <Conector lado="der" y={29} t={3} label="Canales" valor="Airbnb" />
      <Conector lado="izq" y={34} t={1.6} label="WhatsApp" valor="Turno" envia />
      <Conector lado="der" y={52} t={4.9} label="Pagos" valor="Seña" />
    </>
  ),
};
