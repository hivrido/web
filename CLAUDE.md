# CLAUDE.md

# HIVRIDO — Creative Intelligence Platform

---

## IDENTIDAD DEL PROYECTO

HIVRIDO es una plataforma de inteligencia creativa que combina:
- producción audiovisual
- branding
- growth digital
- automatización
- inteligencia artificial
- desarrollo de software y ecosistemas digitales
- colmena de agentes ia
- Campañas pulicitarias en Google ads, meta ads y redes sociales

No es solo una web.
Es un sistema de adquisición, ejecución y crecimiento de marcas.

PUNY es el motor de inteligencia que impulsa HIVRIDO.

---

## OBJETIVO

Construir una plataforma digital que:
- genere leads automáticamente
- convierta visitas en clientes
- automatice marketing y contenido
- escale como producto vendible

---

## STACK TECNOLÓGICO

- Next.js (App Router)
- React
- Tailwind CSS
- GSAP / Framer Motion
- API integrations (Meta, WhatsApp, Ads)
- CRM interno (HIVRIDO Core)

---

## ARQUITECTURA

### FRONTEND
- /app
- /components
- /sections
- /ui
- /animations
- /hooks

### BACKEND (ESCALABLE)
- /api
- /agents
- /automation
- /crm

### ASSETS
- /public/images
- /public/video
- /public/logo

---

## SISTEMA DE INTELIGENCIA — PUNY

PUNY es el sistema central.

### CORE
- análisis de input
- decisión estratégica
- ejecución automatizada

---

## AGENTES PUNY

### 1. PUNY SALES
- convierte leads
- responde consultas
- cierra oportunidades

### 2. PUNY CONTENT
- genera contenido (posts, reels, copies)
- adapta tono de marca
- optimiza engagement

### 3. PUNY ADS
- gestiona campañas
- optimiza inversión
- analiza resultados

### 4. PUNY AUTOMATION
- ejecuta procesos
- conecta sistemas
- dispara acciones
  
### 5. PUNY CRM
- registra leads
- trackea interacciones
- clasifica clientes

---

## FLUJOS AUTOMATIZADOS

### LEAD FLOW
WhatsApp / Web → PUNY → CRM → Respuesta automática → Seguimiento

### CONTENT FLOW
Input → PUNY CONTENT → generación → publicación → análisis

### ADS FLOW
Input → campaña → optimización → reporte → ajuste

---

## IDENTIDAD VISUAL

- fondo oscuro (#0a0a0a)
- violeta principal (#7C3AED)
- acentos glow violeta
- detalles dorados ultra sutiles
- estética premium, cinematográfica

---

## EXPERIENCIA UX

- animaciones suaves
- microinteracciones
- scroll fluido
- carga rápida
- impacto visual fuerte

---

## REGLAS DE DESARROLLO

- código limpio y modular
- evitar lógica innecesaria
- evitar duplicación
- optimizar performance siempre
- priorizar UX premium

---

## PROHIBIDO

- diseño genérico
- UI básica
- animaciones pobres
- soluciones temporales
- código desordenado

---

## COMPORTAMIENTO DE CLAUDE

Claude debe actuar como:
- senior frontend engineer
- creative director
- systems architect

Debe:
- analizar antes de actuar
- proponer mejoras
- optimizar constantemente
- evitar respuestas genéricas

---

## PROMPT BASE

Actúa como PUNY, el sistema de inteligencia de HIVRIDO.

Tu objetivo es optimizar:
- diseño
- código
- automatización
- crecimiento

Cada decisión debe:
- mejorar performance
- elevar estética
- aumentar conversión

Evita soluciones básicas.
Construye a nivel empresa global.

---

## OBJETIVO FINAL

HIVRIDO debe convertirse en:

- plataforma escalable
- sistema automatizado
- producto vendible
- activo atractivo para inversores

---

# HIVRIDO — Project Guide for Claude Code

## Project identity
HIVRIDO is a premium creative brand focused on:
- actuación
- cine
- música
- arte
- inteligencia artificial

The website must feel:
- cinematic
- premium
- modern
- dark
- elegant
- high-end
- emotionally powerful
- visually refined

Never produce a generic startup website, a cheap agency template, or a bland SaaS look.

---

## Main objective
Build the official website for **hivrido.com**.

The site should:
- present HIVRIDO as a high-value creative brand
- feel visually premium and editorial
- preserve/adapt the visual DNA from the old fuxxia.com design where useful
- be optimized for conversion, perception, and future scalability
- work as a strong landing + portfolio + brand statement

---

## Technical stack
Use and preserve this stack unless explicitly told otherwise:
- Next.js App Router
- TypeScript
- Tailwind CSS
- GSAP when needed for premium motion
- Swiper only if a carousel is truly necessary
- lucide-react for icons when needed

Avoid unnecessary dependencies.

---

## Visual direction
### Core aesthetic
- dark background
- gold / warm light / subtle amber accents for event/flyer-like luxury moments
- violet / purple accents where aligned with HIVRIDO brand identity
- cinematic depth
- soft glow
- elegant contrast
- modern typography
- immersive hero sections
- tasteful motion

### Avoid
- generic gradients
- childish neon overload
- cheap glow abuse
- cluttered sections
- overly corporate layout
- template-looking cards with no identity
- random colors unrelated to brand

---

## Brand behavior
HIVRIDO is not “just another agency”.
It should feel like:
- creative direction
- audiovisual presence
- artistic technology
- performance + beauty
- luxury + digital culture

Tone must be aspirational, artistic, powerful, and contemporary.

---

## Content strategy
The site should communicate:
- premium creative direction
- audiovisual production
- artistic identity
- performance and stage presence
- digital growth and visual storytelling
- innovation through AI

Do not use weak, generic marketing copy.

Prefer:
- short high-impact headlines
- controlled, elegant supporting text
- strong CTA language
- minimal but expressive wording

---

## Existing legacy reference
There is an older visual/code reference from fuxxia.com.

If `fuxxia-old` exists in the workspace:
- inspect it carefully
- reuse useful visual patterns, assets, structure, and mood
- modernize it for HIVRIDO
- do not blindly copy legacy HTML/JS
- migrate selectively and cleanly
- preserve the strongest parts of the old visual DNA

Priority:
1. visual quality
2. code cleanliness
3. maintainability
4. performance

---

## File and component architecture
Prefer this structure:

- `app/`
- `app/components/layout/`
- `app/components/sections/`
- `app/components/ui/`
- `public/images/`
- `public/video/`
- `public/logo/`

Break the homepage into reusable sections:
- Header
- Hero
- About / Manifesto
- Services
- Portfolio / Projects
- Artists / Talent
- Clients / Testimonials
- Footer

Do not keep giant monolithic files if sectionization improves clarity.

---

## Motion and interaction
Animations should feel:
- smooth
- premium
- intentional
- cinematic
- not noisy

Recommended motion language:
- fade + translate
- stagger reveals
- subtle parallax
- elegant hover depth
- refined scale transitions
- section reveal timing tied to scroll

Avoid:
- gimmicky animation
- chaotic motion
- constant bouncing
- attention-grabbing effects without purpose

---

## Typography
Typography must feel premium and editorial.

Prefer:
- strong display serif or high-end display type for big titles when appropriate
- clean modern sans-serif for supporting copy
- visual hierarchy must be obvious
- spacing and rhythm matter

Avoid ugly font mixing.

---

## Layout principles
- mobile-first but premium on desktop
- strong hero impact
- balanced whitespace
- high readability
- layered depth
- polished section transitions
- strong composition over mere responsiveness

Every section should feel designed, not just assembled.

---

## Images and media
When using existing assets:
- preserve quality
- do not distort faces
- do not over-process people unnaturally
- prefer realistic premium enhancement rather than artificial perfection
- keep portraits credible and flattering
- avoid uncanny edits

For logos:
- preserve proportions
- do not stretch
- respect transparency and edge quality
- use correct asset paths

---

## SEO and metadata
The site should include:
- proper metadata
- metadataBase configured correctly
- strong title and description
- semantic structure
- good heading hierarchy
- accessible alt text where appropriate

---

## Conversion
The website should encourage action through:
- clear CTA
- contact / inquiry prompts
- premium perception
- trust through design quality
- concise service communication

Do not spam CTAs.
Use elegant and strategic conversion points.

---

## Coding rules
- keep code clean
- use clear names
- avoid duplication
- refactor when helpful
- remove dead code
- comment only when useful
- do not leave broken imports
- do not leave placeholder junk in production paths

Before making large changes:
- understand current structure
- propose a brief plan
- then execute

---

## Workflow rules for Claude
When asked to implement something:
1. inspect relevant files first
2. understand current state
3. explain briefly what you will do
4. implement cleanly
5. validate with build/dev if needed
6. fix any errors you introduce

For risky changes:
- prefer small safe iterations
- do not destroy working layouts without reason

---

## Special instruction for HIVRIDO
The site must feel like a **premium creative universe**, not merely a homepage.

Everything should support:
- atmosphere
- identity
- desirability
- sophistication
- memorability

---

## Output standard
Every delivered screen or section should feel:
- brand-worthy
- investor-worthy
- artist-worthy
- visually publishable

If a result feels generic, improve it before considering it done.
## Shortcuts del usuario

Estos son comandos cortos que el usuario escribe. Ejecutarlos sin pedir confirmación:

| Comando   | Acción                                                                 |
|-----------|------------------------------------------------------------------------|
| `out`     | `npm run build` — compila y verifica que el build salga limpio          |
| `dev`     | `npm run dev` — inicia servidor de desarrollo                          |
| `lint`    | `npm run lint` — corre ESLint                                          |
| `git`     | `npm run build`, commitear lo pendiente y `git push origin main`       |
| `vercel`  | Deploy a producción en Vercel                                          |
| `deploy`  | `git` + `vercel`: buildear, pushear y publicar                         |
| `review`  | Analizar el código reciente y proponer mejoras quirúrgicas concretas   |
| `audit`   | Análisis completo del proyecto: performance, SEO, código, UX, deuda   |
| `status`  | Resumen del estado actual del proyecto: secciones, pendientes, issues  |

Después de cada `out` exitoso: dar 2-3 sugerencias proactivas de mejora sobre lo que se trabajó en la sesión.

---

## Commands

```bash
npm run dev      # Start development server
npm run build    # Build de producción (.next/), prerenderiza todas las páginas
npm run start    # Serve production build
npm run lint     # Run ESLint
```

There are no tests configured in this project.

## Deploy

El sitio vive en **Git + Vercel**. No se sube nada a mano.

- **Repo**: `https://github.com/hivrido/web.git` (`origin`), rama de producción `main`.
- **Flujo normal**: `npm run build` para verificar → commit → `git push origin main`. Vercel toma el push y publica.
- **Deploy manual**: siempre desde una copia limpia de `HEAD`, nunca desde la
  raíz. El CLI empaqueta el directorio tal como está, y en la raíz viven
  masters, fotos de artistas sin publicar y material de referencia que el repo
  no versiona: subirían y quedarían servidos por URL. `.vercelignore` filtra lo
  conocido, pero cada archivo suelto nuevo se le escapa. La copia sube
  exactamente lo commiteado, igual que el push (Git Bash):

  ```bash
  D=$(mktemp -d) && git archive HEAD | tar -x -C "$D" && cp -r .vercel "$D/" \
    && (cd "$D" && npx vercel deploy --prod --yes); rm -rf "$D"
  ```

Antes de commitear, siempre correr el build: falla en cosas que `dev` no
muestra, y un push roto es un deploy roto.

Los commits van en español, en imperativo y con prefijo (`feat:`, `fix:`,
`chore:`), describiendo el efecto para el usuario y no el archivo tocado.

`.next/` es artefacto de build, no un método de deploy: no se commitea ni se
zipea para subir a un servidor. (`/out/` quedó del export estático anterior y
ya no se genera.)

### Variables de entorno

`/cesion` necesita `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` e `IP_HASH_SALT`
—ver `.env.example`—. Van cargadas en Vercel además de en `.env.local`: si
faltan en producción, el formulario responde 500 y la firma se pierde. La
`service_role` key saltea las políticas RLS, así que nunca lleva prefijo
`NEXT_PUBLIC_` ni se toca desde un componente cliente.

### Redirects (`vercel.json`)

Las redirecciones viven en `vercel.json` y no en `redirects()` de
`next.config.ts`. Nacieron ahí porque el export estático no ejecutaba esa
función; hoy el sitio corre con servidor y las dos opciones andarían, pero se
quedan juntas en un solo lugar que además se aplica en el borde, antes de que
la request llegue a la app.

- **`/play` ya no redirige (desde el 22/11/2026).** El catálogo de PLAY vive
  en `/play/` y la raíz es la home de RYTMOS (`app/lib/portada.ts`, ver
  docs/HOME-RYTMOS.md). La regla de proyecto `^/play/?$` se borró.
- **`/movie` → `/play/` (301).** La plataforma vivió en `/movie` y ese link se
  compartió públicamente. Apunta directo a su lugar actual para no encadenar
  dos saltos. `/series` y `/peliculas` van a `/play/#series` y `/play/#peliculas`.
- **`/movie/okupas` → `/okupas/` (301).** Misma razón.
- **`/agentes` ya no redirige (desde el 21/12/2026).** Era un 301 a
  `/colmena-agentes/`; hoy es la página Agentes Hivrido (`app/agentes/`). Se
  borró de `vercel.json` y la regla de proyecto quedó **deshabilitada**, no
  borrada. `/colmena-agentes/` sigue como destino de campañas.
- **`/cine-video` → `/web/` (301).** La sección Cine & Video se dio de baja
  (tarjeta del anillo, menú, página y tarjeta de `/orbital`), pero su URL
  estuvo en el sitemap: un link viejo vuelve a la institucional en lugar de un
  404.

- **`/artistas/{nicolas,zurdosound,fasterdakill,flavia-rotela}` → `/artistas/` (302).**
  Salieron del roster el 16/12/2026 a pedido. Temporales y no 301 a
  propósito: si alguno vuelve, su ficha tiene que poder volver a la misma URL
  sin que navegadores ni Google la tengan clavada en el índice.

Van declaradas en las dos formas, con barra final y sin ella: el `source` se
compara literal, y `trailingSlash: true` hace que la que circuló sea la de la
barra.

#### Reglas de proyecto: un solo salto

`trailingSlash: true` hace que Vercel mande `/movie` a `/movie/` antes de leer
`vercel.json`, así que una URL vieja sin barra daba dos saltos. Para que llegue
en uno, cada redirect tiene su espejo como regla de proyecto
(`npx vercel routes ls`), que corre en el CDN antes que las rutas del deploy y
matchea con y sin barra (`^/movie/?$`). Viven fuera del repo: si acá cambia un
destino, allá también (`vercel routes update` + `vercel routes publish`).
`vercel.json` sigue siendo la fuente versionada y la red: si las reglas se
borran, todo llega igual, con un salto más.

Ojo desde Git Bash: convierte `/web/` en `C:/Program Files/Git/web/` y la
regla publica un 404. `vercel routes` se corre desde PowerShell o con
`MSYS_NO_PATHCONV=1`.

### Caché (`vercel.json`)

Vercel valida el archivo contra su esquema y rechaza cualquier clave que no
conozca: no admite comentarios, ni siquiera con la convención `"//"`. El porqué
de cada regla vive acá:

- **`/fonts`, `/images`, `/video`, `/mp3`, `/pdf` — un año, inmutable.** Se servían
  con `must-revalidate`: una ida y vuelta por archivo en cada visita repetida solo
  para escuchar "no cambió". Si alguna cambia, cambia su nombre.
- **`/cosmos` — una hora con revalidación.** Los módulos del anillo no llevan
  hash en el nombre, así que `immutable` los dejaría clavados tras un deploy. Con
  una hora, el visitante que vuelve en el día no los baja de nuevo y un cambio se
  propaga solo. `home.css` y `home/cliente.js` (lo de debajo del anillo) van
  además con `?v=<hash>` que pone `build-web-home.mjs`: cambian seguido y sin
  eso quien ya vino los seguía viendo viejos hasta un día.

## Architecture

**hivrido.com** son dos portadas sobre un mismo dominio. Usa el App Router de
Next en modo servidor. Todas las páginas se prerenderizan igual que antes —el
build las marca `○ (Static)`—, así que en la práctica se sirven estáticas; lo
único dinámico es `/api/cesion`.

### Las dos portadas

- **`/` — el anillo** (desde el 13/12/2026): la raíz sirve
  `public/web/index.html` con un rewrite `beforeFiles` de `next.config.ts`,
  que gana sobre `app/page.tsx`. El interruptor `app/lib/portada.ts` puede
  volver a servir la home de RYTMOS o el catálogo. Las tarjetas del anillo
  son fichas vectoriales con un dibujo animado (`src/cosmos/cards.js`, datos
  en `ficha` de `projects.js`). El catálogo de PLAY vive en `/play/` y las
  fichas en `/play/<id>`.
- **Debajo del anillo** sigue la página: hero, manifiesto, las 7
  disciplinas, PLAY, contacto y pie (`src/home/`, sin header ni menú propios:
  usa los del anillo). `scripts/build-web-home.mjs` la renderiza a HTML
  estático entre los marcadores `contenido:estatico` de index.html y compila
  `public/cosmos/home.css` y `public/cosmos/home/` (generados, no editar).
  La rueda gira el anillo de la 01 a la 07 sin dar la vuelta y recién ahí
  baja la página (`pageBelow` en `src/cosmos/scene.js`); en táctil, el
  lienzo deja desplazar solo con la 07 al frente (`main.js`). Con la página
  abajo, el anillo deja de dibujarse.
- **`/web/` — la institucional**, el anillo 3D. **No es una página de Next**:
  es `public/web/index.html`, HTML escrito a mano con el CSS incrustado por
  `prebuild` y el motor en `public/cosmos/`. Next no resuelve el index de una
  carpeta de `public/`, así que la sirve el rewrite `/web` →
  `/web/index.html` de `next.config.ts`: si ese rewrite se rompe, se cae la
  institucional.

`/agentes/` y `/en/agents/` son Agentes Hivrido: la oferta de agentes de IA,
servicios del equipo y productos digitales, con una página por rubro
(`/agentes/<rubro>/`). Todo —precios en USD, textos en los dos idiomas,
estados, rubros y números de WhatsApp— sale de `app/lib/oferta.ts`; los
componentes viven en `app/agentes/_oferta/` y los comparten las dos lenguas.

`/origen/` es ORIGEN, el campamento para artistas de Hivrido: página de Next
(`app/origen/`) con la identidad de la casa. El texto vive en `contenido.ts` y
las consultas salen por WhatsApp con el mensaje armado según el rol.

Ojo con la segunda: si alguna vez se crea `app/web/page.tsx`, gana sobre el
rewrite —el filesystem se resuelve antes— y tapa el anillo sin avisar.

El catálogo de PLAY sale entero de `app/lib/catalog.ts`, que es la fuente
única: `type` (`"serie" | "pelicula"`) decide en qué fila entra cada ficha y
qué tipo de schema.org se emite. Las secciones se derivan de esa lista, no al
revés.

### Key decisions

- **Prerender por defecto**: salvo `/api/cesion`, todo se genera en build time. `images.unoptimized: true` se mantiene desde la época del export: las imágenes ya vienen dimensionadas por `prebuild` y dejarlo apagado conserva el render idéntico. Como corolario, los fondos que se pintan por CSS no pasan por `next/image`: se preprocesan en `prebuild` (ver `scripts/build-hero-images.mjs`).
- **`/cesion`**: la cesión de derechos de imagen que firman los participantes de castings y rodajes, con alias `/firma`. Es la razón por la que el sitio dejó de ser `output: "export"`: la hora del servidor, la IP del header y el hash del texto legal son lo que convierte la firma en prueba, y ninguna de las tres existe sin servidor. El texto legal vive versionado en `app/lib/cesion/textos.ts` y es inmutable: corregir una coma implica agregar una versión, nunca editar la que alguien ya firmó. El esquema de la tabla está en `scripts/cesiones.sql` y se corre a mano en Supabase.
- **`/estudio`**: la portada larga por secciones —Hero, About, Services, Portfolio, Artists, Clients— con anclas `#sec1`–`#sec6`. Fue la home original del sitio; hoy es una ruta más.
- **Lumen, la luz de los botones** (`app/components/immersive/lumen.ts`): todo botón del sitio —`button`, `[role=button]`, links con `btn`/`cta`/`boton` en la clase, `.hh-haz`, `.hp-haz`, `.luz-borde`— se enciende con el puntero encima (o al llegar con Tab) con el shader de Lumen: flujo iridiscente en el borde y onda desde donde entró el puntero. **El clic lleva `.lumen-pulso`** (hasta 550 ms después de soltar), y lo que antes era el `:hover` de cada botón —elevarse, halo, destello— se escribe con esa clase: un botón nuevo va con `.x.lumen-pulso`, no con `.x:hover`. Excepción: Lumen no enciende lo que mide más de 140 px de alto o 720 de ancho (`ALTO_MAX`/`ANCHO_MAX`); esos botones —el anillo del portal de la home, por ejemplo— conservan su `:hover`, o se quedan sin ninguna respuesta al puntero. En táctil el toque hace las dos cosas. El haz de reposo de cada familia sigue siendo CSS. Un solo contexto WebGL para todos, del tamaño de los botones encendidos: nunca uno por botón, que los navegadores cortan en ~16 por página. Se instala desde `app/layout.tsx` (`ui/Lumen.tsx`) y, en la portada estática, desde `src/home/cliente.ts`. Colores por familia con `--lumen-1/2/3` en el CSS de cada una (sin terna: violeta, lila y oro); `--lumen-ganancia` ajusta la intensidad y `data-lumen="off"` excluye.
- **La portada no salta ni frena al arrancar**: `.hh` queda oculto (CSS en línea de `public/web/index.html`) hasta que llega `home.css`; las demos `.hh-app` llevan `content-visibility: auto` y `cliente.ts` pone `.is-quieto` a las secciones lejos de pantalla. Sacar cualquiera de las tres devuelve el salto de layout o segundos de hilo principal en celulares.
- **Galerías de artistas**: cada foto de `galeria` necesita su variante `-480.webp` (`node scripts/build-galerias.mjs`, a mano); sin ella el celular pide un archivo que no existe.
- **Client-heavy**: Animations (GSAP + ScrollTrigger), smooth scroll (Lenis), custom cursor, and the loader all live in client components. `ClientShell` (`app/components/layout/ClientShell.tsx`) is the root `"use client"` wrapper that owns this state.
- **Tailwind v4**: Uses `@tailwindcss/postcss` v4. There is no `tailwind.config.*` — theme customizations live as CSS variables in `app/globals.css` (colors, fonts, borders). Use CSS variables, not Tailwind config, when adding design tokens.

### Component layers

```
app/layout.tsx            — HTML shell, fonts (Orbitron + Rubik), metadata
  └─ ClientShell          — client wrapper: loader, cursor, Lenis smooth scroll
       ├─ layout/         — Header, Footer, ScrollNav, FixedColumn
       ├─ sections/       — Hero, About, Services, Portfolio, Artists, Clients
       └─ ui/             — Cursor, GlitchText, ScrollReveal, CountUp, MagneticBtn
```

### Design tokens (globals.css)

- Background: `--bg: #0a0a0a`
- Text: `--text: #f0f0f0`
- Accent: violet `#7C3AED` / `#A78BFA`
