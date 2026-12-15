import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // El anillo 3D empaquetado: lo escupe esbuild desde src/cosmos/, minificado
    // y en una sola línea. Lintarlo son 980 quejas sobre código que nadie edita,
    // y entre ellas se pierden las del código que sí se escribe a mano.
    "public/cosmos/ring*.js",
    // Lo de debajo del anillo, compilado por build-web-home.mjs desde src/home/.
    "public/cosmos/home/**",
    // Material retirado del sitio de Alejandra Delfino (formulario Sumate,
    // textos viejos): se guarda como referencia, no se compila ni se sirve.
    "app/alejandradelfino/_archivo/**",
    // Material de referencia sin versionar (ver .gitignore): el repo entero de
    // three.js, el crudo de Alejandra Delfino y la plantilla descargada.
    // No se sirven ni se compilan, y sus miles de avisos tapan los propios.
    "public/three.js-master/**",
    "public/aledelfino/**",
    "echora-template.tavonline.co/**",
  ]),
]);

export default eslintConfig;
