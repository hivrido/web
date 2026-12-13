"use client";

/**
 * Header de la home: transparente arriba, vidrio al bajar. El logo, accesos
 * a PLAY y al anillo, y un menú a pantalla completa con todas las puertas
 * del sitio (app/lib/mapa.ts), numeradas como en /web/.
 */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import LogoAnimated from "../ui/LogoAnimated";
import Enlace from "../ui/Enlace";
import WaGeneral from "../ui/WaGeneral";
import { PUERTAS } from "../../lib/mapa";
import { MAIL, mail } from "../../lib/contacto";

export default function HomeHeader() {
  const [bajo, setBajo] = useState(false);
  const [abierto, setAbierto] = useState(false);
  const cerrar = useCallback(() => setAbierto(false), []);

  useEffect(() => {
    const onScroll = () => setBajo(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!abierto) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && cerrar();
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [abierto, cerrar]);

  const rutas = PUERTAS.filter((p) => p.href);

  return (
    <>
      <header className={`hh-header${bajo ? " is-bajo" : ""}${abierto ? " is-abierto" : ""}`}>
        <Link href="/" className="hh-header-logo" aria-label="Hivrido, inicio" onClick={cerrar}>
          <LogoAnimated height={22} delay={400} />
        </Link>

        <nav className="hh-header-nav" aria-label="Accesos">
          <Link href="/play/" className="hh-header-link" data-medir="explorar_play" data-medir-origen="header">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            Play
          </Link>
          <Enlace href="/web/" className="hh-header-link is-anillo" data-medir="anillo_click" data-medir-origen="header">
            <span className="hh-header-orbita" aria-hidden="true" />
            El anillo
          </Enlace>
          <button
            type="button"
            className={`nav-btn-wrap${abierto ? " open" : ""}`}
            onClick={() => setAbierto((v) => !v)}
            aria-expanded={abierto}
            aria-controls="hh-menu"
            aria-label={abierto ? "Cerrar el menú" : "Abrir el menú"}
          >
            <span className="nav-btn-text">{abierto ? "Cerrar" : "Menu"}</span>
            <span className="nav-btn-lines" aria-hidden="true"><span /><span /><span /></span>
          </button>
        </nav>
      </header>

      <div id="hh-menu" className={`hh-menu${abierto ? " is-abierto" : ""}`} aria-hidden={!abierto} inert={!abierto}>
        <p className="hh-menu-rot">Navegación</p>
        <ul className="hh-menu-lista">
          {rutas.map((p, i) => (
            <li key={p.href} style={{ "--i": i } as React.CSSProperties}>
              <Enlace href={p.href!} onClick={cerrar}>
                <span className="hh-menu-n">{p.n}</span>
                <span className="hh-menu-label">{p.label}</span>
                <span className="hh-menu-bajada">{p.bajada}</span>
              </Enlace>
            </li>
          ))}
        </ul>
        <div className="hh-menu-pie">
          <WaGeneral lugar="el menú">+ Contacto por WhatsApp</WaGeneral>
          <a href={mail("Consulta desde hivrido.com")}>{MAIL}</a>
        </div>
      </div>
    </>
  );
}
