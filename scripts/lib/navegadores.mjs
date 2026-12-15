/**
 * Navegadores para los que se compila lo que sale de scripts/ (el CSS de la
 * home y del anillo, y el motor del anillo). esbuild usa la lista para dos
 * cosas: agregar los prefijos que cada uno todavía pide —sobre todo
 * `-webkit-backdrop-filter`, que Safari exige hasta la 17, o el vidrio
 * esmerilado no aparece en iOS 16 y 17— y bajar la sintaxis de JS que alguno
 * no entiende.
 *
 * El piso lo pone Tailwind 4, sobre el que está hecho todo el sitio: Safari
 * 16.4, Chrome 111 y Firefox 128. Debajo de eso, el resto del sitio ya no se
 * ve bien, así que no tiene sentido prometer más acá. Chrome cubre Android,
 * Edge y Samsung Internet (que va con Chromium 115 o más desde 2023); `ios`
 * es Safari y cualquier navegador de iPhone, que por regla usa su motor.
 */
export const NAVEGADORES = ["chrome111", "edge111", "firefox128", "safari16.4", "ios16.4"];
