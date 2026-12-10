/**
 * Acceso a las ventas de entradas en Supabase (ver scripts/entradas.sql).
 *
 * Mismo criterio que app/lib/cesion/db.ts: PostgREST por fetch, con la clave
 * secreta. Solo servidor: nunca se importa desde un componente cliente.
 */

import { PLANES, type PlanId, type Stock } from "./planes";

const URL_BASE = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export type EstadoVenta = "aprobada" | "excedente" | "devuelta";

export type Venta = {
  payment_id: string;
  token: string;
  plan: PlanId;
  cantidad: number;
  monto: number;
  estado: EstadoVenta;
  email: string | null;
  nombre: string | null;
  ingresos: number;
  ultimo_ingreso: string | null;
  mail_enviado_en: string | null;
  creado_en: string;
};

function headers(): Record<string, string> {
  if (!URL_BASE || !SERVICE_KEY) {
    throw new Error("Faltan SUPABASE_URL y/o SUPABASE_SERVICE_ROLE_KEY en el entorno.");
  }
  const h: Record<string, string> = { apikey: SERVICE_KEY, "Content-Type": "application/json" };
  if (SERVICE_KEY.startsWith("eyJ")) h.Authorization = `Bearer ${SERVICE_KEY}`;
  return h;
}

async function pedir<T>(ruta: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${URL_BASE}/rest/v1/${ruta}`, {
    ...init,
    headers: { ...headers(), ...(init.headers as Record<string, string>) },
    cache: "no-store",
  });
  if (!res.ok) {
    const detalle = await res.text().catch(() => "");
    throw new Error(`PostgREST ${ruta.split("?")[0]} ${res.status}: ${detalle.slice(0, 500)}`);
  }
  const texto = await res.text();
  return (texto ? JSON.parse(texto) : null) as T;
}

function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  return pedir<T>(`rpc/${fn}`, { method: "POST", body: JSON.stringify(args) });
}

/** Cupo y disponibles de cada plan. */
export async function leerStock(): Promise<Stock> {
  const filas = await pedir<{ plan: string; vendidas: number }[]>("entradas_vendidas?select=plan,vendidas");
  const vendidas = new Map(filas.map((f) => [f.plan, f.vendidas]));

  return Object.fromEntries(
    PLANES.map((p) => [
      p.id,
      { cupo: p.cupo, disponibles: Math.max(0, p.cupo - (vendidas.get(p.id) ?? 0)) },
    ])
  ) as Stock;
}

/** Registra un pago aprobado. Si ya estaba, devuelve la fila existente. */
export async function registrarVenta(v: {
  paymentId: string;
  token: string;
  plan: PlanId;
  cantidad: number;
  cupo: number;
  monto: number;
  email: string | null;
  nombre: string | null;
}): Promise<Venta> {
  const filas = await rpc<Venta[]>("entradas_registrar_venta", {
    p_payment_id: v.paymentId,
    p_token: v.token,
    p_plan: v.plan,
    p_cantidad: v.cantidad,
    p_cupo: v.cupo,
    p_monto: v.monto,
    p_email: v.email,
    p_nombre: v.nombre,
  });
  return filas[0];
}

export function anularVenta(paymentId: string): Promise<void> {
  return rpc<void>("entradas_anular_venta", { p_payment_id: paymentId });
}

export async function marcarMailEnviado(paymentId: string): Promise<void> {
  await pedir(`entradas_ventas?payment_id=eq.${encodeURIComponent(paymentId)}`, {
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ mail_enviado_en: new Date().toISOString() }),
  });
}

export async function ventaPorToken(token: string): Promise<Venta | null> {
  const filas = await pedir<Venta[]>(`entradas_ventas?token=eq.${encodeURIComponent(token)}&select=*`);
  return filas[0] ?? null;
}

/** Todas las ventas, la más nueva primero: la lista de control. */
export function listarVentas(): Promise<Venta[]> {
  return pedir<Venta[]>("entradas_ventas?select=*&order=creado_en.desc&limit=1000");
}

/** Hace pasar a `personas`. null si el QR no alcanza (o no vale). */
export async function registrarIngreso(token: string, personas: number): Promise<Venta | null> {
  const filas = await rpc<Venta[]>("entradas_registrar_ingreso", { p_token: token, p_personas: personas });
  return filas[0] ?? null;
}
