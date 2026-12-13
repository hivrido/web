"use client";

import { useEffect, useState } from "react";

/* La columna solo existe a partir de este ancho: por debajo, globals.css la
   oculta (`.fixed-column { display: none }`). Tienen que decir lo mismo. */
const VISIBLE = "(min-width: 1025px)";

export default function FixedColumn() {
  /* El video (2,4 MB) se monta recién cuando la columna se ve. Oculta por CSS
     igual se descargaba entero: `preload="auto"` no mira el display, y los
     celulares y tablets bajaban un video que nunca iban a mostrar. Mientras
     tanto se ve el cuadro fijo, que es el mismo primer fotograma. */
  const [video, setVideo] = useState(false);

  useEffect(() => {
    const mq = matchMedia(VISIBLE);
    const sync = () => mq.matches && setVideo(true);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return (
    <div className="fixed-column">
      {/* Frame fijo: primer paint instantáneo y fallback con reduced-motion */}
      <div
        className="bg-still"
        style={{ backgroundImage: "url('/images/bg/animacion-poster.jpg')" }}
      />
      {video && (
        <video
          className="bg"
          src="/images/bg/animacion.mp4"
          poster="/images/bg/animacion-poster.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        />
      )}
      <div className="overlay" />
      <div className="col-accent-bar" />
      <div className="col-footer">
        <div className="col-footer-title">Nuestra Inspiración</div>
        <div className="col-footer-sub">Is the Future</div>
      </div>
    </div>
  );
}
