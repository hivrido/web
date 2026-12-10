/**
 * Webhook de Mercado Pago: acá se descuentan las entradas y sale el mail con
 * el QR.
 *
 * La notificación solo trae un id. Del cuerpo no se cree nada: el pago se
 * vuelve a pedir a Mercado Pago con nuestro token, así que una notificación
 * falsa no puede marcar nada como pagado.
 *
 * Si algo falla se responde 500 y Mercado Pago reintenta. Es seguro: la base
 * registra cada pago una sola vez, el mail se marca al salir y lleva clave de
 * idempotencia, y la devolución también.
 */

import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getPlan } from "@/app/lib/entradas/planes";
import { anularVenta, marcarMailEnviado, registrarVenta } from "@/app/lib/entradas/db";
import { devolverPago, leerPago, leerReferencia } from "@/app/lib/entradas/mercadopago";
import { enviarEntrada } from "@/app/lib/entradas/mail";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const ANULADOS = new Set(["refunded", "cancelled", "charged_back"]);

/** Acepta el formato webhook ({type, data.id}) y el IPN viejo (?topic&id). */
async function idDelPago(req: NextRequest): Promise<string | null> {
  const q = req.nextUrl.searchParams;
  let tipo = q.get("type") ?? q.get("topic");
  let id = q.get("data.id") ?? q.get("id");

  try {
    const body = (await req.json()) as { type?: string; data?: { id?: string | number } };
    tipo = body.type ?? tipo;
    if (body.data?.id != null) id = String(body.data.id);
  } catch {
    /* Sin cuerpo: alcanza con la query. */
  }

  return tipo === "payment" && id && /^\d+$/.test(id) ? id : null;
}

export async function POST(req: NextRequest) {
  const id = await idDelPago(req);
  /* Otros avisos (órdenes, contracargos sueltos): no hay nada que hacer. */
  if (!id) return NextResponse.json({ ok: true });

  try {
    const pago = await leerPago(id);

    if (ANULADOS.has(pago.status)) {
      await anularVenta(id);
      return NextResponse.json({ ok: true });
    }
    if (pago.status !== "approved") return NextResponse.json({ ok: true });

    const ref = leerReferencia(pago.external_reference);
    const plan = ref ? getPlan(ref.plan) : null;
    if (!ref || !plan || plan.precio === null) {
      /* Un pago aprobado en la cuenta que no salió de /entradas. */
      return NextResponse.json({ ok: true });
    }

    /* El monto tiene que ser el del plan: una preferencia armada a mano con
       otro precio no compra entradas. */
    const esperado = plan.precio * ref.cantidad;
    if (pago.currency_id !== "ARS" || pago.transaction_amount + 0.01 < esperado) {
      console.error(`[entradas] pago ${id}: monto ${pago.transaction_amount} ${pago.currency_id}, se esperaba ${esperado} ARS`);
      return NextResponse.json({ ok: true });
    }

    /* El mail y el nombre que la persona cargó en /entradas; si faltan, los
       de la cuenta de Mercado Pago. */
    const email = pago.metadata?.comprador_email || pago.payer?.email || null;
    const nombre =
      pago.metadata?.comprador_nombre ||
      [pago.payer?.first_name, pago.payer?.last_name].filter(Boolean).join(" ") ||
      null;

    const venta = await registrarVenta({
      paymentId: id,
      token: crypto.randomBytes(18).toString("base64url"),
      plan: plan.id,
      cantidad: ref.cantidad,
      cupo: plan.cupo,
      monto: pago.transaction_amount,
      email,
      nombre,
    });

    /* Pagó cuando el plan ya se había llenado: se le devuelve todo. */
    if (venta.estado === "excedente") await devolverPago(id);

    if (venta.estado === "aprobada" && !venta.mail_enviado_en && venta.email) {
      await enviarEntrada(venta);
      await marcarMailEnviado(id);
    }

    return NextResponse.json({ ok: true, estado: venta.estado });
  } catch (e) {
    console.error(`[entradas] webhook ${id}:`, e);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
