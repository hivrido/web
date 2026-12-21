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
import { CAPITULOS, COLMENA_ID, ETIQUETAS, type Capitulo } from "./capitulos";
import LogoAnimated from "../../app/components/ui/LogoAnimated";
import PieHivrido from "../../app/components/layout/PieHivrido";
import TestimoniosGlobo from "../../app/components/sections/TestimoniosGlobo";
import Hive from "../../app/components/immersive/Hive";
import { CATALOG, SELECTION } from "../../app/lib/catalog";
import { ARTISTAS } from "../../app/lib/artistas";
import { RYTMOS } from "../../app/lib/rytmos";
import { whatsapp } from "../../app/lib/contacto";
import { Colmena } from "./colmena-html";
import { T as OFERTA } from "../../app/lib/oferta";
import { AGENTES_MASCOTA, ORDEN_AGENTES } from "../../app/lib/agentes-mascotas";
import AppDemo from "./app-demo";
import BrandDemo from "./brand-demo";
import PlayDemo from "./play-demo";
import AdsDemo from "./ads-demo";

type Vars = CSSProperties & Record<`--${string}`, string | number>;

const flecha = <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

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
          Inteligencia creativa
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
          <strong>No somos una agencia: somos evolución.</strong>
        </p>
        <div className="hh-ctas">
          <a href="/play/" className="hh-btn is-primary is-haz hh-haz" data-medir="explorar_play" data-medir-origen="hero">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            Hivrido PLAY
          </a>
        </div>
      </div>

      {/* Los agentes sueltos, sin tarjeta: PUNY primero. El personaje 3D lo
          dibuja agentes.ts en cada lienzo; sin él queda nombre y función. */}
      <ul className="hh-agentes" data-agentes-hero aria-label="Los agentes de la colmena">
        {ORDEN_AGENTES.map((id) => {
          const a = AGENTES_MASCOTA[id];
          return (
            <li key={id} className={`hh-agente${id === "puny" ? " is-puny" : ""}`} style={{ "--ac": a.color } as Vars}>
              <a href={a.href} className="hh-agente-a" data-agente={id} data-medir="agente_home" data-medir-destino={a.nombre}>
                <canvas className="hh-agente-cv" aria-hidden="true" />
                <span className="hh-agente-nombre">{a.nombre}</span>
                <span className="hh-agente-rol">{a.rol.replace("\n", " ")}</span>
                <span className="hh-agente-fn">{a.funcion.replace(/\n/g, " ")}</span>
              </a>
            </li>
          );
        })}
      </ul>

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
        <p className="hh-rot" data-rv>Manifiesto</p>
        {/* Una sola palabra, escrita en humo violeta (humo.ts): el puntero la
            sopla y se vuelve a formar. Sin WebGL queda el título tal cual. */}
        <div className="hh-humo" data-humo>
          <h2 id="hh-mani-t" className="hh-mani-t">Evolución</h2>
          <canvas className="hh-humo-cv" aria-hidden="true" />
        </div>
        <p className="hh-mani-p" data-rv>
          Cine, música, marcas, software e inteligencia artificial bajo un mismo techo. Lo que filmamos se convierte en campaña,
          la campaña en clientes y los clientes en datos que vuelven a la próxima pieza.
        </p>
        <ul className="hh-cifras" data-rv>
          {cifras.map((c) => (
            <li key={c.label}>
              {/* El número final va escrito: cliente.ts lo cuenta desde 0 al entrar */}
              <span className="hh-cifra-n" data-cuenta={c.n}>{String(c.n).padStart(2, "0")}</span>
              <span className="hh-cifra-l">{c.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* GROW DIGITAL: en lugar de foto, el celular que muestra los sistemas */
const APP_ID = "nebula";
/* BRANDING: la mesa de diseño donde se construye una marca */
const BRAND_ID = "oraculo";
/* HIVRIDO PLAY: la pantalla de la plataforma contando lo que es */
const PLAY_ID = "monolito";
/* PUBLICIDAD: la consola de campañas */
const ADS_ID = "puny";

function Cap({ c, i }: { c: Capitulo; i: number }) {
  return (
    <article
      className={`hh-cap${i % 2 ? " is-inv" : ""}`}
      id={c.id}
      style={{ "--ac": c.acento } as Vars}
      aria-labelledby={`hh-cap-${c.id}`}
      data-rv
    >
      {c.id === COLMENA_ID ? (
        <Colmena />
      ) : c.id === APP_ID ? (
        <AppDemo href={c.href} />
      ) : c.id === BRAND_ID ? (
        <BrandDemo href={c.href} />
      ) : c.id === PLAY_ID ? (
        <PlayDemo href={c.href} />
      ) : c.id === ADS_ID ? (
        <AdsDemo href={c.href} />
      ) : (
      <a
        href={c.href}
        className={`hh-cap-media${c.proporcion ? " is-propia" : ""}`}
        style={c.proporcion ? ({ "--prop": c.proporcion } as Vars) : undefined}
        tabIndex={-1}
        aria-hidden="true"
      >
        {c.imagen ? (
          <img src={c.imagen} alt="" loading="lazy" decoding="async" className={c.id === "ritual" ? "is-retrato" : undefined} />
        ) : (
          <span className="hh-cap-proc">
            <span>{c.palabra}</span>
          </span>
        )}
        <span className="hh-cap-n">{c.n}</span>
      </a>
      )}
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
        <a href={c.href} className="hh-btn is-ghost hh-haz hh-cap-cta" data-medir="capitulo_click" data-medir-destino={c.titulo}>
          {c.cta} {flecha}
        </a>
      </div>
    </article>
  );
}

/** 01 — Agentes IA: la colmena, justo debajo de los agentes del hero. */
function Colmena01() {
  const c = CAPITULOS.find((x) => x.id === COLMENA_ID)!;
  return (
    <section className="hh-uni is-colmena" aria-label={c.kicker}>
      <div className="hh-caps">
        <Cap c={c} i={0} />
      </div>
    </section>
  );
}

function Universo() {
  return (
    <section className="hh-uni" id="universo" aria-labelledby="hh-uni-t">
      <header className="hh-sec-cab is-centro" data-rv>
        <p className="hh-rot">El universo</p>
        <h2 id="hh-uni-t" className="hh-sec-t hh-lema">
          <span>Amor como principio.</span>
          <span>Orden como base.</span>
          <span className="is-luz">Progreso como fin.</span>
        </h2>
      </header>
      <div className="hh-caps">
        {/* La colmena ya se vio arriba (Colmena01): siguen de la 02 en adelante,
            alternando del lado en que terminó ella. */}
        {CAPITULOS.filter((c) => c.id !== COLMENA_ID).map((c, i) => (
          <Cap key={c.id} c={c} i={i + 1} />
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
        <a href="/play/" className="hh-btn is-ghost is-oro hh-haz" data-medir="explorar_play" data-medir-origen="seleccion">
          Ver el catálogo {flecha}
        </a>
      </header>
      <div className="hh-play-carril" data-carril>
      {/* Con mouse la rueda no desliza en horizontal: las flechas lo hacen (cliente.ts) */}
      <button type="button" className="hh-play-flecha is-prev" data-carril-paso="-1" aria-label="Películas anteriores" hidden>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
      </button>
      <button type="button" className="hh-play-flecha is-next" data-carril-paso="1" aria-label="Películas siguientes" hidden>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
      </button>
      <ol className="hh-play-fila" data-rv>
        {SELECTION.map((t, i) => (
          <li key={t.id} style={{ "--i": i } as Vars}>
            <a href={t.href} className="hh-poster" data-medir="titulo_click" data-medir-titulo={t.title} data-medir-origen="home">
              <span className="hh-poster-img">
                {t.poster ? (
                  <img src={t.poster} alt="" loading="lazy" decoding="async" />
                ) : t.id === RYTMOS.id && RYTMOS.logo ? (
                  /* Sin afiche todavía: su logo oficial sobre el fondo de la casa */
                  <img src={RYTMOS.logo.src} alt="" className="is-logo" loading="lazy" decoding="async" />
                ) : null}
              </span>
              <span className="hh-poster-n" aria-hidden="true">{i + 1}</span>
              <span className="hh-poster-t">{t.title}</span>
              <span className="hh-poster-g">{t.genre || (t.badge === "PRONTO" ? "Próximamente" : "")}</span>
            </a>
          </li>
        ))}
      </ol>
      </div>
    </section>
  );
}

function Portal() {
  return (
    <section className="hh-portal" aria-labelledby="hh-portal-t">
      <span className="hh-portal-halo" aria-hidden="true" />
      <a href="#arriba" className="hh-portal-boton hh-haz" data-rv data-arriba data-medir="anillo_click" data-medir-origen="portal">
        <svg className="hh-portal-texto" viewBox="0 0 200 200" aria-hidden="true">
          <defs>
            <path id="hh-circ" d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0" />
          </defs>
          <text>
            <textPath href="#hh-circ" textLength="512" lengthAdjust="spacing">VOLVER AL ANILLO · HIVRIDO · IS THE FUTURE ·</textPath>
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
        <p className="hh-sec-p">Contanos qué estás buscando.</p>
        <div className="hh-ctas">
          <a
            href={whatsapp("Hola Hivrido! Les escribo desde la portada (Tu marca, en órbita).")}
            target="_blank"
            rel="noopener noreferrer"
            className="hh-btn is-primary hh-haz"
            data-wa-origen="portal"
            data-medir="portal_click"
            data-medir-destino="WhatsApp"
          >
            Hablemos por WhatsApp {flecha}
          </a>
        </div>
      </div>
    </section>
  );
}

/**
 * Agentes Hivrido: presenta la oferta —agentes, equipo y productos— y lleva a
 * /agentes. El texto sale de app/lib/oferta.ts, la misma fuente de la página.
 */
function AgentesHivrido() {
  const t = OFERTA.es;
  const puertas = [
    { n: "01", titulo: t.tabs.agentes, texto: "Recepción, contenido, pauta y administración, con tu aprobación.", href: "/agentes/" },
    { n: "02", titulo: "Equipo Hivrido", texto: "Producción, branding, web y campañas hechas por personas.", href: `/agentes/?tab=${t.tabSlug.servicios}` },
    { n: "03", titulo: t.tabs.productos, texto: "Plantillas, kits y cursos listos para usar.", href: `/agentes/?tab=${t.tabSlug.productos}` },
  ];
  return (
    <section className="hh-ag" aria-labelledby="hh-ag-t">
      <header className="hh-sec-cab is-fila" data-rv>
        <div>
          <p className="hh-rot">{t.eyebrow}</p>
          <h2 id="hh-ag-t" className="hh-sec-t">{t.heroTitulo}</h2>
          <p className="hh-sec-p">Agentes de IA, el equipo de Hivrido o las dos cosas. Vos aprobás todo desde WhatsApp.</p>
        </div>
        <a href="/agentes/" className="hh-btn is-primary hh-haz" data-medir="agentes_click" data-medir-origen="portada">
          Conocé los agentes {flecha}
        </a>
      </header>
      <ol className="hh-ag-puertas" data-rv>
        {puertas.map((p, i) => (
          <li key={p.n} style={{ "--i": i } as Vars}>
            <a href={p.href} className="hh-ag-puerta" data-medir="agentes_click" data-medir-origen={`portada-${p.n}`}>
              <span className="hh-ag-n">{p.n}</span>
              <b>{p.titulo}</b>
              <span>{p.texto}</span>
            </a>
          </li>
        ))}
      </ol>
    </section>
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
          <Colmena01 />
          <Manifiesto />
          <Universo />
          <AgentesHivrido />
          <Play />
          <Portal />
          {/* Llega renderizado; cliente.ts lo monta interactivo al acercarse */}
          <div className="hh-testimonios" data-testimonios>
            <TestimoniosGlobo />
          </div>
        </main>
        <PieHivrido ruta="/" portada />
      </div>
    </>
  );
}
