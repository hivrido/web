"use client";
import { useState } from "react";
import LogoAnimated from "../ui/LogoAnimated";
import ScrambleLink from "../ui/ScrambleLink";
import WaGeneral from "../../components/ui/WaGeneral";
import "./header-home.css";

/* El menú es el mismo mapa que dibujan las fichas del cosmos: una entrada por
   tarjeta, en su orden —el del anillo en `public/cosmos/projects.js`, que
   arranca en ARTISTAS y cierra en la colmena—. Se fueron las anclas a
   secciones —#sec1, #sec4— porque la raíz ya no es la página larga sino el
   anillo, y ahí no existen.

   Home va primero y no espeja ninguna tarjeta: es la vuelta a la portada, que
   desde una ruta interna no tiene otra puerta.

   Si acá y allá el orden se separa, el menú deja de ser el mapa del sitio y
   pasa a ser una lista de links: lo mismo dos veces en dos ordenes distintos.
   Esta lista está duplicada a mano en el drawer de `public/web/index.html`, que no
   comparte código con este componente; las dos se mueven juntas. */
const NAV_ITEMS = [
  /* Home es el anillo: se sirve en / (public/web/index.html). */
  { label: "Home",         href: "/" },
  { label: "Artistas",     href: "/artistas/" },
  { label: "Hivrido PLAY", href: "/play/" },
  { label: "Grow Digital", href: "/diseno-web/" },
  { label: "Branding",     href: "/branding/" },
  { label: "Equipo",       href: "/equipo/" },
  { label: "Publicidad",   href: "/publicidad/" },
  { label: "Agentes IA",   href: "/agentes/" },
];


/**
 * @param base Prefijo para los enlaces de ancla. Vacío en el home, donde las
 *   secciones están en la misma página. Desde otra ruta hay que anteponer "/"
 *   o el ancla no lleva a ninguna parte: #sec1 solo existe en el home.
 */
/** `conMail={false}`: el menú ofrece solo WhatsApp, sin el correo.
 *  `conPlay` (por defecto): el header de la home —la píldora dorada de PLAY
 *  en lugar del Instagram— y el menú con sus etiquetas en blanco, alineado a
 *  la izquierda. Todas las secciones lo llevan; `conPlay={false}` deja el
 *  header viejo, con Instagram. */
export default function Header({ base = "", logoDelay, conMail = true, conPlay = true }: { base?: string; logoDelay?: number; conMail?: boolean; conPlay?: boolean }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const linkTo = (href: string) => (href.startsWith("#") ? `${base}${href}` : href);

  return (
    <>
      <header className="main-header">
        {/* El logo siempre vuelve a la raíz, que es el anillo. Va con <a> y no
            con <Link>: "/" lo sirve un rewrite a public/web/index.html, y la
            navegación cliente de Next cargaría app/page.tsx en su lugar. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="logo-holder" onClick={close}>
          {/* El logo arranca invisible y se dibuja al vencer el retardo. El
              valor por defecto espera al preloader de la home; en una página
              que no lo tiene hay que acortarlo o el header se ve vacío. */}
          <LogoAnimated delay={logoDelay} />
        </a>

        <div className="header-right">
          <div className="header-social">
            {/* El de la marca, el mismo que la portada institucional y que el
                casting. La cuenta se mudó a @hivrido.product.x1_ok: todos los
                lugares apuntan al mismo lado o el sitio manda a la gente a un
                perfil que ya no se usa. */}
            {conPlay ? (
              // PLAY tiene su propio header: se entra con navegación completa, como desde el pie.
              // eslint-disable-next-line @next/next/no-html-link-for-pages
              <a href="/play/" className="play-btn" aria-label="Hivrido PLAY">
                <span className="play-btn-ico" aria-hidden="true">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z" fill="currentColor" /></svg>
                </span>
                <span className="play-btn-txt" aria-hidden="true">Play</span>
              </a>
            ) : (
            <a href="https://www.instagram.com/hivrido.product.x1_ok/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                <circle cx="12" cy="12" r="4.5"/>
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
              </svg>
            </a>
            )}
          </div>
          <div
            className={`nav-btn-wrap${open ? " open" : ""}`}
            onClick={() => setOpen((v) => !v)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen((v) => !v); } }}
            role="button"
            tabIndex={0}
            aria-label="Menú"
            aria-expanded={open}
          >
            <span className="nav-btn-text">{open ? "Cerrar" : "Menu"}</span>
            <div className="nav-btn-lines">
              <span />
              <span />
              <span />
            </div>
          </div>
        </div>
      </header>

      <div className={`nav-overlay-bg${open ? " open" : ""}`} onClick={close} />

      <nav className={`nav-drawer${open ? " open" : ""}${conPlay ? " nav-drawer-home" : ""}`}>
        <div className="nav-title-dec">Navegación</div>
        <ul className="nav-menu">
          {NAV_ITEMS.map((item, i) => (
            <li key={item.href}>
              <ScrambleLink
                label={item.label}
                href={linkTo(item.href)}
                index={i}
                delay={open ? `${i * 0.05 + 0.1}s` : "0s"}
                onClick={close}
              />
            </li>
          ))}
        </ul>
        <div className="nav-cta">
          <WaGeneral lugar="el menú">+ Contacto</WaGeneral>
          {conMail && <a href="mailto:hivridoads@gmail.com">hivridoads@gmail.com</a>}
        </div>
      </nav>
    </>
  );
}
