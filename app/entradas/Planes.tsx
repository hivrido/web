"use client";

import { useEffect, useState } from "react";
import { MAX_POR_COMPRA, PLANES, type Plan, type Stock } from "../lib/entradas/planes";

/** Cada cuánto se refresca el contador mientras la página está abierta. */
const REFRESCO_MS = 20_000;

const pesos = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

const AVISOS = {
  ok: "¡Listo! Tu pago está aprobado. El comprobante de Mercado Pago es tu entrada.",
  pendiente: "Tu pago quedó pendiente. Cuando Mercado Pago lo apruebe, la entrada es tuya.",
  error: "El pago no se completó. No se te cobró nada: podés intentarlo de nuevo.",
} as const;

export default function Planes({
  inicial,
  resultado,
}: {
  inicial: Stock | null;
  resultado: keyof typeof AVISOS | null;
}) {
  const [stock, setStock] = useState(inicial);

  useEffect(() => {
    let vivo = true;
    const refrescar = async () => {
      if (document.hidden) return;
      try {
        const r = await fetch("/api/entradas/", { cache: "no-store" });
        const data = (await r.json()) as { ok: boolean; stock?: Stock };
        if (vivo && data.ok && data.stock) setStock(data.stock);
      } catch {
        /* Se reintenta en el próximo ciclo. */
      }
    };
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
        {PLANES.map((plan) => (
          <TarjetaPlan
            key={plan.id}
            plan={plan}
            disponibles={stock ? stock[plan.id].disponibles : null}
          />
        ))}
      </div>
    </>
  );
}

function TarjetaPlan({ plan, disponibles }: { plan: Plan; disponibles: number | null }) {
  const [cantidad, setCantidad] = useState(1);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const agotado = disponibles === 0;
  const tope = Math.min(MAX_POR_COMPRA, disponibles ?? 0);
  const cant = Math.min(cantidad, Math.max(1, tope));
  const vendido = disponibles === null ? 0 : (plan.cupo - disponibles) / plan.cupo;
  const sePuedeComprar = plan.precio !== null && disponibles !== null && !agotado;

  async function comprar() {
    setEnviando(true);
    setError(null);
    try {
      const r = await fetch("/api/entradas/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: plan.id, cantidad: cant }),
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
    <article className={`ent-plan ent-plan--${plan.id}${agotado ? " es-agotado" : ""}`}>
      <div className="ent-plan-cabeza">
        <h2 className="ent-plan-nombre">{plan.nombre}</h2>
        <p className="ent-plan-acceso">{plan.acceso}</p>
      </div>

      <p className="ent-plan-precio">
        {plan.precio === null ? "Precio a confirmar" : pesos.format(plan.precio)}
      </p>

      <div className="ent-cupo" aria-live="polite">
        <div className="ent-cupo-barra" aria-hidden="true">
          <span style={{ transform: `scaleX(${1 - vendido})` }} />
        </div>
        <p className="ent-cupo-texto">
          {disponibles === null
            ? `Cupo de ${plan.cupo}`
            : agotado
              ? "Sin lugares"
              : `Quedan ${disponibles} de ${plan.cupo}`}
        </p>
      </div>

      {agotado ? (
        <p className="ent-agotado">Agotadas</p>
      ) : (
        <div className="ent-compra">
          <div className="ent-cantidad" role="group" aria-label={`Cantidad de entradas ${plan.nombre}`}>
            <button type="button" onClick={() => setCantidad(cant - 1)} disabled={!sePuedeComprar || cant <= 1} aria-label="Una menos">
              −
            </button>
            <output>{cant}</output>
            <button type="button" onClick={() => setCantidad(cant + 1)} disabled={!sePuedeComprar || cant >= tope} aria-label="Una más">
              +
            </button>
          </div>
          <button type="button" className="ent-comprar" onClick={comprar} disabled={!sePuedeComprar || enviando}>
            {enviando
              ? "Abriendo Mercado Pago…"
              : plan.precio === null
                ? "Próximamente"
                : `Comprar · ${pesos.format(plan.precio * cant)}`}
          </button>
        </div>
      )}

      {error && <p className="ent-error" role="alert">{error}</p>}
    </article>
  );
}
