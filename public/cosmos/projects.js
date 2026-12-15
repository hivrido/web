/**
 * Datos del carrusel orbital.
 * `image` es opcional: si falla la carga, cards.js genera un fondo procedural
 * con la misma paleta, así nunca queda un hueco en el anillo.
 * `logo`  es opcional: si está, reemplaza al título tipográfico en la tarjeta.
 * `href`  es opcional: si está, la tarjeta enciende la pastilla y el click va
 *         derecho a ese destino, sin pasar por el panel. `playLabel` cambia la
 *         palabra de la pastilla, que por defecto dice PLAY.
 * `link`  es la alternativa a `href` para las fichas sin nada publicado: da
 *         destino y etiqueta al botón del panel, sin encender el PLAY.
 * `ficha`  es la tarjeta del anillo, con el estilo de las fichas de la casa:
 *         título grande, bajada en mono y un dibujo de trazo animado
 *         (`dibujo`, ver DIBUJOS en src/cosmos/cards.js) en el acento propio.
 *         Las tarjetas ya no llevan foto: `image` queda como dato de la
 *         sección, no se pinta en el anillo.
 * `hudCategory` es opcional: reemplaza a `category` en el rótulo del HUD,
 *         para las fichas donde la disciplina repetiría el título que ya se
 *         lee gigante debajo. La lista de disciplinas sigue usando
 *         `category`, que es la palabra con la que la gente busca.
 */

export const PROJECTS = [
  {
    id: 'roster',
    index: '01',
    ficha: { titulo: 'Artistas', bajada: 'Representación', dibujo: 'ecualizador' },
    title: 'ARTISTAS',
    /* La ficha dice otra cosa que el HUD */
    cardTitle: ['Artistas'],
    /* Reemplaza al ornamento de índice sobre el título de la ficha */
    kicker: 'Representación',
    /* La palabra con la que se busca: es la que va a la lista de disciplinas */
    category: 'Artistas',
    /* El título ya dice ARTISTAS: el rótulo aporta lo que hacemos con ellos */
    hudCategory: 'Representación',
    /* Pie de la ficha, en lugar de `categoría · año` */
    meta: 'Una carrera, no un feed',
    year: '2026',
    /* Sin `client`: el roster es casa propia, no una pieza para alguien */
    body: 'Representamos artistas con audiencia real y ninguna casa: les construimos identidad, catálogo y una URL propia. Dirección creativa, producción audiovisual, contenido y pauta, para que lo que ya funciona en un feed se pueda mostrar, contratar y medir. Trabajamos con pocos a la vez porque cada carrera lleva producción propia.',
    tags: ['Representación', 'Dirección', 'Contenido', 'Pauta'],
    /* Con `href` la tarjeta enciende la pastilla y el click va derecho al
       roster. Estaba en `link`, que es la variante para las fichas sin nada
       publicado: abría el panel y recién ahí aparecía el botón. La sección ya
       está publicada y tiene ficha adentro, así que ese paso de más sobraba. */
    href: '/artistas/',
    cta: 'Ver el roster',
    playLabel: 'VER',
    /* El magenta de la sección. No se mueve solo: `--art-marca` en
       `app/artistas/artistas.css` es el mismo valor, y es lo que hace que
       la placa y la página que abre se lean como una sola habitación. El
       acento de cada artista —el lima de Amplax— vive dentro de su ficha,
       nunca acá: esta placa habla por la sección, no por el roster. */
    accent: '#FF1B8D',
    /* El estudio por dentro: cámara, monitores, sala y set encendidos. Es un
       collage vertical (3:4) y se muestra entero: recortarlo a la caja
       horizontal de la home partía las tres escenas. El original está en
       representaciondeartistas.png, sin versionar. */
    image: '/images/artistas/representacion.webp',
    imageRatio: '3 / 4',
  },
  {
    id: 'monolito',
    index: '02',
    ficha: { titulo: 'Hivrido PLAY', bajada: 'Series y películas', dibujo: 'play' },
    title: 'HIVRIDO PLAY',
    /* La ficha lleva el logotipo en blanco en lugar de un título tipografiado */
    brandLogo: true,
    /* Con `href` la tarjeta muestra el PLAY y el click navega */
    href: '/play/',
    cta: 'Ver el catálogo',
    /* Palabra de la pastilla de la tarjeta, en lugar del PLAY por defecto */
    playLabel: 'VER',
    /* Reemplaza al ornamento de índice sobre el título de la ficha */
    kicker: 'Series y películas',
    category: 'Plataforma de streaming',
    /* Pie de la ficha, en lugar de `categoría · año` */
    meta: 'Plataforma audiovisual',
    year: '2026',
    /* Sin `client`: es plataforma propia */
    body: 'Nuestra plataforma de contenidos: series y películas propias de habla hispana, con los estrenos que se ven primero acá.',
    tags: ['Streaming', 'Cine', 'Series'],
    accent: '#C9A84C',
    image: '/images/bg/hivrido-chrome.jpg',
  },
  {
    id: 'nebula',
    index: '03',
    ficha: { titulo: 'Grow Digital', bajada: 'Diseño web & app', dibujo: 'curva' },
    title: 'GROW DIGITAL',
    /* La ficha dice otra cosa que el HUD */
    cardTitle: ['Digital'],
    /* Reemplaza al ornamento de índice sobre el título de la ficha */
    kicker: 'Diseño Web & APP',
    /* Corta —la usan el HUD, la lista de disciplinas y el panel— */
    category: 'Inteligencia Artificial',
    /* Pie de la ficha, en lugar de `categoría · año` */
    meta: 'Desarrollamos sistemas personalizados',
    year: '2025',
    /* Sin `client`: es un servicio propio, no una pieza para alguien, así que
       el panel retira la ficha técnica de cliente, año y disciplina. */
    body: 'Diseño web y aplicaciones a medida, con el software que hace falta detrás: sistemas CRM, integraciones y automatizaciones que conectan lo que ya usás. Desarrollo de programación a medida personalizada, con Python y las últimas tecnologías, para que cada pieza escale con el negocio.',
    tags: ['Diseño Web', 'Apps', 'CRM', 'Engagement'],
    /* Destino del botón del panel: la landing de desarrollo digital */
    link: { label: 'Ir a Desarrollo digital', href: '/diseno-web/' },
    accent: '#B026FF',
    image: '/images/bg/21.jpg',
  },
  {
    id: 'oraculo',
    index: '04',
    ficha: { titulo: 'Branding', bajada: 'Identidad de marca', dibujo: 'construccion' },
    title: 'BRANDING',
    /* La ficha dice otra cosa que el HUD */
    cardTitle: ['Marcas'],
    /* Reemplaza al ornamento de índice sobre el título de la ficha */
    kicker: 'Identidad de',
    category: 'Branding',
    /* El título ya dice BRANDING: el rótulo aporta la otra mitad del oficio */
    hudCategory: 'Identidad',
    /* Pie de la ficha, en lugar de `categoría · año` */
    meta: 'Manual de marca y sistema visual',
    year: '2025',
    /* Sin `client`: es un servicio propio, no una pieza para alguien */
    body: 'Identidad de marca completa: diseño de logo, paleta, tipografía, voz y todo el sistema visual, documentado en un manual de marca que tu equipo puede aplicar sin depender de nosotros. Construimos marcas que generan reconocimiento y conexión emocional, no un archivo suelto.',
    tags: ['Identidad', 'Logo', 'Manual de Marca', 'Naming'],
    /* Destino del botón del panel: la landing de branding */
    link: { label: 'Ir a Branding', href: '/branding/' },
    accent: '#00E5FF',
    /* Sin `image` a propósito: la ficha se pintaba con el logotipo de Okupas,
       una marca ajena ilustrando nuestra propia identidad. Hasta que tenga
       arte propio va el fondo procedural en su acento, que es de la casa. */
  },
  {
    id: 'ritual',
    index: '05',
    ficha: { titulo: 'Equipo', bajada: 'Quiénes hacemos Hivrido', dibujo: 'orbitas' },
    title: 'EQUIPO',
    /* La ficha dice otra cosa que el HUD */
    cardTitle: ['Equipo'],
    /* Reemplaza al ornamento de índice sobre el título de la ficha */
    kicker: 'Lucas Ariel Manzano',
    category: 'Equipo',
    /* Pie de la ficha, en lugar de `categoría · año` */
    meta: 'El que te atiende es el que hace',
    year: '2025',
    /* Sin `client`: es la propia agencia */
    body: 'Hivrido lo dirige Lucas Ariel Manzano, su CEO, AI Engineer, ML Engineer, Data Scientist y AI Researcher. Un solo perfil que cubre las dos mitades del oficio: la dirección creativa que pone lo emocional en cada pieza, y la ingeniería de inteligencia artificial que la convierte en un sistema que escala. No trabajamos con equipos tercerizados: el que te atiende es el que hace.',
    tags: ['Prompt', 'Dirección', 'IA', 'Estrategia'],
    /* Destino del botón del panel: la página del equipo */
    link: { label: 'Ir a Equipo', href: '/equipo/' },
    accent: '#FF6A00',
    image: '/images/team/2.jpg',
  },
  {
    id: 'puny',
    index: '06',
    ficha: { titulo: 'Publicidad', bajada: 'Partner de Google y Meta', dibujo: 'senal' },
    title: 'PUBLICIDAD',
    /* La ficha dice otra cosa que el HUD */
    cardTitle: ['Ads'],
    /* Reemplaza al ornamento de índice sobre el título de la ficha. Cada
       entrada es una línea: en un renglón solo ocupaba casi todo el ancho
       de la ficha y competía con el título. */
    kicker: ['Partner de', 'Google y Meta'],
    category: 'Publicidad',
    /* Pie de la ficha, en lugar de `categoría · año` */
    meta: 'Inversión que vuelve en clientes',
    year: '2026',
    /* Sin `client`: es un servicio propio */
    body: 'Campañas en Meta, Google y YouTube en todos sus formatos: búsqueda, Performance Max, Shopping, in-stream, bumpers y Shorts. Los creativos los producimos nosotros. Y lo que la pauta empuja, el crecimiento de redes y las colaboraciones con artistas e influencers lo sostienen. Todo medido contra el costo real de conseguir un cliente.',
    tags: ['Meta Ads', 'Google Ads', 'YouTube', 'Influencers'],
    /* Destino del botón del panel: la landing de publicidad */
    link: { label: 'Ir a Publicidad', href: '/publicidad/' },
    accent: '#A78BFA',
    /* Sin `image` a propósito, por la misma razón que BRANDING: la ficha se
       pintaba con el retrato que ahora ilustra EQUIPO, y la misma cara en dos
       tarjetas del anillo se lee como un error. Hasta que haya arte propio de
       campañas va el fondo procedural en su acento. */
  },
  {
    id: 'docke',
    index: '07',
    ficha: { titulo: 'Agentes IA', bajada: 'Automatización', dibujo: 'red' },
    title: 'AGENTES',
    /* La ficha dice otra cosa que el HUD */
    cardTitle: ['Colmena'],
    /* Reemplaza al ornamento de índice sobre el título de la ficha */
    kicker: 'Agentes IA',
    category: 'Automatización',
    /* Pie de la ficha, en lugar de `categoría · año` */
    meta: 'Trabajan solos las 24 horas',
    year: '2025',
    /* Sin `client`: es un servicio propio, no una pieza para alguien */
    body: 'Colmenas de agentes IA que operan solas: atienden consultas, califican interesados, ejecutan procesos y reportan a escala. Conectados a tu CRM, tus campañas y tus canales de comunicación, trabajando mientras dormís. Es PUNY, el motor que corre dentro de Hivrido, adaptado a tu negocio.',
    tags: ['Multi-agente', 'CRM', 'Autónomo', '24/7'],
    /* Destino del botón del panel: la landing de la colmena */
    link: { label: 'Ir a Colmena de agentes', href: '/colmena-agentes/' },
    accent: '#39FF88',
    image: '/images/bg/docke.jpg',
  },
];
