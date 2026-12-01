import type { Metadata } from "next";
import { JsonLd, SITE, migas, organizacion } from "../lib/schema";
import HMark from "../components/immersive/HMark";
import Hive from "../components/immersive/Hive";
import ClientShell from "../components/layout/ClientShell";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import WebDesign, { type LandingContent } from "../components/sections/WebDesign";
import { whatsapp } from "../lib/contacto";

/**
 * Página del equipo.
 *
 * Monta el mismo recorrido que las otras landings, con dos vueltas de tuerca
 * que impone el tema: la grilla de "trabajos" —la única con imágenes— aloja a
 * la persona, porque una página de equipo sin cara no es una página de
 * equipo; y la lista con modal queda para las disciplinas que cubre. Sin
 * bloque de colmena.
 *
 * Desde el 01/12/2026 la grilla suma a Jaqueline Grisolia, socia de Hivrido
 * y fundadora de RYTMOS. La promesa sigue siendo la misma: una sola persona
 * a cargo de cada proyecto, sin cadena de proveedores en el medio.
 */

const WA = whatsapp("Hola Hivrido! Quiero hablar con el equipo.");

export const metadata: Metadata = {
  title: "Equipo | Lucas Ariel Manzano y Jaqueline Grisolia | Hivrido",
  description:
    "Hivrido lo dirigen Lucas Ariel Manzano, CEO e ingeniero en prompt, y Jaqueline Grisolia, directora artística, actriz y modelo. Dirección creativa, imagen e inteligencia artificial detrás de cada proyecto.",
  keywords: [
    "equipo hivrido",
    "Lucas Ariel Manzano",
    "Lucas Manzano",
    "ingeniero en prompt",
    "prompt engineer argentina",
    "dirección creativa",
    "Jaqueline Grisolia",
    "directora artística",
    "actriz y modelo",
  ],
  alternates: { canonical: "/equipo/" },
  openGraph: {
    title: "Equipo | Hivrido",
    description:
      "Lucas Ariel Manzano, CEO e ingeniero en prompt, y Jaqueline Grisolia, directora artística. Dirección creativa, imagen e IA en la misma casa.",
    url: "https://hivrido.com/equipo/",
    siteName: "Hivrido",
    locale: "es_AR",
    type: "website",
  },
};

const CONTENT: LandingContent = {
  id: "sec-equipo",
  hive: false,
  ticker: [
    "Dirección creativa",
    "Dirección de actores",
    "Dirección artística",
    "Inteligencia artificial",
    "Estrategia",
    "Producción audiovisual",
    "Desarrollo",
    "Identidad de marca",
    "Growth",
  ],
  title: { eyebrow: "Cómo trabajamos", lines: ["Las dos mitades", "del oficio"] },
  lead: (
    <>
      Hivrido lo dirigen <strong>Lucas Ariel Manzano</strong>, su CEO e{" "}
      <strong>ingeniero en prompt</strong>, y su socia <strong>Jaqueline Grisolia</strong>,
      <strong>directora artística</strong> y fundadora de RYTMOS. Las dos mitades del
      oficio en la misma casa: la <strong>dirección creativa</strong> que pone lo emocional en cada
      pieza, y la <strong>ingeniería de inteligencia artificial</strong> que la
      convierte en un sistema que escala. No trabajamos con equipos tercerizados: el
      que te atiende es el que hace.
    </>
  ),
  servicios: [
    {
      num: "01",
      title: "Dirección creativa",
      tags: ["Concepto", "Guión", "Puesta"],
      desc: "La idea antes que la herramienta. Definimos qué se cuenta y por qué, y recién después con qué se filma o se construye.",
      headline: "No seguimos tendencias, las creamos.",
      body: "Cada proyecto arranca por el concepto: qué tiene esta marca o esta historia que ninguna otra, y cómo se traduce en imagen. La dirección atraviesa todo —cine, marca, producto— y es lo que hace que las piezas se reconozcan entre sí.",
      stat: ["Autoría", "Concepto propio, no una plantilla"],
    },
    {
      num: "02",
      title: "Dirección de actores",
      tags: ["Casting", "Naturalismo", "Personaje"],
      desc: "Construcción de personajes naturalistas, buscando que lo emocional esté siempre presente en cada pieza.",
      headline: "Que se crea, no que se actúe.",
      body: "Dirección de actores y construcción de personajes naturalistas, buscando que lo emocional esté siempre presente en cada pieza. Es lo que separa un video correcto de uno que se recuerda.",
      stat: ["10+ años", "Dirigiendo en Argentina y Latinoamérica"],
    },
    {
      num: "03",
      title: "Dirección artística",
      tags: ["Imagen", "Moda", "Beauty"],
      desc: "Imagen, estilo y presencia frente a cámara, con la mirada de quien actúa, modela y crea contenido.",
      headline: "La imagen también cuenta la historia.",
      body: "La dirección artística de Hivrido la lleva Jaqueline Grisolia: actriz, modelo y creadora de contenido en beauty, moda, lifestyle y fitness. Esa experiencia delante de cámara define el look de cada pieza —estilismo, maquillaje, vestuario, encuadre y actitud— para que la imagen diga lo mismo que el guion.",
      stat: ["Delante y detrás", "De cámara, en cada pieza"],
    },
    {
      num: "04",
      title: "Ingeniería en prompt",
      tags: ["Prompt", "Agentes", "Automatización"],
      desc: "Plataformas de IA que amplifican la creatividad y la convierten en sistemas de crecimiento, sin resignar autoría.",
      headline: "La IA hace el volumen, la dirección elige.",
      body: "La capa estratégica y tecnológica de Hivrido son plataformas de inteligencia artificial y colmenas de agentes que amplifican la creatividad y la convierten en sistemas de crecimiento. Es lo que transforma el contenido en una estructura viva, automatizada y diseñada para escalar.",
      stat: ["PUNY", "El motor que corre dentro de Hivrido"],
    },
    {
      num: "05",
      title: "Estrategia y growth",
      tags: ["Posicionamiento", "Campañas", "Datos"],
      desc: "Que lo que se produce llegue a quien tiene que llegar, y que se pueda medir contra un número real.",
      headline: "Lo que no se ve, no existe.",
      body: "Definimos dónde tiene que aparecer la marca, con qué mensaje y contra qué resultado se mide. Producción y pauta trabajan juntas: la pieza se piensa sabiendo dónde va a competir por atención.",
      stat: ["Medible", "Cada campaña contra su costo real"],
    },
    {
      num: "06",
      title: "Producción integral",
      tags: ["Rodaje", "Post", "Entrega"],
      desc: "Equipo propio para llevar un proyecto de la idea a la entrega, sin cadena de proveedores en el medio.",
      headline: "De punta a punta, sin intermediarios.",
      body: "Cubrimos desarrollo, rodaje, postproducción y entrega con equipo propio. Menos actores en la cadena significa menos teléfono descompuesto entre lo que se acordó y lo que se entrega, y plazos que se sostienen.",
      stat: ["4K / RAW", "Terminación de nivel broadcast"],
    },
    {
      num: "07",
      title: "Cómo trabajamos",
      tags: ["Directo", "Rápido", "Sin vueltas"],
      desc: "Respuesta el mismo día, alcance y precio por escrito antes de empezar, y una sola persona a cargo de tu proyecto.",
      headline: "Sin reuniones eternas.",
      body: "Contás qué necesitás y te respondemos con una propuesta concreta: alcance, plazo y precio. Nada de presentaciones de cuarenta páginas ni de cadenas de mails para una definición simple.",
      stat: ["24 h", "Propuesta concreta el mismo día"],
    },
  ],
  /* La grilla con imágenes es la única del recorrido: acá van las personas. */
  trabajos: [
    {
      num: ".01",
      titulo: "Lucas Ariel Manzano",
      tags: ["CEO", "Ingeniero en Prompt", "Dirección"],
      desc: "Ingeniero en prompt, creative developer y estratega. Dirige la parte creativa y construye la capa tecnológica: plataformas de inteligencia artificial y colmenas de agentes que amplifican la creatividad y la convierten en sistemas que escalan.",
      img: "/images/team/2.jpg",
    },
    {
      num: ".02",
      titulo: "Jaqueline Grisolia",
      tags: ["Directora artística", "Actriz", "Modelo", "Creadora de contenido"],
      desc: "Socia de Hivrido, directora artística y fundadora de RYTMOS, la serie que la casa produce para PLAY. Actriz, modelo y creadora de contenido en beauty, moda, lifestyle y fitness: trae a cada proyecto la mirada de quien está delante de cámara y la convierte en imagen, estilo y presencia.",
      img: "/images/team/jaqueline-grisolia.webp",
    },
  ],
  trabajosTitle: { eyebrow: "Equipo", lines: ["Quién", "está detrás"] },
  trabajosRetrato: true,
  testimonios: [
    { nombre: "M. Maioli", empresa: "mympropiedades.com.ar", texto: "Desde el primer día se pusieron la camiseta y llevaron adelante todo nuestro proyecto con una visión increíble. Manual de marca, logo, renders, material para redes, una web y app móvil impecables, un ERP a medida que nos ordenó la vida y una plataforma publicitaria que nos hizo volar en el mercado inmobiliario." },
    { nombre: "S. Borrero", empresa: "rappi.com.ar", texto: "Se metieron de lleno en el proyecto y desarrollaron una app que no solo es intuitiva y potente, sino que refleja nuestra esencia y compromiso con el usuario. Desde el diseño elegante y funcional hasta la tecnología de punta, lograron una solución integral." },
    { nombre: "H. Winnik", empresa: "flow.com.ar", texto: "Estamos más que satisfechos con los resultados y confiamos plenamente en su capacidad para seguir impulsando nuestro crecimiento. Totalmente recomendados para cualquier empresa que busque innovación y calidad en sus proyectos digitales." },
  ],
  garantias: [
    ["Respuesta", "El mismo día, del que hace el trabajo"],
    ["A cargo", "Una sola persona para todo el proyecto"],
    ["Equipo", "Propio, sin cadena de proveedores"],
    ["Después", "Seguimiento y ajustes sin costo"],
  ],
  cta: {
    title: "Hablemos directo",
    text: "Nos escribís y te contesta el que hace el trabajo, no un formulario. Contanos qué tenés en mente y te respondemos con una propuesta concreta.",
    asunto: "un proyecto con el equipo",
    mail: "Consulta para el equipo",
  },
};

export default function EquipoPage() {
  return (
    <ClientShell>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            organizacion,
            {
              "@type": "Person",
              "@id": `${SITE}/equipo/#lucas-ariel-manzano`,
              name: "Lucas Ariel Manzano",
              jobTitle: "CEO e ingeniero en prompt",
              worksFor: { "@id": `${SITE}/#organization` },
              url: `${SITE}/equipo/`,
            },
            {
              "@type": "Person",
              "@id": `${SITE}/equipo/#jaqueline-grisolia`,
              name: "Jaqueline Grisolia",
              jobTitle: "Directora artística de Hivrido y fundadora de RYTMOS",
              description: "Actriz, modelo y creadora de contenido: beauty, moda, lifestyle y fitness.",
              worksFor: { "@id": `${SITE}/#organization` },
              url: `${SITE}/equipo/`,
              sameAs: ["https://www.instagram.com/jaquelinegrisolia/"],
            },
            migas([["Hivrido", "/web/"], ["Equipo", "/equipo/"]]),
          ],
        }}
      />
      {/* 300 y no el valor por defecto: ese espera a que el preloader de la
          home se retire, y a quien ya lo vio hace poco se le saltea — el
          logo quedaría invisible dos segundos con el header a la vista. */}
      <Header base="/" logoDelay={300} />

      <main className="dw-page page-wrapper">
        <section className="dw-hero">
          {/* Capa inmersiva: decorativa, detrás del texto y fuera del camino del primer pintado. */}
          <Hive />
          <HMark className="dw-hero-mark" />
          <div className="section-container">
            <p className="dw-hero-eyebrow">Equipo · Lucas Ariel Manzano y Jaqueline Grisolia</p>

            <h1 className="dw-hero-title">
              No seguimos tendencias,
              <br />
              las creamos
            </h1>

            <p className="dw-hero-text">
              Hivrido lo dirigen <strong>Lucas Ariel Manzano</strong>, su CEO e{" "}
              <strong>ingeniero en prompt</strong>, y <strong>Jaqueline Grisolia</strong>,
              su <strong>directora artística</strong>: dirección creativa, imagen e
              inteligencia artificial trabajando sobre la misma pieza. El que te atiende
              es el que hace.
            </p>

            <div className="dw-hero-actions">
              <a className="dw-hero-btn" href={WA} target="_blank" rel="noopener noreferrer">
                Hablar con nosotros
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </a>
              <a className="dw-hero-link" href="#sec-trabajos">
                Conocernos
              </a>
            </div>

            <ul className="dw-hero-proof">
              <li>Respuesta el mismo día</li>
              <li>Equipo propio, sin tercerizar</li>
              <li>Una sola persona a cargo</li>
            </ul>
          </div>
        </section>

        <WebDesign content={CONTENT} />
        <Footer />
      </main>
    </ClientShell>
  );
}
