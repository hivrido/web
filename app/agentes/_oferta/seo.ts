/**
 * Metadatos y datos estructurados de las páginas de Agentes: title y
 * description por página e idioma, hreflang entre /agentes y /en/agents,
 * canonical, Open Graph y JSON-LD (Organization, Service con un Offer por
 * plan con su vigencia, FAQPage y las migas). Solo declara lo que la página
 * dice.
 */

import type { Metadata } from "next";
import { SITE, migas, organizacion } from "../../lib/schema";
import { FAQ, PLANES, PROMO, RUTA, T, promoVigente, type Lang, type Pregunta, type Rubro } from "../../lib/oferta";

const IMAGEN = { url: "/images/bg/hivrido-chrome.jpg", width: 1200, height: 670 };

export function metaOferta(lang: Lang, rubro?: Rubro): Metadata {
  const t = T[lang];
  const sufijo = rubro ? `/${rubro.slug}/` : "/";
  const ruta = `${RUTA[lang]}${sufijo}`;
  const title = rubro ? rubro.seo[lang] : t.seoTitulo;
  const description = rubro ? rubro.subtitulo[lang] : t.seoDescripcion;
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: ruta,
      languages: {
        es: `${RUTA.es}${sufijo}`,
        en: `${RUTA.en}${sufijo}`,
        "x-default": `${RUTA.es}${sufijo}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `${SITE}${ruta}`,
      siteName: "Hivrido",
      locale: lang === "es" ? "es_AR" : "en_US",
      alternateLocale: lang === "es" ? ["en_US"] : ["es_AR"],
      type: "website",
      images: [IMAGEN],
    },
  };
}

export function ldOferta(lang: Lang, rubro?: Rubro) {
  /* Con la promo cerrada, la página muestra el precio de lista: el schema también. */
  const promo = promoVigente();
  const t = T[lang];
  const ruta = `${SITE}${RUTA[lang]}${rubro ? `/${rubro.slug}/` : "/"}`;
  const preguntas: Pregunta[] = rubro ? [...rubro.faq, ...FAQ] : FAQ;
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizacion,
      migas([
        [lang === "es" ? "Inicio" : "Home", "/"],
        [lang === "es" ? "Agentes" : "Agents", `${RUTA[lang]}/`],
        ...(rubro ? [[rubro.nombre[lang], `${RUTA[lang]}/${rubro.slug}/`] as [string, string]] : []),
      ]),
      {
        "@type": "Service",
        name: rubro ? rubro.titulo[lang] : t.seoTitulo.replace(/ \| Hivrido$/, ""),
        serviceType: lang === "es" ? "Agentes de IA y equipo creativo" : "AI agents and creative team",
        description: rubro ? rubro.subtitulo[lang] : t.seoDescripcion,
        url: ruta,
        inLanguage: lang,
        provider: { "@id": organizacion["@id"] },
        offers: PLANES.map((p) => ({
          "@type": "Offer",
          name: `${p.nombre[lang]} · ${p.segmento[lang]}`,
          description: p.texto[lang],
          price: promo ? p.mes : p.lista,
          priceCurrency: "USD",
          // El precio de la promo de fundadores vale hasta su fecha de cierre.
          ...(promo ? { priceValidUntil: PROMO.hasta.slice(0, 10) } : {}),
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: promo ? p.mes : p.lista,
            priceCurrency: "USD",
            unitCode: "MON",
          },
          url: ruta,
        })),
      },
      {
        "@type": "FAQPage",
        inLanguage: lang,
        mainEntity: preguntas.map((q) => ({
          "@type": "Question",
          name: q.p[lang],
          acceptedAnswer: { "@type": "Answer", text: q.r[lang] },
        })),
      },
    ],
  };
}
