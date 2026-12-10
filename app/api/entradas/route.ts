/**
 * GET  → cuántas entradas quedan de cada plan (lo consulta la página).
 * POST → { plan, cantidad, nombre, email } crea el pago y devuelve la URL de Mercado Pago.
 *
 * El chequeo de cupo de acá es para no mandar a pagar a nadie si ya no hay:
 * el que manda es el del webhook, que corre con candado en la base.
 */

import { NextRequest, NextResponse } from "next/server";
import { getPlan, MAX_POR_COMPRA } from "@/app/lib/entradas/planes";
import { leerStock } from "@/app/lib/entradas/db";
import { crearPago } from "@/app/lib/entradas/mercadopago";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const SIN_CACHE = { "Cache-Control": "no-store" };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function GET() {
  try {
    return NextResponse.json({ ok: true, stock: await leerStock() }, { headers: SIN_CACHE });
  } catch (e) {
    console.error("[entradas] stock:", e);
    return NextResponse.json({ ok: false }, { status: 503, headers: SIN_CACHE });
  }
}

function error(mensaje: string, status = 400) {
  return NextResponse.json({ ok: false, error: mensaje }, { status, headers: SIN_CACHE });
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return error("Pedido inválido.");
  }

  const plan = getPlan(body.plan);
  if (!plan) return error("Ese plan no existe.");
  if (plan.precio === null) return error("La venta de este plan todavía no abrió.", 409);

  const cantidad = Number(body.cantidad);
  if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > MAX_POR_COMPRA) {
    return error(`Podés comprar de 1 a ${MAX_POR_COMPRA} entradas por vez.`);
  }

  const nombre = typeof body.nombre === "string" ? body.nombre.trim().replace(/[<>]/g, "").slice(0, 120) : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 160) : "";
  if (nombre.length < 3) return error("Falta tu nombre y apellido.");
  if (!EMAIL.test(email)) return error("Revisá el mail: ahí te llega la entrada.");

  try {
    const stock = await leerStock();
    const quedan = stock[plan.id].disponibles;
    if (quedan === 0) return error(`${plan.nombre}: agotadas.`, 409);
    if (cantidad > quedan) {
      return error(`De ${plan.nombre} ${quedan === 1 ? "queda 1" : `quedan ${quedan}`}.`, 409);
    }

    return NextResponse.json({ ok: true, url: await crearPago(plan, cantidad, { nombre, email }) }, { headers: SIN_CACHE });
  } catch (e) {
    console.error("[entradas] pago:", e);
    return error("No pudimos iniciar el pago. Probá de nuevo en un momento.", 502);
  }
}
