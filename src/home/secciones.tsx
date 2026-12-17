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
import { RYTMOS } from "../../app/lib/rytmos";
import { MAS_RUTAS, PUERTAS } from "../../app/lib/mapa";
import { INSTAGRAM, MAIL, mail, mensajeGeneral, whatsapp } from "../../app/lib/contacto";
import { AGENTES } from "../../app/lib/agentes";
import { FIRMA } from "./firma";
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
          <strong>No es una agencia: es un sistema de crecimiento.</strong>
        </p>
        <div className="hh-ctas">
          <a href="/play/" className="hh-btn is-primary is-haz hh-haz" data-medir="explorar_play" data-medir-origen="hero">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            Hivrido PLAY
          </a>
        </div>
      </div>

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
                {/* El número final va escrito: cliente.ts lo cuenta desde 0 al entrar */}
                <span className="hh-cifra-n" data-cuenta={c.n}>{String(c.n).padStart(2, "0")}</span>
                <span className="hh-cifra-l">{c.label}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="hh-mani-marca" data-rv aria-hidden="true">
          {/* Aurora y ondas que laten como el botón de WhatsApp, y anillos
              concéntricos en capas: todo con el mismo centro que el H▷ */}
          <span className="hh-aurora-mani" />
          <span className="hh-onda" />
          <span className="hh-onda is-2" />
          <span className="hh-onda is-3" />
          <span className="hh-orbe is-1" />
          <span className="hh-orbe is-2" />
          <span className="hh-orbe is-3"><i /></span>
          <span className="hh-orbe is-4" />
          <span className="hh-orbe is-5"><i /></span>
          <HMark className="hh-mani-hmark" />
        </div>
      </div>
    </section>
  );
}

/* ── LA COLMENA (capítulo de agentes) ──
   Un panal que ocupa todo el recuadro: el núcleo AI en el centro, los
   agentes que atraen a un lado y los que convierten al otro, y una onda que
   cruza las celdas en ese sentido. Dos disposiciones del mismo panal: ancha
   (escritorio y tablet) y vertical (celular); CSS muestra una. Al tocar un
   agente se abre su ficha encima: la llena src/home/cliente.ts con los
   datos que van en el <script> de abajo. */
const COLMENA_ID = "docke";
/* GROW DIGITAL: en lugar de foto, el celular que muestra los sistemas */
const APP_ID = "nebula";
/* BRANDING: la mesa de diseño donde se construye una marca */
const BRAND_ID = "oraculo";
/* HIVRIDO PLAY: la pantalla de la plataforma contando lo que es */
const PLAY_ID = "monolito";
/* PUBLICIDAD: la consola de campañas */
const ADS_ID = "puny";

/** Distancia entre centros de celdas vecinas y radio de cada hexágono. */
const PASO = 100, HEX = 52, FILA = (PASO * Math.sqrt(3)) / 2;
const NUCLEO = -1;

type Celdas = Record<number, [col: number, fila: number]>;
interface Panal { w: number; h: number; cx: number; cy: number; celdas: Celdas; rotulos: [string, number, number, "start" | "middle" | "end"][]; fase: [number, number]; eje: "x" | "y" }

/* Lo que narra el panal en cada tramo del ciclo (home.css: hh-col-fase-N). */
const FASES = ["Percibiendo señales", "Razonando · PUNY", "Ejecutando · 12 agentes", "Aprendiendo del resultado"];

/* Cada agente, por su id en app/lib/agentes.ts. Columnas en pasos (medio
   paso en las filas corridas), filas en alturas de panal. */
const ANCHO: Panal = {
  w: 520, h: 316, cx: 260, cy: 168, eje: "x",
  celdas: {
    1: [-1.5, -1], 6: [-0.5, -1], 8: [0.5, -1], 9: [1.5, -1],
    0: [-2, 0], 2: [-1, 0], [NUCLEO]: [0, 0], 5: [1, 0], 11: [2, 0],
    4: [-1.5, 1], 7: [-0.5, 1], 3: [0.5, 1], 10: [1.5, 1],
  },
  rotulos: [["Atraer", 60, 12, "start"], ["Convertir", 460, 12, "end"]], fase: [260, 12],
};
const ALTO: Panal = {
  w: 310, h: 526, cx: 155, cy: 252, eje: "y",
  celdas: {
    0: [-1, -2], 1: [0, -2], 4: [1, -2],
    6: [-0.5, -1], 2: [0.5, -1],
    7: [-1, 0], [NUCLEO]: [0, 0], 8: [1, 0],
    5: [-0.5, 1], 3: [0.5, 1],
    9: [-1, 2], 10: [0, 2], 11: [1, 2],
  },
  rotulos: [["Atraer", 155, 10, "middle"], ["Convertir", 155, 497, "middle"]], fase: [155, 519],
};

function hexagono(cx: number, cy: number, r: number) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = ((i * 60 - 90) * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
}

function PanalSvg({ p, clase }: { p: Panal; clase: string }) {
  const pos = Object.fromEntries(
    Object.entries(p.celdas).map(([id, [c, f]]) => [id, { x: p.cx + c * PASO, y: p.cy + f * FILA }]),
  ) as Record<number, { x: number; y: number }>;
  const ids = Object.keys(pos).map(Number);
  /* La onda avanza en el sentido del flujo: de 0 (primera celda) a 1. */
  const eje = (id: number) => (p.eje === "x" ? pos[id].x : pos[id].y);
  const min = Math.min(...ids.map(eje)), max = Math.max(...ids.map(eje));
  const avance = (id: number) => ((eje(id) - min) / (max - min)).toFixed(3);
  /* Los puentes entre celdas vecinas: el tramo del hueco y un poco más. */
  const puentes: { a: number; b: number; x1: number; y1: number; x2: number; y2: number }[] = [];
  ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => {
    const [pa, pb] = eje(a) <= eje(b) ? [a, b] : [b, a];
    const dx = pos[pb].x - pos[pa].x, dy = pos[pb].y - pos[pa].y;
    const d = Math.hypot(dx, dy);
    if (d > PASO * 1.05) return;
    const t = (HEX * 0.5) / d;
    puentes.push({ a: pa, b: pb, x1: pos[pa].x + dx * t, y1: pos[pa].y + dy * t, x2: pos[pb].x - dx * t, y2: pos[pb].y - dy * t });
  }));
  const n = pos[NUCLEO];
  /* El haz que barre el panal: pasa por cada celda justo cuando ella se
     enciende (misma escala de tiempo que --d). */
  const haz = p.eje === "x"
    ? { rect: { x: -45, y: 0, width: 90, height: p.h }, linea: { x1: 0, y1: 0, x2: 0, y2: p.h } }
    : { rect: { x: 0, y: -45, width: p.w, height: 90 }, linea: { x1: 0, y1: 0, x2: p.w, y2: 0 } };
  return (
    <svg
      viewBox={`0 0 ${p.w} ${p.h}`}
      className={`hh-colmena-svg ${clase}`}
      style={{ "--desde": min, "--hasta": max } as Vars}
      role="group"
      aria-label="Colmena de agentes IA: elegí un agente para ver cómo funciona"
    >
      <g className={`hh-col-haz is-${p.eje}`} aria-hidden="true">
        <rect {...haz.rect} fill={`url(#hh-col-haz-${p.eje})`} />
        <line {...haz.linea} />
      </g>
      {p.rotulos.map(([t, x, y, ancla]) => (
        <text key={t} x={x} y={y} className="hh-col-rotulo" textAnchor={ancla}>{t}</text>
      ))}
      <g className="hh-col-fases" aria-hidden="true">
        {FASES.map((f, i) => (
          <text key={f} x={p.fase[0]} y={p.fase[1]} className={`hh-col-fase hh-col-fase-${i}`}>
            <tspan className="hh-col-fase-signo">›</tspan> {f}
          </text>
        ))}
      </g>
      {puentes.map((l) => {
        const d = { x1: l.x1.toFixed(1), y1: l.y1.toFixed(1), x2: l.x2.toFixed(1), y2: l.y2.toFixed(1) };
        return (
          <g key={`${l.a}-${l.b}`} className="hh-col-puente" data-a={l.a} data-b={l.b} style={{ "--d": avance(l.a) } as Vars}>
            <line {...d} />
            <line {...d} pathLength={100} className="hh-col-pulso" />
          </g>
        );
      })}
      <g className="hh-col-nucleo" data-nucleo style={{ "--d": avance(NUCLEO) } as Vars} transform={`translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})`}>
        <polygon points={hexagono(0, 0, HEX)} className="hh-col-choque" />
        <polygon points={hexagono(0, 0, HEX)} className="hh-col-choque is-2" />
        <polygon points={hexagono(0, 0, HEX * 1.16)} className="hh-col-nucleo-eco" />
        <polygon points={hexagono(0, 0, HEX)} className="hh-col-nucleo-hex" filter="url(#hh-col-brillo)" />
        <polygon points={hexagono(0, 0, HEX * 0.6)} className="hh-col-nucleo-in" />
        <text y={-3} className="hh-col-nucleo-t" filter="url(#hh-col-brillo)">AI</text>
        <text y={23} className="hh-col-nucleo-sub">PUNY</text>
      </g>
      {AGENTES.map((a, i) => {
        const c = pos[a.id];
        if (!c) return null;
        /* Desde dónde llega al desplegarse (el núcleo) y en qué orden. */
        const fx = n.x - c.x, fy = n.y - c.y;
        const vars = { "--d": avance(a.id), "--fx": `${fx.toFixed(1)}px`, "--fy": `${fy.toFixed(1)}px`, "--r": (Math.hypot(fx, fy) / (PASO * 2.2)).toFixed(3) } as Vars;
        return (
          <g key={a.id} transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)})`} style={vars}>
            <g className="hh-col-despliegue">
              <g className="hh-col-celda">
                <g className="hh-col-nodo" role="button" tabIndex={0} data-lumen="off" aria-pressed="false" aria-label={`Agente de ${a.label}`} data-i={i}>
                  <polygon points={hexagono(0, 0, HEX)} className="hh-col-nodo-hex" />
                  <polygon points={hexagono(0, 0, HEX)} className="hh-col-nodo-onda" />
                  <polygon points={hexagono(0, 0, HEX)} pathLength={100} className="hh-col-nodo-traza" />
                  <polygon points={hexagono(0, 0, HEX * 0.8)} className="hh-col-nodo-eco" />
                  <circle cy={-17} r="3" className="hh-col-nodo-punto" />
                  <text y={9} className="hh-col-nodo-t">{a.label}</text>
                  <text y={24} className="hh-col-nodo-n">{String(i + 1).padStart(2, "0")}</text>
                </g>
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
}

/* ── La firma del pie ──
   Se dibuja sola al llegar: cada letra traza su contorno y la tinta se
   revela detrás de la pluma (una máscara con el mismo trazo, más ancho),
   una letra tras otra. Sin JavaScript o con movimiento reducido, firmada. */
function Firma() {
  /* Cada letra se define una vez y se usa tres veces: contorno, pluma y tinta. */
  const usar = (clase: string) =>
    FIRMA.trazos.map((_, i) => <use key={i} href={`#hh-firma-${i}`} className={clase} style={{ "--i": i } as Vars} />);
  return (
    <div className="hh-firma" data-rv>
      <svg viewBox={FIRMA.viewBox} className="hh-firma-svg" role="img" aria-label={`Firma de ${FIRMA.texto}`}>
        <defs>
          {FIRMA.trazos.map((d, i) => <path key={i} id={`hh-firma-${i}`} d={d} pathLength={1} />)}
          <mask id="hh-firma-pluma" maskUnits="userSpaceOnUse">{usar("hh-firma-pluma")}</mask>
        </defs>
        {usar("hh-firma-trazo")}
        <g mask="url(#hh-firma-pluma)">{usar("hh-firma-tinta")}</g>
      </svg>
    </div>
  );
}

function Colmena() {
  const datos = AGENTES.map((a) => ({
    ...a,
    wa: whatsapp(`Hola Hivrido! Me interesa el agente de ${a.label}.`),
  }));
  return (
    <div className="hh-cap-media hh-colmena" data-colmena>
      <svg className="hh-col-defs" aria-hidden="true" focusable="false">
        <defs>
          <filter id="hh-col-brillo" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.5" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <linearGradient id="hh-col-haz-x" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#ff0a82" stopOpacity="0" />
            <stop offset="0.5" stopColor="#ff0a82" stopOpacity="0.16" />
            <stop offset="1" stopColor="#ff0a82" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="hh-col-haz-y" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#ff0a82" stopOpacity="0" />
            <stop offset="0.5" stopColor="#ff0a82" stopOpacity="0.16" />
            <stop offset="1" stopColor="#ff0a82" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
      {/* PUNY vive en el núcleo: un lienzo detrás del hexágono central, que
          le hace de marco. Lo monta cliente.ts; sin WebGL queda el "AI". */}
      <div className="hh-col-escena">
        <PanalSvg p={ANCHO} clase="is-ancho" />
        <PanalSvg p={ALTO} clase="is-alto" />
        <canvas className="hh-col-puny" aria-hidden="true" />
      </div>
      <p className="hh-colmena-pista">Tocá un agente para ver cómo funciona</p>

      <div className="hh-colmena-ficha" data-ficha hidden>
        <div className="hh-colmena-ficha-cab">
          <span data-f="rot" />
          <button type="button" className="hh-colmena-cerrar" data-cerrar aria-label="Cerrar">×</button>
        </div>
        <h4 data-f="headline" />
        <p className="hh-colmena-desc" data-f="desc" />
        <div className="hh-colmena-dato">
          <div>
            <b data-f="stat" />
            <small data-f="statLabel" />
          </div>
          <div className="hh-colmena-barra">
            <div><small>Eficiencia</small><small data-f="energy" /></div>
            <span><i data-f="barra" /></span>
          </div>
        </div>
        <small className="hh-colmena-con">Conectado con</small>
        <div className="hh-colmena-tags" data-f="connected" />
        <a className="hh-colmena-cta hh-haz" data-f="wa" target="_blank" rel="noopener noreferrer">Activar este agente →</a>
      </div>
      <script type="application/json" data-agentes dangerouslySetInnerHTML={{ __html: JSON.stringify(datos).replace(/</g, "\\u003c") }} />
    </div>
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

function Universo() {
  return (
    <section className="hh-uni" id="universo" aria-labelledby="hh-uni-t">
      <header className="hh-sec-cab is-centro" data-rv>
        <p className="hh-rot">El universo</p>
        <h2 id="hh-uni-t" className="hh-sec-t">
          {String(CAPITULOS.length).padStart(2, "0")} disciplinas.<br />
          <span className="is-luz">Un solo anillo.</span>
        </h2>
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

function Pie() {
  const rutas = [...PUERTAS.filter((p) => p.href).map((p) => ({ label: p.label, href: p.href! })), ...MAS_RUTAS];
  return (
    <footer className="hh-pie" data-pie>
      {/* El haz que cruza el pie y atraviesa las letras (cliente.ts lo mueve) */}
      <div className="hh-pie-haz" aria-hidden="true">
        <span className="hh-pie-filo" />
      </div>
      <div className="hh-pie-in">
        <div className="hh-pie-marca">
          <a href="#arriba" data-arriba aria-label="Hivrido, volver al anillo" className="hh-pie-logo">
            <LogoAnimated height={28} startOnView />
          </a>
          <p>Inteligencia creativa. Cine, marcas, software y agentes IA hechos en Argentina.</p>
          <Firma />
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
      <p className="hh-pie-agua" aria-hidden="true">
        {Array.from("HIVRIDO").map((letra, i) => (
          <span key={i} className="hh-pie-lw" style={{ "--i": i } as Vars}>
            <span className="hh-pie-l">{letra}</span>
          </span>
        ))}
      </p>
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
