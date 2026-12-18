"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";

/* three + fiber + drei pesan cientos de KB: entran en un chunk aparte y solo
   se piden donde la cápsula se ve, que es desktop (en el teléfono la columna
   del emblema no existe, ver `.art-hero-grid`). */
const BeadCapsule = dynamic(() => import("../components/ui/BeadCapsule"), { ssr: false });

const ANCHO = "(min-width: 900px)";
const suscribir = (aviso: () => void) => {
  const lista = window.matchMedia(ANCHO);
  lista.addEventListener("change", aviso);
  return () => lista.removeEventListener("change", aviso);
};

/* El emblema de Amplax en 3D: la cápsula partida en dos —la risa y la pista—
   ahora con dos capas de bolitas que se vuelcan y se mezclan con física real.
   La lima es el acento del artista y la otra mitad, perla. Arrastrar la gira,
   un toque la sacude. La leyenda va abajo, grabada como en el emblema CSS. */
export default function CapsulaViva({ nombre, leyenda }: { nombre: string; leyenda: string }) {
  const desktop = useSyncExternalStore(
    suscribir,
    () => window.matchMedia(ANCHO).matches,
    () => false,
  );

  return (
    <div className="art-capsula3d">
      <div className="art-capsula3d-escena">
        {desktop && (
          <BeadCapsule
            label={`La cápsula de ${nombre}: mitad lima, mitad perla`}
            keyboardHint="Enter o Espacio la sacuden. Las flechas la giran."
            backgroundColor="transparent"
            fastColor="var(--art-acento)"
            pearlColor="#f2ede4"
            reflectionColor="#2b2833"
            floorColor="var(--art-acento)"
            floorOpacity={16}
            size={420}
            fitViewport
            capsuleSize={80}
            mix={50}
            tilt={-38}
            lean={14}
            rock={9}
            rockPeriod={9}
            spin={6}
            hover={8}
            tint={0.12}
            tintEdge={0.55}
            shine={1.2}
          />
        )}
      </div>
      <span className="art-capsula3d-leyenda" aria-hidden>
        {leyenda}
      </span>
    </div>
  );
}
