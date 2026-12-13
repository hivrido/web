/**
 * El contenido que sigue al anillo en la portada (public/web/index.html).
 *
 * El anillo no es una página de Next: es HTML escrito a mano con su motor en
 * public/cosmos/. Esto se renderiza a HTML estático en el build
 * (scripts/build-web-home.mjs) y se escribe adentro de esa página, así llega
 * completo en la primera respuesta —lo leen buscadores y lectores de pantalla
 * sin ejecutar nada— y la portada sigue sin cargar React. Lo que se mueve
 * (entradas al scroll, el H▷ y la colmena en 3D, el logo que se dibuja) lo
 * suma src/home/cliente.ts.
 *
 * Sin header ni menú propios: los pone el anillo, que es la misma página.
 * Textos, colores y destinos salen de public/cosmos/projects.js (capitulos.ts)
 * y del catálogo de PLAY: las dos mitades de la portada nunca se contradicen.
 *
 * Por eso `<a>` e `<img>` comunes: acá no corre Next, no hay router que
 * aproveche <Link> ni optimizador detrás de <Image>.
 */
/* eslint-disable @next/next/no-html-link-for-pages, @next/next/no-img-element */

import type { CSSProperties } from "react";
import { CAPITULOS, ETIQUETAS, type Capitulo } from "./capitulos";
import LogoAnimated from "../../app/components/ui/LogoAnimated";
import HMark from "../../app/components/immersive/HMark";
import Hive from "../../app/components/immersive/Hive";
import { CATALOG, SELECTION } from "../../app/lib/catalog";
import { ARTISTAS } from "../../app/lib/artistas";
import { MAS_RUTAS, PUERTAS } from "../../app/lib/mapa";
import { INSTAGRAM, MAIL, mail, mensajeGeneral, whatsapp } from "../../app/lib/contacto";

type Vars = CSSProperties & Record<`--${string}`, string | number>;

const flecha = <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
const arriba = <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>;

/* ── EL ANILLO CHICO ──
   Las siete tarjetas en un carrusel 3D de CSS: gira solo, se frena bajo el
   puntero y cada tarjeta lleva a su sección. */
function Anillo() {
  return (
    <nav className="hh-anillo" aria-label="Las disciplinas de Hivrido">
      <ul className="hh-anillo-giro" style={{ "--n": CAPITULOS.length } as Vars}>
        {CAPITULOS.map((c, i) => (
          <li key={c.id} className="hh-carta" style={{ "--i": i, "--ac": c.acento } as Vars}>
            <a href={c.href} className="hh-carta-in" data-medir="anillo_home_click" data-medir-destino={c.titulo}>
              <span className="hh-carta-cara">
                {c.imagen ? (
                  <img src={c.imagen} alt="" loading="lazy" decoding="async" />
                ) : (
                  <span className="hh-carta-proc" aria-hidden="true" />
                )}
                <span className="hh-carta-n">{c.n}</span>
                <span className="hh-carta-palabra">{c.palabra}</span>
                <span className="hh-sr">: {c.titulo}</span>
              </span>
              <span className="hh-carta-dorso" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
      <span className="hh-anillo-piso" aria-hidden="true" />
    </nav>
  );
}

/* ── Rayos del logo ──
   Descargas fractales (desplazamiento del punto medio), finas y con ramas,
   en coordenadas del logo (viewBox 964×202). Se generan una vez en el build
   con una semilla fija: el mismo dibujo en cada visita, sin JavaScript en el
   navegador. */
type Pt = [number, number];

function azar(semilla: number) {
  let t = semilla >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function descarga(a: Pt, b: Pt, semilla: number, desvio: number, comba = 0, conRamas = true): { tronco: string; ramas: string[] } {
  const r = azar(semilla);
  let pts: Pt[] = [a, b];
  let d = desvio;
  for (let nivel = 0; nivel < 6; nivel++) {
    const sig: Pt[] = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
      const off = (nivel === 0 ? comba : 0) + (r() - 0.5) * d;
      sig.push([(x1 + x2) / 2 - (dy / len) * off, (y1 + y2) / 2 + (dx / len) * off], pts[i + 1]);
    }
    pts = sig;
    d *= 0.52;
  }
  const trazo = (ps: Pt[]) => "M" + ps.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join("L");
  const ramas: string[] = [];
  if (conRamas) for (const f of [0.34, 0.62]) {
    const i = Math.floor(pts.length * f);
    const [x, y] = pts[i];
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.5);
    const largo = Math.hypot(b[0] - a[0], b[1] - a[1]) * (0.18 + r() * 0.14);
    ramas.push(descarga([x, y], [x + Math.cos(ang) * largo, y + Math.sin(ang) * largo], semilla * 7 + i, desvio * 0.45, 0, false).tronco);
  }
  return { tronco: trazo(pts), ramas };
}

const RAYOS = [
  descarga([118, 40], [846, 46], 11, 34, -46),   // el arco grande, por encima de la palabra
  descarga([196, 26], [258, 40], 23, 16),
  descarga([452, 30], [566, 34], 37, 18),
  descarga([336, 128], [436, 124], 41, 16),
  descarga([660, 124], [812, 130], 53, 20, 18),
];

/* Pistas de circuito a los costados: quiebres a 45°, nodo en la punta. */
const PISTAS = [
  { d: "M-190,62H-92L-70,84H96", nodo: [-190, 62] as Pt },
  { d: "M-150,150H-58L-40,132H104", nodo: [-150, 150] as Pt },
  { d: "M1150,54H1060L1038,76H852", nodo: [1150, 54] as Pt },
  { d: "M1120,140H1030L1010,120H836", nodo: [1120, 140] as Pt },
];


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
          <span className="hh-titulo-logo hh-rayo" aria-hidden="true">
            <LogoAnimated height={120} startOnView />
            {/* Glitch eléctrico: dos copias que se desfasan en franjas y los
                rayos que saltan entre las letras. Quietas fuera de la ráfaga. */}
            <span className="hh-rayo-copia hh-rayo-copia--a"><LogoAnimated height={120} animate={false} /></span>
            <span className="hh-rayo-copia hh-rayo-copia--b"><LogoAnimated height={120} animate={false} /></span>
            <svg className="hh-rayo-arcos" viewBox="0 0 964.874 202.005">
              <defs>
                <filter id="hh-rayo-brillo" x="-20%" y="-60%" width="140%" height="220%">
                  <feGaussianBlur stdDeviation="2.4" />
                </filter>
              </defs>
              {PISTAS.map((p, i) => (
                <g key={`p${i}`} className="hh-pista" style={{ "--a": i } as Vars}>
                  <path d={p.d} className="hh-pista-base" />
                  <path d={p.d} className="hh-pista-pulso" pathLength={1} />
                  <circle cx={p.nodo[0]} cy={p.nodo[1]} r="2.6" className="hh-pista-nodo" />
                </g>
              ))}
              {RAYOS.map((r, i) => (
                <g key={i} className="hh-arco" style={{ "--a": i } as Vars}>
                  {[r.tronco, ...r.ramas].map((d, j) => (
                    <g key={j} className={j ? "hh-arco-rama" : undefined}>
                      <path d={d} className="hh-arco-halo" filter="url(#hh-rayo-brillo)" />
                      <path d={d} className="hh-arco-nucleo" pathLength={1} />
                    </g>
                  ))}
                </g>
              ))}
            </svg>
          </span>
          <span className="hh-titulo-tag" aria-hidden="true">Is the Future</span>
        </h1>
        <p className="hh-lead">
          Producción audiovisual, branding, desarrollo digital, publicidad y agentes IA.{" "}
          <strong>No es una agencia: es un sistema de crecimiento.</strong>
        </p>
        <div className="hh-ctas">
          <a href="#arriba" className="hh-btn is-primary" data-arriba data-medir="anillo_click" data-medir-origen="hero">
            Volver al anillo {arriba}
          </a>
          <a href="/play/" className="hh-btn is-ghost" data-medir="explorar_play" data-medir-origen="hero">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            Hivrido PLAY
          </a>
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
      style={{ "--ac": c.acento } as Vars}
      aria-labelledby={`hh-cap-${c.id}`}
      data-rv
    >
      <a href={c.href} className="hh-cap-media" tabIndex={-1} aria-hidden="true">
        {c.imagen ? (
          <img src={c.imagen} alt="" loading="lazy" decoding="async" className={c.id === "ritual" ? "is-retrato" : undefined} />
        ) : (
          <span className="hh-cap-proc">
            <span>{c.palabra}</span>
          </span>
        )}
        <span className="hh-cap-n">{c.n}</span>
      </a>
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
        <a href={c.href} className="hh-cap-cta" data-medir="capitulo_click" data-medir-destino={c.titulo}>
          {c.cta} {flecha}
        </a>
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
        <a href="/play/" className="hh-btn is-ghost is-oro" data-medir="explorar_play" data-medir-origen="seleccion">
          Ver el catálogo {flecha}
        </a>
      </header>
      <ol className="hh-play-fila" data-rv>
        {SELECTION.map((t, i) => (
          <li key={t.id} style={{ "--i": i } as Vars}>
            <a href={t.href} className="hh-poster" data-medir="titulo_click" data-medir-titulo={t.title} data-medir-origen="home">
              <span className="hh-poster-img">
                {t.poster && <img src={t.poster} alt="" loading="lazy" decoding="async" />}
              </span>
              <span className="hh-poster-n" aria-hidden="true">{i + 1}</span>
              <span className="hh-poster-t">{t.title}</span>
              <span className="hh-poster-g">{t.genre}</span>
            </a>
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
      <a href="#arriba" className="hh-portal-boton" data-rv data-arriba data-medir="anillo_click" data-medir-origen="portal">
        <svg className="hh-portal-texto" viewBox="0 0 200 200" aria-hidden="true">
          <defs>
            <path id="hh-circ" d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0" />
          </defs>
          <text>
            <textPath href="#hh-circ">VOLVER AL ANILLO · HIVRIDO · IS THE FUTURE · VOLVER AL ANILLO · HIVRIDO ·</textPath>
          </text>
        </svg>
        <span className="hh-portal-nucleo">
          <span className="hh-sr">Volver al anillo de Hivrido</span>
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
          <a href="#arriba" data-arriba aria-label="Hivrido, volver al anillo" className="hh-pie-logo">
            <LogoAnimated height={28} startOnView />
          </a>
          <p>Inteligencia creativa. Cine, marcas, software y agentes IA hechos en Argentina.</p>
        </div>
        <nav className="hh-pie-mapa" aria-label="Mapa del sitio">
          <div>
            <span className="hh-pie-rot">Hivrido</span>
            {rutas.map((r) => (
              <a key={r.href} href={r.href}>{r.label}</a>
            ))}
          </div>
          <div>
            <span className="hh-pie-rot">Hivrido PLAY</span>
            <a href="/play/">Catálogo</a>
            <a href="/play/#series">Series</a>
            <a href="/play/#peliculas">Películas</a>
            <a href="/play/#proximamente">Próximamente</a>
          </div>
          <div>
            <span className="hh-pie-rot">Contacto</span>
            <a href={whatsapp(mensajeGeneral("/", "el pie"))} target="_blank" rel="noopener noreferrer" data-wa-origen="el pie">WhatsApp</a>
            <a href={mail("Consulta desde hivrido.com")}>{MAIL}</a>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Instagram</a>
          </div>
        </nav>
      </div>
      <p className="hh-pie-agua" aria-hidden="true">HIVRIDO</p>
      <div className="hh-pie-base">
        <span>© 2026 Hivrido</span>
        <a href="#arriba" data-arriba>Volver arriba ↑</a>
      </div>
    </footer>
  );
}

/** Todo lo que va debajo del anillo, en orden. */
export default function Secciones() {
  return (
    <>
      <div id="arriba" className="hh-escenario" aria-hidden="true" />
      <div className="hh-umbral" aria-hidden="true" />
      <div className="hh">
        <main id="contenido">
          {/* La marquesina es la bisagra: lo primero que sube al dejar el anillo */}
          <Marquesina />
          <Hero />
          <Manifiesto />
          <Universo />
          <Play />
          <Portal />
        </main>
        <Pie />
      </div>
    </>
  );
}
