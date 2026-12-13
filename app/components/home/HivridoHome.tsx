import type { Metadata } from "next";
import Link from "next/link";
import HomeHeader from "./HomeHeader";
import Revelar from "./Revelar";
import { CAPITULOS, ETIQUETAS, type Capitulo } from "./capitulos";
import LogoAnimated from "../ui/LogoAnimated";
import Enlace from "../ui/Enlace";
import WaGeneral from "../ui/WaGeneral";
import WhatsAppBtn from "../ui/WhatsAppBtn";
import HMark from "../immersive/HMark";
import Hive from "../immersive/Hive";
import { AnclasViejas } from "../rytmos/Acciones";
import { SCRIPT_ANCLAS } from "../rytmos/scripts";
import { CATALOG, SELECTION } from "../../lib/catalog";
import { ARTISTAS } from "../../lib/artistas";
import { MAS_RUTAS, PUERTAS } from "../../lib/mapa";
import { INSTAGRAM, MAIL, mail, whatsapp } from "../../lib/contacto";
import { JsonLd, SITE, organizacion, sitioWeb } from "../../lib/schema";
import "./home.css";

/* ── HOME DE HIVRIDO ────────────────────────────────────────────────────────
   La raíz del dominio cuando app/lib/portada.ts dice "hivrido". Es la puerta
   al universo de la casa y conversa con /web/: el anillo de las siete
   disciplinas gira en el hero, cada una se despliega después como capítulo
   (todo sale de public/cosmos/projects.js) y el final es el portal que entra
   al anillo completo. Misma paleta de vacío (#04040a), mismas tipografías y el
   acento propio de cada sección. */

const TITLE = "Hivrido — Inteligencia creativa: cine, branding, IA y growth";
const DESCRIPTION =
  "Hivrido es una plataforma de inteligencia creativa: producción audiovisual, branding, desarrollo digital, campañas y colmenas de agentes IA. Un sistema que hace crecer marcas.";
const SHARE = "/images/bg/hivrido-chrome.jpg";

export const hivridoMetadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  openGraph: {
    title: "HIVRIDO — Inteligencia creativa",
    description: "Producción audiovisual, branding, desarrollo digital, publicidad y agentes IA. No es una agencia: es un sistema de crecimiento.",
    url: `${SITE}/`,
    siteName: "HIVRIDO",
    images: [{ url: SHARE, width: 1200, height: 670, alt: "HIVRIDO" }],
    locale: "es_AR",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "HIVRIDO — Inteligencia creativa", description: DESCRIPTION, images: [SHARE] },
};

const ld = {
  "@context": "https://schema.org",
  "@graph": [
    organizacion,
    sitioWeb,
    {
      "@type": "ItemList",
      name: "Disciplinas de Hivrido",
      itemListElement: CAPITULOS.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.titulo,
        url: `${SITE}${c.href}`,
      })),
    },
  ],
};

const flecha = <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

/* ── EL ANILLO ──
   Las siete tarjetas de /web/ en un carrusel 3D de CSS: gira solo, se frena
   bajo el puntero y cada tarjeta lleva a su sección. Sin WebGL ni JavaScript:
   es la versión liviana del anillo, la que invita a entrar al de verdad. */
function Anillo() {
  return (
    <nav className="hh-anillo" aria-label="Las disciplinas de Hivrido">
      <ul className="hh-anillo-giro" style={{ "--n": CAPITULOS.length } as React.CSSProperties}>
        {CAPITULOS.map((c, i) => (
          <li key={c.id} className="hh-carta" style={{ "--i": i, "--ac": c.acento } as React.CSSProperties}>
            <Enlace href={c.href} className="hh-carta-in" data-medir="anillo_home_click" data-medir-destino={c.titulo}>
              <span className="hh-carta-cara">
                {c.imagen ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.imagen} alt="" loading={i < 3 ? "eager" : "lazy"} decoding="async" />
                ) : (
                  <span className="hh-carta-proc" aria-hidden="true" />
                )}
                <span className="hh-carta-n">{c.n}</span>
                <span className="hh-carta-palabra">{c.palabra}</span>
                <span className="hh-sr">: {c.titulo}</span>
              </span>
              <span className="hh-carta-dorso" aria-hidden="true" />
            </Enlace>
          </li>
        ))}
      </ul>
      <span className="hh-anillo-piso" aria-hidden="true" />
    </nav>
  );
}

function Hero() {
  return (
    <section className="hh-hero" aria-labelledby="hh-titulo">
      <div className="hh-hero-bg" aria-hidden="true">
        <span className="hh-aurora" />
        <Hive className="hh-hive" />
        <span className="hh-velo hh-velo--scan" />
        <span className="hh-velo hh-velo--vig" />
      </div>

      <div className="hh-hero-copy">
        <p className="hh-kicker">
          <span className="hh-kicker-dot" />
          Inteligencia creativa · Buenos Aires
        </p>
        <h1 id="hh-titulo" className="hh-titulo">
          <span className="hh-sr">Hivrido, inteligencia creativa</span>
          <span className="hh-titulo-logo" aria-hidden="true">
            <LogoAnimated height={120} delay={250} />
          </span>
          <span className="hh-titulo-tag" aria-hidden="true">Is the Future</span>
        </h1>
        <p className="hh-lead">
          Producción audiovisual, branding, desarrollo digital, publicidad y agentes IA.{" "}
          <strong>No es una agencia: es un sistema de crecimiento.</strong>
        </p>
        <div className="hh-ctas">
          <a href="/web/" className="hh-btn is-primary" data-medir="anillo_click" data-medir-origen="hero">
            Entrar al anillo {flecha}
          </a>
          <Link href="/play/" className="hh-btn is-ghost" data-medir="explorar_play" data-medir-origen="hero">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            Hivrido PLAY
          </Link>
        </div>
      </div>

      <Anillo />

      <a href="#universo" className="hh-bajar" aria-label="Bajar a las disciplinas">
        <span />
      </a>
    </section>
  );
}

function Marquesina() {
  const fila = (oculta: boolean) => (
    <ul className="hh-marq-fila" aria-hidden={oculta || undefined}>
      {ETIQUETAS.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
  return (
    <div className="hh-marq" role="presentation">
      <div className="hh-marq-pista">
        {fila(false)}
        {fila(true)}
      </div>
    </div>
  );
}

function Manifiesto() {
  const cifras = [
    { n: CAPITULOS.length, label: "disciplinas, un solo sistema" },
    { n: CATALOG.length, label: "títulos en Hivrido PLAY" },
    { n: ARTISTAS.length, label: "artistas en el roster" },
  ];
  return (
    <section className="hh-mani" aria-labelledby="hh-mani-t">
      <div className="hh-mani-in">
        <div className="hh-mani-copy">
          <p className="hh-rot" data-rv>Manifiesto</p>
          <h2 id="hh-mani-t" className="hh-mani-t" data-rv>
            <span>No es una agencia.</span>
            <span className="is-luz">Es un sistema de crecimiento.</span>
          </h2>
          <p className="hh-mani-p" data-rv>
            Cine, música, marcas, software e inteligencia artificial bajo un mismo techo. Lo que filmamos se convierte en campaña,
            la campaña en clientes y los clientes en datos que vuelven a la próxima pieza.
          </p>
          <ul className="hh-cifras" data-rv>
            {cifras.map((c) => (
              <li key={c.label}>
                <span className="hh-cifra-n">{String(c.n).padStart(2, "0")}</span>
                <span className="hh-cifra-l">{c.label}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="hh-mani-marca" data-rv>
          <HMark className="hh-mani-hmark" />
        </div>
      </div>
    </section>
  );
}

function Cap({ c, i }: { c: Capitulo; i: number }) {
  return (
    <article
      className={`hh-cap${i % 2 ? " is-inv" : ""}`}
      id={c.id}
      style={{ "--ac": c.acento } as React.CSSProperties}
      aria-labelledby={`hh-cap-${c.id}`}
      data-rv
    >
      <Enlace href={c.href} className="hh-cap-media" tabIndex={-1} aria-hidden="true">
        {c.imagen ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.imagen} alt="" loading="lazy" decoding="async" className={c.id === "ritual" ? "is-retrato" : undefined} />
        ) : (
          <span className="hh-cap-proc">
            <span>{c.palabra}</span>
          </span>
        )}
        <span className="hh-cap-n">{c.n}</span>
      </Enlace>
      <div className="hh-cap-copy">
        <p className="hh-cap-kicker">
          <span className="hh-cap-linea" />
          {c.n} — {c.kicker}
        </p>
        <h3 id={`hh-cap-${c.id}`} className="hh-cap-t">{c.titulo}</h3>
        {c.meta && <p className="hh-cap-meta">{c.meta}</p>}
        <p className="hh-cap-cuerpo">{c.cuerpo}</p>
        <ul className="hh-cap-tags" aria-label="Qué incluye">
          {c.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <Enlace href={c.href} className="hh-cap-cta" data-medir="capitulo_click" data-medir-destino={c.titulo}>
          {c.cta} {flecha}
        </Enlace>
      </div>
    </article>
  );
}

function Universo() {
  return (
    <section className="hh-uni" id="universo" aria-labelledby="hh-uni-t">
      <header className="hh-sec-cab" data-rv>
        <p className="hh-rot">El universo</p>
        <h2 id="hh-uni-t" className="hh-sec-t">
          {String(CAPITULOS.length).padStart(2, "0")} disciplinas.<br />
          <span className="is-luz">Un solo anillo.</span>
        </h2>
        <p className="hh-sec-p">Lo que gira en el anillo, contado de a una.</p>
      </header>
      <div className="hh-caps">
        {CAPITULOS.map((c, i) => (
          <Cap key={c.id} c={c} i={i} />
        ))}
      </div>
    </section>
  );
}

function Play() {
  return (
    <section className="hh-play" aria-labelledby="hh-play-t">
      <header className="hh-sec-cab is-fila" data-rv>
        <div>
          <p className="hh-rot is-oro">Hivrido PLAY</p>
          <h2 id="hh-play-t" className="hh-sec-t">Selección Hivrido</h2>
          <p className="hh-sec-p">Series y películas propias de habla hispana, en nuestra plataforma.</p>
        </div>
        <Link href="/play/" className="hh-btn is-ghost is-oro" data-medir="explorar_play" data-medir-origen="seleccion">
          Ver el catálogo {flecha}
        </Link>
      </header>
      <ol className="hh-play-fila" data-rv>
        {SELECTION.map((t, i) => (
          <li key={t.id} style={{ "--i": i } as React.CSSProperties}>
            <Link href={t.href} className="hh-poster" data-medir="titulo_click" data-medir-titulo={t.title} data-medir-origen="home">
              <span className="hh-poster-img">
                {t.poster && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={t.poster} alt="" loading="lazy" decoding="async" />
                )}
              </span>
              <span className="hh-poster-n" aria-hidden="true">{i + 1}</span>
              <span className="hh-poster-t">{t.title}</span>
              <span className="hh-poster-g">{t.genre}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Portal() {
  return (
    <section className="hh-portal" aria-labelledby="hh-portal-t">
      <span className="hh-portal-halo" aria-hidden="true" />
      <a href="/web/" className="hh-portal-boton" data-rv data-medir="anillo_click" data-medir-origen="portal">
        <svg className="hh-portal-texto" viewBox="0 0 200 200" aria-hidden="true">
          <defs>
            <path id="hh-circ" d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0" />
          </defs>
          <text>
            <textPath href="#hh-circ">ENTRAR AL ANILLO · HIVRIDO · IS THE FUTURE · ENTRAR AL ANILLO · HIVRIDO ·</textPath>
          </text>
        </svg>
        <span className="hh-portal-nucleo">
          <span className="hh-sr">Entrar al anillo de Hivrido</span>
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" /></svg>
        </span>
      </a>
      <div className="hh-portal-copy" data-rv>
        <p className="hh-rot">Siguiente paso</p>
        <h2 id="hh-portal-t" className="hh-sec-t">
          Tu marca, <span className="is-luz">en órbita.</span>
        </h2>
        <p className="hh-sec-p">Contanos qué estás buscando. El que te atiende es el que hace.</p>
        <div className="hh-ctas">
          <a
            href={whatsapp("Hola Hivrido! Les escribo desde la portada (Tu marca, en órbita).")}
            target="_blank"
            rel="noopener noreferrer"
            className="hh-btn is-primary"
            data-wa-origen="portal"
            data-medir="portal_click"
            data-medir-destino="WhatsApp"
          >
            Hablemos por WhatsApp {flecha}
          </a>
          <a href={mail("Consulta desde hivrido.com")} className="hh-btn is-ghost" data-medir="portal_click" data-medir-destino="Mail">
            {MAIL}
          </a>
        </div>
      </div>
    </section>
  );
}

function Pie() {
  const rutas = [...PUERTAS.filter((p) => p.href).map((p) => ({ label: p.label, href: p.href! })), ...MAS_RUTAS];
  return (
    <footer className="hh-pie">
      <div className="hh-pie-in">
        <div className="hh-pie-marca">
          <Link href="/" aria-label="Hivrido, inicio" className="hh-pie-logo">
            <LogoAnimated height={28} startOnView />
          </Link>
          <p>Inteligencia creativa. Cine, marcas, software y agentes IA hechos en Argentina.</p>
        </div>
        <nav className="hh-pie-mapa" aria-label="Mapa del sitio">
          <div>
            <span className="hh-pie-rot">Hivrido</span>
            {rutas.map((r) => (
              <Enlace key={r.href} href={r.href}>{r.label}</Enlace>
            ))}
          </div>
          <div>
            <span className="hh-pie-rot">Hivrido PLAY</span>
            <Link href="/play/">Catálogo</Link>
            <Link href="/play/#series">Series</Link>
            <Link href="/play/#peliculas">Películas</Link>
            <Link href="/play/#proximamente">Próximamente</Link>
          </div>
          <div>
            <span className="hh-pie-rot">Contacto</span>
            <WaGeneral lugar="el pie">WhatsApp</WaGeneral>
            <a href={mail("Consulta desde hivrido.com")}>{MAIL}</a>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Instagram</a>
          </div>
        </nav>
      </div>
      <p className="hh-pie-agua" aria-hidden="true">HIVRIDO</p>
      <div className="hh-pie-base">
        <span>© 2026 Hivrido</span>
        <a href="#">Volver arriba ↑</a>
      </div>
    </footer>
  );
}

export default function HivridoHome() {
  return (
    <div className="hh">
      {/* /#series y compañía, anclas del catálogo que vivió en la raíz, van a
          /play/ antes del primer pintado. */}
      <script dangerouslySetInnerHTML={{ __html: SCRIPT_ANCLAS }} />
      <AnclasViejas />
      <JsonLd data={ld} />
      <HomeHeader />
      <main>
        <Hero />
        <Marquesina />
        <Manifiesto />
        <Universo />
        <Play />
        <Portal />
      </main>
      <Pie />
      <WhatsAppBtn />
      <Revelar />
    </div>
  );
}
