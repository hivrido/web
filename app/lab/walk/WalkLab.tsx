"use client";

/**
 * Laboratorio de caminata — componente cliente.
 *
 * WalkScene hace todo el trabajo de Three.js; este componente solo traduce el
 * teclado (y los botones táctiles) a un vector de teclas, muestra el clip
 * activo y expone los parámetros de la mezcla para ir probando.
 */

import { useEffect, useRef, useState } from "react";
import { DEFAULT_SETTINGS, type Clip, type Keys, type WalkSettings } from "./settings";
import type { WalkScene } from "./WalkScene";

type Axis = "up" | "down" | "left" | "right" | "run";

const KEYMAP: Record<string, Axis> = {
  ArrowUp: "up", KeyW: "up", KeyZ: "up",
  ArrowDown: "down", KeyS: "down",
  ArrowLeft: "left", KeyA: "left", KeyQ: "left",
  ArrowRight: "right", KeyD: "right",
  ShiftLeft: "run", ShiftRight: "run",
};

const toKeys = (p: Set<Axis>): Keys => [
  (p.has("down") ? 1 : 0) - (p.has("up") ? 1 : 0),
  (p.has("right") ? 1 : 0) - (p.has("left") ? 1 : 0),
  p.has("run") ? 1 : 0,
];

const CLIPS: Clip[] = ["Idle", "Walk", "Run"];

export default function WalkLab() {
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<WalkScene | null>(null);
  const pressed = useRef(new Set<Axis>());
  const [clip, setClip] = useState<Clip>("Idle");
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<WalkSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let scene: WalkScene | null = null;
    let cancelled = false;

    /* Three.js entra por import dinámico: no pesa en el bundle de ninguna
       otra ruta ni corre en el prerender. */
    import("./WalkScene").then(({ WalkScene }) => {
      if (cancelled) return;
      scene = new WalkScene(host);
      scene.onState = setClip;
      scene.onLoad = () => setReady(true);
      sceneRef.current = scene;
    });

    const sync = () => sceneRef.current?.setKeys(toKeys(pressed.current));
    const down = (e: KeyboardEvent) => {
      const axis = KEYMAP[e.code];
      if (!axis) return;
      if (axis !== "run") e.preventDefault();
      pressed.current.add(axis);
      sync();
    };
    const up = (e: KeyboardEvent) => {
      const axis = KEYMAP[e.code];
      if (!axis) return;
      pressed.current.delete(axis);
      sync();
    };
    /* Si la ventana pierde el foco con una tecla apretada, el keyup nunca
       llega y el personaje seguiría caminando solo. */
    const blur = () => {
      pressed.current.clear();
      sync();
    };
    const resize = () => sceneRef.current?.resize();

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    window.addEventListener("resize", resize);
    return () => {
      cancelled = true;
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      window.removeEventListener("resize", resize);
      scene?.dispose();
      sceneRef.current = null;
    };
  }, []);

  const update = (patch: Partial<WalkSettings>) => {
    setSettings((s) => ({ ...s, ...patch }));
    sceneRef.current?.setSettings(patch);
  };

  const hold = (axis: Axis, on: boolean) => {
    if (on) pressed.current.add(axis);
    else pressed.current.delete(axis);
    sceneRef.current?.setKeys(toKeys(pressed.current));
  };

  const pad = (axis: Axis, label: string, className = "") => (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        hold(axis, true);
      }}
      onPointerUp={() => hold(axis, false)}
      onPointerCancel={() => hold(axis, false)}
      className={`grid h-12 w-12 touch-none select-none place-items-center rounded-full border border-white/10 bg-white/5 text-[11px] text-white/70 backdrop-blur-md active:border-[#A78BFA]/60 active:bg-[#7C3AED]/30 ${className}`}
    >
      {label}
    </button>
  );

  return (
    <main className="fixed inset-0 overflow-hidden bg-[#0a0a0a] text-[#f0f0f0]">
      <div ref={hostRef} className="absolute inset-0" />

      {!ready && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <p className="font-[family-name:var(--font-display)] text-xs uppercase tracking-[0.4em] text-white/40 animate-pulse">
            Cargando modelo
          </p>
        </div>
      )}

      {/* Encabezado + clip activo */}
      <header className="pointer-events-none absolute left-6 top-6 flex flex-col gap-4">
        <div>
          <p className="font-[family-name:var(--font-display)] text-[10px] uppercase tracking-[0.5em] text-[#A78BFA]">
            Hivrido Lab
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-xl font-semibold tracking-wide">
            Animation / Walk
          </h1>
        </div>
        <ol className="flex gap-1.5" aria-label="Clip activo">
          {CLIPS.map((c) => (
            <li
              key={c}
              className={`rounded-full border px-3 py-1 text-[11px] uppercase tracking-widest transition-colors duration-300 ${
                c === clip
                  ? "border-[#A78BFA]/60 bg-[#7C3AED]/25 text-white"
                  : "border-white/10 text-white/35"
              }`}
            >
              {c}
            </li>
          ))}
        </ol>
      </header>

      {/* Parámetros de la mezcla */}
      <aside className="absolute right-6 top-6 w-64 rounded-2xl border border-white/10 bg-black/50 p-4 text-xs backdrop-blur-xl">
        <p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-white/40">Parámetros</p>
        <Toggle label="Esqueleto" checked={settings.showSkeleton} onChange={(v) => update({ showSkeleton: v })} />
        <Toggle
          label="Transición sincronizada"
          checked={settings.syncTransition}
          onChange={(v) => update({ syncTransition: v })}
        />
        <Slider label="Fundido" unit="s" min={0} max={2} step={0.05} value={settings.fadeDuration} onChange={(v) => update({ fadeDuration: v })} />
        <Slider label="Caminar" unit="m/s" min={0.5} max={4} step={0.1} value={settings.walkVelocity} onChange={(v) => update({ walkVelocity: v })} />
        <Slider label="Correr" unit="m/s" min={2} max={10} step={0.1} value={settings.runVelocity} onChange={(v) => update({ runVelocity: v })} />
      </aside>

      {/* Ayuda de teclado (desktop) */}
      <p className="pointer-events-none absolute bottom-6 left-6 hidden text-[11px] tracking-wide text-white/40 md:block">
        <Kbd>W A S D</Kbd> o flechas para moverse · <Kbd>Shift</Kbd> corre · arrastrá para orbitar
      </p>

      {/* Pad táctil (mobile) */}
      <div className="absolute bottom-6 left-6 grid grid-cols-3 gap-2 md:hidden">
        <span />
        {pad("up", "▲")}
        <span />
        {pad("left", "◀")}
        {pad("down", "▼")}
        {pad("right", "▶")}
      </div>
      <div className="absolute bottom-6 right-6 md:hidden">{pad("run", "RUN", "h-16 w-16")}</div>
    </main>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="mb-3 flex cursor-pointer items-center justify-between gap-3 text-white/75">
      {label}
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 cursor-pointer accent-[#7C3AED]"
      />
    </label>
  );
}

function Slider(props: {
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
}) {
  const { label, unit, min, max, step, value, onChange } = props;
  return (
    <label className="mb-3 block text-white/75 last:mb-0">
      <span className="flex justify-between">
        {label}
        <span className="tabular-nums text-white/45">
          {value.toFixed(step < 0.1 ? 2 : 1)} {unit}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1.5 w-full cursor-pointer accent-[#7C3AED]"
      />
    </label>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-sans text-white/60">{children}</kbd>;
}
