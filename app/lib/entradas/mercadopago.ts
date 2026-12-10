/**
 * Mercado Pago — Checkout Pro por API.
 *
 * Por fetch y sin SDK, como Supabase: son tres llamadas. Solo servidor: el
 * access token cobra en nombre de la cuenta.
 */

import type { Plan } from "./planes";

const API = "https://api.mercadopago.com";
export const SITIO = process.env.SITE_URL || "https://hivrido.com";

/** Minutos que vive un link de pago: acota los pagos que llegan tarde. */
const VIGENCIA_MINUTOS = 30;

function headers(idempotencia?: string): Record<string, string> {
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!token) throw new Error("Falta MERCADOPAGO_ACCESS_TOKEN en el entorno.");
  const h: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
  if (idempotencia) h["X-Idempotency-Key"] = idempotencia;
  return h;
}

/* La referencia viaja con el pago y vuelve en el webhook: es lo que dice qué
   plan y cuántas entradas se compraron. "plan:cantidad:uuid". */
export function armarReferencia(plan: Plan, cantidad: number): string {
  return `${plan.id}:${cantidad}:${crypto.randomUUID()}`;
}

export function leerReferencia(ref: unknown): { plan: string; cantidad: number } | null {
  if (typeof ref !== "string") return null;
  const [plan, cant] = ref.split(":");
  const cantidad = Number(cant);
  if (!plan || !Number.isInteger(cantidad) || cantidad < 1) return null;
  return { plan, cantidad };
}

export type Comprador = { nombre: string; email: string };

/** Crea el pago y devuelve la URL de Mercado Pago a la que va el comprador. */
export async function crearPago(plan: Plan, cantidad: number, comprador: Comprador): Promise<string> {
  if (plan.precio === null) throw new Error(`El plan ${plan.id} no tiene precio.`);

  const referencia = armarReferencia(plan, cantidad);
  const ahora = new Date();
  const vence = new Date(ahora.getTime() + VIGENCIA_MINUTOS * 60_000);
  const volver = (r: string) => `${SITIO}/entradas/?resultado=${r}`;

  const res = await fetch(`${API}/checkout/preferences`, {
    method: "POST",
    headers: headers(referencia),
    body: JSON.stringify({
      items: [
        {
          id: plan.id,
          title: `Pase RYTMOS ${plan.nombre} — ${plan.acceso}`,
          quantity: cantidad,
          unit_price: plan.precio,
          currency_id: "ARS",
        },
      ],
      external_reference: referencia,
      /* Adónde va la entrada. Mercado Pago lo devuelve tal cual en el pago:
         el mail de la cuenta que paga puede no ser el de quien va. */
      metadata: { comprador_nombre: comprador.nombre, comprador_email: comprador.email },
      back_urls: { success: volver("ok"), pending: volver("pendiente"), failure: volver("error") },
      auto_return: "approved",
      notification_url: `${SITIO}/api/entradas/webhook/?source_news=webhooks`,
      statement_descriptor: "HIVRIDO",
      expires: true,
      expiration_date_from: ahora.toISOString(),
      expiration_date_to: vence.toISOString(),
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const detalle = await res.text().catch(() => "");
    throw new Error(`Mercado Pago preferencia ${res.status}: ${detalle.slice(0, 500)}`);
  }
  const pref = (await res.json()) as { init_point: string };
  return pref.init_point;
}

export type Pago = {
  id: number;
  status: string;
  external_reference: string | null;
  transaction_amount: number;
  currency_id: string;
  metadata?: { comprador_nombre?: string; comprador_email?: string };
  payer?: { email?: string | null; first_name?: string | null; last_name?: string | null };
};

/** El pago tal como lo tiene Mercado Pago: la única versión que vale. */
export async function leerPago(id: string): Promise<Pago> {
  const res = await fetch(`${API}/v1/payments/${encodeURIComponent(id)}`, {
    headers: headers(),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Mercado Pago pago ${id} ${res.status}`);
  return (await res.json()) as Pago;
}

/** Devolución total. La clave de idempotencia evita devolver dos veces. */
export async function devolverPago(id: string): Promise<void> {
  const res = await fetch(`${API}/v1/payments/${encodeURIComponent(id)}/refunds`, {
    method: "POST",
    headers: headers(`devolucion-${id}`),
    body: "{}",
    cache: "no-store",
  });
  if (!res.ok) {
    const detalle = await res.text().catch(() => "");
    throw new Error(`Mercado Pago devolución ${id} ${res.status}: ${detalle.slice(0, 300)}`);
  }
}
