import type { PlanId } from "../lib/entradas/planes";

/**
 * El fondo animado de cada tarjeta de plan: una pieza SVG por metal.
 *   - Oro: un sol. Dos coronas de rayos giran en sentidos opuestos y ondas
 *     salen del centro.
 *   - Diamante: un brillante que flota y se mece; una luz recorre el filo de
 *     sus facetas, las caras destellan por turno y titilan chispas.
 *   - Ultra VIP: la colmena de la casa. Hexágonos que nacen del centro y se
 *     expanden, una corona al medio y chispas en órbita.
 * Todo el movimiento vive en entradas.css ("FONDO DE PLAN") y anima
 * transform, opacity o stroke-dashoffset. Componente de servidor: no manda
 * JavaScript. Es decorado: aria-hidden.
 */
export default function FondoPlan({ id }: { id: PlanId }) {
  return (
    <span className={`ent-fondo ent-fondo--${id}`} aria-hidden="true">
      <svg viewBox="0 0 400 400" fill="none" focusable="false">
        {id === "oro" ? <Sol /> : id === "diamante" ? <Brillante /> : <Colmena />}
      </svg>
    </span>
  );
}

const C = 200;
const polar = (r: number, grados: number) => {
  const a = (grados * Math.PI) / 180;
  return [+(C + r * Math.cos(a)).toFixed(2), +(C + r * Math.sin(a)).toFixed(2)] as const;
};

function Sol() {
  return (
    <>
      <defs>
        <radialGradient id="fp-sol-nucleo">
          <stop offset="0" stopColor="#fff4dc" />
          <stop offset="0.35" stopColor="#ffd89a" />
          <stop offset="1" stopColor="#ffaa3b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="fp-gira fp-gira--lento">
        {Array.from({ length: 36 }, (_, i) => {
          const [x1, y1] = polar(70, i * 10);
          const [x2, y2] = polar(i % 2 ? 150 : 198, i * 10);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="fp-rayo" />;
        })}
      </g>
      <g className="fp-gira fp-gira--inverso">
        {Array.from({ length: 12 }, (_, i) => {
          const [ax, ay] = polar(60, i * 30 - 3);
          const [bx, by] = polar(60, i * 30 + 3);
          const [px, py] = polar(196, i * 30);
          return <polygon key={i} points={`${ax},${ay} ${px},${py} ${bx},${by}`} className="fp-haz" />;
        })}
      </g>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={C} cy={C} r="150" className="fp-onda" style={{ "--k": i } as React.CSSProperties} />
      ))}
      <circle cx={C} cy={C} r="64" fill="url(#fp-sol-nucleo)" className="fp-nucleo" />
    </>
  );
}

/* Brillante visto de frente: mesa, corona y pabellón. */
const FILOS = [
  "M110 110 H290 L350 170 L200 350 L50 170 Z",
  "M50 170 H350",
  "M110 110 L150 170 L200 110 L250 170 L290 110",
  "M150 170 L200 350 L250 170",
  "M50 170 L200 350 M350 170 L200 350",
];
const CARAS = [
  "M110 110 L150 170 L50 170 Z",
  "M110 110 L200 110 L150 170 Z",
  "M200 110 L250 170 L150 170 Z",
  "M200 110 L290 110 L250 170 Z",
  "M290 110 L350 170 L250 170 Z",
  "M50 170 L150 170 L200 350 Z",
  "M150 170 L250 170 L200 350 Z",
  "M250 170 L350 170 L200 350 Z",
];
const CHISPAS = [
  [92, 70, 1],
  [330, 92, 0.7],
  [44, 262, 0.6],
  [312, 300, 0.85],
  [214, 48, 0.55],
] as const;

function Brillante() {
  return (
    <>
      <g className="fp-flota">
        {CARAS.map((d, i) => (
          <path key={i} d={d} className="fp-cara" style={{ "--k": i } as React.CSSProperties} />
        ))}
        {FILOS.map((d, i) => (
          <path key={i} d={d} className="fp-filo" />
        ))}
        {FILOS.map((d, i) => (
          <path key={`l${i}`} d={d} pathLength={100} className="fp-luz" style={{ "--k": i } as React.CSSProperties} />
        ))}
      </g>
      {/* El grupo ubica; la animación escala el path sin pisar ese transform. */}
      {CHISPAS.map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <path
            d="M0 -14 L3 -3 L14 0 L3 3 L0 14 L-3 3 L-14 0 L-3 -3 Z"
            className="fp-chispa"
            style={{ "--k": i } as React.CSSProperties}
          />
        </g>
      ))}
    </>
  );
}

const hexagono = (r: number) =>
  Array.from({ length: 6 }, (_, i) => polar(r, i * 60 - 90).join(",")).join(" ");

function Colmena() {
  return (
    <>
      <defs>
        <linearGradient id="fp-colmena-filo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ac4fc6" />
          <stop offset="0.6" stopColor="#ffd89a" />
          <stop offset="1" stopColor="#ac4fc6" />
        </linearGradient>
      </defs>
      <g className="fp-gira fp-gira--lento">
        {[0, 1, 2, 3].map((i) => (
          <polygon key={i} points={hexagono(190)} className="fp-hex" style={{ "--k": i } as React.CSSProperties} />
        ))}
      </g>
      <polygon points={hexagono(120)} className="fp-hex-fijo" />
      <g className="fp-gira fp-gira--orbita">
        <circle cx={C} cy={C - 150} r="5" className="fp-astro" />
        <circle cx={C + 130} cy={C + 75} r="3.5" className="fp-astro fp-astro--neon" />
        <circle cx={C - 130} cy={C + 75} r="2.5" className="fp-astro" />
      </g>
      <g className="fp-corona">
        <path
          d="M150 232 L140 168 L172 196 L200 150 L228 196 L260 168 L250 232 Z"
          stroke="url(#fp-colmena-filo)"
          className="fp-corona-trazo"
        />
        <path d="M150 246 H250" stroke="url(#fp-colmena-filo)" className="fp-corona-trazo" />
        {[
          [140, 168],
          [200, 150],
          [260, 168],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="5" className="fp-astro" />
        ))}
      </g>
    </>
  );
}
