/**
 * La imagen del QR de una entrada, para el mail. Solo dibuja el token que
 * recibe: no consulta la base, así que no revela si una entrada existe.
 */

import { NextRequest } from "next/server";
import { qrPng, TOKEN_VALIDO } from "@/app/lib/entradas/qr";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("t") ?? "";
  if (!TOKEN_VALIDO.test(token)) return new Response("QR inválido", { status: 400 });

  const png = await qrPng(token);
  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      /* El QR de un token no cambia nunca. */
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}
