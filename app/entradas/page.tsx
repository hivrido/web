import type { Metadata, Viewport } from "next";
import RytmosHeader from "../components/rytmos/RytmosHeader";
import { Pie } from "../components/rytmos/RytmosHome";
import Hive from "../components/immersive/Hive";
import { playFonts } from "../components/play/fonts";
import { PUERTAS } from "../lib/mapa";
import { EVENTO, PLANES, VENTA_LISTA } from "../lib/entradas/planes";
import Planes from "./Planes";
import TituloGlitch from "./TituloGlitch";
import "../components/play/play.css";
import "../components/rytmos/rytmos.css";
import "../components/ui/relieve.css";
import "./entradas.css";

/**
 * Venta de los Pases RYTMOS: tres planes con cupo, cobrados por Mercado Pago.
 *
 * Vestida como la home (sistema de PLAY + RYTMOS): el mismo header y cajón de
 * menú, el mismo pie, la colmena 3D de fondo. La página es estática —sale
 * del CDN, sin pasar por el servidor ni por la base— y el contador lo
 * completa el navegador contra /api/entradas (Planes.tsx).
 */

export const viewport: Viewport = { themeColor: "#0a0a0b" };

const DESCRIPCION = `Pases RYTMOS ${PLANES.map((p) => `${p.nombre} (${p.acceso})`).join(", ")}. Cupos limitados. Pagá con Mercado Pago.`;
const TITULO = EVENTO.nombre ? `Pases RYTMOS — ${EVENTO.nombre} | Hivrido` : "Pases RYTMOS | Hivrido";

export const metadata: Metadata = {
  title: TITULO,
  description: DESCRIPCION,
  alternates: { canonical: "/entradas/" },
  robots: VENTA_LISTA ? undefined : { index: false, follow: false },
  openGraph: {
    title: TITULO,
    description: DESCRIPCION,
    url: "https://hivrido.com/entradas/",
    siteName: "Hivrido",
    locale: "es_AR",
    type: "website",
  },
};

export default function EntradasPage() {
  const menu = PUERTAS.filter((p) => p.href).map((p) => ({ label: p.label, href: p.href! }));
  const detalle = [EVENTO.fecha, EVENTO.lugar].filter(Boolean).join(" · ");

  return (
    <div className={`mp-app hp ry ent ${playFonts}`}>
      <RytmosHeader anclas={[]} menu={menu} nombre="Pases RYTMOS" />

      <main className="ry-main">
        <section className="ent-hero" aria-labelledby="ent-titulo">
          {/* El mismo escenario del hero de la home: colmena 3D (WebGL que
              arranca cuando el navegador queda libre), aurora y conos de luz. */}
          <div className="ry-hero-bg" aria-hidden="true">
            <div className="ry-stage">
              <span className="ry-aurora" />
              <Hive className="ry-hero-hive" />
              <span className="ry-beam is-a" />
              <span className="ry-beam is-b" />
            </div>
          </div>
          <div className="ent-hero-shade" aria-hidden="true" />

          <div className="ent-hero-in">
            <p className="hp-kicker ent-in" style={{ "--d": 0 } as React.CSSProperties}>
              <span className="hp-kicker-dot" />
              Hivrido presenta
            </p>
            <TituloGlitch id="ent-titulo" texto="Pases RYTMOS" />
            {detalle && (
              <p className="ent-detalle ent-in" style={{ "--d": 2 } as React.CSSProperties}>{detalle}</p>
            )}
            <p className="ent-bajada ent-in" style={{ "--d": 2 } as React.CSSProperties}>
              Tres planes, cupos contados.
              <span className="ent-bajada-golpe">Cuando se terminan, se terminan.</span>
            </p>
          </div>
        </section>

        <section className="ent-sec" aria-label="Planes">
          <Planes />
          <p className="ent-legal">
            El pago se procesa en Mercado Pago. Apenas se aprueba, te llega por mail el pase
            con un QR: mostralo en la puerta. Si compraste varios, el mismo QR vale para todos.
          </p>
        </section>
      </main>

      <Pie />
    </div>
  );
}
