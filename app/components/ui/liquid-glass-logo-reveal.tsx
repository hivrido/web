"use client";

import { useEffect, useMemo, useRef, useState, type HTMLAttributes } from "react";
import { deviceTier } from "../immersive/quality";
import { BOX, BUDGETS, loadLogo, logoUrl, settingsFor, startEngine, type GlassEngine, type GlassTuning, type Live, type Look, type Settings } from "./glass-reveal/engine";
import { HIVRIDO_GLASS, HMARK_GLASS_SVG } from "./glass-reveal/hivrido";

/**
 * Revelado de un logo en vidrio líquido (motor en glass-reveal/engine.ts).
 * Sin WebGL2 queda el logo plano, recortado con máscara.
 */

interface GlassIconRevealProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** SVG (`<svg …>…</svg>`) o URL de imagen. Solo cuenta la forma, salvo con `originalColors` */
  logo: string;
  look?: Look;
  /** Lo que se pisa del aspecto base */
  settings?: Partial<Settings>;
  tuning?: Partial<GlassTuning>;
  loop?: boolean;
  speed?: number;
  /** Congela el revelado en este segundo (uso con scroll o quieto) */
  time?: number;
  /** Nombre accesible del logo */
  label?: string;
}

export function GlassIconReveal({
  logo,
  look = "dark",
  settings: own,
  tuning,
  loop = true,
  speed = 1,
  time,
  label = "Logo",
  className = "",
  style,
  onClick,
  ...props
}: GlassIconRevealProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GlassEngine | null>(null);
  const [fallback, setFallback] = useState(false);

  // Objetos por JSON: los literales en línea no reinician el memo en cada render.
  const key = JSON.stringify([own ?? {}, tuning ?? {}]);
  const settings = useMemo(() => {
    const [o, t] = JSON.parse(key) as [Partial<Settings>, Partial<GlassTuning>];
    return settingsFor(look, o, t);
  }, [look, key]);

  const live = useRef<Live>({ settings, loop, speed, time });
  useEffect(() => {
    live.current = { settings, loop, speed, time };
    engineRef.current?.invalidate();
  }, [settings, loop, speed, time]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const tier = deviceTier();
    const engine = tier === 0 ? null : startEngine(wrap, live, undefined, BUDGETS[tier]);
    if (!engine) {
      const id = requestAnimationFrame(() => setFallback(true));
      return () => cancelAnimationFrame(id);
    }
    engineRef.current = engine;
    return () => {
      engineRef.current = null;
      engine.dispose();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadLogo(logo).then(
      (data) => !cancelled && engineRef.current?.setLogo(data),
      (err) => console.error(err),
    );
    return () => {
      cancelled = true;
    };
  }, [logo]);

  const fallbackUrl = useMemo(() => (fallback ? logoUrl(logo) : ""), [fallback, logo]);
  const side = settings.tileSize * settings.logoScale * settings.finalScale * BOX;

  return (
    <div
      ref={wrapRef}
      role="img"
      aria-label={label}
      className={`relative isolate cursor-pointer overflow-hidden select-none ${className}`}
      style={{ backgroundColor: settings.transparent ? undefined : settings.background, ...style }}
      onClick={(e) => {
        engineRef.current?.replay();
        onClick?.(e);
      }}
      {...props}
    >
      {fallback && (
        <span
          aria-hidden
          className="absolute inset-0 m-auto block"
          style={{
            width: side,
            height: side,
            maxWidth: "40%",
            maxHeight: "40%",
            ...(settings.originalColors
              ? { backgroundImage: `url("${fallbackUrl}")`, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center" }
              : {
                  backgroundColor: settings.logoColor,
                  maskImage: `url("${fallbackUrl}")`,
                  WebkitMaskImage: `url("${fallbackUrl}")`,
                  maskSize: "contain",
                  WebkitMaskSize: "contain",
                  maskRepeat: "no-repeat",
                  WebkitMaskRepeat: "no-repeat",
                  maskPosition: "center",
                  WebkitMaskPosition: "center",
                }),
          }}
        />
      )}
    </div>
  );
}

/** El H▷ de Hivrido en vidrio, sobre transparente: va encima de cualquier fondo oscuro. */
export function GlassRevealHivrido(props: Omit<GlassIconRevealProps, "logo" | "look" | "settings">) {
  return <GlassIconReveal logo={HMARK_GLASS_SVG} label="Hivrido" settings={HIVRIDO_GLASS} {...props} />;
}

export default GlassRevealHivrido;
