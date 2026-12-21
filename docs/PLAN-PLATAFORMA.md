# Plan — HIVRIDO Autonomous Intelligence Ecosystem

**Estado: propuesta. No se tocó ningún archivo.**
Fecha: 21/12/2026. Basado en `HIVRIDO_MASTER_SPEC.md` y en una auditoría del repo.

Este documento tiene dos partes que avanzan por separado:

- **Bloque A — el sitio.** Los cambios visuales de `/agentes` que pediste. Días de trabajo.
- **Bloque B — la plataforma.** El ecosistema de agentes de la spec. Meses de trabajo.

---

# PARTE 0 — Auditoría: qué es HIVRIDO hoy

## Lo que hay

| | |
|---|---|
| **Stack** | Next 16.2.2 (App Router) + React 19 + TypeScript + Tailwind 4 |
| **Tamaño** | 249 archivos `.ts/.tsx`, ~46.500 líneas |
| **Páginas** | 24 rutas, **todas prerenderizadas** en build (`○ Static`) |
| **API** | 6 route handlers: `/api/cesion`, `/api/entradas` (×4), uno archivado |
| **Base de datos** | Supabase Postgres. 2 tablas: `cesiones`, `entradas` |
| **Autenticación** | **No hay.** Ni usuarios, ni sesiones, ni cookies, ni middleware, ni roles |
| **Trabajo en segundo plano** | **No hay.** Ni cron, ni colas, ni workers, ni scheduler |
| **Tests** | **No hay** |
| **Migraciones** | **No hay.** El esquema se corre a mano en el SQL Editor de Supabase |
| **Deploy** | Vercel, sin conexión a Git. Push + deploy manual desde copia limpia de HEAD |
| **Build** | `prebuild` encadena 5 scripts que generan HTML, CSS y JS estáticos |

### Dependencias actuales

`three`, `@react-three/fiber`, `@react-three/drei`, `gsap`, `lenis`, `framer-motion`,
`cobe`, `d3-delaunay`, `signature_pad`, `qrcode`.

**Ninguna de IA. Ninguna de base de datos (se habla Postgres por HTTP). Ningún ORM.
Ninguna de validación. Ninguna de colas.**

### Lo único parecido a un control de acceso

`/entradas/control` pide una clave compartida en el header `x-control-clave`, para que
el staff valide QR en la puerta. No es un sistema de usuarios: es una contraseña única.

### Arquitectura particular que condiciona todo

- La home (`/`) **no es una página de Next**: es `public/web/index.html`, HTML escrito a
  mano, servido por un rewrite. El motor 3D vive en `public/cosmos/`.
- `scripts/build-web-home.mjs` renderiza `src/home/secciones.tsx` a HTML estático y
  compila CSS y JS a `public/cosmos/`. Es un pipeline propio, frágil y fuera de Next.
- `images.unoptimized: true`, herencia del export estático.

---

# PARTE 1 — El hallazgo central (leé esto antes que nada)

La spec dice, en sus reglas obligatorias:

> *"NO reconstruir HIVRIDO desde cero. (…) Estás ampliando un producto tecnológico que ya
> existe, tiene identidad, funcionalidades, usuarios y arquitectura propia."*

**Eso no describe lo que hay.** hivrido.com es un sitio de marketing y portfolio, muy
trabajado, que *vende* el ecosistema de agentes. No es la plataforma. No tiene usuarios,
ni cuentas, ni multiempresa, ni panel, ni nada sobre lo que apoyar un Command Center.

De los 26 capítulos de la spec, lo único que roza algo existente es:

- El catálogo de 16 agentes (§4) → hoy existe **como texto de venta** en `app/lib/oferta.ts`.
- El Agent Marketplace (§16) → hoy existe **como fichas de una landing**.
- Los planes SaaS (§19) → hoy existen **como precios en una página**.

El otro 95% —orquestador, ejecuciones, workflows, knowledge base, integraciones reales,
notificaciones, facturación, admin global, infraestructura de ejecución— **no tiene dónde
engancharse. Hay que construirlo entero.**

## Lo que recomiendo

**Construir la plataforma como una aplicación aparte, no dentro de este repo.**

```
hivrido.com          →  el sitio. Queda como está. Vende y convierte.
app.hivrido.com      →  la plataforma. Proyecto nuevo, con su repo y su deploy.
```

Razones:

1. **Protege lo que ya funciona.** El sitio hoy trae clientes. Meter auth, middleware,
   colas y multi-tenant en el mismo proyecto pone en riesgo 24 páginas que andan.
2. **El `prebuild` del sitio es incompatible con una app.** Cinco scripts que generan HTML
   a mano y compilan un bundle de three.js no tienen por qué correr cada vez que se
   despliega un cambio del backend de agentes.
3. **La plataforma necesita cosas que el sitio no debe tener**: middleware de sesión,
   workers, conexiones persistentes, migraciones, tests, RLS.
4. **Ya tenés el molde interno.** `delfino-ops` (carpeta hermana) ya usa el patrón:
   Next 16 + Postgres + migraciones en `db/migraciones` + `zod` + `vitest` + `server-only`.
   Es el punto de partida, no una hoja en blanco.
5. **Sigue cumpliendo el espíritu de la spec**: "preservar HIVRIDO y ampliar sus
   capacidades". Se preserva mejor sin tocarlo.

Lo que **sí** se comparte: el sistema de diseño (paleta, tipografías, Lumen, botón de
flujo, piezas 3D), extraído a un paquete común o copiado de arranque. La plataforma tiene
que sentirse HIVRIDO desde el primer minuto.

## Lo segundo que hay que decir

**La spec completa es alrededor de un año de trabajo de un equipo.** 16 agentes
funcionales, orquestador multiagente, editor visual de flujos, RAG con embeddings,
multi-tenant con RLS, facturación con créditos, panel de administración global y una
infraestructura de ejecución con colas y reintentos.

No es algo que se arranca el lunes y se termina el mes que viene. El plan de abajo la
recorta a **un producto mínimo vendible en 3 fases**, y deja el resto como horizonte.

---

# PARTE 2 — Bloque A: los cambios del sitio

Esto es independiente de la plataforma y se puede hacer ya. Son 6 cambios sobre
`/agentes` y `/en/agents`.

## A1 · Fichas con fondo SVG animado

**Hoy:** las piezas 3D (paquetes, servicios, productos) y las fichas de áreas llevan un
número gigante de fondo (`.svx-fondo`, `.cr-fondo`).

**Propuesta:** reemplazarlo por un SVG animado por categoría, detrás del contenido, con
`mask` que lo desvanece hacia los bordes. Un trazo por familia:

| Ficha | Dibujo |
|---|---|
| Atención y ventas | ondas de conversación que entran y salen |
| Creatividad | trazos que se dibujan solos y forman una pieza |
| Redes y pauta | señal que se propaga en nodos |
| Administración | líneas que se ordenan en columnas |
| Inteligencia | gráfico que se construye punto a punto |
| Paquetes | el panal de la colmena, con celdas que se encienden |

Todo CSS/SMIL, sin JS: `stroke-dasharray` + `@keyframes`, pausado fuera de pantalla con
el `.is-dormida` que ya pone `useInclinacion`.

- **Crear:** `app/agentes/_oferta/FondosFicha.tsx` (los trazos), reglas en `oferta.css`.
- **Modificar:** `PiezasOferta.tsx`, `CatalogoRubros.tsx` (un `fondo?: ReactNode` opcional,
  para que `/diseno-web` siga igual).
- **Riesgo:** bajo. Es una capa decorativa detrás de todo.

## A2 · «Un equipo para tu rubro», interactivo

**Hoy:** 7 tarjetas planas con número y flecha (`.ofx-rubros`).

**Propuesta:** las mismas piezas 3D del catálogo (las de Grow Digital), con el glifo del
rubro, y al pasar el puntero una previsualización de lo que hacen sus agentes. Ya existe
el componente: es reusar `CatalogoRubros` con los rubros, cada uno enlazando a su página.

- **Crear:** `app/agentes/_oferta/FichasRubros.tsx`.
- **Modificar:** `Oferta.tsx` (sección `Rubros`), `oferta.css` (borrar `.ofx-rubro*`).
- **Riesgo:** bajo. Hay que mantener los enlaces `/agentes/<rubro>/` para no perder SEO.

## A3 · «Se conecta con», como un universo en órbita

**Hoy:** 24 nombres en una grilla de texto.

**Propuesta:** HIVRIDO en el centro y las integraciones como planetas en varias órbitas,
girando a distinta velocidad. Al tocar uno, se detiene y muestra qué hace esa conexión.
Las que están en `proximamente` orbitan apagadas.

Dos caminos:

| | Canvas 2D propio | three.js |
|---|---|---|
| Peso | ~4 KB | ya está en el bundle, pero pesa |
| Control | total | más trabajo para que se vea editorial |
| **Recomendado** | **sí** | no |

Canvas 2D con órbitas elípticas, logo o inicial en cada planeta, estela tenue. Se pausa
fuera de pantalla y se apaga con `prefers-reduced-motion` (queda la grilla actual).

- **Crear:** `app/agentes/_oferta/Universo.tsx`, `universo.css`.
- **Modificar:** `Oferta.tsx` (sección `Integraciones`).
- **Riesgo:** medio. Es la pieza más cara en rendimiento de todo el bloque A. Hay que
  medirla: `/agentes` ya da 73 en Lighthouse móvil.
- **Accesibilidad:** la lista de nombres se mantiene en el HTML, visible para lectores de
  pantalla y como alternativa sin movimiento.

## A4 · «Vos dirigís, ellos ejecutan», con celular animado

**Hoy:** 4 tarjetas de texto (nada sale sin tu OK, datos protegidos, canales oficiales,
revisión humana).

**Propuesta:** el mismo capítulo con celular que ya hicimos en «De tu WhatsApp a resuelto»,
con sus 3 escenas, explicando esos 4 puntos numerados (01, 02, 03, 04):

1. **01 · Pide tu OK** — llega la pieza y espera aprobación.
2. **02 · Queda registrado** — se ve en el CRM quién aprobó y cuándo.
3. **03 · Canal oficial** — se publica por la API oficial de la plataforma.
4. **04 · Revisión humana** — una persona del equipo firma antes de salir.

Reusa `DemoCaja`, `Entra`, `Pasos`, `Conector` de `src/home/demo-base.tsx`. Es el mismo
patrón que `DemoAgentes.tsx`, con otras tres escenas.

- **Crear:** `app/agentes/_oferta/DemoControl.tsx`, escenas en `oferta.css`.
- **Modificar:** `Oferta.tsx` (sección `Confianza`), textos nuevos en `oferta.ts`.
- **Riesgo:** bajo. Patrón ya probado dos veces.
- **A confirmar:** ¿los 4 puntos se mantienen como están o querés otro contenido?

## A5 · Planes: Plata, Oro, Diamante

**Hoy:** Bronce (19), Plata (29), Oro (99).
**Pedido:** Plata, Oro, Diamante.

Cambio de nombres y de metales en `PLANES` (`app/lib/oferta.ts`) y de las ternas de color
en `oferta.css`. **Diamante no es un metal**: necesita tratamiento propio — cristal, no
conicgradient de metal. Facetas, refracción, destello frío sobre fondo oscuro.

- **Modificar:** `PLANES` (ids, `metal`, nombres ES/EN), `.ofx-moneda.is-*`.
- **Riesgo:** bajo, pero **los precios y los ids cambian**: hay que revisar `data-medir-item`
  para no romper la comparación con lo ya medido en Google.

## A6 · Los tips del hero

**Hoy:** `prueba: ["Todo pasa por el CRM de Hivrido", "Nada sale sin tu OK", "Español e inglés"]`
**Pedido:** «Chat: hasta 300 mensajes por día», «Avisos por WhatsApp», «créditos de uso por mes».

⚠️ **Acá hay una decisión de fondo.** Los tres de hoy son razones para confiar. Los tres
nuevos son **límites de plan**: cuánto chat, cuántos créditos. No son lo mismo y, puestos
en el hero, dicen algo muy distinto —pasás de «esto es serio» a «esto tiene tope»—.

Mi recomendación: **los límites van en las monedas de los planes**, donde el que compara
los busca, y el hero conserva las razones para confiar. Si igual los querés en el hero,
se cambian en una línea.

Además: para poder decir «hasta 300 mensajes por día» y «créditos de uso por mes» hace
falta **medirlos de verdad** (spec §19). Hoy no hay forma de contarlos. Es una promesa que
la plataforma tiene que poder cumplir antes de publicarse.

## Orden sugerido del bloque A

`A5` → `A6` → `A1` → `A4` → `A2` → `A3`

De lo más barato y seguro a lo más caro. Cada uno con build, revisión visual en escritorio
y celular, y commit propio. Publicación solo cuando lo pidas.

---

# PARTE 3 — Bloque B: la plataforma

## 3.1 · Qué se reutiliza del HIVRIDO actual

| Qué | Dónde está hoy | Cómo se reutiliza |
|---|---|---|
| **Catálogo de 16 agentes** | `app/lib/oferta.ts` (`AREAS`) | Fuente del `ai_agents` inicial: nombres, descripciones, áreas y estados ya escritos en ES/EN |
| **Planes y precios** | `PLANES`, `PAQUETES` | Semilla de la tabla de planes y límites |
| **Rubros** | `RUBROS` | Onboarding por industria (spec §17 paso 1) |
| **Integraciones** | `INTEGRACIONES` | Catálogo del Integrations Hub, con su campo `status` |
| **Sistema de diseño** | `globals.css`, `boton-flujo.css`, `servicios-vivos.css`, Lumen | La identidad visual completa. Es lo más valioso que se reutiliza |
| **Piezas 3D, celular animado, colmena** | `src/home/`, `app/diseno-web/` | Componentes del panel: el celular sirve de monitor de ejecuciones, la colmena de mapa de agentes |
| **Acceso a Postgres por HTTP** | `app/lib/cesion/db.ts` | Patrón de consulta ya resuelto, sin ORM |
| **Medición** | `app/lib/medir.ts` | Eventos de producto desde el día uno |
| **Mensajería** | `app/lib/contacto.ts` | WhatsApp como canal de notificación (spec §11) |
| **Molde de app con base** | `../delfino-ops` | Migraciones, `zod`, `vitest`, `server-only`, `postgres` |

**Nada de esto se mueve ni se rompe.** Se copia o se referencia.

## 3.2 · Módulos nuevos (todo lo demás)

Ordenados por dependencia: cada uno necesita los de arriba.

1. **Cimientos** — organizaciones, usuarios, sesiones, roles, permisos, RLS.
2. **Registro de agentes** — definiciones, versiones, herramientas, instrucciones.
3. **Motor de ejecución** — tareas, pasos, eventos, logs, reintentos, timeouts, idempotencia.
4. **Scheduler y workers** — ejecutar sin navegador abierto.
5. **Capa de modelos** — proveedores intercambiables, conteo de tokens y costo.
6. **Orquestador** — plan, subtareas, dependencias, consolidación.
7. **Command Center** — el panel.
8. **Herramientas de agente** — búsqueda web, lectura de páginas, APIs.
9. **Consumo y límites** — créditos, topes, bloqueo.
10. **Aprobaciones** — lo que no sale sin OK humano.
11. **Notificaciones** — interno, email, WhatsApp.
12. **Knowledge Base** — documentos, chunks, embeddings, búsqueda por contexto.
13. **Workflows** — disparadores, condiciones, editor visual.
14. **Integrations Hub** — OAuth, credenciales cifradas, estado real.
15. **Informes** — web, PDF, CSV, programados.
16. **Facturación** — suscripción, créditos, cobro.
17. **Admin global** — organizaciones, agentes por plan, auditoría.

## 3.3 · Estructura de archivos a crear

```
app.hivrido.com/
├── db/
│   ├── migraciones/              # 0001_organizaciones.sql, 0002_agentes.sql…
│   └── cliente.ts                # pool, transacciones, tenant por request
├── src/
│   ├── nucleo/
│   │   ├── auth/                 # sesión, roles, permisos
│   │   ├── tenant/               # aislamiento por organización
│   │   └── errores/
│   ├── agentes/
│   │   ├── registro/             # definiciones y versiones
│   │   ├── herramientas/         # búsqueda, lectura, APIs — una por archivo
│   │   ├── modelos/              # proveedores intercambiables
│   │   └── definiciones/         # los 16, uno por archivo
│   ├── ejecucion/
│   │   ├── motor.ts              # ciclo de vida de una tarea
│   │   ├── cola.ts
│   │   ├── scheduler.ts
│   │   └── idempotencia.ts
│   ├── orquestador/
│   │   ├── planificador.ts
│   │   └── consolidador.ts
│   ├── consumo/                  # créditos, límites, registro
│   ├── aprobaciones/
│   ├── notificaciones/
│   ├── conocimiento/             # documentos, chunks, embeddings
│   ├── integraciones/            # una carpeta por proveedor
│   └── ui/                       # el sistema de diseño de HIVRIDO
├── app/
│   ├── (auth)/                   # entrar, registro, recuperar
│   ├── (panel)/
│   │   ├── centro/               # Command Center
│   │   ├── agentes/              # mis agentes + marketplace
│   │   ├── misiones/
│   │   ├── inteligencia/
│   │   ├── flujos/
│   │   ├── conocimiento/
│   │   ├── integraciones/
│   │   ├── informes/
│   │   ├── consumo/
│   │   └── ajustes/
│   ├── admin/                    # administración global
│   └── api/
│       ├── ai/…                  # los endpoints de la spec §14
│       └── webhooks/
├── workers/
│   ├── ejecutor.ts
│   ├── programador.ts
│   └── eventos.ts
├── tests/
└── docs/                         # ARCHITECTURE, AI_AGENTS, SECURITY…
```

**Orden de magnitud: 150–250 archivos nuevos.**

## 3.4 · Archivos del sitio actual a modificar

Si se hace aparte, como recomiendo, **casi ninguno**:

| Archivo | Cambio | Cuándo |
|---|---|---|
| `app/lib/oferta.ts` | Los CTA pasan de WhatsApp a `app.hivrido.com/registro` | Cuando la plataforma esté viva |
| `app/components/layout/Header.tsx` | Botón «Entrar» | Igual |
| `vercel.json` | Nada: es otro dominio | — |
| `app/lib/contacto.ts` | Nada | — |

Si en cambio se hiciera **dentro** de este repo (no recomendado), habría que tocar
`next.config.ts` (rewrites, imágenes), crear `middleware.ts` —que hoy no existe y se
ejecutaría en **todas** las rutas del sitio—, y cambiar el `prebuild`. Ahí es donde
aparece el riesgo real de romper la home del anillo.

## 3.5 · Migraciones de base de datos

**Primero hay que resolver algo que ya está roto:** según el registro del proyecto, el
Supabase de HIVRIDO está caído desde el 10/12. Hoy `/cesion` no firma y `/entradas` no
vende. Eso se arregla antes de construir nada encima.

Después, decisión de infraestructura:

| Opción | A favor | En contra |
|---|---|---|
| **Supabase** (mismo proyecto) | Ya está, RLS nativo, auth incluida | Mezcla datos del sitio con los de clientes |
| **Supabase, proyecto nuevo** ✅ | Aislamiento limpio, RLS, auth, storage, pgvector | Dos proyectos que mantener |
| Postgres propio | Control total | Hay que administrarlo |

**Recomiendo un proyecto Supabase nuevo**, solo de la plataforma. `pgvector` para el
Knowledge Base y RLS para el aislamiento por organización salen de fábrica.

**Y hay que crear un sistema de migraciones**, que hoy no existe en HIVRIDO: archivos
numerados y versionados, con `up` y `down`, aplicados por script. Nunca más SQL a mano.
`delfino-ops/db/migraciones` ya tiene ese patrón.

### Migraciones, por fase

```
0001_organizaciones         organizations, organization_users, roles, permissions
0002_agentes                ai_agents, versions, tools, instructions, schedules
0003_ejecuciones            missions, tasks, dependencies, executions, steps, events, logs
0004_consumo                usage_records, usage_limits, credits
0005_aprobaciones           approval_requests, audit_logs
0006_notificaciones         notifications, notification_preferences
0007_inteligencia           sources, results, alerts, reports, entities, monitoring_targets
0008_conocimiento           documents, chunks, embeddings (pgvector), collections
0009_flujos                 workflows, nodes, edges, triggers, runs
0010_integraciones          integrations, credentials (cifradas), permissions, logs, webhooks
0011_facturacion            subscriptions, invoices, credit_ledger
```

**Reglas no negociables:**
- Toda tabla con datos de cliente lleva `organization_id` y política RLS.
- Las credenciales van cifradas en la aplicación antes de guardarse, nunca en texto plano.
- Cada migración tiene su reversa.

## 3.6 · Dependencias externas que hacen falta

### Librerías

| Paquete | Para qué | Fase |
|---|---|---|
| `postgres` | cliente Postgres | 1 |
| `zod` | validar toda entrada | 1 |
| `server-only` | que nada del servidor se filtre al cliente | 1 |
| `@anthropic-ai/sdk` | los modelos | 1 |
| `jose` o Supabase Auth | sesiones | 1 |
| `pino` | logs estructurados | 1 |
| `@upstash/qstash` o similar | cola y reintentos | 1 |
| `@tanstack/react-query` | estado de servidor en el panel | 1 |
| `resend` | email | 2 |
| `reactflow` | editor visual de flujos | 3 |
| `@react-pdf/renderer` | informes en PDF | 3 |
| `vitest` + `@playwright/test` | pruebas | 1 |

### Servicios con costo

| Servicio | Para qué | Costo aproximado |
|---|---|---|
| **Claude API** | el motor de los agentes | variable, el grueso del costo |
| Supabase Pro | base, auth, storage, pgvector | ~USD 25/mes |
| Vercel Pro | la app, funciones largas | ~USD 20/mes |
| Upstash | cola y cache | desde USD 0 |
| Resend | email | desde USD 0 |
| Búsqueda web (Brave/Serper/Exa) | agentes de investigación | USD 5–50/mes |
| Stripe | cobro | 2,9% + USD 0,30 |

### Credenciales que vas a tener que conseguir vos

Meta Business, Google Ads, Google Calendar, WhatsApp Business API, LinkedIn, TikTok,
Stripe. **Cada una lleva aprobación de la plataforma, y Meta y WhatsApp pueden tardar
semanas.** Conviene arrancar ese trámite apenas se apruebe el plan, en paralelo con el
desarrollo, porque es lo único que no depende de escribir código.

## 3.7 · Riesgos

| Riesgo | Gravedad | Cómo se mitiga |
|---|---|---|
| **La spec no encaja con lo que existe** | 🔴 alta | App aparte. Es la decisión que más riesgo saca de encima |
| **Costo de modelos impredecible** | 🔴 alta | Topes duros por organización, presupuesto por ejecución, corte automático. Antes de vender, medir qué cuesta una ejecución real de cada agente |
| **Supabase caído hoy** | 🔴 alta | Arreglarlo primero. Nada se construye sobre una base que no responde |
| **Fuga de datos entre clientes** | 🔴 alta | RLS en todas las tablas + tests que lo verifiquen en cada fase |
| **Inyección de instrucciones desde fuentes externas** | 🔴 alta | Todo lo que un agente lee de internet es dato, nunca orden. Lista blanca de herramientas. Aprobación humana para acciones externas |
| **Alcance desmedido** | 🟠 media | Las 3 fases de abajo, cortadas a un producto vendible |
| **Tres tablas de precios en conflicto** | 🟠 media | Decidir una antes de construir (ver Parte 4) |
| **Sin tests hoy, y la spec exige regresión** | 🟠 media | La app nueva nace con tests; el sitio se cubre con un smoke test de rutas |
| **Vercel corta funciones largas** | 🟠 media | Nada pesado en una request: todo va a la cola |
| **Prometer lo que no se cumple** | 🟠 media | Las integraciones muestran estado real. Nunca «conectado» si no lo está |
| **Una persona manteniendo sitio + plataforma** | 🟠 media | Es la razón principal para no mezclarlos |

## 3.8 · Cómo se preserva todo lo que anda hoy

1. **La plataforma no vive en este repo.** El sitio no cambia ni una línea mientras se
   construye.
2. **Antes de cualquier cambio del bloque A**, dejar un smoke test que recorra las 24
   rutas y verifique que responden 200 y que la home del anillo carga.
3. **Nunca tocar** `public/web/index.html`, `public/cosmos/`, `next.config.ts` ni el
   `prebuild` como parte del bloque B.
4. **Build limpio antes de cada commit**, como siempre.
5. **Revisión visual** en escritorio y celular de lo que se toca, y de lo que comparte
   código con lo que se toca —`/diseno-web` y la home comparten componentes con `/agentes`—.
6. **Cuando el sitio tenga que enlazar a la plataforma**, es un cambio de una línea en
   `oferta.ts` y otro en `Header.tsx`. Reversible.

## 3.9 · Fases, con prueba y criterio de terminado

### FASE 0 — Cimientos *(preparación, sin producto)*

Arreglar Supabase. Crear el proyecto de la plataforma a partir del molde de
`delfino-ops`. Sistema de migraciones. Organizaciones, usuarios, sesiones, roles, RLS.
Capa de modelos con registro de consumo. Logs. El sistema de diseño portado.

- **Prueba:** dos organizaciones de prueba; una no ve ni un registro de la otra. Tests
  automáticos de aislamiento.
- **Terminado cuando:** podés entrar, crear una organización, invitar a alguien, y el
  aislamiento está demostrado con tests.

### FASE 1 — Primer agente de punta a punta *(el producto mínimo)*

**Un solo agente funcionando de verdad, no ocho.** El que más vende: **News Intelligence**,
o **Deep Research** si preferís. Más: motor de ejecución, cola, scheduler, Command Center
mínimo, créditos y topes, notificación por email y WhatsApp.

- **Prueba:** programás «todas las mañanas a las 8, novedades de IA», cerrás el navegador,
  apagás la computadora, y al otro día te llega el informe con fuentes reales y enlaces
  que abren.
- **Terminado cuando:** eso pasa tres días seguidos sin que nadie toque nada, y el consumo
  queda registrado con su costo.
- **Acá ya se puede cobrar.**

### FASE 2 — El ecosistema

Los 7 agentes de investigación restantes. Constructor de agentes a medida. Misiones con
varios agentes y orquestador. Intelligence Hub. Informes. Marketplace. Aprobaciones.

- **Prueba:** una misión que use tres agentes, con dependencias, se consolida en un
  informe único, y cuando uno falla la misión no miente sobre el resultado.
- **Terminado cuando:** podés crear un agente nuevo desde el panel, sin programar, y
  funciona.

### FASE 3 — Ejecución e integraciones

Los agentes que *actúan*: Ads, Social, Content, Sales, Lead Recovery, Operations,
Customer Success, Executive. Integraciones OAuth reales. Workflows visuales. Knowledge
Base con embeddings.

- **Prueba:** conectás una cuenta de Meta de verdad, el agente propone un cambio de
  campaña, espera tu OK y recién entonces lo ejecuta; queda en la auditoría.
- **Terminado cuando:** ninguna acción externa ocurre sin aprobación registrada.

### FASE 4 — Comercial

Onboarding, suscripciones, créditos, facturación, admin global.

### En cada fase, siempre

Código → migraciones verificadas (ida y vuelta) → tests funcionales → tests de regresión
→ documentación actualizada → registro de archivos tocados → pendientes anotados.

---

# PARTE 4 — Decisiones que necesito de vos

Sin estas cinco no puedo empezar.

### 1. ¿Plataforma aparte o dentro del sitio?

Mi recomendación: **aparte**, `app.hivrido.com`, repo propio. Si preferís dentro, se puede,
pero sube bastante el riesgo sobre lo que ya funciona.

### 2. Los precios no cierran entre sí

Hoy conviven **tres tablas** para lo mismo:

| Origen | Precios |
|---|---|
| Monedas de `/agentes` | USD 19 / 29 / 99 por mes |
| Paquetes de `/agentes` | USD 197 a 1.297 por mes + instalación |
| La spec §19 | USD 29-49 / 79-149 / 199-399 |

Un cliente que lee la página no entiende por qué el plan con «todos los agentes» sale 99 y
«Negocio Completo» sale 1.297. **Hay que decidir una sola tabla** antes de construir
nada, porque de ella salen los límites, los créditos y la facturación.

Mi lectura: lo de 19/29/99 es **software** (el cliente opera la plataforma) y lo de
197/1.297 es **servicio con gente** (Hivrido lo hace por él). Son dos productos distintos
y así habría que presentarlos. Pero es tu decisión comercial.

### 3. ¿Hasta dónde llegamos?

La spec entera es ~un año. Mi propuesta es **Fase 0 + Fase 1**: un agente funcionando de
verdad, cobrable, en una plataforma seria. Y recién después decidir si seguir.

### 4. ¿Qué agente va primero?

Mi voto: **News Intelligence**. Es el que mejor demuestra el valor, el más barato de
operar y el que no necesita credenciales de terceros para funcionar.

### 5. El bloque A, ¿cuándo?

Es independiente. Se puede hacer esta semana mientras decidís lo demás.

---

# PARTE 5 — Lo que NO recomiendo hacer

- **No** construir las 17 pantallas de la spec antes de que un solo agente funcione. La
  spec misma lo dice: *"no se considerará terminada porque solamente existan pantallas"*.
- **No** poner middleware de autenticación en este repo. Correría en las 24 rutas del
  sitio, incluida la home del anillo.
- **No** mostrar ninguna integración como conectada hasta que lo esté.
- **No** publicar «hasta 300 mensajes por día» ni «créditos por mes» hasta poder contarlos.
- **No** anunciar la plataforma antes de la Fase 1. El sitio ya vende el servicio con
  gente, que es real hoy; vender software que no existe quema la credibilidad que el sitio
  construyó.

---

## Resumen en cuatro líneas

1. La spec supone una plataforma que no existe: hay que construirla, no ampliarla.
2. Va aparte, en `app.hivrido.com`, para no arriesgar el sitio que hoy trae clientes.
3. Primero un agente funcionando de punta a punta y cobrable. Después el resto.
4. Antes de escribir una línea: arreglar Supabase y unificar los precios.

**Nada de esto se ejecuta hasta que lo apruebes.**
