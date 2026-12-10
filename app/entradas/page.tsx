import type { Metadata } from "next";
import ClientShell from "../components/layout/ClientShell";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import Planes from "./Planes";
import { EVENTO, PLANES, VENTA_LISTA, type Stock } from "../lib/entradas/planes";
import { leerStock } from "../lib/entradas/db";
import "./entradas.css";

/**
 * Venta de entradas: tres planes con cupo, cobrados por Mercado Pago.
 * El contador sale de la base en cada request (y la página lo refresca sola),
 * así que no se prerenderiza.
 */
export const dynamic = "force-dynamic";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0a0a",
};

const DESCRIPCION = `Entradas ${PLANES.map((p) => `${p.nombre} (${p.acceso})`).join(", ")}. Pagá con Mercado Pago.`;

export const metadata: Metadata = {
  title: EVENTO.nombre ? `Entradas — ${EVENTO.nombre} | Hivrido` : "Entradas | Hivrido",
  description: DESCRIPCION,
  alternates: { canonical: "/entradas/" },
  robots: VENTA_LISTA ? undefined : { index: false, follow: false },
  openGraph: {
    title: "Entradas | Hivrido",
    description: DESCRIPCION,
    url: "https://hivrido.com/entradas/",
    siteName: "Hivrido",
    locale: "es_AR",
    type: "website",
  },
};

type Resultado = "ok" | "pendiente" | "error";

export default async function EntradasPage({
  searchParams,
}: {
  searchParams: Promise<{ resultado?: string }>;
}) {
  const { resultado } = await searchParams;

  /* Si la base no responde, la página igual se ve: los planes quedan sin
     contador y sin botón hasta que el refresco del cliente lo consiga. */
  let stock: Stock | null = null;
  try {
    stock = await leerStock();
  } catch (e) {
    console.error("[entradas] stock en la página:", e);
  }

  const detalle = [EVENTO.fecha, EVENTO.lugar].filter(Boolean).join(" · ");

  return (
    <ClientShell>
      <Header base="/" logoDelay={300} />
      <main className="ent-page">
        <header className="ent-cabecera">
          <p className="ent-rotulo">Hivrido presenta</p>
          <h1 className="ent-titulo">{EVENTO.nombre ?? "Entradas"}</h1>
          {detalle && <p className="ent-detalle">{detalle}</p>}
          <p className="ent-bajada">Cupos limitados por plan. Cuando se terminan, se terminan.</p>
        </header>

        <Planes
          inicial={stock}
          resultado={(["ok", "pendiente", "error"] as const).includes(resultado as Resultado) ? (resultado as Resultado) : null}
        />

        <p className="ent-legal">
          El pago se procesa en Mercado Pago. Apenas se aprueba, te llega por mail la entrada
          con un QR: mostralo en la puerta. Si compraste varias, el mismo QR vale para todas.
        </p>
      </main>
      <Footer />
    </ClientShell>
  );
}
