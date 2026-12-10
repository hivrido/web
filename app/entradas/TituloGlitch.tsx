/**
 * Título con glitch, todo CSS (entradas.css, "TÍTULO GLITCH"): las letras
 * caen y golpean, y después cada tanto la palabra se parte en franjas
 * desplazadas en los colores de la casa, se sacude y la barre una línea de
 * escaneo. Componente de servidor: no manda JavaScript.
 *
 * Las capas del glitch son ::before/::after con el mismo texto (data-text);
 * el texto accesible es el `hp-sr`, todo lo demás es decorado.
 */
export default function TituloGlitch({ texto, id }: { texto: string; id?: string }) {
  return (
    <h1 id={id} className="ent-h1 ent-glitch" data-text={texto}>
      <span className="hp-sr">{texto}</span>
      <span className="ent-glitch-palabra" aria-hidden="true">
        {[...texto].map((l, i) => (
          <span key={i} className="ent-l" style={{ "--i": i } as React.CSSProperties}>
            {l === " " ? " " : l}
          </span>
        ))}
      </span>
      <span className="ent-scan" aria-hidden="true" />
    </h1>
  );
}
