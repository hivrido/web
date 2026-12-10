/**
 * Clave del staff para /entradas/control. Una sola clave compartida, en
 * ENTRADAS_CONTROL_CLAVE: la puerta la usan pocas personas una noche, no
 * justifica usuarios. Tiene que ser larga: es lo único que separa la lista de
 * compradores del resto del mundo.
 */

import crypto from "crypto";
import type { NextRequest } from "next/server";

export function esStaff(req: NextRequest): boolean {
  const clave = process.env.ENTRADAS_CONTROL_CLAVE;
  const dada = req.headers.get("x-control-clave");
  if (!clave || clave.length < 12 || !dada) return false;

  /* Se comparan hashes para que la comparación dure lo mismo con cualquier
     largo y no filtre por tiempo cuántos caracteres coinciden. */
  const a = crypto.createHash("sha256").update(clave).digest();
  const b = crypto.createHash("sha256").update(dada).digest();
  return crypto.timingSafeEqual(a, b);
}
