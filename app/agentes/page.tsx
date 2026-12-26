import ClientShell from "../components/layout/ClientShell";
import RecuperarCarga from "../components/layout/RecuperarCarga";
import Header from "../components/layout/Header";
import PieHivrido from "../components/layout/PieHivrido";
import { JsonLd } from "../lib/schema";
import { PaginaOferta } from "./_oferta/Oferta";
import { ldOferta, metaOferta } from "./_oferta/seo";
import "./_oferta/oferta.css";

/** Agentes Hivrido, en español. La versión en inglés vive en /en/agents. */
export const metadata = metaOferta("es");

export default function AgentesPage() {
  return (
    <ClientShell preloader={false}>
      <RecuperarCarga />
      <JsonLd data={ldOferta("es")} />
      <Header base="/" logoDelay={300} conMail={false} />
      <main className="dw-page page-wrapper">
        <PaginaOferta lang="es" />
        <PieHivrido ruta="/agentes/" conMail={false} />
      </main>
    </ClientShell>
  );
}
