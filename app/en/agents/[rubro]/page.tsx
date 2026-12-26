import { notFound } from "next/navigation";
import ClientShell from "../../../components/layout/ClientShell";
import RecuperarCarga from "../../../components/layout/RecuperarCarga";
import Header from "../../../components/layout/Header";
import PieHivrido from "../../../components/layout/PieHivrido";
import { JsonLd } from "../../../lib/schema";
import { RUBROS, rubroPorSlug } from "../../../lib/oferta";
import { PaginaRubro } from "../../../agentes/_oferta/Oferta";
import { ldOferta, metaOferta } from "../../../agentes/_oferta/seo";
import "../../../agentes/_oferta/oferta.css";

/** One landing page per industry, in English, generated from the data. */
export const dynamicParams = false;
export const generateStaticParams = () => RUBROS.map((r) => ({ rubro: r.slug }));

type Props = { params: Promise<{ rubro: string }> };

export async function generateMetadata({ params }: Props) {
  const rubro = rubroPorSlug((await params).rubro);
  return rubro ? metaOferta("en", rubro) : {};
}

export default async function IndustryPage({ params }: Props) {
  const rubro = rubroPorSlug((await params).rubro);
  if (!rubro) notFound();
  return (
    <ClientShell preloader={false}>
      <RecuperarCarga />
      <JsonLd data={ldOferta("en", rubro)} />
      <Header base="/" logoDelay={300} conMail={false} />
      <main className="dw-page page-wrapper">
        <PaginaRubro lang="en" rubro={rubro} />
        <PieHivrido ruta={`/en/agents/${rubro.slug}/`} conMail={false} />
      </main>
    </ClientShell>
  );
}
