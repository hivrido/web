/**
 * Acceso a las ventas de entradas en Supabase (ver scripts/entradas.sql).
 *
 * Mismo criterio que app/lib/cesion/db.ts: PostgREST por fetch, con la clave
 * secreta. Solo servidor: nunca se importa desde un componente cliente.
 */

import { PLANES, type PlanId, type Stock } from "./planes";

const URL_BASE = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

function headers(): Record<string, string> {
  if (!URL_BASE || !SERVICE_KEY) {
    throw new Error("Faltan SUPABASE_URL y/o SUPABASE_SERVICE_ROLE_KEY en el entorno.");
  }
  const h: Record<string, string> = { apikey: SERVICE_KEY, "Content-Type": "application/json" };
  if (SERVICE_KEY.startsWith("eyJ")) h.Authorization = `Bearer ${SERVICE_KEY}`;
  return h;
}

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${URL_BASE}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(args),
    cache: "no-store",
  });
  if (!res.ok) {
    const detalle = await res.text().catch(() => "");
    throw new Error(`PostgREST ${fn} ${res.status}: ${detalle.slice(0, 500)}`);
  }
  const texto = await res.text();
  return (texto ? JSON.parse(texto) : null) as T;
}

/** Cupo y disponibles de cada plan. */
export async function leerStock(): Promise<Stock> {
  const res = await fetch(`${URL_BASE}/rest/v1/entradas_vendidas?select=plan,vendidas`, {
    headers: headers(),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`PostgREST entradas_vendidas ${res.status}`);

  const filas = (await res.json()) as { plan: string; vendidas: number }[];
  const vendidas = new Map(filas.map((f) => [f.plan, f.vendidas]));

  return Object.fromEntries(
    PLANES.map((p) => [
      p.id,
      { cupo: p.cupo, disponibles: Math.max(0, p.cupo - (vendidas.get(p.id) ?? 0)) },
    ])
  ) as Stock;
}

export type EstadoVenta = "aprobada" | "excedente" | "devuelta";

export function registrarVenta(v: {
  paymentId: string;
  plan: PlanId;
  cantidad: number;
  cupo: number;
  monto: number;
  email: string | null;
  nombre: string | null;
}): Promise<EstadoVenta> {
  return rpc<EstadoVenta>("entradas_registrar_venta", {
    p_payment_id: v.paymentId,
    p_plan: v.plan,
    p_cantidad: v.cantidad,
    p_cupo: v.cupo,
    p_monto: v.monto,
    p_email: v.email,
    p_nombre: v.nombre,
  });
}

export function anularVenta(paymentId: string): Promise<void> {
  return rpc<void>("entradas_anular_venta", { p_payment_id: paymentId });
}
