import { REVISION } from "../../casting/contenido";

const A = REVISION.anuncio;

/**
 * La novedad del casting, arriba de todo en el hero: "Estamos a un paso".
 * Una etiqueta de actualización con fecha, el titular en dorado con un barrido
 * de luz y una barra que llega casi al final y late en la punta.
 *
 * De servidor y solo CSS; con movimiento reducido queda quieta y completa.
 */
export default function UnPaso() {
  return (
    <div className={`ry-paso${REVISION.finalizado ? " is-fin" : ""}`} role="status">
      <p className="ry-paso-tag">
        <span className="ry-paso-nuevo">Nuevo</span>
        {A.etiqueta} · {A.fecha}
      </p>
      <p className="ry-paso-titulo">
        <span className="ry-paso-a">{A.titulo}</span>
        <span className="ry-paso-b">{A.remate}</span>
      </p>
      <div className="ry-paso-barra" aria-hidden="true">
        <span className="ry-paso-fill" />
      </div>
      <p className="ry-paso-texto">{A.texto}</p>
    </div>
  );
}
