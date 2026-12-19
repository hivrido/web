"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import MonedaArtista from "./MonedaArtista";

/**
 * La ficha del roster como una pieza con cuerpo.
 *
 * No es una tarjeta plana que se tuerce: tiene grosor. El canto es el de
 * f2incorporate y del disco del portal de la home —sombras sólidas apiladas
 * hacia abajo, del acento del artista a casi negro (`--canto` en
 * artistas.css)—: se eleva con el puntero y se hunde al presionar. Delante, las
 * capas de tipografía se despegan a distinta profundidad y el sello —la cifra
 * del artista acuñada en una moneda que gira— flota más adelante que todo.
 *
 * Tres cosas la mueven, sumadas:
 * - El puntero: la inclina hacia donde está, con inercia (la persigue, no
 *   salta), y mueve la luz especular y el brillo holográfico.
 * - El desplazamiento: mientras cruza la pantalla la pieza cabecea —entra
 *   mirando hacia arriba y sale mirando hacia abajo—. Es lo que hace que en
 *   un teléfono, donde no hay "pasar por encima", también se lea en 3D.
 * - Un toque: en táctil la inclina hacia el dedo un rato y la suelta.
 *
 * Nada pasa por el estado de React: todo se escribe en variables CSS dentro
 * de un rAF que se apaga solo cuando la pieza llega a reposo.
 *
 * La entrada al hacer scroll solo se arma si el JS corre: sin él, la ficha
 * se ve quieta y entera en vez de quedar escondida esperando una clase.
 */

/** Inclinación máxima con el puntero, en grados. */
const GIRO_X = 11;
const GIRO_Y = 15;
/** Cabeceo máximo mientras cruza la pantalla. */
const GIRO_SCROLL = 7;
/** Cuánto se acerca el valor pintado al buscado en cada cuadro (0–1). */
const SEGUIMIENTO = 0.11;

type Props = {
  href: string;
  style?: CSSProperties;
  /** Posición en el roster: el número grande del fondo. */
  indice: number;
  /** Lo que va acuñado en el sello (la leyenda del emblema). */
  sello: string;
  /** Grabado en el borde de la moneda. */
  nombre: string;
  /** El color del artista (#rrggbb): tiñe el metal. */
  acento: string;
  children: ReactNode;
};

export default function FichaViva({ href, style, indice, sello, nombre, acento, children }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [monedaLista, setMonedaLista] = useState(false);
  const onLista = useCallback((v: boolean) => setMonedaLista(v), []);
  const numero = String(indice + 1).padStart(2, "0");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    /* Entrada: solo las que todavía no se ven. Una ficha que ya está en
       pantalla al cargar no tiene que desaparecer para volver a entrar. */
    let ioEntra: IntersectionObserver | undefined;
    if (el.getBoundingClientRect().top > innerHeight) {
      el.dataset.entra = "espera";
      ioEntra = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          el.dataset.entra = "si";
          ioEntra?.disconnect();
        },
        { rootMargin: "0px 0px -12% 0px" },
      );
      ioEntra.observe(el);
    }

    const puntero = matchMedia("(hover: hover) and (pointer: fine)").matches;

    /* ── El movimiento, con inercia ── */
    let raf = 0;
    const meta = { x: 0.5, y: 0.5, giro: 0, scroll: 0 };
    const hoy = { x: 0.5, y: 0.5, giro: 0, scroll: 0 };

    const pintar = () => {
      hoy.x += (meta.x - hoy.x) * SEGUIMIENTO;
      hoy.y += (meta.y - hoy.y) * SEGUIMIENTO;
      hoy.giro += (meta.giro - hoy.giro) * SEGUIMIENTO;
      hoy.scroll += (meta.scroll - hoy.scroll) * SEGUIMIENTO;
      const px = (hoy.x - 0.5) * 2;
      const py = (hoy.y - 0.5) * 2;
      const s = el.style;
      s.setProperty("--ry", `${(px * GIRO_Y * hoy.giro).toFixed(2)}deg`);
      s.setProperty(
        "--rx",
        `${(-py * GIRO_X * hoy.giro + hoy.scroll * GIRO_SCROLL).toFixed(2)}deg`,
      );
      s.setProperty("--px", (px * hoy.giro).toFixed(3));
      s.setProperty("--py", (py * hoy.giro - hoy.scroll * 0.6).toFixed(3));
      s.setProperty("--mx", `${(hoy.x * 100).toFixed(1)}%`);
      s.setProperty("--my", `${(hoy.y * 100).toFixed(1)}%`);
      s.setProperty("--brillo", hoy.giro.toFixed(3));
      const quieto =
        Math.abs(meta.x - hoy.x) < 0.001 &&
        Math.abs(meta.y - hoy.y) < 0.001 &&
        Math.abs(meta.giro - hoy.giro) < 0.001 &&
        Math.abs(meta.scroll - hoy.scroll) < 0.001;
      raf = quieto ? 0 : requestAnimationFrame(pintar);
    };
    const animar = () => {
      if (!raf) raf = requestAnimationFrame(pintar);
    };

    /* ── El cabeceo con el scroll: solo mientras la ficha está a la vista ── */
    let aLaVista = false;
    const medirScroll = () => {
      if (!aLaVista) return;
      const r = el.getBoundingClientRect();
      const centro = (r.top + r.height / 2) / innerHeight; // 0 arriba, 1 abajo
      meta.scroll = Math.max(-1, Math.min(1, (centro - 0.5) * 2));
      animar();
    };
    const ioVista = new IntersectionObserver(([e]) => {
      aLaVista = e.isIntersecting;
      if (aLaVista) medirScroll();
    });
    ioVista.observe(el);
    addEventListener("scroll", medirScroll, { passive: true });

    /* ── Puntero ── */
    const apuntar = (ev: PointerEvent) => {
      const r = el.getBoundingClientRect();
      meta.x = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width));
      meta.y = Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height));
    };
    const entrar = (ev: PointerEvent) => {
      if (ev.pointerType === "touch") return;
      apuntar(ev);
      meta.giro = 1;
      el.classList.add("is-activa");
      animar();
    };
    const mover = (ev: PointerEvent) => {
      if (ev.pointerType === "touch") return;
      apuntar(ev);
      meta.giro = 1;
      animar();
    };
    const salir = (ev: PointerEvent) => {
      if (ev.pointerType === "touch") return;
      el.classList.remove("is-activa");
      meta.x = 0.5;
      meta.y = 0.5;
      meta.giro = 0;
      animar();
    };

    /* ── Toque: la inclina hacia el dedo y la suelta al rato ── */
    let apagar = 0;
    const tocar = (ev: PointerEvent) => {
      if (ev.pointerType !== "touch") return;
      apuntar(ev);
      meta.giro = 0.8;
      el.classList.add("is-activa");
      animar();
      clearTimeout(apagar);
      apagar = window.setTimeout(() => {
        el.classList.remove("is-activa");
        meta.x = 0.5;
        meta.y = 0.5;
        meta.giro = 0;
        animar();
      }, 2400);
    };

    if (puntero) {
      el.addEventListener("pointerenter", entrar);
      el.addEventListener("pointermove", mover, { passive: true });
      el.addEventListener("pointerleave", salir);
    }
    el.addEventListener("pointerdown", tocar, { passive: true });

    return () => {
      ioEntra?.disconnect();
      ioVista.disconnect();
      cancelAnimationFrame(raf);
      clearTimeout(apagar);
      removeEventListener("scroll", medirScroll);
      el.removeEventListener("pointerenter", entrar);
      el.removeEventListener("pointermove", mover);
      el.removeEventListener("pointerleave", salir);
      el.removeEventListener("pointerdown", tocar);
    };
  }, []);

  return (
    <Link ref={ref} href={href} className="art-ficha" style={style}>
      {/* Lo que va pegado a la cara y no sobresale: el número de fondo y el
          brillo holográfico. Recortado aparte porque la ficha no puede
          llevar overflow:hidden sin aplanar sus capas. */}
      <span className="art-ficha-fondo" aria-hidden>
        <span className="art-ficha-num">{numero}</span>
        <span className="art-ficha-holo" />
      </span>

      {/* El sello: la cifra del artista acuñada en una moneda. La de WebGL
          (MonedaArtista) reemplaza a la CSS cuando está lista. */}
      <span className={`art-ficha-sello${monedaLista ? " is-live" : ""}`} aria-hidden>
        <MonedaArtista leyenda={sello} nombre={nombre} acento={acento} onLista={onLista} />
        <span className="art-sello-giro">
          {Array.from({ length: 8 }, (_, k) => (
            <span key={k} className="art-sello-capa" style={{ "--k": k } as CSSProperties} />
          ))}
          <span className="art-sello-cara">{sello}</span>
          <span className="art-sello-cara art-sello-dorso">{sello}</span>
        </span>
      </span>

      {children}
    </Link>
  );
}
