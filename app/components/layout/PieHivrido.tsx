"use client";

/* eslint-disable @next/next/no-html-link-for-pages */

import { useEffect, useRef, type CSSProperties, type MouseEvent } from "react";
import LogoAnimated from "../ui/LogoAnimated";
import { MAS_RUTAS, PUERTAS } from "../../lib/mapa";
import { INSTAGRAM, MAIL, mail, mensajeGeneral, whatsapp } from "../../lib/contacto";
import { reducedMotion } from "../immersive/quality";
import { montarPie } from "../../../src/home/pie";
import "../../../src/home/pie.css";

/**
 * El pie de Hivrido: mapa del sitio, el HIVRIDO gigante que sube letra por
 * letra y el haz de luz que lo atraviesa y sigue al puntero.
 *
 * Uno solo para la portada y para las páginas de Next, así no se separan:
 * - En la portada (`portada`) lo renderiza a HTML scripts/build-web-home.mjs
 *   dentro de `.hh`; ahí no corre React y el movimiento lo pone
 *   src/home/cliente.ts. El logo y «Volver arriba» van al anillo (#arriba).
 * - En una página de Next trae sus propios tokens (`.hh-pie-suelto`), monta
 *   el movimiento desde el efecto y «Volver arriba» sube al principio.
 *
 * `<a>` comunes y no <Link>: en la portada no hay router.
 */

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/** `conMail={false}`: el pie sin la dirección de correo (diseño web la saca). */
export default function PieHivrido({ ruta, portada = false, conMail = true }: { ruta: string; portada?: boolean; conMail?: boolean }) {
  const pie = useRef<HTMLElement>(null);
  const rutas = [...PUERTAS.filter((p) => p.href).map((p) => ({ label: p.label, href: p.href! })), ...MAS_RUTAS];

  useEffect(() => {
    if (!pie.current) return;
    return montarPie(pie.current, reducedMotion());
  }, []);

  const subir = (e: MouseEvent) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
  };

  return (
    <footer ref={pie} className={portada ? "hh-pie" : "hh-pie hh-pie-suelto"} data-pie>
      {/* El haz que cruza el pie y atraviesa las letras (pie.ts lo mueve) */}
      <div className="hh-pie-haz" aria-hidden="true">
        <span className="hh-pie-filo" />
      </div>
      <div className="hh-pie-in">
        <div className="hh-pie-marca">
          {portada ? (
            <a href="#arriba" data-arriba aria-label="Hivrido, volver al anillo" className="hh-pie-logo">
              <LogoAnimated height={28} startOnView />
            </a>
          ) : (
            <a href="/" aria-label="Hivrido, ir a la portada" className="hh-pie-logo">
              <LogoAnimated height={28} startOnView />
            </a>
          )}
          <p>Inteligencia creativa. Cine, marcas, software y agentes IA hechos en Argentina.</p>
        </div>
        <nav className="hh-pie-mapa" aria-label="Mapa del sitio">
          <div>
            <span className="hh-pie-rot">Hivrido</span>
            {rutas.map((r) => (
              <a key={r.href} href={r.href} aria-current={r.href === ruta ? "page" : undefined}>
                {r.label}
              </a>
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
            <a href={whatsapp(mensajeGeneral(ruta, "el pie"))} target="_blank" rel="noopener noreferrer" data-wa-origen="el pie">WhatsApp</a>
            {conMail && <a href={mail("Consulta desde hivrido.com")}>{MAIL}</a>}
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
        {portada ? (
          <a href="#arriba" data-arriba>Volver arriba ↑</a>
        ) : (
          <a href="#top" onClick={subir}>Volver arriba ↑</a>
        )}
      </div>
    </footer>
  );
}
