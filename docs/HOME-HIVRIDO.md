# Home de Hivrido

Desde el **13/12/2026** la raíz de hivrido.com es la home de la casa. La de
RYTMOS (ver `HOME-RYTMOS.md`) cerró su ciclo junto con el casting y queda
disponible en el interruptor.

## Interruptor

`app/lib/portada.ts`: `"hivrido"` (por defecto), `"rytmos"` o `"play"`. Se
cambia con `PORTADA=…` en Vercel o el valor por defecto, y un deploy.

## Qué es

Una sola página que conversa con `/web/` (el anillo 3D):

1. **Hero**: el logo que se dibuja, "Is the Future", la bajada de `/web/` y el
   anillo de las siete tarjetas en CSS 3D (gira, se frena bajo el puntero,
   cada tarjeta lleva a su sección). Fondo de colmena (`Hive`), aurora y scan.
2. **Marquesina** con las etiquetas de todas las disciplinas.
3. **Manifiesto** con el símbolo H▷ (`HMark`) y tres cifras que salen de los
   datos (disciplinas, títulos de PLAY, artistas del roster).
4. **El universo**: un capítulo por disciplina, con su acento, arte, texto,
   etiquetas y destino.
5. **Selección Hivrido**: la curaduría de PLAY (`SELECTION` en `catalog.ts`).
6. **Portal**: el botón circular que entra a `/web/` y el contacto.
7. **Pie** con el mapa del sitio (`app/lib/mapa.ts`).

## De dónde sale el contenido

Las disciplinas no tienen copy propio: `app/components/home/capitulos.ts`
importa `public/cosmos/projects.js`, la misma lista del anillo. Cambiar un
texto, color, imagen o destino allá cambia las dos portadas en el próximo
build.

## Integración con /web/

- El logo y "Home" de `/web/` y de las páginas institucionales
  (`Header.tsx`) llevan a `/`; "El anillo" (02) lleva a `/web/`.
- La home lleva a `/web/` desde el header, el hero y el portal.

## Archivos

`app/components/home/`: `HivridoHome.tsx` (servidor), `HomeHeader.tsx` y
`Revelar.tsx` (cliente), `capitulos.ts`, `home.css` (prefijo `hh-`).

Nota de CSS: `globals.css` fija `html, body { height: 100% }`; la home lo
libera con `html:has(.hh)` (igual que PLAY), o todo lo que queda debajo del
primer pantallazo no se pinta.
