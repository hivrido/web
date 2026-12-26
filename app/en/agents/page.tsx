import ClientShell from "../../components/layout/ClientShell";
import RecuperarCarga from "../../components/layout/RecuperarCarga";
import Header from "../../components/layout/Header";
import PieHivrido from "../../components/layout/PieHivrido";
import { JsonLd } from "../../lib/schema";
import { PaginaOferta } from "../../agentes/_oferta/Oferta";
import { ldOferta, metaOferta } from "../../agentes/_oferta/seo";
import "../../agentes/_oferta/oferta.css";

/** Hivrido Agents, in English. Same components and data as /agentes. */
export const metadata = metaOferta("en");

export default function AgentsPage() {
  return (
    <ClientShell preloader={false}>
      <RecuperarCarga />
      <JsonLd data={ldOferta("en")} />
      <Header base="/" logoDelay={300} conMail={false} />
      <main className="dw-page page-wrapper">
        <PaginaOferta lang="en" />
        <PieHivrido ruta="/en/agents/" conMail={false} />
      </main>
    </ClientShell>
  );
}
