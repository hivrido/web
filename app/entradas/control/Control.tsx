"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { PLANES, getPlan } from "../../lib/entradas/planes";

/* Espejo de Venta (lib/entradas/db.ts), que es de servidor. */
type Venta = {
  payment_id: string;
  token: string;
  plan: string;
  cantidad: number;
  monto: number;
  estado: "aprobada" | "excedente" | "devuelta";
  email: string | null;
  nombre: string | null;
  ingresos: number;
  ultimo_ingreso: string | null;
  mail_enviado_en: string | null;
  creado_en: string;
};

const CLAVE_LS = "hv-entradas-control";

const hora = (iso: string) =>
  new Date(iso).toLocaleString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

const sinSuscripcion = () => () => {};

function leerClave(): string {
  try {
    return localStorage.getItem(CLAVE_LS) ?? "";
  } catch {
    return "";
  }
}

export default function Control({ token }: { token: string | null }) {
  /* La clave vive en el celular del staff. En el servidor no existe (null):
     la pantalla se arma recién en el navegador. `elegida` pisa a la guardada
     al entrar o salir. */
  const guardada = useSyncExternalStore(sinSuscripcion, leerClave, () => null);
  const [elegida, setClave] = useState<string | null>(null);
  const clave = elegida ?? guardada;

  const salir = useCallback(() => {
    try {
      localStorage.removeItem(CLAVE_LS);
    } catch {}
    setClave("");
  }, []);

  if (clave === null) return <main className="ctl" />;
  if (!clave) return <Ingreso alEntrar={setClave} esQr={!!token} />;

  return (
    <main className="ctl">
      <header className="ctl-barra">
        <a href="/entradas/control/" className="ctl-marca">Hivrido · Control</a>
        <button type="button" className="ctl-link" onClick={salir}>Salir</button>
      </header>
      {token ? (
        <Validar token={token} clave={clave} alRechazo={salir} />
      ) : (
        <Lista clave={clave} alRechazo={salir} />
      )}
    </main>
  );
}

/* ── Clave ───────────────────────────────────────────────────────────── */

function Ingreso({ alEntrar, esQr }: { alEntrar: (c: string) => void; esQr: boolean }) {
  const [valor, setValor] = useState("");
  const [error, setError] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/entradas/control/?t=-", { headers: { "x-control-clave": valor } });
    if (r.status === 401) return setError(true);
    try {
      localStorage.setItem(CLAVE_LS, valor);
    } catch {}
    alEntrar(valor);
  }

  return (
    <main className="ctl ctl--centro">
      {esQr && (
        <p className="ctl-aviso">
          Esta es una entrada de Hivrido. Presentá el QR en la puerta: lo valida el staff.
        </p>
      )}
      <form className="ctl-clave" onSubmit={entrar}>
        <h1>Control de entradas</h1>
        <label>
          <span>Clave del staff</span>
          <input type="password" value={valor} onChange={(e) => setValor(e.target.value)} autoComplete="current-password" />
        </label>
        {error && <p className="ctl-error">Clave incorrecta.</p>}
        <button type="submit" className="ctl-boton">Entrar</button>
      </form>
    </main>
  );
}

async function api(clave: string, query = "", init: RequestInit = {}) {
  const r = await fetch(`/api/entradas/control/${query}`, {
    ...init,
    headers: { "x-control-clave": clave, "Content-Type": "application/json" },
    cache: "no-store",
  });
  return { status: r.status, data: await r.json().catch(() => ({})) };
}

/* ── Validar un QR ───────────────────────────────────────────────────── */

function Validar({ token, clave, alRechazo }: { token: string; clave: string; alRechazo: () => void }) {
  const [venta, setVenta] = useState<Venta | null | undefined>(undefined);
  const [personas, setPersonas] = useState(1);
  const [ocupado, setOcupado] = useState(false);
  const [recien, setRecien] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api(clave, `?t=${encodeURIComponent(token)}`).then(({ status, data }) => {
      if (status === 401) return alRechazo();
      if (!data.ok) return setError(data.error ?? "No se pudo consultar.");
      setVenta(data.venta);
      /* Por defecto pasan todos los que faltan: casi siempre llegan juntos. */
      if (data.venta) setPersonas(Math.max(1, data.venta.cantidad - data.venta.ingresos));
    });
  }, [token, clave, alRechazo]);

  async function hacerPasar() {
    setOcupado(true);
    setError(null);
    const { status, data } = await api(clave, "", { method: "POST", body: JSON.stringify({ t: token, personas }) });
    if (status === 401) return alRechazo();
    if (data.venta) setVenta(data.venta);
    if (data.ok) setRecien(personas);
    else setError(data.error ?? "No se pudo registrar.");
    setOcupado(false);
  }

  if (error && venta === undefined) return <section className="ctl-estado ctl-estado--mal"><h1>Error</h1><p>{error}</p></section>;
  if (venta === undefined) return <section className="ctl-estado"><p>Verificando…</p></section>;

  if (!venta || venta.estado !== "aprobada") {
    return (
      <section className="ctl-estado ctl-estado--mal">
        <h1>No válida</h1>
        <p>{!venta ? "Este QR no corresponde a ninguna entrada." : "El pago de esta entrada fue devuelto."}</p>
      </section>
    );
  }

  const plan = getPlan(venta.plan);
  const restan = venta.cantidad - venta.ingresos;

  return (
    <section className={`ctl-estado ${recien ? "ctl-estado--bien" : restan > 0 ? "ctl-estado--ok" : "ctl-estado--mal"}`}>
      <h1>{recien ? `Pasa${recien > 1 ? "n" : ""} ${recien}` : restan > 0 ? "Válida" : "Ya ingresó"}</h1>
      <p className={`ctl-plan ctl-plan--${venta.plan}`}>
        {plan ? `${plan.nombre} · ${plan.acceso}` : venta.plan}
      </p>
      <dl className="ctl-datos">
        <dt>Nombre</dt><dd>{venta.nombre ?? "—"}</dd>
        <dt>Entradas</dt><dd>{venta.cantidad}</dd>
        <dt>Ingresaron</dt><dd>{venta.ingresos} de {venta.cantidad}</dd>
        {venta.ultimo_ingreso && (<><dt>Último ingreso</dt><dd>{hora(venta.ultimo_ingreso)}</dd></>)}
        <dt>N.º de pago</dt><dd>{venta.payment_id}</dd>
      </dl>

      {restan > 0 && (
        <div className="ctl-pasar">
          {restan > 1 && (
            <div className="ctl-cantidad" role="group" aria-label="Personas que pasan">
              <button type="button" onClick={() => setPersonas(Math.max(1, personas - 1))} disabled={personas <= 1}>−</button>
              <output>{personas}</output>
              <button type="button" onClick={() => setPersonas(Math.min(restan, personas + 1))} disabled={personas >= restan}>+</button>
            </div>
          )}
          <button type="button" className="ctl-boton" onClick={hacerPasar} disabled={ocupado}>
            {ocupado ? "Registrando…" : `Registrar ingreso${personas > 1 ? ` de ${personas}` : ""}`}
          </button>
        </div>
      )}
      {error && <p className="ctl-error">{error}</p>}
      <p className="ctl-pista">Para el siguiente, escaneá su QR con la cámara.</p>
    </section>
  );
}

/* ── Lista de compradores ────────────────────────────────────────────── */

function Lista({ clave, alRechazo }: { clave: string; alRechazo: () => void }) {
  const [ventas, setVentas] = useState<Venta[] | null>(null);
  const [busca, setBusca] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);

  const cargar = useCallback(() => {
    api(clave).then(({ status, data }) => {
      if (status === 401) return alRechazo();
      if (data.ok) setVentas(data.ventas);
      else setAviso(data.error ?? "No se pudo cargar la lista.");
    });
  }, [clave, alRechazo]);

  useEffect(cargar, [cargar]);

  async function reenviar(v: Venta) {
    setAviso(`Enviando a ${v.email}…`);
    const { status, data } = await api(clave, "", { method: "POST", body: JSON.stringify({ t: v.token, reenviar: true }) });
    if (status === 401) return alRechazo();
    setAviso(data.ok ? `Entrada reenviada a ${v.email}.` : data.error ?? "No se pudo reenviar.");
    if (data.ok) cargar();
  }

  const filtradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    if (!ventas || !q) return ventas ?? [];
    return ventas.filter((v) =>
      [v.nombre, v.email, v.payment_id].some((c) => c?.toLowerCase().includes(q))
    );
  }, [ventas, busca]);

  if (!ventas) return <section className="ctl-estado"><p>{aviso ?? "Cargando…"}</p></section>;

  const aprobadas = ventas.filter((v) => v.estado === "aprobada");

  return (
    <section className="ctl-lista">
      <div className="ctl-resumen">
        {PLANES.map((p) => {
          const del = aprobadas.filter((v) => v.plan === p.id);
          const vendidas = del.reduce((n, v) => n + v.cantidad, 0);
          const adentro = del.reduce((n, v) => n + v.ingresos, 0);
          return (
            <div key={p.id} className={`ctl-plan-caja ctl-plan--${p.id}`}>
              <strong>{p.nombre}</strong>
              <span>{vendidas} / {p.cupo} vendidas</span>
              <span>{adentro} ingresaron</span>
            </div>
          );
        })}
      </div>

      <div className="ctl-herramientas">
        <input
          type="search"
          placeholder="Buscar por nombre, mail o n.º de pago"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <button type="button" className="ctl-link" onClick={cargar}>Actualizar</button>
      </div>
      {aviso && <p className="ctl-aviso">{aviso}</p>}

      <ul className="ctl-filas">
        {filtradas.map((v) => (
          <li key={v.payment_id} className={`ctl-fila${v.estado !== "aprobada" ? " es-anulada" : ""}`}>
            <div>
              <strong>{v.nombre ?? "Sin nombre"}</strong>
              <span>{v.email ?? "sin mail"}</span>
              <span>
                {getPlan(v.plan)?.nombre ?? v.plan} × {v.cantidad} · {hora(v.creado_en)} · pago {v.payment_id}
              </span>
            </div>
            <div className="ctl-fila-estado">
              {v.estado === "aprobada" ? (
                <>
                  <span className={v.ingresos >= v.cantidad ? "ctl-tag ctl-tag--adentro" : "ctl-tag"}>
                    {v.ingresos}/{v.cantidad} adentro
                  </span>
                  <span className={v.mail_enviado_en ? "ctl-tag" : "ctl-tag ctl-tag--alerta"}>
                    {v.mail_enviado_en ? "Mail enviado" : "Mail pendiente"}
                  </span>
                  <a className="ctl-link" href={`/entradas/control/?t=${v.token}`}>Ver</a>
                  {v.email && (
                    <button type="button" className="ctl-link" onClick={() => reenviar(v)}>Reenviar mail</button>
                  )}
                </>
              ) : (
                <span className="ctl-tag ctl-tag--alerta">{v.estado === "excedente" ? "Sin cupo · devuelta" : "Devuelta"}</span>
              )}
            </div>
          </li>
        ))}
        {filtradas.length === 0 && <li className="ctl-vacio">{busca ? "Nada coincide." : "Todavía no hay ventas."}</li>}
      </ul>
    </section>
  );
}
