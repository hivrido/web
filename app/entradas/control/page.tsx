import type { Metadata } from "next";
import Control from "./Control";
import "./control.css";

/**
 * Control de entradas para el staff. El QR de cada entrada abre esta página
 * con ?t=TOKEN; sin token, muestra la lista de compradores. Todo pide la
 * clave del staff, que queda guardada en el celular.
 *
 * Sin el shell del sitio (cargador, cursor, scroll suave) a propósito: se usa
 * en la puerta, con mala señal y apuro.
 */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Control de entradas | Hivrido",
  robots: { index: false, follow: false },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0a0a",
};

export default async function ControlPage({
  searchParams,
}: {
  searchParams: Promise<{ t?: string }>;
}) {
  const { t } = await searchParams;
  return <Control token={typeof t === "string" ? t : null} />;
}
