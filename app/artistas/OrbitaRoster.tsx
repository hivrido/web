"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { OrbitaDatos } from "./orbita";

/**
 * La órbita del roster: un artista al frente y el roster entero girando a su
 * alrededor en un anillo de fichas curvas, inclinado y visto desde abajo.
 *
 * Cada ficha está cortada en tiras finas paradas sobre un cilindro, así se
 * curva de verdad con el anillo; el anillo gira con un solo `rotateY` sobre
 * su contenedor y nada más se mueve por cuadro. Las fichas que pasan por
 * detrás se apagan a silueta. Cuando la ficha de uno de los artistas con
 * retrato cruza por delante, ese artista pasa al centro y su color tiñe la
 * escena: el anillo decide quién habla.
 *
 * La escena es un escenario fijo de 1200 × 840 escalado al ancho. En pantallas
 * chicas no baja de la mitad: se recorta a los lados y se queda el centro.
 * Corre solo mientras se ve; con movimiento reducido queda quieta.
 */

const ANCHO = 1200;
const ALTO = 840;
const R = 330; // radio del anillo
const PASO = 3.4; // grados por tira: menos tiras se ven facetadas
const VUELTA = 44; // segundos por vuelta
const TURNO = 6.5; // segundos de cada retrato al frente
const FILAS = [
  { y: -62, alto: 60, arco: 38 }, // fichas, primera fila
  { y: 14, alto: 60, arco: 38 }, // fichas, segunda fila
  { y: 104, alto: 84, arco: 21 }, // fotos
];

type Panel = { phi: number; arco: number; y: number; alto: number; html: string; prota: number };

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const ESTRELLA = '<svg viewBox="-12 -12 24 24"><path d="M0-12C.8-3.2 2.4-1.2 10 0C2.4 1.2.8 3.2 0 12C-.8 3.2-2.4 1.2-10 0C-2.4-1.2-.8-3.2 0-12Z" fill="currentColor"/></svg>';

function paneles({ fichas, protagonistas, fotos }: OrbitaDatos): Panel[] {
  const out: Panel[] = [];
  /* Las fichas, repartidas en dos filas y desfasadas entre sí */
  const mitad = Math.ceil(fichas.length / 2);
  fichas.forEach((f, i) => {
    const fila = i < mitad ? FILAS[0] : FILAS[1];
    const j = i < mitad ? i : i - mitad;
    const n = i < mitad ? mitad : fichas.length - mitad;
    const phi = (360 / n) * j + (i < mitad ? 0 : 180 / n);
    out.push({
      phi,
      arco: fila.arco,
      y: fila.y,
      alto: fila.alto,
      prota: protagonistas.findIndex((p) => p.slug === f.slug),
      html:
        `<div class="pn ficha" style="--c:${f.hex}"><div class="ct"><i>${ESTRELLA}</i>` +
        `<b>${esc(f.nombre)}</b><small>${esc(f.alias)}</small></div></div>`,
    });
  });
  /* Las fotos, una fila más abajo */
  fotos.forEach((f, i) => {
    out.push({
      phi: (360 / fotos.length) * i + 9,
      arco: FILAS[2].arco,
      y: FILAS[2].y,
      alto: FILAS[2].alto,
      prota: -1,
      html: `<div class="pn foto" style="--c:${f.hex};background-image:url(${f.img})"></div>`,
    });
  });
  return out;
}

export default function OrbitaRoster({ datos }: { datos: OrbitaDatos }) {
  const raiz = useRef<HTMLDivElement>(null);
  const mundo = useRef<HTMLDivElement>(null);
  const giro = useRef<HTMLDivElement>(null);
  const [frente, setFrente] = useState(0);
  const prota = datos.protagonistas[frente];

  /* El centro rota solo: arranca por uno al azar y cambia cada TURNO
     segundos, mientras se ve. El primer render es el 0 en servidor y
     cliente; el azar entra recién en el efecto, sin romper la hidratación. */
  useEffect(() => {
    const n = datos.protagonistas.length;
    if (n < 2) return;
    const azar = requestAnimationFrame(() => setFrente(Math.floor(Math.random() * n)));
    let reloj = 0;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => {
      clearInterval(reloj);
      if (e.isIntersecting && !quieto) reloj = window.setInterval(() => setFrente((f) => (f + 1) % n), TURNO * 1000);
    });
    io.observe(raiz.current!);
    return () => {
      cancelAnimationFrame(azar);
      clearInterval(reloj);
      io.disconnect();
    };
  }, [datos]);

  /* El escenario, escalado al ancho */
  useLayoutEffect(() => {
    const el = raiz.current!;
    const ro = new ResizeObserver(([e]) => {
      const w = e.contentRect.width;
      const s = Math.min(1, Math.max(0.52, w / ANCHO));
      el.style.setProperty("--orb-s", String(s));
      el.style.setProperty("--orb-x", `${(w - ANCHO * s) / 2}px`);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* El anillo: se arma una vez y gira mientras se ve */
  useEffect(() => {
    const el = raiz.current!;
    const spin = giro.current!;
    const world = mundo.current!;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rad = Math.PI / 180;

    const lista = paneles(datos).map((p) => {
      const n = Math.ceil(p.arco / PASO);
      const d = p.arco / n;
      const W = R * p.arco * rad;
      const tira = W / n;
      const cuerda = 2 * R * Math.sin((d * rad) / 2) + 1.2;
      const nodo = document.createElement("div");
      nodo.className = "orb-pnl";
      let html = "";
      for (let i = 0; i < n; i++) {
        const a = p.phi - p.arco / 2 + d * (i + 0.5);
        html +=
          `<div class="orb-st" style="width:${cuerda.toFixed(2)}px;height:${p.alto}px;left:${(-cuerda / 2).toFixed(2)}px;` +
          `top:${p.y - p.alto / 2}px;transform:rotateY(${a.toFixed(3)}deg) translateZ(${(R * Math.cos((d * rad) / 2)).toFixed(2)}px)">` +
          `<div style="position:absolute;top:0;width:${W.toFixed(1)}px;height:${p.alto}px;left:${(-(i * tira) - (cuerda - tira) / 2).toFixed(2)}px">${p.html}</div></div>`;
      }
      nodo.innerHTML = html;
      spin.appendChild(nodo);
      return { nodo, phi: p.phi, prota: p.prota, atras: null as boolean | null };
    });

    const ubicar = (a: number) => {
      spin.style.transform = `rotateY(${a.toFixed(2)}deg)`;
      for (const p of lista) {
        const ang = (((p.phi + a) % 360) + 540) % 360 - 180; // -180..180, 0 = de frente
        const atras = Math.cos(ang * rad) < 0.02;
        if (atras !== p.atras) {
          p.atras = atras;
          p.nodo.classList.toggle("is-atras", atras);
        }
      }
    };

    /* Arranca con el primero de frente */
    const inicio = -(lista.find((p) => p.prota === 0)?.phi ?? 0);
    ubicar(inicio);
    if (quieto) return () => lista.forEach((p) => p.nodo.remove());

    /* El puntero inclina apenas el mundo: la escena responde sin marear */
    const ptr = { x: 0, y: 0 };
    const alMover = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      ptr.x = (e.clientX - r.left) / r.width - 0.5;
      ptr.y = (e.clientY - r.top) / r.height - 0.5;
    };
    const alSalir = () => {
      ptr.x = 0;
      ptr.y = 0;
    };
    el.addEventListener("pointermove", alMover, { passive: true });
    el.addEventListener("pointerleave", alSalir);

    let raf = 0;
    let previo = 0;
    let angulo = inicio;
    let rx = 0;
    let ry = 0;
    const cuadro = (t: number) => {
      const dt = Math.min(0.1, Math.max(0, (t - previo) / 1000));
      previo = t;
      angulo += (360 / VUELTA) * dt;
      const k = 1 - Math.pow(0.94, dt * 60);
      rx += (-ptr.y * 5 - rx) * k;
      ry += (ptr.x * 7 - ry) * k;
      world.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      ubicar(angulo);
      raf = requestAnimationFrame(cuadro);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (e.isIntersecting) {
        previo = performance.now();
        raf = requestAnimationFrame(cuadro);
      }
    });
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener("pointermove", alMover);
      el.removeEventListener("pointerleave", alSalir);
      lista.forEach((p) => p.nodo.remove());
    };
  }, [datos]);

  const total = datos.fichas.length;
  return (
    <div ref={raiz} className="art-orb" style={{ "--orb-ac": prota.hex } as CSSProperties}>
      <div className="orb-escena">
        {/* El halo del que está al frente, en su color */}
        <span className="orb-halo" aria-hidden="true" />

        <div className="orb-camara" aria-hidden="true">
          <div ref={mundo} className="orb-mundo">
            <div className="orb-retratos">
              {/* <img> y no next/image: las variantes ya salen a medida del
                  prebuild y el sitio corre con images.unoptimized. */}
              {datos.protagonistas.map((p, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={p.img}
                  src={p.img}
                  alt=""
                  className={i === frente ? "is-frente" : undefined}
                  decoding="async"
                  fetchPriority={i === 0 ? "high" : "low"}
                />
              ))}
            </div>
            <div className="orb-centro">
              <div className="orb-incl">
                <div className="orb-trazo" />
                <div ref={giro} className="orb-giro" />
              </div>
            </div>
          </div>
        </div>

        {/* Los hilos que unen las tarjetas sueltas con el anillo */}
        <svg className="orb-hilos" viewBox={`0 0 ${ANCHO} ${ALTO}`} aria-hidden="true">
          <path className="base" style={{ "--len": "260" } as CSSProperties} d="M200 372C200 452 236 520 330 536" />
          <path className="base" style={{ "--len": "250" } as CSSProperties} d="M1010 470C1008 526 976 566 870 578" />
          <path className="pulso" d="M200 372C200 452 236 520 330 536" />
          <path className="pulso is-b" d="M1010 470C1008 526 976 566 870 578" />
        </svg>

        <div className="orb-tarjeta is-izq">
          <div className="orb-flota">
            <span className="orb-eq" aria-hidden="true"><b /><b /><b /><b /><b /></span>
            <strong>{total} artistas</strong>
            <p>Cada uno con su color, su ficha y su URL.</p>
          </div>
        </div>
        <div className="orb-tarjeta is-der">
          <div className="orb-flota">
            <span className="orb-caras" aria-hidden="true">
              {datos.protagonistas
                .filter((p, i, t) => t.findIndex((q) => q.slug === p.slug) === i)
                .map((p) => (
                <i key={p.slug} style={{ backgroundImage: `url(${p.img})`, "--c": p.hex } as CSSProperties} />
              ))}
              <i className="is-mas">+</i>
            </span>
            <strong>El roster está abierto</strong>
            <a href="#sumate" className="orb-tarjeta-link">Sumate</a>
          </div>
        </div>

        <div className="orb-sello" aria-hidden="true">
          <svg className="orb-sello-giro" viewBox="0 0 100 100">
            <defs>
              <path id="orb-circ" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1 -76 0" />
            </defs>
            <text>
              <textPath href="#orb-circ" textLength="236">ROSTER · HIVRIDO · REPRESENTACIÓN ·</textPath>
            </text>
          </svg>
          <span className="orb-sello-estrella" dangerouslySetInnerHTML={{ __html: ESTRELLA }} />
        </div>

        {/* Quién está al frente: lo único de la escena que se lee y se clickea */}
        <div className="orb-frente">
          <span className="orb-frente-rot">Al frente</span>
          <a key={prota.slug} href={`/artistas/${prota.slug}`} className="orb-frente-cta">
            <span className="orb-frente-alias">{prota.alias}</span>
            <span className="orb-frente-nombre">{prota.nombre}</span>
            <span className="orb-frente-ver">
              Ver ficha
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
