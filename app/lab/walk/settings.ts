/* Tipos y valores por defecto del laboratorio. Viven aparte de WalkScene para
   que el componente los importe sin arrastrar Three.js al bundle inicial. */

export type Clip = "Idle" | "Walk" | "Run";

export type WalkSettings = {
  showSkeleton: boolean;
  /** Transición sincronizada: el clip nuevo arranca en la misma fase del paso. */
  syncTransition: boolean;
  fadeDuration: number;
  walkVelocity: number;
  runVelocity: number;
};

export const DEFAULT_SETTINGS: WalkSettings = {
  showSkeleton: false,
  syncTransition: true,
  fadeDuration: 0.5,
  walkVelocity: 1.8,
  runVelocity: 5,
};

/** [adelante/atrás, izquierda/derecha, correr]: -1, 0 o 1 en los dos ejes. */
export type Keys = [number, number, number];
