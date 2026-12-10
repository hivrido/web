/**
 * Mail de confirmación con el QR, por Resend (resend.com), por fetch.
 *
 * El QR va dos veces: como imagen dentro del mail (servida por
 * /api/entradas/qr, porque Gmail no muestra imágenes en data: URI) y como
 * adjunto PNG, que se puede guardar y mostrar sin conexión en la puerta.
 */

import { EVENTO, getPlan } from "./planes";
import { SITIO } from "./mercadopago";
import { qrPng } from "./qr";
import type { Venta } from "./db";

const pesos = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

function escapar(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function html(v: Venta): string {
  const plan = getPlan(v.plan);
  const evento = EVENTO.nombre ? escapar(EVENTO.nombre) : "Hivrido";
  const detalle = [EVENTO.fecha, EVENTO.lugar].filter(Boolean).map((s) => escapar(s!)).join(" · ");
  const personas = v.cantidad === 1 ? "1 persona" : `${v.cantidad} personas`;
  const fila = (k: string, val: string) =>
    `<tr><td style="padding:6px 0;color:#9a9aa8;font-size:13px">${k}</td><td style="padding:6px 0;text-align:right;font-size:14px;color:#f5f5f5">${val}</td></tr>`;

  return `<!doctype html><html lang="es"><body style="margin:0;background:#0a0a0a;font-family:Arial,Helvetica,sans-serif;color:#f5f5f5">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0a"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#121212;border:1px solid #2a2a2a">
<tr><td style="height:3px;background:#7C3AED"></td></tr>
<tr><td style="padding:32px 28px 8px;text-align:center">
<p style="margin:0;font-size:11px;letter-spacing:4px;color:#E8C97A;text-transform:uppercase">Entrada confirmada</p>
<h1 style="margin:12px 0 4px;font-size:26px;letter-spacing:1px;text-transform:uppercase">${evento}</h1>
${detalle ? `<p style="margin:0;color:#c8c8d0;font-size:14px">${detalle}</p>` : ""}
</td></tr>
<tr><td style="padding:24px 28px;text-align:center">
<img src="${SITIO}/api/entradas/qr/?t=${v.token}" width="240" height="240" alt="Código QR de tu entrada" style="display:block;margin:0 auto;border:8px solid #ffffff;background:#ffffff">
<p style="margin:16px 0 0;font-size:14px;color:#f5f5f5">Mostrá este QR en la puerta. Vale para <strong>${personas}</strong>.</p>
</td></tr>
<tr><td style="padding:0 28px 28px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #2a2a2a">
${fila("Plan", plan ? `${escapar(plan.nombre)} · ${escapar(plan.acceso)}` : escapar(v.plan))}
${fila("Entradas", String(v.cantidad))}
${v.nombre ? fila("A nombre de", escapar(v.nombre)) : ""}
${fila("Total pagado", pesos.format(v.monto))}
${fila("N.º de pago", escapar(v.payment_id))}
</table>
<p style="margin:20px 0 0;font-size:12px;line-height:1.5;color:#9a9aa8">El QR también va adjunto: guardalo en el celular por si en la puerta no hay señal. No lo compartas: el primero que lo presenta, entra.</p>
</td></tr>
</table></td></tr></table></body></html>`;
}

export async function enviarEntrada(v: Venta): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("Falta RESEND_API_KEY en el entorno.");
  if (!v.email) throw new Error(`La venta ${v.payment_id} no tiene mail.`);

  const de = process.env.ENTRADAS_MAIL_DE || "Hivrido <entradas@hivrido.com>";
  const png = await qrPng(v.token);

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      /* Si el webhook reintenta justo después de un envío, no sale dos veces. */
      "Idempotency-Key": `entrada-${v.payment_id}`,
    },
    body: JSON.stringify({
      from: de,
      to: [v.email],
      subject: `Tu entrada ${getPlan(v.plan)?.nombre ?? ""} — ${EVENTO.nombre ?? "Hivrido"}`.replace(/\s+/g, " "),
      html: html(v),
      attachments: [{ filename: `entrada-hivrido-${v.payment_id}.png`, content: png.toString("base64") }],
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const detalle = await res.text().catch(() => "");
    throw new Error(`Resend ${res.status}: ${detalle.slice(0, 300)}`);
  }
}
