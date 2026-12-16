/**
 * El dibujo animado de cada oficio, dentro de su tarjeta.
 *
 * SVG en línea y animación en CSS (artistas.css, «Los dibujos de los
 * oficios»): nada que descargar ni JavaScript que esperar. Trazo en
 * `currentColor` —el acento de la sección— con el lila de la casa como
 * segundo tono. El único movimiento que no puede ser CSS es el avión que
 * sigue la ruta: va con <animateMotion>, y con «reducir movimiento» el CSS
 * lo oculta.
 */

export type Oficio = "musica" | "actuacion" | "viaje" | "stream" | "medida";

const LILA = "#C4B5FD";

export default function OficioIcono({ tipo }: { tipo: Oficio }) {
  return (
    <svg className={`ofi-svg ofi-${tipo}`} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {tipo === "musica" && (
        <>
          {/* El disco gira; el brazo apoya la púa */}
          <g className="ofi-disco">
            <circle cx="27" cy="26" r="17" />
            <circle cx="27" cy="26" r="12" stroke={LILA} opacity="0.45" />
            <circle cx="27" cy="26" r="7.5" opacity="0.3" />
            <path d="M15 19a14 14 0 0 1 9-7" stroke={LILA} />
            <circle cx="27" cy="26" r="2.6" fill="currentColor" stroke="none" />
          </g>
          <path d="M52 6v14l-9 9" />
          <circle cx="52" cy="6" r="2" fill="currentColor" stroke="none" />
          {/* El ecualizador de la mezcla */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <line key={i} className="ofi-eq" x1={12 + i * 8} y1="58" x2={12 + i * 8} y2="48" style={{ animationDelay: `${i * -0.17}s` }} />
          ))}
        </>
      )}

      {tipo === "actuacion" && (
        <>
          {/* El cono del foco, que respira */}
          <path className="ofi-foco" d="M50 4 30 52h30Z" fill="currentColor" stroke="none" />
          <circle cx="50" cy="5" r="2.4" fill={LILA} stroke="none" />
          {/* La claqueta: cuerpo fijo y la tapa que golpea */}
          <rect x="8" y="30" width="38" height="24" rx="2.5" />
          <path d="M8 38h38" opacity="0.45" />
          <path d="M14 46h14M14 50h9" stroke={LILA} opacity="0.7" />
          <g className="ofi-tapa">
            <path d="M8 30 9.5 22l37-3.5L45 26" />
            <path d="M15 21.4 12 29M24 20.6 21 29M33 19.7 30 29M42 18.9 39 29" opacity="0.7" />
          </g>
          <path className="ofi-chispa" d="M52 30v6M49 33h6" stroke={LILA} />
        </>
      )}

      {tipo === "viaje" && (
        <>
          {/* La ruta se dibuja sola de la locación al destino */}
          <path className="ofi-ruta" d="M15 44C17 26 34 40 46 18" />
          <path d="M15 52s-8-8.5-8-14a8 8 0 0 1 16 0c0 5.5-8 14-8 14Z" />
          <circle cx="15" cy="38" r="2.6" fill="currentColor" stroke="none" />
          <circle cx="47" cy="15" r="4.5" stroke={LILA} />
          <circle className="ofi-meta" cx="47" cy="15" r="9" stroke={LILA} opacity="0.4" />
          <g className="ofi-avion">
            <path d="M-5-3 6 0-5 3-2 0Z" fill={LILA} stroke="none" />
            <animateMotion dur="3.6s" repeatCount="indefinite" rotate="auto" path="M15 44C17 26 34 40 46 18" />
          </g>
        </>
      )}

      {tipo === "stream" && (
        <>
          {/* El monitor al aire */}
          <rect x="6" y="16" width="40" height="28" rx="3" />
          <path d="M20 52h12M26 44v8" />
          <path d="m22 25 9 5-9 5Z" fill="currentColor" stroke="none" opacity="0.85" />
          <circle className="ofi-vivo" cx="12" cy="21.5" r="2.2" fill="#FF1B8D" stroke="none" />
          <path d="M16.5 21.5h7" stroke={LILA} opacity="0.7" />
          {/* El chat que sube */}
          {[0, 1, 2].map((i) => (
            <g key={i} className="ofi-chat" style={{ animationDelay: `${i * 0.9}s` }}>
              <rect x="44" y="30" width="15" height="8" rx="3" stroke={i === 1 ? LILA : "currentColor"} />
              <path d="M47 34h7" opacity="0.6" />
            </g>
          ))}
        </>
      )}

      {tipo === "medida" && (
        <>
          {/* Una constelación que se arma alrededor de un centro abierto */}
          <g className="ofi-red" stroke={LILA} opacity="0.55">
            <path d="M32 32 12 14M32 32l22-14M32 32 10 46M32 32l24 18M32 32V6M32 32v26" />
          </g>
          {[
            [12, 14], [54, 18], [10, 46], [56, 50], [32, 6], [32, 58],
          ].map(([x, y], i) => (
            <circle key={i} className="ofi-nodo" cx={x} cy={y} r="3" fill="currentColor" stroke="none" style={{ animationDelay: `${i * 0.35}s` }} />
          ))}
          <g className="ofi-centro">
            <circle cx="32" cy="32" r="9" />
            <path d="M32 27v10M27 32h10" />
          </g>
        </>
      )}
    </svg>
  );
}
