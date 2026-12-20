import { HMARK_PATH, VIEW } from "../../immersive/hmark-shape";
import { settingsFor, type GlassTuning, type Settings } from "./engine";

/**
 * El H▷ revelado en vidrio, con la identidad de Hivrido: vidrio oscuro y
 * transparente (deja ver la aurora de atrás), canto con luz lila, halo
 * violeta y el símbolo en degradado lila → violeta → oro.
 */

/** El símbolo en SVG con su degradado: el motor usa sus colores (originalColors). */
export const HMARK_GLASS_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW} ${VIEW}">
<defs><linearGradient id="g" x1="0" y1="0.15" x2="1" y2="0.6">
<stop offset="0" stop-color="#F4ECFF"/><stop offset="0.34" stop-color="#C4A8FF"/>
<stop offset="0.66" stop-color="#8B5CF6"/><stop offset="0.97" stop-color="#E8C97A"/>
</linearGradient></defs>
<path d="${HMARK_PATH}" fill="url(#g)" fill-rule="evenodd"/></svg>`;

const TUNING: Partial<GlassTuning> = {
  dispersion: 1.25,
  colorBleed: 0.8,
  opticalDepth: 0.9,
  corner: 4.6,
  startZoom: 2.1,
  glide: 2.4,
  present: 2.8,
  lightTurn: 1.1,
  sheen: 0.9,
};

export const HIVRIDO_GLASS: Settings = settingsFor(
  "dark",
  {
    transparent: true,
    background: "#000000",
    plateColor: "#000000",
    originalColors: true,
    rimColor: "#D9CCFF",
    haloColor: "#A78BFA",
    tileSize: 320,
    logoScale: 0.66,
    finalScale: 1.3,
    hold: 3.5,
  },
  TUNING,
);
