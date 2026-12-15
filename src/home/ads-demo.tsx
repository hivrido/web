/**
 * La imagen de PUBLICIDAD: la consola de campañas de la casa, en tres
 * escenas. Partners: Google Partner Premier y Meta Business Partner, dos
 * ecosistemas que se unen en una estrategia. Campañas: el recorrido de una
 * persona desde la búsqueda hasta la conversión, en Google, Meta y YouTube.
 * Resultados: el panel que se optimiza solo, porque cada resultado se mide.
 *
 * Las marcas de Google, Meta y YouTube van como texto, sin sus logotipos: la
 * consola es de Hivrido. Las cifras del panel son de ejemplo y lo dice.
 * Usa el ciclo y las piezas de demo-base.tsx; el movimiento propio está en
 * ads-demo.css.
 */
import { Conector, DemoCaja, Entra, Pasos, v } from "./demo-base";

const ESCENAS = ["Partners", "Campañas", "Resultados"];

function Cabecera({ kicker, titulo }: { kicker: string; titulo: string }) {
  return (
    <Entra t={0.2} className="hh-ad-cab">
      <small>{kicker}</small>
      <b>{titulo}</b>
    </Entra>
  );
}

/** Íconos propios, de trazo: no son los de las plataformas. */
const ICONOS = {
  busca: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></>,
  social: <><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.5V17A2.5 2.5 0 0 1 4 14.5Z" /><path d="M9 10.5h6" /></>,
  video: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m10 9 5 3-5 3Z" /></>,
  sube: <><path d="M4 17 10 11l4 4 6-7" /><path d="M15 8h5v5" /></>,
};
function Icono({ de }: { de: keyof typeof ICONOS }) {
  return <svg viewBox="0 0 24 24" className="hh-ad-ico" aria-hidden="true">{ICONOS[de]}</svg>;
}

function Partners() {
  return (
    <>
      <Cabecera kicker="01 · Partners" titulo="Dos grandes ecosistemas." />
      <div className="hh-ad-sello is-izq" style={v({ "--t": 0.6 })}>
        <span className="hh-ad-sello-ico"><Icono de="busca" /></span>
        <small>Google</small>
        <b>Partner Premier</b>
        <span className="hh-ad-sello-txt">Búsqueda · YouTube · Performance Max · Shopping</span>
      </div>
      <div className="hh-ad-sello is-der" style={v({ "--t": 1.1 })}>
        <span className="hh-ad-sello-ico"><Icono de="social" /></span>
        <small>Meta</small>
        <b>Business Partner</b>
        <span className="hh-ad-sello-txt">Instagram · Facebook · WhatsApp</span>
      </div>
      {/* Los dos ecosistemas confluyen en una sola estrategia */}
      <svg viewBox="0 0 760 200" className="hh-ad-une" aria-hidden="true">
        <path d="M195 0V60Q195 110 300 110H340" pathLength={1} className="hh-ad-traza" style={v({ "--t": 1.8 })} />
        <path d="M565 0V60Q565 110 460 110H420" pathLength={1} className="hh-ad-traza" style={v({ "--t": 1.8 })} />
      </svg>
      <span className="hh-ad-pop hh-ad-nodo" style={v({ "--t": 2.5 })}><b>H</b></span>
      <Entra t={3.0} className="hh-ad-frase"><span>Una estrategia integrada.</span></Entra>
      <Entra t={3.6} className="hh-ad-meta"><Icono de="sube" /><span>Un objetivo: crecer.</span></Entra>
      <div className="hh-ad-pills">
        {["Meta Ads", "Google Ads", "YouTube", "Influencers"].map((p, i) => (
          <Entra key={p} t={4.4 + i * 0.2} as="span">{p}</Entra>
        ))}
      </div>
    </>
  );
}

function Campanas() {
  const recorrido = ["Intención", "Descubrimiento", "Primer impacto", "Conversión"];
  return (
    <>
      <Cabecera kicker="02 · Campañas" titulo="De la búsqueda a la conversión." />
      <div className="hh-ad-cols">
        <Entra t={0.5} className="hh-ad-col">
          <span className="hh-ad-col-tit"><Icono de="busca" />Google · Búsqueda</span>
          <span className="hh-ad-buscador">
            <span className="hh-ad-tipeo" style={v({ "--t": 0.9 })}>productora audiovisual</span>
          </span>
          <Entra t={2.2} className="hh-ad-aviso">
            <small>Patrocinado · hivrido.com</small>
            <b>Producción audiovisual premium</b>
            <em /><em />
          </Entra>
        </Entra>
        <Entra t={1.0} className="hh-ad-col">
          <span className="hh-ad-col-tit"><Icono de="social" />Meta · Reels</span>
          <span className="hh-ad-reel">
            <span className="hh-ad-reel-img"><i /></span>
            <small>Patrocinado</small>
            <Entra t={2.6} as="span" className="hh-ad-reel-cta">Más información</Entra>
          </span>
        </Entra>
        <Entra t={1.5} className="hh-ad-col">
          <span className="hh-ad-col-tit"><Icono de="video" />YouTube · In-stream</span>
          <span className="hh-ad-video">
            <i className="hh-ad-video-play" />
            <span className="hh-ad-video-barra"><i style={v({ "--t": 1.6 })} /></span>
            <small className="hh-ad-video-tag">Anuncio</small>
            <Entra t={3.0} as="span" className="hh-ad-omitir">Omitir ▸</Entra>
          </span>
        </Entra>
      </div>
      <div className="hh-ad-ruta">
        <span className="hh-ad-ruta-linea" style={v({ "--t": 3.3 })} />
        {recorrido.map((p, i) => (
          <Entra key={p} t={3.4 + i * 0.45} as="span" className={i === recorrido.length - 1 ? "is-fin" : ""}>{p}</Entra>
        ))}
      </div>
      <Entra t={5.4} className="hh-ad-frase is-baja"><span>Segmentación · Creatividad · Optimización permanente</span></Entra>
    </>
  );
}

function Resultados() {
  const kpis = [
    { n: "Impresiones", a: "48 mil", b: "126 mil" },
    { n: "CTR", a: "2,1 %", b: "4,8 %" },
    { n: "Conversiones", a: "31", b: "87" },
    { n: "Costo por cliente", a: "$ 9.800", b: "$ 4.200" },
  ];
  const ajustes = ["Ajuste de puja", "Nuevo creativo", "Audiencia ampliada"];
  return (
    <>
      <Cabecera kicker="03 · Resultados · ejemplo" titulo="Optimización permanente." />
      <div className="hh-ad-kpis">
        {kpis.map((k, i) => (
          <Entra key={k.n} t={0.4 + i * 0.15} className="hh-ad-kpi">
            <small>{k.n}</small>
            <Pasos valores={[k.a, k.b]} t={0.6 + i * 0.15} cada={3.6} className="hh-ad-kpi-n" />
          </Entra>
        ))}
      </div>
      <Entra t={0.9} className="hh-ad-grafico">
        <span className="hh-ad-leyenda"><i className="is-g" />Google<i className="is-m" />Meta</span>
        <svg viewBox="0 0 600 160" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 40H600M0 80H600M0 120H600" className="hh-ad-reja" />
          <path d="M0 140C60 132 100 128 150 118S250 96 300 84 400 58 450 46 550 22 600 14" pathLength={1} className="hh-ad-traza is-g" style={v({ "--t": 1.2 })} />
          <path d="M0 150C70 146 110 140 160 134S260 118 310 104 410 86 460 70 560 50 600 40" pathLength={1} className="hh-ad-traza is-m" style={v({ "--t": 1.5 })} />
        </svg>
      </Entra>
      <div className="hh-ad-ajustes">
        {ajustes.map((a, i) => (
          <Entra key={a} t={2.6 + i * 0.35} as="span"><i />{a}</Entra>
        ))}
      </div>
      <div className="hh-ad-mide">
        <Entra t={4.0} as="span">Cada campaña tiene una estrategia.</Entra>
        <Entra t={4.5} as="span">Cada inversión tiene un objetivo.</Entra>
        <Entra t={5.0} as="span" className="is-fuerte">Cada resultado se mide.</Entra>
      </div>
    </>
  );
}

export default function AdsDemo({ href }: { href: string }) {
  return (
    <DemoCaja href={href} escenas={ESCENAS} className="hh-ad">
      <div className="hh-ad-consola">
        <div className="hh-ad-barra">
          <span className="hh-ad-marca"><b>HIVRIDO</b> · Centro de campañas</span>
          <span className="hh-ad-vivo"><i />En vivo</span>
        </div>
        <div className="hh-ad-pant">
          <div className="hh-app-esc" style={v({ "--e": 0 })}><Partners /></div>
          <div className="hh-app-esc" style={v({ "--e": 1 })}><Campanas /></div>
          <div className="hh-app-esc" style={v({ "--e": 2 })}><Resultados /></div>
        </div>
        <div className="hh-app-cons" style={v({ "--e": 0 })}>
          <Conector lado="izq" y={27} t={0.8} label="Google" valor="Partner Premier" envia />
          <Conector lado="der" y={27} t={1.3} label="Meta" valor="Business Partner" envia />
          <Conector lado="izq" y={51} t={3.2} label="Estrategia" valor="Integrada" />
        </div>
        <div className="hh-app-cons" style={v({ "--e": 1 })}>
          <Conector lado="izq" y={26} t={0.9} label="Búsqueda" valor="Intención" envia />
          <Conector lado="der" y={26} t={1.6} label="Video" valor="Primer impacto" envia />
          <Conector lado="izq" y={57} t={3.6} label="Redes" valor="Descubrimiento" envia />
          <Conector lado="der" y={57} t={4.8} label="Cliente" valor="Conversión" />
        </div>
        <div className="hh-app-cons" style={v({ "--e": 2 })}>
          <Conector lado="izq" y={20} t={0.7} label="Inversión" valor="Objetivo" envia />
          <Conector lado="der" y={42} t={1.8} label="Datos" valor="Medición" />
          <Conector lado="izq" y={57} t={2.8} label="Optimización" valor="Permanente" envia />
        </div>
      </div>
    </DemoCaja>
  );
}
