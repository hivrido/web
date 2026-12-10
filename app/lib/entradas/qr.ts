/**
 * El QR de cada entrada. Lleva la URL de control con el token: escaneado con
 * la cámara del celular del staff abre la validación directo, sin app.
 */

import QRCode from "qrcode";
import { SITIO } from "./mercadopago";

export const TOKEN_VALIDO = /^[A-Za-z0-9_-]{16,64}$/;

export function urlControl(token: string): string {
  return `${SITIO}/entradas/control/?t=${token}`;
}

export function qrPng(token: string): Promise<Buffer> {
  return QRCode.toBuffer(urlControl(token), {
    type: "png",
    width: 480,
    margin: 2,
    errorCorrectionLevel: "M",
    color: { dark: "#0a0a0a", light: "#ffffff" },
  });
}
