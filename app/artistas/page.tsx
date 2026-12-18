import type { Metadata } from "next";
import type { CSSProperties } from "react";
import ClientShell from "../components/layout/ClientShell";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { ARTISTAS, estiloAcento } from "../lib/artistas";
import FondoVivo from "./FondoVivo";
import FichaViva from "./FichaViva";
import OrbitaRoster from "./OrbitaRoster";
import OficioIcono, { type Oficio } from "./OficioIcono";
import Revelar from "./Revelar";
import TelarTemporal from "../components/ui/TelarTemporal";
import PendulumWipe from "../components/ui/PendulumWipe";
import RevealText from "../components/ui/RevealText";
import { datosOrbita } from "./orbita";
import "./artistas.css";
import { whatsapp } from "../lib/contacto";

/**
 * Índice del roster.
 *
 * El índice no es una lista de nombres: existe para decir qué hace Hivrido
 * con una carrera, y los artistas son la prueba de que lo hace. Una ficha
 * suelta colgando de un menú es un favor personal; una sección con criterio
 * declarado es una unidad de negocio.
 *
 * El plantel es corto a propósito, así que el bloque final no disimula el
 * hueco —no repite tarjetas fantasma para llenar la grilla— sino que lo usa
 * de convocatoria.
 */

const WA =
  whatsapp("Hola Hivrido! Soy artista y quiero que representen mi carrera.");

/**
 * Qué pone Hivrido según el oficio.
 *
 * El índice decía que construimos "identidad, catálogo y una URL propia", que
 * es cierto y no alcanza: un músico lee eso y no sabe si le grabamos el tema.
 * Acá se declara la infraestructura, por disciplina y con nombre propio, que
 * es lo único que separa a una representación de una promesa.
 *
 * La lista cierra abierta a propósito: los oficios no son cuatro, y una
 * grilla que finge cubrirlos todos miente igual que una que deja gente afuera.
 */
/**
 * Las dos caras del péndulo que abre la página. Una o dos
 * palabras por frase: el corte se aprecia cuando el título es de afiche. Son
 * los oficios que el bloque de arriba declara; las listas no necesitan el
 * mismo largo porque cada cara rota por su cuenta.
 */
const PENDULO = {
  noche: ["Músicos", "Actores", "Creadores", "Streamers", "Bailarines", "Artistas\nvisuales"],
  luz: ["Cantantes", "Actrices", "Youtubers", "Humoristas", "Modelos", "¿Y vos?"],
};

/**
 * Las fotos que guardan las letras de «Roster de artistas»: una por letra,
 * catorce, alternando a los dos artistas que tienen material publicado. Son
 * las versiones chicas de la órbita (280×420): adentro de un trazo no se
 * necesita más, y solo se piden cuando alguien pasa el puntero.
 */
const FOTOS_ROSTER = [
  "amplax-post-1", "kareen-foto-1", "amplax-post-3", "kareen-foto-2",
  "amplax-post-4", "kareen-foto-4", "amplax-post-5", "kareen-foto-6",
  "amplax-post-7", "kareen-foto-7", "amplax-post-6-retrato", "kareen-foto-3-retrato",
  "amplax-post-2-retrato", "kareen-foto-7-retrato",
].map((f) => `/images/artistas/orbita/${f}.webp`);

const OFICIOS: { titulo: string; texto: string; tags: string[]; icono: Oficio }[] = [
  {
    titulo: "Músicos y cantantes",
    icono: "musica",
    texto:
      "Estudio de producción musical: preproducción, grabación, mezcla y máster. Y después lo que decide si el tema existe o no —que se escuche—: entra a las plataformas de streaming del momento con arte de tapa, visualizer y un lanzamiento armado detrás, no un archivo subido un martes.",
    tags: ["Estudio", "Mezcla y máster", "Distribución", "Lanzamiento"],
  },
  {
    titulo: "Actores y actrices",
    icono: "actuacion",
    texto:
      "Teatro, obras, series y películas. Te movemos donde se reparte el trabajo: castings, producciones propias y ajenas, y el material con el que te presentás —reel, book y ficha— hecho para que del otro lado digan que sí antes de terminar de verlo.",
    tags: ["Casting", "Teatro", "Series y cine", "Reel y book"],
  },
  {
    titulo: "Creadores y youtubers",
    icono: "viaje",
    texto:
      "Viajes y locaciones. Un canal se gasta filmando siempre en el mismo cuarto: producimos salidas, conseguimos los lugares y viajamos con equipo propio para que cada video tenga un escenario que tu audiencia todavía no vio.",
    tags: ["Locaciones", "Viajes", "Producción", "Cámara"],
  },
  {
    titulo: "Streamers",
    icono: "stream",
    texto:
      "Lo que haga falta. Setup, escena, arte de canal, overlays y los clips que convierten cuatro horas de directo en una semana de contenido. Un vivo no se puede parar a resolver problemas: los resolvemos antes de que salgas al aire.",
    tags: ["Setup", "Arte de canal", "Clips", "Soporte"],
  },
  {
    titulo: "Y lo que no esté en esta lista",
    icono: "medida",
    texto:
      "Bailarines, modelos, humoristas, artistas visuales. La lista no se cierra acá porque los oficios tampoco: si el tuyo no está, el criterio es el mismo de siempre —qué necesita para que lo que hacés se vea, se contrate y se pague—. Eso es lo que armamos.",
    tags: ["A medida"],
  },
];

export const metadata: Metadata = {
  title: "Artistas | Representación y desarrollo de carrera | Hivrido",
  description:
    "El roster de Hivrido: artistas a los que les construimos identidad, catálogo y presencia digital. Dirección creativa, producción audiovisual y crecimiento medible para una carrera.",
  keywords: [
    "representacion de artistas",
    "management artistico argentina",
    "desarrollo de carrera musical",
    "productora de artistas",
    "Hivrido artistas",
    /* Las disciplinas del bloque de oficios: desde que la página las cubre
       de verdad, son las palabras con las que cada uno se busca. */
    "representacion de musicos",
    "representacion de actores",
    "management de streamers",
    "productora para youtubers",
  ],
  alternates: { canonical: "/artistas/" },
  openGraph: {
    title: "Artistas | Hivrido",
    description:
      "Artistas a los que les construimos identidad, catálogo y presencia digital. Una carrera es un proyecto, no un feed.",
    url: "https://hivrido.com/artistas/",
    siteName: "Hivrido",
    locale: "es_AR",
    type: "website",
  },
};

export default function ArtistasPage() {
  return (
    <ClientShell preloader={false}>
      <Header base="/" logoDelay={300} />

      <main className="art-page">
        <FondoVivo />
        <Revelar />

        {/* La portada: el péndulo barre los oficios y de ahí para abajo va
            el resto —la tesis, los oficios en detalle y el roster—. */}
        <section className="art-pendulo">
          <PendulumWipe
            noche={PENDULO.noche}
            luz={PENDULO.luz}
            eyebrow="A quiénes representamos"
            tagline="Distintos oficios, la misma casa."
            label="A quiénes representamos: músicos, cantantes, actores, actrices, creadores, youtubers, streamers, bailarines, humoristas, modelos y artistas visuales."
            /* La pregunta del final es la convocatoria: el mismo WhatsApp que
               «Proponer tu proyecto», que es la vía por teclado. */
            enlaces={{ "¿Y vos?": WA }}
          />
        </section>

        <section className="art-index-hero">
          {/* Los hilos de luz detrás del título: el puntero los aparta */}
          <TelarTemporal />

          <div className="art-wrap">
            <p className="art-eyebrow">Roster · Hivrido</p>

            <h1 className="art-index-titulo">Una carrera no es un feed</h1>

            <p className="art-index-lead">
              Hay artistas con audiencia real y ninguna casa: miles de personas que
              los siguen y nada que encontrar cuando alguien los busca. Acá les
              construimos lo que falta —identidad, catálogo, dirección y una URL
              propia— para que lo que ya funciona se pueda mostrar, contratar y
              medir.
            </p>
          </div>

          {/* El roster en órbita alrededor de quien está al frente */}
          <OrbitaRoster datos={datosOrbita()} />
        </section>

        <section className="art-oficios-sec">
          <div className="art-wrap">
            <p className="art-eyebrow" data-rv="sube">Qué ponemos</p>
            <h2 className="art-h2" data-rv="titulo">Cada oficio pide otra cosa</h2>
            <p className="art-oficios-lead" data-rv="sube" style={{ "--rv-d": "160ms" } as CSSProperties}>
              Un músico no necesita lo mismo que una actriz, y una streamer no
              necesita lo mismo que ninguno de los dos. Por eso no hay un
              paquete: hay una estructura que se arma alrededor de lo que tu
              carrera necesita para crecer, y la ponemos nosotros.
            </p>

            <div className="art-oficios">
              {/* El marco entra al desplazar; la tarjeta de adentro se inclina
                  hacia el puntero. Van separados porque los dos mueven
                  `transform` y en un mismo elemento uno pisaría al otro. */}
              {OFICIOS.map((o, i) => (
                <article
                  className="art-oficio-marco"
                  key={o.titulo}
                  data-rv="carta"
                  style={{ "--rv-d": `${(i % 2) * 140}ms` } as CSSProperties}
                >
                  <div className="art-oficio" data-relieve>
                    {/* El fondo recorta lo que sobresale; la tarjeta no puede
                        llevar overflow:hidden porque aplanaría sus capas 3D. */}
                    <span className="art-oficio-fondo" aria-hidden>
                      <span className="art-oficio-visual">
                        <OficioIcono tipo={o.icono} />
                      </span>
                      <span className="art-oficio-luz" />
                      <span className="art-oficio-num">{String(i + 1).padStart(2, "0")}</span>
                    </span>
                    <h3 data-rv="titulo">{o.titulo}</h3>
                    <p>{o.texto}</p>
                    <span className="art-oficio-tags">
                      {o.tags.map((t, j) => (
                        <span key={t} style={{ "--i": j } as CSSProperties}>
                          {t}
                        </span>
                      ))}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>


        <section className="art-wrap art-roster-sec" aria-labelledby="roster-titulo">
          {/* El separador entre lo que ponemos y a quiénes: el título se arma
              letra por letra al llegar y cada letra guarda una foto del
              roster. */}
          <header className="art-rt">
            <RevealText
              id="roster-titulo"
              lineas={["Roster", "de Artistas"]}
              menores={["de"]}
              fotos={FOTOS_ROSTER}
              label="Roster de artistas"
            />
            <p className="art-rt-pista" aria-hidden="true">
              <span className="art-rt-mouse">Pasá el cursor por las letras</span>
              <span className="art-rt-dedo">Tocá una letra</span>
            </p>
          </header>

          <div className="art-roster">
            {ARTISTAS.map((a) => (
              <FichaViva
                key={a.slug}
                href={`/artistas/${a.slug}`}
                /* El acento propio del artista tiñe su fila del índice: dos
                   fichas seguidas no se leen como la misma plantilla. */
                style={estiloAcento(a)}
              >
                <span className="art-ficha-alias">{a.alias}</span>
                <h3 className="art-ficha-nombre" data-rv="titulo">{a.nombre}</h3>
                <p className="art-ficha-tagline">{a.tagline}</p>

                <div className="art-ficha-pie">
                  {/* Las disciplinas van en su propio contenedor: el separador
                      se dibuja entre ellas y no después de la última, que es
                      donde quedaba colgado cuando el botón era un hermano más. */}
                  <span className="art-ficha-tags">
                    {a.disciplinas.slice(0, 3).map((d) => (
                      <span key={d}>{d}</span>
                    ))}
                  </span>
                  <span className="art-ficha-ver" aria-hidden>
                    Ver ficha
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </FichaViva>
            ))}

            <div className="art-sumate" id="sumate" data-rv="carta">
              <h3 data-rv="titulo">El roster está abierto</h3>
              <p>
                Trabajamos con pocos artistas a la vez porque cada uno lleva
                dirección, producción y pauta propias. Si tenés una audiencia que
                ya responde y nada armado alrededor, es exactamente el caso que
                nos interesa.
              </p>
              <a
                className="art-link"
                href={WA}
                target="_blank"
                rel="noopener noreferrer"
              >
                Proponer tu proyecto
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </a>
            </div>
          </div>
        </section>

        <div style={{ height: "clamp(62px, 11vw, 120px)" }} />

        <Footer />
      </main>
    </ClientShell>
  );
}
