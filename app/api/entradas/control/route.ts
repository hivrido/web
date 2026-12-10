/**
 * Control de entradas para el staff. Todo pide la clave en el header
 * `x-control-clave` (ver app/lib/entradas/control.ts).
 *
 * GET  ?t=TOKEN               → la venta de ese QR.
 * GET  (sin t)                → todas las ventas, para la lista.
 * POST { t, personas }        → registra el ingreso de `personas` con ese QR.
 * POST { t, reenviar: true }  → vuelve a mandar el mail con la entrada.
 */

import { NextRequest, NextResponse } from "next/server";
import { esStaff } from "@/app/lib/entradas/control";
import { listarVentas, marcarMailEnviado, registrarIngreso, ventaPorToken } from "@/app/lib/entradas/db";
import { enviarEntrada } from "@/app/lib/entradas/mail";
import { TOKEN_VALIDO } from "@/app/lib/entradas/qr";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const SIN_CACHE = { "Cache-Control": "no-store" };

function responder(body: object, status = 200) {
  return NextResponse.json(body, { status, headers: SIN_CACHE });
}

const NO_AUTORIZADO = () => responder({ ok: false, error: "Clave incorrecta." }, 401);

export async function GET(req: NextRequest) {
  if (!esStaff(req)) return NO_AUTORIZADO();
  const t = req.nextUrl.searchParams.get("t");

  try {
    if (t === null) return responder({ ok: true, ventas: await listarVentas() });
    if (!TOKEN_VALIDO.test(t)) return responder({ ok: true, venta: null });
    return responder({ ok: true, venta: await ventaPorToken(t) });
  } catch (e) {
    console.error("[entradas] control GET:", e);
    return responder({ ok: false, error: "No se pudo consultar la base." }, 503);
  }
}

export async function POST(req: NextRequest) {
  if (!esStaff(req)) return NO_AUTORIZADO();

  let body: { t?: unknown; personas?: unknown; reenviar?: unknown };
  try {
    body = await req.json();
  } catch {
    return responder({ ok: false, error: "Pedido inválido." }, 400);
  }

  const t = typeof body.t === "string" && TOKEN_VALIDO.test(body.t) ? body.t : null;
  if (!t) return responder({ ok: false, error: "QR inválido." }, 400);

  try {
    if (body.reenviar === true) {
      const venta = await ventaPorToken(t);
      if (!venta || venta.estado !== "aprobada") return responder({ ok: false, error: "Esa entrada no es válida." }, 404);
      if (!venta.email) return responder({ ok: false, error: "La compra no tiene mail." }, 409);
      await enviarEntrada(venta);
      if (!venta.mail_enviado_en) await marcarMailEnviado(venta.payment_id);
      return responder({ ok: true, venta: await ventaPorToken(t) });
    }

    const personas = Number(body.personas);
    if (!Number.isInteger(personas) || personas < 1) {
      return responder({ ok: false, error: "Cantidad inválida." }, 400);
    }

    const venta = await registrarIngreso(t, personas);
    if (!venta) {
      /* No alcanzó: se devuelve cómo está, para que la pantalla diga por qué. */
      return responder({ ok: false, error: "No se pudo registrar el ingreso.", venta: await ventaPorToken(t) }, 409);
    }
    return responder({ ok: true, venta });
  } catch (e) {
    console.error("[entradas] control POST:", e);
    return responder({ ok: false, error: "Falló la operación. Probá de nuevo." }, 502);
  }
}
