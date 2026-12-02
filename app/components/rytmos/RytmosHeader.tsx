"use client";

/**
 * Header de la home de RYTMOS: fijo y mínimo. El logo de Hivrido, las anclas
 * de la serie (solo las de las secciones que existen), PLAY y el menú con el
 * mapa completo del sitio. Usa las mismas piezas que el header de PLAY
 * (`.hp-header`, `.hp-nav`, el cajón de PlayMenu): transparente arriba,
 * vidrio al bajar.
 */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import LogoAnimated from "../ui/LogoAnimated";
import PlayMenu, { type MenuItem } from "../play/PlayMenu";
import { jumpTo } from "../play/jump";

export default function RytmosHeader({
  anclas,
  menu,
  nombre,
  casting,
}: {
  anclas: MenuItem[];
  menu: MenuItem[];
  nombre: string;
  /** Con casting abierto, el botón de arriba lleva ahí en vez de a PLAY. */
  casting?: string;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [abierto, setAbierto] = useState(false);
  const cerrar = useCallback(() => setAbierto(false), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header className={`hp-header ry-header${scrolled ? " is-scrolled" : ""}${abierto ? " menu-abierto" : ""}`}>
        <Link href="/" onClick={(e) => jumpTo(e, "/")} className="hp-logo" aria-label="Hivrido, inicio">
          <LogoAnimated height={22} delay={300} />
        </Link>

        {anclas.length > 0 && (
          <nav className="hp-nav" aria-label={nombre}>
            <span className="ry-nav-label" aria-hidden="true">{nombre}</span>
            {anclas.map((a) => (
              <Link key={a.href} href={a.href} onClick={(e) => jumpTo(e, a.href)}>
                {a.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="ry-header-end">
          {casting ? (
            <Link href={casting} className="ry-play-link is-casting" data-medir="casting_click" data-medir-origen="header">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
              <span className="ry-play-largo">Sumate al </span>casting
            </Link>
          ) : (
            <Link href="/play/" className="ry-play-link" data-medir="explorar_play" data-medir-origen="header">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
              Play
            </Link>
          )}
          {/* El mismo botón que el header del resto del sitio (globals.css,
              `.nav-btn-*`): queda encima del cajón y lo abre y lo cierra. */}
          <button
            type="button"
            className={`nav-btn-wrap${abierto ? " open" : ""}`}
            onClick={() => setAbierto((v) => !v)}
            aria-expanded={abierto}
            aria-controls="ry-menu"
            aria-label={abierto ? "Cerrar el menú" : "Abrir el menú"}
          >
            <span className="nav-btn-text">{abierto ? "Cerrar" : "Menu"}</span>
            <span className="nav-btn-lines" aria-hidden="true"><span /><span /><span /></span>
          </button>
        </div>
      </header>

      <PlayMenu id="ry-menu" open={abierto} onClose={cerrar} items={menu} title="Navegación" conCierre={false} />
    </>
  );
}
