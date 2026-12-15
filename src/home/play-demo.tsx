/**
 * La imagen de HIVRIDO PLAY: la pantalla de la plataforma contando lo que es,
 * en tres escenas. Historias: toda obra nace de una idea y merece ser vista,
 * con los géneros del catálogo. Descubrir: la portada con su estreno y sus
 * filas de tarjetas verticales. Estrenos: lo que viene, y el cierre con la
 * marca.
 *
 * Todo sale del catálogo (app/lib/catalog.ts): títulos, géneros, cantidades y
 * qué está por estrenarse. Las miniaturas verticales las genera
 * scripts/build-play-verticales.mjs. Usa el ciclo y las piezas de
 * demo-base.tsx; el movimiento propio está en play-demo.css.
 */
import type { ReactNode } from "react";
import { CATALOG, UPCOMING, type Entry } from "../../app/lib/catalog";
import { Conector, DemoCaja, Entra, Pasos, v } from "./demo-base";

const ESCENAS = ["Historias", "Descubrir", "Estrenos"];

const titulo = (id: string) => CATALOG.find((t) => t.id === id);
const lista = (ids: string[]) => ids.map(titulo).filter((t): t is Entry => !!t);

/* Las que tienen miniatura vertical (afiche propio y recorte que se lee) */
const CINTA = lista(["mia", "el-rectangulo-de-angeles", "matanza", "el-monarco", "erase-una-vez-en-virreyes", "esnob", "cuchillo-paz"]);
const ESTRENO = titulo("erase-una-vez-en-virreyes");
const FILAS = [
  { nombre: "Nuevos en PLAY", items: lista(["mia", "el-rectangulo-de-angeles", "esnob"]) },
  { nombre: "Terror, en tu mano", items: lista(["el-armario-de-dani", "matanza", "el-rectangulo-de-angeles"]) },
];
/* Próximamente: primero las que ya tienen afiche */
const PRONTO = [...UPCOMING].sort((a, b) => Number(!!b.poster) - Number(!!a.poster)).slice(0, 3);

const GENEROS = [...new Set(CATALOG.flatMap((t) => t.genre.split("·").map((g) => g.trim())))]
  .filter((g) => /^(Drama|Terror|Thriller|Policial|Suspenso|Humor negro|Antología)$/.test(g))
  .slice(0, 6);
const N_SERIES = CATALOG.filter((t) => t.type === "serie").length;
const N_PELIS = CATALOG.filter((t) => t.type === "pelicula").length;

const vertical = (t: Entry) => (t.poster ? `/images/verticales/${t.id}.webp` : undefined);

/** Tarjeta vertical: la miniatura y el título en texto (el del afiche no entra en el recorte). */
function Tarjeta({ t, className = "", children }: { t: Entry; className?: string; children?: ReactNode }) {
  const src = vertical(t);
  return (
    <span className={`hh-pl-tarj ${className}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- HTML estático de la home, sin next/image
        <img src={src} alt="" loading="lazy" decoding="async" draggable={false} />
      ) : (
        <i className="hh-pl-tarj-vacia" />
      )}
      <span className="hh-pl-tarj-pie">
        {children}
        <b>{t.title}</b>
      </span>
    </span>
  );
}

function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`hh-pl-logo ${className}`}>
      <b>HIVRIDO</b>
      <em>PLAY</em>
    </span>
  );
}

function Historias() {
  const remate = ["Cine.", "Series.", "Talento.", "Historias."];
  return (
    <>
      {/* La cinta de escenas, mirada a través del visor de una cámara */}
      <div className="hh-pl-cinta" aria-hidden="true">
        <div className="hh-pl-cinta-riel">
          {[...CINTA, ...CINTA].map((t, i) => {
            const src = vertical(t);
            // eslint-disable-next-line @next/next/no-img-element -- HTML estático de la home
            return src ? <img key={i} src={src} alt="" loading="lazy" decoding="async" draggable={false} /> : null;
          })}
        </div>
      </div>
      <span className="hh-pl-visor" aria-hidden="true"><i /><i /><i /><i /></span>
      <Entra t={0.3} className="hh-pl-rec"><i />REC · Escena 1 · Toma 1</Entra>
      <span className="hh-pl-destello" aria-hidden="true" />
      <Entra t={0.8} className="hh-pl-idea"><span>Cada historia comienza con una idea.</span></Entra>
      <div className="hh-pl-lema">
        <Entra t={1.7} as="span">Las historias</Entra>
        <Entra t={2.2} as="span" className="is-oro">merecen ser vistas.</Entra>
      </div>
      <div className="hh-pl-generos">
        {GENEROS.map((g, i) => (
          <Entra key={g} t={3.1 + i * 0.2} as="span">{g}</Entra>
        ))}
      </div>
      <div className="hh-pl-remate">
        {remate.map((p, i) => (
          <Entra key={p} t={4.6 + i * 0.25} as="span">{p}</Entra>
        ))}
      </div>
    </>
  );
}

function Descubrir() {
  return (
    <>
      {ESTRENO && (
        <span className="hh-pl-pop hh-pl-estreno" style={v({ "--t": 0.3 })}>
          <Tarjeta t={ESTRENO}>
            <small className="hh-pl-sello">Estreno</small>
            <span className="hh-pl-genero">{ESTRENO.genre}</span>
          </Tarjeta>
          <Entra t={1.1} as="span" className="hh-pl-ver">▶ Ver ficha</Entra>
        </span>
      )}
      {FILAS.map((f, fi) => (
        <div key={f.nombre} className="hh-pl-fila" style={v({ "--fila": fi })}>
          <Entra t={0.6 + fi * 0.9} className="hh-pl-fila-nombre"><span>{f.nombre}</span></Entra>
          <div className="hh-pl-fila-items">
            {f.items.map((t, i) => (
              <span key={t.id} className="hh-pl-pop" style={v({ "--t": 0.8 + fi * 0.9 + i * 0.2 })}>
                <Tarjeta t={t} />
              </span>
            ))}
          </div>
        </div>
      ))}
      {/* El foco recorre la primera fila, como quien explora */}
      <span className="hh-pl-foco" style={v({ "--t": 2.4 })} aria-hidden="true" />
      <div className="hh-pl-explora">
        <Entra t={3.3} as="span" className="hh-pl-explora-txt">Explorá por género</Entra>
        {GENEROS.slice(0, 4).map((g, i) => (
          <Entra key={g} t={3.5 + i * 0.15} as="span" className={i === 1 ? "is-activo" : ""}>{g}</Entra>
        ))}
      </div>
      <Entra t={4.6} className="hh-pl-universo">
        <span>Un universo para explorar.</span>
        <small>{CATALOG.length} títulos · {N_SERIES} series · {N_PELIS} películas</small>
      </Entra>
    </>
  );
}

function Estrenos() {
  return (
    <>
      {/* Lo que viene se retira para dejarle la pantalla a la marca */}
      <div className="hh-app-paso is-largo hh-pl-tramo" style={v({ "--t": 0.2 })}>
        <Entra t={0.3} className="hh-pl-cab">
          <small>Próximamente</small>
          <b>Nuevas historias. Nuevos estrenos.</b>
        </Entra>
        <div className="hh-pl-pronto">
          {PRONTO.map((t, i) => (
            <span key={t.id} className="hh-pl-pop" style={v({ "--t": 0.6 + i * 0.25 })}>
              <Tarjeta t={t}>
                <small className="hh-pl-sello is-pronto">Pronto</small>
                <span className="hh-pl-genero">{t.genre}</span>
              </Tarjeta>
            </span>
          ))}
        </div>
        <span className="hh-pl-avisar">
          <Pasos valores={["🔔 Avisarme del estreno", "✓ Te avisamos"]} t={1.6} cada={1.1} />
        </span>
        <Entra t={2.4} className="hh-pl-empieza"><span>Y esto recién empieza.</span></Entra>
      </div>
      <div className="hh-pl-cierre">
        <span className="hh-pl-pop hh-pl-play" style={v({ "--t": 3.9 })} aria-hidden="true"><i /></span>
        <Entra t={4.2}><Logo className="is-grande" /></Entra>
        <Entra t={4.7} className="hh-pl-cierre-lema"><span>Cine y series hechos en Argentina.</span></Entra>
        <Entra t={5.1} className="hh-pl-url"><span>hivrido.com/play</span></Entra>
      </div>
    </>
  );
}

export default function PlayDemo({ href }: { href: string }) {
  return (
    <DemoCaja href={href} escenas={ESCENAS} className="hh-pl">
      <div className="hh-pl-tele">
        <div className="hh-pl-barra">
          <Logo />
          <span className="hh-pl-nav"><span>Inicio</span><span>Series</span><span>Películas</span><span>Próximamente</span></span>
        </div>
        <div className="hh-pl-pant">
          <div className="hh-app-esc" style={v({ "--e": 0 })}><Historias /></div>
          <div className="hh-app-esc" style={v({ "--e": 1 })}><Descubrir /></div>
          <div className="hh-app-esc" style={v({ "--e": 2 })}><Estrenos /></div>
        </div>
        <div className="hh-app-cons" style={v({ "--e": 0 })}>
          <Conector lado="izq" y={22} t={0.6} label="Idea" valor="Guion" envia />
          <Conector lado="izq" y={44} t={1.4} label="Rodaje" valor="Cámara" envia />
          <Conector lado="der" y={33} t={2.4} label="Edición" valor="Corte final" />
        </div>
        <div className="hh-app-cons" style={v({ "--e": 1 })}>
          <Conector lado="izq" y={24} t={0.7} label="Series" valor={`${N_SERIES} títulos`} envia />
          <Conector lado="izq" y={50} t={1.5} label="Películas" valor={`${N_PELIS} títulos`} envia />
          <Conector lado="der" y={30} t={2.5} label="Espectador" valor="Descubre" />
          <Conector lado="der" y={70} t={3.6} label="Géneros" valor={GENEROS.slice(0, 2).join(" · ")} />
        </div>
        <div className="hh-app-cons" style={v({ "--e": 2 })}>
          <Conector lado="izq" y={34} t={0.8} label="Talento" valor="Visibilidad" envia />
          <Conector lado="der" y={58} t={2.0} label="Audiencia" valor="Aviso de estreno" />
        </div>
      </div>
    </DemoCaja>
  );
}
