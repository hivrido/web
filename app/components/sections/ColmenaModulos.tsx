"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import "./colmena-modulos.css";

/**
 * Los seis módulos de la colmena como un panal 3D: hexágonos con canto en
 * relieve sobre una red por la que corren datos. El panal se inclina hacia el
 * puntero; el módulo activo se eleva con la luz recorriendo su borde y la
 * consola de al lado cuenta qué hace. Los módulos se recorren solos mientras
 * la sección está en pantalla y nadie los toca; tocarlos, pasar el mouse o
 * usar las flechas toma el control.
 *
 * Todo el volumen es CSS (capas en translateZ); el JavaScript solo lleva el
 * módulo activo y la inclinación, y se duerme fuera de pantalla.
 */

const Ico = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

const MODULOS = [
  {
    clave: "Análisis",
    icono: <Ico><circle cx="12" cy="4" r="2.2" /><circle cx="4.5" cy="19" r="2.2" /><circle cx="19.5" cy="19" r="2.2" /><path d="M12 6.2 4.5 16.8M12 6.2l7.5 10.6M6.7 19h10.6" /></Ico>,
    titulo: "Agentes que analizan",
    texto: "Monitorean tu mercado, competencia y audiencia en tiempo real. Sin dashboards manuales. Sin demoras.",
  },
  {
    clave: "Ejecución",
    icono: <Ico><circle cx="12" cy="12" r="3" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" /></Ico>,
    titulo: "Agentes que ejecutan",
    texto: "Automatizan tareas de alto volumen: contenido, reportes, seguimiento, actualización de sistemas y campañas. 24/7.",
  },
  {
    clave: "Optimización",
    icono: <Ico><path d="M23 4v6h-6" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" /></Ico>,
    titulo: "Agentes que optimizan",
    texto: "Cada ciclo mejora el anterior. Aprenden de los resultados y ajustan estrategia, presupuesto y mensajes automáticamente.",
  },
  {
    clave: "Producción",
    icono: <Ico><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" /></Ico>,
    titulo: "Producción a escala",
    texto: "Generan creatividades, copies y variaciones en masa. La visión humana define la dirección — la IA produce sin límite.",
  },
  {
    clave: "Integración",
    icono: <Ico><path d="M12 2 2 7l10 5 10-5-10-5z" /><path d="m2 17 10 5 10-5M2 12l10 5 10-5" /></Ico>,
    titulo: "Integración total",
    texto: "Se conectan a tus APIs, CRM, plataformas de ads, ecommerce y canales de comunicación. Sin fricciones.",
  },
  {
    clave: "Escala",
    icono: <Ico><path d="M23 6l-9.5 9.5-5-5L1 18" /><path d="M17 6h6v6" /></Ico>,
    titulo: "Escalado sin fricción",
    texto: "La colmena crece con tu negocio. Más volumen, misma calidad. Sin contratar más equipo ni perder velocidad.",
  },
];

/* El panal en unidades: hexágono de 100 de ancho, 10 de separación. Dos
   filas de tres, la de abajo corrida medio hexágono. */
const W = 100, H = 115.47, G = 10;
const ANCHO = 3 * W + 2 * G + (W + G) / 2;
const ALTO = H + 0.75 * H + G * 0.866;
const CELDAS = MODULOS.map((_, i) => {
  const fila = i < 3 ? 0 : 1, col = i % 3;
  const x = col * (W + G) + (fila ? (W + G) / 2 : 0);
  const y = fila * (0.75 * H + G * 0.866);
  return { x, y, cx: x + W / 2, cy: y + H / 2 };
});
/* La red: cada par de celdas vecinas */
const ENLACES: [number, number][] = [];
CELDAS.forEach((a, i) => CELDAS.forEach((b, j) => {
  if (j > i && Math.hypot(a.cx - b.cx, a.cy - b.cy) < W + G + 4) ENLACES.push([i, j]);
}));

const PASO_MS = 4200;
type Vars = CSSProperties & Record<`--${string}`, string | number>;

export default function ColmenaModulos() {
  const [activo, setActivo] = useState(0);
  const [vivo, setVivo] = useState(false);
  const [quieto, setQuieto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const panal = useRef<HTMLDivElement>(null);
  const manual = useRef(0);

  const elegir = useCallback((i: number, porMano = true) => {
    if (porMano) manual.current = performance.now();
    setActivo(((i % MODULOS.length) + MODULOS.length) % MODULOS.length);
  }, []);

  /* En pantalla: anima y recorre; fuera, todo quieto */
  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const io = new IntersectionObserver(([e]) => {
      setVivo(e.isIntersecting);
      setQuieto(mq.matches);
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* El recorrido solo: avanza si nadie tocó un módulo en el último ciclo */
  useEffect(() => {
    if (!vivo || quieto) return;
    const id = setInterval(() => {
      if (performance.now() - manual.current < PASO_MS * 1.6) return;
      setActivo((a) => (a + 1) % MODULOS.length);
    }, PASO_MS);
    return () => clearInterval(id);
  }, [vivo, quieto]);

  /* La inclinación hacia el puntero, con un cuadro por movimiento */
  useEffect(() => {
    const el = caja.current, p = panal.current;
    if (!el || !p || !vivo || quieto || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let raf = 0, mx = 0, my = 0;
    const mover = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - 0.5;
      my = (e.clientY - r.top) / r.height - 0.5;
      if (!raf) raf = requestAnimationFrame(() => {
        raf = 0;
        p.style.setProperty("--cm-ry", `${(mx * 16).toFixed(2)}deg`);
        p.style.setProperty("--cm-rx", `${(-my * 12).toFixed(2)}deg`);
      });
    };
    const salir = () => {
      p.style.setProperty("--cm-ry", "0deg");
      p.style.setProperty("--cm-rx", "0deg");
    };
    el.addEventListener("pointermove", mover);
    el.addEventListener("pointerleave", salir);
    return () => {
      el.removeEventListener("pointermove", mover);
      el.removeEventListener("pointerleave", salir);
      cancelAnimationFrame(raf);
    };
  }, [vivo, quieto]);

  const m = MODULOS[activo];
  const num = (i: number) => String(i + 1).padStart(2, "0");

  return (
    <div
      ref={caja}
      className={`cm${vivo ? " is-vivo" : ""}`}
      style={{ "--cm-paso": `${PASO_MS}ms` } as Vars}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); elegir(activo + 1); }
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); elegir(activo - 1); }
      }}
    >
      <div className="cm-escena">
        <div ref={panal} className="cm-panal" style={{ aspectRatio: `${ANCHO} / ${ALTO}` }}>
          {/* La red por la que corren los datos, debajo de las celdas */}
          <svg className="cm-red" viewBox={`0 0 ${ANCHO} ${ALTO}`} aria-hidden="true">
            {ENLACES.map(([a, b]) => {
              const on = a === activo || b === activo;
              const d = `M${CELDAS[a].cx} ${CELDAS[a].cy}L${CELDAS[b].cx} ${CELDAS[b].cy}`;
              return (
                <g key={`${a}-${b}`} className={on ? "is-on" : undefined}>
                  <path d={d} className="cm-red-base" />
                  <path d={d} className="cm-red-dato" pathLength={1} style={{ "--d": `${((a + b) % 5) * 0.37}s` } as Vars} />
                </g>
              );
            })}
          </svg>

          <div className="cm-celdas" role="tablist" aria-label="Módulos de la colmena">
            {MODULOS.map((mod, i) => (
              <button
                key={mod.clave}
                type="button"
                role="tab"
                id={`cm-tab-${i}`}
                aria-selected={i === activo}
                aria-controls="cm-consola"
                tabIndex={i === activo ? 0 : -1}
                data-lumen="off"
                className={`cm-hex${i === activo ? " is-activo" : ""}`}
                style={{
                  left: `${(CELDAS[i].x / ANCHO) * 100}%`,
                  top: `${(CELDAS[i].y / ALTO) * 100}%`,
                  width: `${(W / ANCHO) * 100}%`,
                  height: `${(H / ALTO) * 100}%`,
                  "--i": i,
                } as Vars}
                onClick={() => elegir(i)}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") elegir(i); }}
              >
                <span className="cm-hex-3d">
                  <span className="cm-cara cm-canto" style={{ "--z": -18 } as Vars} />
                  <span className="cm-cara cm-canto" style={{ "--z": -12 } as Vars} />
                  <span className="cm-cara cm-canto" style={{ "--z": -6 } as Vars} />
                  <span className="cm-cara cm-borde" />
                  <span className="cm-cara cm-tapa">
                    <span className="cm-hex-ico">{mod.icono}</span>
                    <span className="cm-hex-clave">{mod.clave}</span>
                    <span className="cm-hex-n">{num(i)}</span>
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* La consola: qué hace el módulo activo */}
      <div className="cm-consola" id="cm-consola" role="tabpanel" aria-labelledby={`cm-tab-${activo}`} aria-live="polite">
        <span className="cm-consola-haz" aria-hidden="true" />
        <div className="cm-consola-cab">
          <span className="cm-led" aria-hidden="true" />
          <span>PUNY · módulo {num(activo)}</span>
          <span className="cm-consola-total" aria-hidden="true">{num(activo)} / {num(MODULOS.length - 1)}</span>
        </div>
        <div className="cm-consola-cuerpo" key={activo}>
          <span className="cm-consola-ico" aria-hidden="true">{m.icono}</span>
          <h3 className="cm-consola-t">{m.titulo}</h3>
          <p className="cm-consola-p">{m.texto}</p>
        </div>
        {/* Señal de actividad, decorativa */}
        <svg className="cm-onda" viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 20 Q 15 4 30 20 T 60 20 T 90 20 T 120 20 T 150 20 T 180 20 T 210 20 T 240 20 T 270 20 T 300 20 T 330 20 T 360 20" />
        </svg>
        <div className="cm-consola-pie">
          <div className="cm-pasos" aria-hidden="true">
            {MODULOS.map((mod, i) => (
              <i key={mod.clave} className={i === activo ? "is-on" : i < activo ? "is-hecho" : undefined} />
            ))}
          </div>
          <div className="cm-flechas">
            <button type="button" className="cm-flecha" aria-label="Módulo anterior" onClick={() => elegir(activo - 1)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
            </button>
            <button type="button" className="cm-flecha" aria-label="Módulo siguiente" onClick={() => elegir(activo + 1)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
