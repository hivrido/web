import Link from "next/link";
import { REVISION as R } from "../../casting/contenido";

/**
 * El casting cerrado, en el lugar donde estuvo la cuenta regresiva: el mismo
 * panel de vidrio (las reglas `.ry-cd-*`), con una tira de selftapes que el
 * equipo va revisando y las tres etapas de lo que sigue.
 *
 * Es de servidor y la animación es CSS: no hay nada que calcular en el
 * teléfono, y con movimiento reducido queda la foto quieta de la revisión.
 */
export default function Revision({ href }: { href: string }) {
  return (
    <div className={`ry-cd ry-rev${R.finalizado ? " is-fin" : ""}`}>
      <div className="ry-cd-panel hp-haz" role="status" aria-label={`${R.estado}. ${R.cerro}.`}>
        <div className="ry-cd-bar" aria-hidden="true">
          <span className="ry-cd-live-wrap">
            <span className="ry-cd-live" />
            {R.estado}
          </span>
          <span>{R.cerro}</span>
        </div>

        {/* Seis tomas en fila: un cabezal de lectura las recorre y cada una
            se marca al pasar. Puramente decorativo. */}
        <div className="ry-rev-tira" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className="ry-rev-toma" style={{ "--i": i } as React.CSSProperties}>
              <span className="ry-rev-play" />
              <span className="ry-rev-ok" />
            </span>
          ))}
          <span className="ry-rev-cabezal" />
        </div>

        <p className="ry-rev-titulo">{R.titulo}</p>
        <p className="ry-rev-texto">{R.texto}</p>

        <ol className="ry-rev-etapas">
          {R.etapas.map((e) => (
            <li key={e.titulo} className={`is-${e.estado}`}>
              <span className="ry-rev-punto" aria-hidden="true" />
              <strong>{e.titulo}</strong>
              <span className="hp-sr">
                {e.estado === "hecho" ? " (terminada)" : e.estado === "en-curso" ? " (en curso)" : " (próxima)"}
              </span>
            </li>
          ))}
        </ol>

        <Link href={href} className="ry-cd-link" data-medir="revision_click" data-medir-destino={href}>
          {R.enlace}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </Link>
      </div>
    </div>
  );
}
