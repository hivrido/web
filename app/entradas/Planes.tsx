"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { MAX_POR_COMPRA, PLANES, type Plan, type Stock } from "../lib/entradas/planes";
import FondoPlan from "./FondoPlan";

/** Cada cuánto se refresca el contador mientras la página está abierta. */
const REFRESCO_MS = 20_000;

const pesos = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

const AVISOS = {
  ok: "¡Listo! Tu pago está aprobado. En unos minutos te llega el pase con el QR por mail (mirá también en spam).",
  pendiente: "Tu pago quedó pendiente. Cuando Mercado Pago lo apruebe, te llega el pase con el QR por mail.",
  error: "El pago no se completó. No se te cobró nada: podés intentarlo de nuevo.",
} as const;

type Resultado = keyof typeof AVISOS;

/* La vuelta de Mercado Pago trae ?resultado=… La página es estática, así que
   se lee en el navegador; en el servidor no hay aviso. */
const sinSuscripcion = () => () => {};
function leerResultado(): Resultado | null {
  const r = new URLSearchParams(location.search).get("resultado");
  return r === "ok" || r === "pendiente" || r === "error" ? r : null;
}

type Comprador = { nombre: string; email: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Planes() {
  const resultado = useSyncExternalStore(sinSuscripcion, leerResultado, () => null);
  /* undefined: todavía no llegó; null: la base no respondió. */
  const [stock, setStock] = useState<Stock | null | undefined>(undefined);
  /* Compartido entre tarjetas: si la persona cambia de plan, no lo vuelve a escribir. */
  const [comprador, setComprador] = useState<Comprador>({ nombre: "", email: "" });

  useEffect(() => {
    let vivo = true;
    const refrescar = async () => {
      if (document.hidden) return;
      try {
        const r = await fetch("/api/entradas/", { cache: "no-store" });
        const data = (await r.json()) as { ok: boolean; stock?: Stock };
        if (vivo) setStock((prev) => (data.ok && data.stock ? data.stock : (prev ?? null)));
      } catch {
        if (vivo) setStock((prev) => prev ?? null);
      }
    };
    refrescar();
    const t = setInterval(refrescar, REFRESCO_MS);
    document.addEventListener("visibilitychange", refrescar);
    return () => {
      vivo = false;
      clearInterval(t);
      document.removeEventListener("visibilitychange", refrescar);
    };
  }, []);

  return (
    <>
      {resultado && (
        <p className={`ent-aviso ent-aviso--${resultado}`} role="status">
          {AVISOS[resultado]}
        </p>
      )}
      <div className="ent-planes">
        {PLANES.map((plan, i) => (
          <TarjetaPlan
            key={plan.id}
            plan={plan}
            orden={i}
            disponibles={stock === undefined ? undefined : stock ? stock[plan.id].disponibles : null}
            comprador={comprador}
            setComprador={setComprador}
          />
        ))}
      </div>
    </>
  );
}

/**
 * Giro 3D hacia el cursor, como el afiche de la home (Afiche3D.tsx). Escribe
 * variables CSS directo en el elemento: mover el mouse no re-renderiza nada.
 * Solo con mouse y sin movimiento reducido; con el formulario abierto queda
 * quieto, para no escribir sobre una tarjeta que se mueve.
 */
function useGiro<T extends HTMLElement>(quieto: boolean) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || quieto) return;
    if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mover = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--gy", `${(x - 0.5) * 10}deg`);
      el.style.setProperty("--gx", `${-(y - 0.5) * 8}deg`);
      el.style.setProperty("--mx", `${x * 100}%`);
      el.style.setProperty("--my", `${y * 100}%`);
      /* Sin unidad, de -0,5 a 0,5: el botón las usa para flotar en paralaje. */
      el.style.setProperty("--px", (x - 0.5).toFixed(3));
      el.style.setProperty("--py", (y - 0.5).toFixed(3));
    };
    const salir = () =>
      ["--gy", "--gx", "--mx", "--my", "--px", "--py"].forEach((v) => el.style.removeProperty(v));
    el.addEventListener("pointermove", mover);
    el.addEventListener("pointerleave", salir);
    return () => {
      salir();
      el.removeEventListener("pointermove", mover);
      el.removeEventListener("pointerleave", salir);
    };
  }, [quieto]);
  return ref;
}

/**
 * Destello desde el punto donde se toca el botón de compra, y un pulso
 * háptico corto en el teléfono: en el navegador de Instagram el :active casi
 * no se ve, y sin respuesta la gente toca dos veces.
 */
function destello(e: React.PointerEvent<HTMLButtonElement>) {
  const b = e.currentTarget;
  if (b.disabled) return;
  const r = b.getBoundingClientRect();
  b.style.setProperty("--tx", `${e.clientX - r.left}px`);
  b.style.setProperty("--ty", `${e.clientY - r.top}px`);
  b.classList.remove("es-toque");
  void b.offsetWidth; // reinicia la animación si se toca de nuevo
  b.classList.add("es-toque");
  if (e.pointerType === "touch") navigator.vibrate?.(12);
}

/** Cuánto espera "Comprar" antes de abrir el formulario: lo justo para ver el golpe. */
const PAUSA_GOLPE_MS = 380;
const CHISPAS = 22;

/**
 * El clic de compra: el botón da un golpe seco y se enciende, y desde su
 * centro salen un fogonazo, dos ondas con la forma de la pieza y una lluvia
 * de chispas del metal del plan. La capa se cuelga de la tarjeta y no del
 * botón, porque "Comprar" se desmonta al abrir el formulario; se borra sola.
 * Con movimiento reducido solo queda la vibración.
 */
function estallido(b: HTMLButtonElement) {
  navigator.vibrate?.([18, 40, 28]);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const tarjeta = b.closest<HTMLElement>(".ent-plan");
  if (!tarjeta) return;

  b.classList.remove("es-golpe");
  void b.offsetWidth;
  b.classList.add("es-golpe");
  /* Fuera al terminar: si queda, el halo no vuelve a respirar. */
  setTimeout(() => b.classList.remove("es-golpe"), 700);

  const rb = b.getBoundingClientRect();
  const rt = tarjeta.getBoundingClientRect();
  const capa = document.createElement("span");
  capa.className = "ent-estallido";
  capa.setAttribute("aria-hidden", "true");
  capa.style.left = `${rb.left - rt.left + rb.width / 2}px`;
  capa.style.top = `${rb.top - rt.top + rb.height / 2}px`;
  capa.style.setProperty("--w", `${rb.width}px`);
  capa.style.setProperty("--h", `${rb.height}px`);

  const piezas = ['<span class="ent-fogonazo"></span>', '<span class="ent-onda"></span>', '<span class="ent-onda"></span>'];
  const colores = ["var(--metal)", "var(--metal-claro)", "#fff"];
  for (let i = 0; i < CHISPAS; i++) {
    const angulo = (360 / CHISPAS) * i + (Math.random() - 0.5) * 14;
    const distancia = 70 + Math.random() * 110;
    const tam = 2.5 + Math.random() * 3.5;
    const tiempo = 0.55 + Math.random() * 0.45;
    piezas.push(
      `<span class="ent-chispa" style="--a:${angulo.toFixed(1)}deg;--d:${distancia.toFixed(0)}px;--s:${tam.toFixed(1)}px;--t:${tiempo.toFixed(2)}s;--c:${colores[i % 3]}"></span>`
    );
  }
  capa.innerHTML = piezas.join("");
  tarjeta.appendChild(capa);
  setTimeout(() => capa.remove(), 1200);
}

function TarjetaPlan({
  plan,
  orden,
  disponibles,
  comprador,
  setComprador,
}: {
  plan: Plan;
  orden: number;
  /** undefined: cargando; null: sin dato. */
  disponibles: number | null | undefined;
  comprador: Comprador;
  setComprador: (c: Comprador) => void;
}) {
  const [cantidad, setCantidad] = useState(1);
  const [datos, setDatos] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const giro = useGiro<HTMLElement>(datos);

  const conDato = typeof disponibles === "number";
  const agotado = disponibles === 0;
  const tope = Math.min(MAX_POR_COMPRA, conDato ? disponibles : 0);
  const cant = Math.min(cantidad, Math.max(1, tope));
  const vendido = conDato ? (plan.cupo - disponibles) / plan.cupo : 0;
  const sePuedeComprar = plan.precio !== null && conDato && !agotado;
  const ultimas = conDato && disponibles > 0 && disponibles <= Math.max(5, plan.cupo * 0.1);

  async function comprar(e: React.FormEvent) {
    e.preventDefault();
    if (comprador.nombre.trim().length < 3) return setError("Falta tu nombre y apellido.");
    if (!EMAIL.test(comprador.email.trim())) return setError("Revisá el mail: ahí te llega el pase.");
    const boton = e.currentTarget.querySelector<HTMLButtonElement>(".ent-comprar");
    if (boton) estallido(boton);
    setEnviando(true);
    setError(null);
    try {
      const r = await fetch("/api/entradas/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: plan.id, cantidad: cant, ...comprador }),
      });
      const data = (await r.json()) as { ok: boolean; url?: string; error?: string };
      if (data.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      setError(data.error ?? "No pudimos iniciar el pago.");
    } catch {
      setError("Sin conexión. Probá de nuevo.");
    }
    setEnviando(false);
  }

  return (
    <article
      ref={giro}
      className={`ent-plan ent-plan--${plan.id} relieve luz-borde${agotado ? " es-agotado" : ""}${ultimas ? " es-ultimas" : ""}`}
      style={{ "--i": orden, "--luz-delay": `${-orden * 1.2}s` } as React.CSSProperties}
    >
      <FondoPlan id={plan.id} />
      <span className="ent-plan-reflejo" aria-hidden="true" />

      <header className="ent-plan-cabeza">
        <span className="ent-plan-n">{String(orden + 1).padStart(2, "0")}</span>
        <h2 className="ent-plan-nombre">{plan.nombre}</h2>
        <p className="ent-plan-acceso">{plan.acceso}</p>
      </header>

      <p className="ent-plan-precio">
        {plan.precio === null ? "Precio a confirmar" : pesos.format(plan.precio)}
      </p>

      <div className="ent-cupo" aria-live="polite">
        <div className="ent-cupo-barra" aria-hidden="true">
          <span style={{ transform: `scaleX(${1 - vendido})` }} />
        </div>
        <p className="ent-cupo-texto">
          {disponibles === undefined ? (
            <span className="ent-cargando">Consultando cupo…</span>
          ) : !conDato ? (
            `Cupo de ${plan.cupo}`
          ) : agotado ? (
            "Sin lugares"
          ) : (
            <>
              Quedan <strong>{disponibles}</strong> de {plan.cupo}
              {ultimas && <span className="ent-ultimas">Últimas</span>}
            </>
          )}
        </p>
      </div>

      {agotado ? (
        <p className="ent-agotado">Agotadas</p>
      ) : datos ? (
        <form className="ent-datos" onSubmit={comprar} noValidate>
          <label>
            <span>Nombre y apellido</span>
            <input
              type="text"
              autoComplete="name"
              value={comprador.nombre}
              onChange={(e) => setComprador({ ...comprador, nombre: e.target.value })}
              required
            />
          </label>
          <label>
            <span>Mail · ahí te llega el pase con el QR</span>
            <input
              type="email"
              autoComplete="email"
              inputMode="email"
              value={comprador.email}
              onChange={(e) => setComprador({ ...comprador, email: e.target.value })}
              required
            />
          </label>
          <div className="ent-compra">
            <button type="button" className="ent-volver" onClick={() => setDatos(false)} disabled={enviando}>
              Volver
            </button>
            <button
              type="submit"
              className="ent-comprar"
              disabled={!sePuedeComprar || enviando}
              aria-busy={enviando}
              onPointerDown={destello}
            >
              <span className="ent-comprar-cara">
                <span className="ent-comprar-aro" />
                {enviando ? (
                  "Abriendo Mercado Pago…"
                ) : (
                  <>
                    Pagar {pesos.format((plan.precio ?? 0) * cant)}
                    <span className="ent-comprar-flecha" aria-hidden="true">→</span>
                  </>
                )}
              </span>
            </button>
          </div>
        </form>
      ) : (
        <div className="ent-compra">
          <div className="ent-cantidad" role="group" aria-label={`Cantidad de pases ${plan.nombre}`}>
            <button type="button" onClick={() => setCantidad(cant - 1)} disabled={!sePuedeComprar || cant <= 1} aria-label="Una menos">
              −
            </button>
            <output>{cant}</output>
            <button type="button" onClick={() => setCantidad(cant + 1)} disabled={!sePuedeComprar || cant >= tope} aria-label="Una más">
              +
            </button>
          </div>
          <button
            type="button"
            className="ent-comprar"
            onPointerDown={destello}
            onClick={(e) => {
              setError(null);
              estallido(e.currentTarget);
              setTimeout(() => setDatos(true), PAUSA_GOLPE_MS);
            }}
            disabled={!sePuedeComprar}
          >
            <span className="ent-comprar-cara">
                <span className="ent-comprar-aro" />
              {plan.precio === null || disponibles === null ? (
                "Próximamente"
              ) : (
                <>
                  Comprar · {pesos.format(plan.precio * cant)}
                  <span className="ent-comprar-flecha" aria-hidden="true">→</span>
                </>
              )}
            </span>
          </button>
        </div>
      )}

      {error && <p className="ent-error" role="alert">{error}</p>}
    </article>
  );
}
