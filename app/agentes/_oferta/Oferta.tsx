/**
 * Las páginas de Agentes Hivrido, en los dos idiomas: la principal
 * (/agentes, /en/agents) y las de cada rubro. Componentes de servidor: todo el
 * texto llega con el HTML y sale de app/lib/oferta.ts.
 *
 * Usan las piezas de la casa —hero .dw-*, cinta, SectionTitle, ScrollReveal,
 * el cierre de las landings, la colmena de fondo— para que se lean como una
 * página más del sitio. Lo propio va en oferta.css bajo `.ofx`.
 */

import type { CSSProperties } from "react";
import SectionTitle from "../../components/ui/SectionTitle";
import ScrollReveal from "../../components/ui/ScrollReveal";
import CierreServicio from "../../components/sections/CierreServicio";
import Hive from "../../components/immersive/Hive";
import Pestanas from "./Pestanas";
import DemoAgentes from "./DemoAgentes";
import FichasAgentes from "./FichasAgentes";
import ColmenaViva from "./ColmenaViva";
import ObservaDemo from "../../diseno-web/ObservaDemo";
import CapituloHome from "../../components/sections/CapituloHome";
import { Colmena } from "../../../src/home/colmena-html";
import { COLMENA_ID } from "../../../src/home/capitulos";
import "../../../src/home/app-demo.css";
import "../../diseno-web/grow.css";
import "../../branding/marca.css";
import "../../../src/home/colmena.css";
import Medicion from "./Medicion";
import {
  AREAS,
  FAQ,
  INTEGRACIONES,
  PAQUETES,
  PRODUCTOS,
  RUBROS,
  RUTA,
  SERVICIOS,
  T,
  ahorro,
  demoWhatsappNumber,
  foundersOffer,
  testimonials,
  usd,
  wa,
  whatsappNumber,
  type Lang,
  type Pregunta,
  type Rubro,
  type Status,
  type Textos,
} from "../../lib/oferta";

type P = { lang: Lang; t: Textos };

const Flecha = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

const Pronto = ({ status, t }: { status: Status; t: Textos }) =>
  status === "proximamente" ? <span className="ofx-pronto">{t.proximamente}</span> : null;

const dos = (i: number) => String(i + 1).padStart(2, "0");

/** Enlace externo a WhatsApp con su medición; no se pinta si el número está vacío. */
function BotonWa({
  href, children, className, medida, nombre,
}: { href: string | null; children: React.ReactNode; className: string; medida?: string; nombre?: string }) {
  if (!href) return null;
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer" data-medir={medida} data-medir-item={nombre}>
      {children}
    </a>
  );
}

/* ── Hero ── */

function Hero({ lang, t, titulo, texto, otra }: P & { titulo: string; texto: string; otra: string }) {
  const demo = wa(demoWhatsappNumber, t.msj.demo);
  const agendar = wa(whatsappNumber, t.msj.agendar);
  return (
    <section className="dw-hero dw-hero--agente ofx-hero">
      <Hive />
      <div className="section-container">
        <div className="ofx-hero-top">
          <p className="dw-hero-eyebrow">{t.eyebrow}</p>
          <a className="ofx-idioma" href={otra} hrefLang={lang === "es" ? "en" : "es"} lang={lang === "es" ? "en" : "es"}>
            {t.idioma}
          </a>
        </div>
        <h1 className="dw-hero-title">{titulo}</h1>
        <p className="dw-hero-text">{texto}</p>
        <div className="dw-hero-actions">
          <BotonWa href={demo} className="dw-hero-btn" medida="demo_click" nombre="recepcion">
            {t.ctaDemo} <Flecha />
          </BotonWa>
          <BotonWa href={agendar} className={demo ? "dw-hero-link" : "dw-hero-btn"} medida="demo_click" nombre="agendar">
            {t.ctaAgendar} {demo ? null : <Flecha />}
          </BotonWa>
        </div>
        <ul className="dw-hero-proof">
          {t.prueba.map((x) => <li key={x}>{x}</li>)}
        </ul>
      </div>
    </section>
  );
}

function Cinta({ lang }: { lang: Lang }) {
  const items = AREAS.flatMap((a) => a.agentes.filter((g) => g.status === "disponible").map((g) => g.nombre[lang]));
  return (
    <div className="web-ticker" aria-hidden>
      <div className="web-ticker-track">
        {[0, 1].map((c) => (
          <div className="web-ticker-run" key={c}>
            {items.map((x) => (
              <span className="web-ticker-item" key={x}>{x}<i className="web-ticker-dot" /></span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Cómo funciona ── */

/* «Cómo funciona» con el marco de los capítulos de la home (GROW DIGITAL
   en /diseno-web): el celular que cuenta el pedido, la aprobación y el
   reporte, y el texto con sus pasos como etiquetas. */
function ComoFunciona({ lang, t }: P) {
  const c = t.como;
  const href = wa(whatsappNumber, t.msj.general);
  return (
    <section className="gd-sec mn-sec ofx-cap" id="como-funciona" aria-labelledby="ofx-como-t">
      <div className="section-container gd-grid">
        <ObservaDemo>
          <DemoAgentes lang={lang} href="#oferta" />
        </ObservaDemo>
        <div className="gd-copy">
          <p className="gd-kicker"><span className="gd-linea" aria-hidden="true" />{c.kicker}</p>
          <h2 id="ofx-como-t" className="gd-titulo">{c.titulo}</h2>
          <p className="mn-meta">{c.meta}</p>
          <p className="gd-cuerpo">{c.cuerpo}</p>
          <ul className="mn-tags" aria-label={c.kicker}>
            {c.tags.map((x) => <li key={x}>{x}</li>)}
          </ul>
          {href ? (
            <a className="gd-cta" href={href} target="_blank" rel="noopener noreferrer">
              {c.cta}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/* ── Paneles de la oferta ── */

/* Los agentes: en español, el capítulo 01 de la portada con la colmena viva
   (su texto es el de la ficha del anillo, solo en español); después, las
   áreas como las piezas del catálogo de GROW DIGITAL, con Ver y Contratar. */
function Agentes({ lang, t }: P) {
  return (
    <>
      {lang === "es" ? (
        <div className="ofx-colmena">
          <CapituloHome id={COLMENA_ID} demo={<ColmenaViva><Colmena /></ColmenaViva>} mensaje={t.msj.general} />
        </div>
      ) : null}
      <div className="ofx-fichas">
        <h3 className="ofx-sub">{t.fichas.titulo}</h3>
        <p className="ofx-fichas-p">{t.fichas.texto}</p>
        <FichasAgentes lang={lang} />
      </div>
    </>
  );
}

function Paquetes({ lang, t, recomendado }: P & { recomendado?: string }) {
  return (
    <div className="ofx-paquetes-bloque" data-precios>
      <h3 className="ofx-sub">{t.paquetesTitulo}</h3>
      <div className="ofx-paquetes">
        {PAQUETES.map((p) => {
          const esReco = recomendado ? p.id === recomendado : !!p.destacado;
          const etiqueta = recomendado ? (esReco ? t.recomendado : null) : p.destacado ? t.masElegido : null;
          const ah = ahorro(p);
          const href = p.status === "disponible" ? wa(whatsappNumber, t.msj.paquete(p.nombre[lang])) : null;
          return (
            <article key={p.id} className={`ofx-paquete${esReco ? " is-destacado" : ""}`}>
              {etiqueta ? <span className="ofx-etiqueta">{etiqueta}</span> : null}
              <h4>{p.nombre[lang]}<Pronto status={p.status} t={t} /></h4>
              <p className="ofx-precio">
                <b>{usd(p.mes, lang)}</b> <span>{t.porMes}</span>
              </p>
              <p className="ofx-instalacion">
                {p.instalacion ? `${t.instalacion}: ${usd(p.instalacion, lang)}` : t.sinInstalacion}
              </p>
              <p className="ofx-incluye">{p.incluye[lang]}</p>
              {ah ? (
                <p className="ofx-ahorro">
                  {t.ahorras(usd(ah.mes, lang), ah.instalacion ? usd(ah.instalacion, lang) : "")}
                </p>
              ) : null}
              <BotonWa
                href={href}
                className={esReco ? "dw-hero-btn ofx-btn" : "dw-hero-link ofx-btn"}
                medida="quote_click"
                nombre={`paquete:${p.id}`}
              >
                {t.contratar}
              </BotonWa>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function Servicios({ lang, t }: P) {
  return (
    <>
      <p className="ofx-intro">{t.serviciosTexto}</p>
      <ul className="ofx-grilla">
        {SERVICIOS.map((s) => (
          <li key={s.id} className="ofx-card">
            <h4>{s.nombre[lang]}<Pronto status={s.status} t={t} /></h4>
            <p>{s.incluye[lang]}</p>
            <p className="ofx-card-precio">{t.aCotizar}</p>
            {s.status === "disponible" ? (
              <BotonWa
                href={wa(whatsappNumber, t.msj.servicio(s.nombre[lang]))}
                className="dw-hero-link ofx-btn"
                medida="quote_click"
                nombre={`servicio:${s.id}`}
              >
                {t.pedirCotizacion}
              </BotonWa>
            ) : null}
          </li>
        ))}
      </ul>
    </>
  );
}

function Productos({ lang, t }: P) {
  return (
    <>
      <p className="ofx-intro">{t.productosTexto}</p>
      <ul className="ofx-grilla">
        {PRODUCTOS.map((p) => (
          <li key={p.id} className={`ofx-card${p.status === "proximamente" ? " is-pronto" : ""}`}>
            <h4>{p.nombre[lang]}<Pronto status={p.status} t={t} /></h4>
            <p>{p.texto[lang]}</p>
            <p className="ofx-card-precio">{p.precio != null ? usd(p.precio, lang) : t.consultar}</p>
            {p.status === "disponible" ? (
              <BotonWa
                href={wa(whatsappNumber, t.msj.producto(p.nombre[lang]))}
                className="dw-hero-link ofx-btn"
                medida="quote_click"
                nombre={`producto:${p.id}`}
              >
                {p.precio != null ? t.contratar : t.consultar}
              </BotonWa>
            ) : null}
          </li>
        ))}
      </ul>
    </>
  );
}

function Oferta({ lang, t, recomendado }: P & { recomendado?: string }) {
  return (
    <section className="ofx-sec ofx-sec--alt" id="oferta" aria-label={t.ofertaEyebrow}>
      <div className="section-container">
        <SectionTitle eyebrow={t.ofertaEyebrow} lines={[...t.ofertaTitulo]} />
        <Pestanas
          paneles={[
            {
              slug: t.tabSlug.agentes,
              label: t.tabs.agentes,
              contenido: (
                <>
                  <Agentes lang={lang} t={t} />
                  <Paquetes lang={lang} t={t} recomendado={recomendado} />
                </>
              ),
            },
            { slug: t.tabSlug.servicios, label: t.tabs.servicios, contenido: <Servicios lang={lang} t={t} /> },
            { slug: t.tabSlug.productos, label: t.tabs.productos, contenido: <Productos lang={lang} t={t} /> },
          ]}
        />
      </div>
    </section>
  );
}

/* ── Rubros ── */

function Rubros({ lang, t, excepto }: P & { excepto?: string }) {
  const lista = RUBROS.filter((r) => r.slug !== excepto);
  return (
    <section className="ofx-sec" aria-label={t.rubrosEyebrow}>
      <div className="section-container">
        {excepto ? (
          <h2 className="ofx-sub ofx-sub--sec">{t.otrosRubros}</h2>
        ) : (
          <SectionTitle eyebrow={t.rubrosEyebrow} lines={[...t.rubrosTitulo]} />
        )}
        <ul className="ofx-rubros">
          {lista.map((r, i) => (
            <li key={r.slug} style={{ "--i": i } as CSSProperties}>
              <a href={`${RUTA[lang]}/${r.slug}/`} className="ofx-rubro">
                <span className="ofx-num">{dos(i)}</span>
                <b>{r.nombre[lang]}</b>
                <span className="ofx-rubro-ir">{t.verRubro} →</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="ofx-oro">
          <BotonWa href={wa(whatsappNumber, t.msj.general)} className="ofx-oro-link">{t.rubrosCierre}</BotonWa>
        </p>
      </div>
    </section>
  );
}

/* ── Integraciones, confianza, fundadores, testimonios, FAQ ── */

function Integraciones({ t }: P) {
  return (
    <section className="ofx-sec ofx-sec--alt" aria-label={t.integEyebrow}>
      <div className="section-container">
        <SectionTitle eyebrow={t.integEyebrow} lines={[...t.integTitulo]} />
        <p className="web-lead">{t.integTexto}</p>
        <ul className="ofx-integ">
          {INTEGRACIONES.map((x) => (
            <li key={x.nombre} className={x.status === "proximamente" ? "is-pronto" : undefined}>
              {x.nombre}<Pronto status={x.status} t={t} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Confianza({ t }: P) {
  return (
    <section className="ofx-sec" aria-label={t.confEyebrow}>
      <div className="section-container">
        <SectionTitle eyebrow={t.confEyebrow} lines={[...t.confTitulo]} />
        <div className="ofx-confianza">
          {t.confianza.map(([titulo, texto], i) => (
            <ScrollReveal tag="article" className="ofx-conf" key={titulo} delay={i * 0.08}>
              <span className="ofx-num">{dos(i)}</span>
              <h3>{titulo}</h3>
              <p>{texto}</p>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Fundadores({ t }: P) {
  if (!foundersOffer.active) return null;
  return (
    <section className="ofx-sec ofx-sec--alt" aria-label={t.fundEyebrow}>
      <div className="section-container">
        <div className="ofx-fund">
          <span className="ofx-eyebrow">{t.fundEyebrow}</span>
          <h2>{t.fundTitulo}</h2>
          <p>{t.fundTexto}</p>
          {typeof foundersOffer.spotsLeft === "number" ? (
            <p className="ofx-fund-lugares">{t.fundLugares(foundersOffer.spotsLeft)}</p>
          ) : null}
          <BotonWa href={wa(whatsappNumber, t.msj.fundador)} className="dw-hero-btn" medida="quote_click" nombre="fundador">
            {t.fundCta} <Flecha />
          </BotonWa>
        </div>
      </div>
    </section>
  );
}

function Testimonios({ lang, t }: P) {
  if (!testimonials.length) return null;
  return (
    <section className="ofx-sec" aria-label={t.testEyebrow}>
      <div className="section-container">
        <SectionTitle eyebrow={t.testEyebrow} lines={[...t.testTitulo]} />
        <ul className="ofx-grilla">
          {testimonials.map((x) => (
            <li key={x.nombre} className="ofx-card">
              <p>“{x.texto[lang]}”</p>
              <p className="ofx-card-precio">{x.nombre} · {x.negocio}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Faq({ lang, t, preguntas }: P & { preguntas: Pregunta[] }) {
  return (
    <section className="ofx-sec ofx-sec--alt" aria-label={t.faqEyebrow}>
      <div className="section-container">
        <SectionTitle eyebrow={t.faqEyebrow} lines={[...t.faqTitulo]} />
        <div className="ofx-faq">
          {preguntas.map((q) => (
            <details key={q.p[lang]}>
              <summary>{q.p[lang]}</summary>
              <p>{q.r[lang]}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Cierre({ t, mensaje }: P & { mensaje: string }) {
  const href = wa(whatsappNumber, mensaje);
  return (
    <>
      {href ? (
        <CierreServicio garantias={t.cierreGarantias} title={t.cierreTitulo} text={t.cierreTexto} href={href} boton={t.cierreBoton} />
      ) : null}
      <p className="ofx-nota">{t.notaPie}</p>
    </>
  );
}

/* ── Páginas ── */

export function PaginaOferta({ lang }: { lang: Lang }) {
  const t = T[lang];
  const p = { lang, t };
  return (
    <div className="ofx" lang={lang}>
      <Medicion />
      <Hero {...p} titulo={t.heroTitulo} texto={t.heroTexto} otra={`${RUTA[lang === "es" ? "en" : "es"]}/`} />
      <Cinta lang={lang} />
      <ComoFunciona {...p} />
      <Oferta {...p} />
      <Rubros {...p} />
      <Integraciones {...p} />
      <Confianza {...p} />
      <Fundadores {...p} />
      <Testimonios {...p} />
      <Faq {...p} preguntas={FAQ} />
      <Cierre {...p} mensaje={t.msj.general} />
    </div>
  );
}

export function PaginaRubro({ lang, rubro }: { lang: Lang; rubro: Rubro }) {
  const t = T[lang];
  const p = { lang, t };
  return (
    <div className="ofx" lang={lang}>
      <Medicion />
      <Hero
        {...p}
        titulo={rubro.titulo[lang]}
        texto={rubro.subtitulo[lang]}
        otra={`${RUTA[lang === "es" ? "en" : "es"]}/${rubro.slug}/`}
      />
      <Cinta lang={lang} />

      <section className="ofx-sec" aria-label={rubro.nombre[lang]}>
        <div className="section-container">
          <a className="ofx-volver" href={`${RUTA[lang]}/`}>← {t.eyebrow}</a>
          <div className="ofx-rubro-dos">
            <div>
              <h2 className="ofx-sub">{t.problemasTitulo}</h2>
              <ol className="ofx-lista is-problemas">
                {rubro.problemas.map((x, i) => (
                  <ScrollReveal tag="li" key={x[lang]} delay={i * 0.06}><span className="ofx-num">{dos(i)}</span>{x[lang]}</ScrollReveal>
                ))}
              </ol>
            </div>
            <div>
              <h2 className="ofx-sub">{t.ejemplosTitulo}</h2>
              <ol className="ofx-lista">
                {rubro.ejemplos.map((x, i) => (
                  <ScrollReveal tag="li" key={x[lang]} delay={i * 0.06}><span className="ofx-nodo" aria-hidden />{x[lang]}</ScrollReveal>
                ))}
              </ol>
            </div>
          </div>
          {rubro.nota ? <p className="ofx-aviso">{rubro.nota[lang]}</p> : null}
          <p>
            <BotonWa href={wa(whatsappNumber, t.msj.rubro(rubro.nombre[lang]))} className="dw-hero-btn" medida="quote_click" nombre={`rubro:${rubro.slug}`}>
              {t.cierreBoton} <Flecha />
            </BotonWa>
          </p>
        </div>
      </section>

      <ComoFunciona {...p} />
      <Oferta {...p} recomendado={rubro.recomendado} />
      <Integraciones {...p} />
      <Confianza {...p} />
      <Fundadores {...p} />
      <Testimonios {...p} />
      <Faq {...p} preguntas={[...rubro.faq, ...FAQ]} />
      <Rubros {...p} excepto={rubro.slug} />
      <Cierre {...p} mensaje={t.msj.rubro(rubro.nombre[lang])} />
    </div>
  );
}
