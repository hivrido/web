import { RUBROS, RUTA } from "./lib/oferta";
import type { MetadataRoute } from "next";
import { ARTISTAS } from "./lib/artistas";
import { WITH_PAGE } from "./lib/catalog";
import { PORTADA } from "./lib/portada";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://hivrido.com";

  const entries: MetadataRoute.Sitemap = [
    {
      /* La raíz: el anillo (o la portada que diga app/lib/portada.ts). */
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    /* El catálogo de PLAY, cuando la raíz no es el catálogo: cambia con cada
       estreno. Con la portada "play" su canónica es la raíz y no se declara. */
    ...(PORTADA !== "play"
      ? [{ url: `${baseUrl}/play`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.95 }]
      : []),
    /* /web no va: es el mismo anillo que la raíz y declara / como canónica. */
    {
      /* El casting de RYTMOS terminó (13/12/2026): la página queda como
         cierre y agradecimiento, ya no es de lo más buscado del sitio. */
      url: `${baseUrl}/casting`,
      lastModified: new Date("2026-12-13"),
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      /* ORIGEN, el campamento para artistas: convocatoria en armado. */
      url: `${baseUrl}/origen`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/estudio`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/diseno-web`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    /* Agentes Hivrido en los dos idiomas, con una página por rubro: salen de
       app/lib/oferta.ts, así que un rubro nuevo entra solo. */
    ...[RUTA.es, RUTA.en].flatMap((base) => [
      { url: `${baseUrl}${base}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.9 },
      ...RUBROS.map((r) => ({
        url: `${baseUrl}${base}/${r.slug}`,
        lastModified: new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
    ]),
    {
      url: `${baseUrl}/colmena-agentes`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/branding`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/publicidad`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/equipo`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    /* Roster y una entrada por artista. Las fichas van altas a propósito: son
       la URL que el artista pega en su bio y la que tiene que ganar cuando
       alguien busca su nombre, que hoy no devuelve nada propio. */
    {
      url: `${baseUrl}/artistas`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...ARTISTAS.map((a) => ({
      url: `${baseUrl}/artistas/${a.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    /* Las fichas, RYTMOS incluida: entra sola cuando deja de ser provisoria. */
    ...WITH_PAGE.filter((t) => !t.isPlaceholder).map((t) => ({
      url: `${baseUrl}${t.href}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    {
      url: `${baseUrl}/orbital`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/okupas`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  /* Con `trailingSlash: true` la URL sin barra es un redirect: el sitemap
     tiene que declarar la canónica, la que termina en barra. */
  return entries.map((e) => ({ ...e, url: e.url.replace(/\/?$/, "/") }));
}
