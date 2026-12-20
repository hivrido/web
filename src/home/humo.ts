/**
 * La palabra del manifiesto escrita en humo violeta.
 *
 * Un solver de fluidos estables chico (velocidad de 128 celdas de alto, humo
 * de hasta 420 px): las letras alimentan humo sin parar, la flotación lo sube
 * y el puntero lo sopla; cuando el viento pasa, la palabra se vuelve a formar.
 * El lienzo es transparente y se funde con las estrellas de la sección.
 *
 * Sin texturas de punto flotante no hace nada: queda el <h2> que ya se ve.
 * Corre solo mientras la sección está en pantalla.
 */

const SOPLO_MAX = 4; // viento del puntero, en altos de escena por segundo
const FUENTE = '900 100px "Orbitron", system-ui, sans-serif';

const amortiguar = (cur: number, obj: number, dt: number, tau: number) =>
  obj + (cur - obj) * Math.exp(-Math.min(dt, 0.1) / tau);

/* La escena: el ancho del contenedor; el alto deja aire arriba para el humo. */
const altoEscena = (w: number) => Math.round(Math.max(150, w * 0.24));

/* Calidad por equipo: celulares y equipos justos (tier 1) resuelven la mitad
   de celdas, con menos iteraciones de presión, a densidad 1 y a 30 cuadros;
   el humo se ve igual de suave y cuesta menos de un tercio. */
const CALIDAD = {
  1: { vh: 64, dmax: 280, iter: 12, dpr: 1, cuadro: 1 / 31 },
  2: { vh: 128, dmax: 420, iter: 20, dpr: 1.5, cuadro: 0 },
} as const;
type Calidad = (typeof CALIDAD)[1 | 2];

function grillas(w: number, h: number, q: Calidad) {
  const asp = w / h;
  const vh = q.vh;
  const dh = Math.min(q.dmax, Math.max(160, Math.round(h)));
  return { vw: Math.max(8, Math.round(vh * asp)), vh, dw: Math.max(8, Math.round(dh * asp)), dh };
}

const VERT =
  "precision highp float;attribute vec2 p;uniform vec2 px;varying vec2 v,vL,vR,vT,vB;" +
  "void main(){v=p*.5+.5;vL=v-vec2(px.x,0.);vR=v+vec2(px.x,0.);vT=v+vec2(0.,px.y);vB=v-vec2(0.,px.y);gl_Position=vec4(p,0.,1.);}";
const CAB = "precision highp float;precision highp sampler2D;varying vec2 v,vL,vR,vT,vB;\n";
const RUIDO =
  "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n" +
  "float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}\n" +
  "float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}\n";

const SH: Record<string, string> = {
  curl:
    CAB +
    "uniform sampler2D u;void main(){float L=texture2D(u,vL).y,R=texture2D(u,vR).y,T=texture2D(u,vT).x,B=texture2D(u,vB).x;" +
    "gl_FragColor=vec4(.5*(R-L-T+B),0.,0.,1.);}",
  vort:
    CAB +
    "uniform sampler2D u,c;uniform float k,dt;void main(){" +
    "float L=texture2D(c,vL).x,R=texture2D(c,vR).x,T=texture2D(c,vT).x,B=texture2D(c,vB).x,C=texture2D(c,v).x;" +
    "vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+1e-4;f*=k*C;f.y*=-1.;" +
    "vec2 w=texture2D(u,v).xy+f*dt;gl_FragColor=vec4(clamp(w,-1000.,1000.),0.,1.);}",
  force:
    CAB +
    RUIDO +
    "uniform sampler2D u,d,m;uniform float dt,t,asp,buoy,rad;uniform vec2 a,b,force;void main(){" +
    "vec2 w=texture2D(u,v).xy;float den=texture2D(d,v).r;float mk=texture2D(m,v).r;vec2 q=vec2(v.x*asp,v.y);" +
    "w.y+=den*(1.-mk)*buoy*dt;" +
    "vec2 nz=vec2(fbm(q*5.+vec2(t*.4,0.))-.5,fbm(q*5.+vec2(5.,t*.4))-.5);" +
    "w+=nz*mk*(1.-mk)*4.*380.*dt+vec2(0.,mk*(1.-mk)*4.*260.*dt);" +
    "w*=exp(-dt*2.5*smoothstep(.5,1.,mk));" +
    "vec2 pa=(v-a)*vec2(asp,1.),ba=(b-a)*vec2(asp,1.);" +
    "float s=clamp(dot(pa,ba)/max(dot(ba,ba),1e-6),0.,1.);float e=length(pa-ba*s);" +
    "w+=force*exp(-e*e/(rad*rad));" +
    "gl_FragColor=vec4(w,0.,1.);}",
  div:
    CAB +
    "uniform sampler2D u;void main(){float L=texture2D(u,vL).x,R=texture2D(u,vR).x,T=texture2D(u,vT).y,B=texture2D(u,vB).y;" +
    "vec2 C=texture2D(u,v).xy;if(vL.x<0.)L=-C.x;if(vR.x>1.)R=-C.x;if(vT.y>1.)T=-C.y;if(vB.y<0.)B=-C.y;" +
    "gl_FragColor=vec4(.5*(R-L+T-B),0.,0.,1.);}",
  clr: CAB + "uniform sampler2D p;uniform float k;void main(){gl_FragColor=k*texture2D(p,v);}",
  pres:
    CAB +
    "uniform sampler2D p,dv;void main(){float L=texture2D(p,vL).x,R=texture2D(p,vR).x,T=texture2D(p,vT).x,B=texture2D(p,vB).x;" +
    "gl_FragColor=vec4((L+R+B+T-texture2D(dv,v).x)*.25,0.,0.,1.);}",
  grad:
    CAB +
    "uniform sampler2D p,u;void main(){float L=texture2D(p,vL).x,R=texture2D(p,vR).x,T=texture2D(p,vT).x,B=texture2D(p,vB).x;" +
    "gl_FragColor=vec4(texture2D(u,v).xy-vec2(R-L,T-B),0.,1.);}",
  adv:
    CAB +
    "uniform sampler2D u,s;uniform vec2 vpx;uniform float dt,diss;void main(){" +
    "vec2 c=v-dt*texture2D(u,v).xy*vpx;gl_FragColor=texture2D(s,c)/(1.+diss*dt);}",
  src:
    CAB +
    RUIDO +
    "uniform sampler2D d,m;uniform float t,asp,feed,inn;void main(){" +
    "vec2 q=vec2(v.x*asp,v.y);float den=texture2D(d,v).r;float mk=texture2D(m,v).r;" +
    "float b0=fbm(q*5.+vec2(t*.05,-t*.2));float target=mk*(.35+.9*b0*b0)*inn;" +
    "gl_FragColor=vec4(mix(den,max(den,target),feed),0.,0.,1.);}",
  /* Densidad a luz, en la paleta de la casa: violeta en el velo, lila en el
     cuerpo, casi blanco en el núcleo, y un roce de oro donde la luz pega.
     Sale premultiplicado: el humo flota sobre las estrellas de la sección. */
  show:
    CAB +
    "uniform sampler2D d;uniform vec2 dpx;void main(){" +
    "float D=texture2D(d,v).r;" +
    "float dx=texture2D(d,v+vec2(dpx.x,0.)).r-texture2D(d,v-vec2(dpx.x,0.)).r;" +
    "float dy=texture2D(d,v+vec2(0.,dpx.y)).r-texture2D(d,v-vec2(0.,dpx.y)).r;" +
    "vec3 nrm=normalize(vec3(-dx,-dy,.12));float l=dot(nrm,normalize(vec3(-.3,.6,.75)));float lit=clamp(l*.25+.8,.62,1.08);" +
    "float a=1.-exp(-D*3.4);" +
    "vec3 c=mix(vec3(.55,.29,1.),vec3(.75,.64,1.),smoothstep(.05,.45,a));" +
    "c=mix(c,vec3(.98,.96,1.),smoothstep(.5,.92,a));" +
    "c+=vec3(.91,.79,.48)*smoothstep(.93,1.,l)*a*.35;" +
    "gl_FragColor=vec4(c*lit*a,a);}",
};

type GL = WebGLRenderingContext;
type Prog = { p: WebGLProgram; a: number; u: (k: string) => WebGLUniformLocation | null };
type FBO = { t: WebGLTexture; f: WebGLFramebuffer; w: number; h: number };
type Par = { r: FBO; w: FBO; swap: () => void };

/** Monta el humo en `caja`, que tiene un <canvas> y el <h2> con la palabra. */
export async function montarHumo(caja: HTMLElement, o: { quieto: boolean; tier: 1 | 2 }) {
  const q = CALIDAD[o.tier];
  const canvas = caja.querySelector("canvas");
  const titulo = caja.querySelector("h2");
  if (!canvas || !titulo) return;
  const palabra = (titulo.textContent || "").trim().toUpperCase();
  const mascara = document.createElement("canvas");
  const mctx = mascara.getContext("2d");
  if (!mctx) return;

  /* Texturas de medio punto flotante: WebGL 2, o WebGL 1 con la extensión */
  const opts = { antialias: false, alpha: true, premultipliedAlpha: true, depth: false, stencil: false };
  let gl = canvas.getContext("webgl2", opts) as GL | null;
  let interno = 0, tipo = 0, filtro = 0;
  if (gl) {
    const g2 = gl as unknown as WebGL2RenderingContext;
    if (g2.getExtension("EXT_color_buffer_float") || g2.getExtension("EXT_color_buffer_half_float")) {
      interno = g2.RGBA16F; tipo = g2.HALF_FLOAT; filtro = g2.LINEAR;
    } else gl = null;
  }
  if (!gl) {
    const g1 = canvas.getContext("webgl", opts) as GL | null;
    const hf = g1 && (g1.getExtension("OES_texture_half_float") as { HALF_FLOAT_OES: number } | null);
    if (!g1 || !hf) return;
    gl = g1; interno = g1.RGBA; tipo = hf.HALF_FLOAT_OES;
    filtro = g1.getExtension("OES_texture_half_float_linear") ? g1.LINEAR : g1.NEAREST;
  }
  const g = gl;

  /* La máscara se dibuja con Orbitron: hay que esperarla. */
  await document.fonts?.load(FUENTE, palabra).catch(() => undefined);

  const progs: Record<string, Prog> = {};
  const sombra = (t: number, src: string) => {
    const s = g.createShader(t)!;
    g.shaderSource(s, src);
    g.compileShader(s);
    return s;
  };
  const vs = sombra(g.VERTEX_SHADER, VERT);
  for (const k of Object.keys(SH)) {
    const p = g.createProgram()!;
    g.attachShader(p, vs);
    g.attachShader(p, sombra(g.FRAGMENT_SHADER, SH[k]));
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) return;
    const cache: Record<string, WebGLUniformLocation | null> = {};
    progs[k] = { p, a: g.getAttribLocation(p, "p"), u: (n) => (n in cache ? cache[n] : (cache[n] = g.getUniformLocation(p, n))) };
  }
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
  const texMascara = g.createTexture()!;

  let ok = true;
  const hechos: FBO[] = [];
  const fbo = (w: number, h: number): FBO => {
    const t = g.createTexture()!;
    g.bindTexture(g.TEXTURE_2D, t);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, filtro);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, filtro);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    g.texImage2D(g.TEXTURE_2D, 0, interno, w, h, 0, g.RGBA, tipo, null);
    const f = g.createFramebuffer()!;
    g.bindFramebuffer(g.FRAMEBUFFER, f);
    g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0);
    if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) ok = false;
    g.viewport(0, 0, w, h);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT);
    const x = { t, f, w, h };
    hechos.push(x);
    return x;
  };
  const par = (w: number, h: number): Par => {
    const x: Par = { r: fbo(w, h), w: fbo(w, h), swap: () => ([x.r, x.w] = [x.w, x.r]) };
    return x;
  };
  const soltar = () => {
    for (const x of hechos.splice(0)) {
      g.deleteTexture(x.t);
      g.deleteFramebuffer(x.f);
    }
  };

  const pasar = (nombre: string, out: FBO | null, w: number, h: number, tex: Record<string, WebGLTexture>, num: Record<string, number | number[]>) => {
    const pr = progs[nombre];
    g.bindFramebuffer(g.FRAMEBUFFER, out ? out.f : null);
    g.viewport(0, 0, w, h);
    g.useProgram(pr.p);
    g.enableVertexAttribArray(pr.a);
    g.vertexAttribPointer(pr.a, 2, g.FLOAT, false, 0, 0);
    g.uniform2f(pr.u("px"), 1 / w, 1 / h);
    let i = 0;
    for (const k in tex) {
      g.activeTexture(g.TEXTURE0 + i);
      g.bindTexture(g.TEXTURE_2D, tex[k]);
      g.uniform1i(pr.u(k), i++);
    }
    for (const k in num) {
      const x = num[k];
      if (typeof x === "number") g.uniform1f(pr.u(k), x);
      else g.uniform2f(pr.u(k), x[0], x[1]);
    }
    g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  };

  let W = 0, H = 0, raf = 0, visible = false, ultimo = 0, tiempo = 0, entrada = 0, visto = false;
  let hayPrev = false, px = 0, py = 0, pt = 0, pendiente = false;
  let sa = [0, 0], sb = [0, 0], sf = [0, 0];
  let vel: Par | null = null, tinta: Par | null = null, prs: Par | null = null, curlF: FBO | null = null, divF: FBO | null = null;

  /* La palabra ocupa el 86% del ancho y apoya cerca del borde de abajo. */
  const hornear = (tw: number, th: number) => {
    mascara.width = tw;
    mascara.height = th;
    const s = tw / W;
    mctx.setTransform(s, 0, 0, s, 0, 0);
    mctx.fillStyle = "#000";
    mctx.fillRect(0, 0, W, H);
    mctx.font = FUENTE;
    const fs = (W * 0.86 * 100) / mctx.measureText(palabra).width;
    mctx.font = FUENTE.replace("100px", fs.toFixed(1) + "px");
    mctx.textAlign = "center";
    mctx.textBaseline = "alphabetic";
    mctx.fillStyle = "#fff";
    mctx.shadowColor = "#fff";
    mctx.shadowBlur = fs * 0.05 * s;
    mctx.fillText(palabra, W / 2, H - fs * 0.22);
  };

  const paso = (dt: number) => {
    if (!vel || !tinta || !prs || !curlF || !divF) return;
    const vw = vel.r.w, vh = vel.r.h, asp = vw / vh;
    const f = pendiente ? sf : [0, 0];
    pendiente = false;
    pasar("curl", curlF, vw, vh, { u: vel.r.t }, {});
    pasar("vort", vel.w, vw, vh, { u: vel.r.t, c: curlF.t }, { k: 9, dt });
    vel.swap();
    pasar("force", vel.w, vw, vh, { u: vel.r.t, d: tinta.r.t, m: texMascara }, { dt, t: tiempo, asp, buoy: 110, rad: 0.09, a: sa, b: sb, force: [f[0] * vw * 1.6, f[1] * vh * 1.6] });
    vel.swap();
    pasar("div", divF, vw, vh, { u: vel.r.t }, {});
    pasar("clr", prs.w, vw, vh, { p: prs.r.t }, { k: 0.8 });
    prs.swap();
    for (let i = 0; i < q.iter; i++) {
      pasar("pres", prs.w, vw, vh, { p: prs.r.t, dv: divF.t }, {});
      prs.swap();
    }
    pasar("grad", vel.w, vw, vh, { p: prs.r.t, u: vel.r.t }, {});
    vel.swap();
    pasar("adv", vel.w, vw, vh, { u: vel.r.t, s: vel.r.t }, { vpx: [1 / vw, 1 / vh], dt, diss: 0.35 });
    vel.swap();
    pasar("adv", tinta.w, tinta.r.w, tinta.r.h, { u: vel.r.t, s: tinta.r.t }, { vpx: [1 / vw, 1 / vh], dt, diss: 1.3 });
    tinta.swap();
    pasar("src", tinta.w, tinta.r.w, tinta.r.h, { d: tinta.r.t, m: texMascara }, { t: tiempo, asp, feed: 1 - Math.exp(-dt / 0.45), inn: entrada });
    tinta.swap();
  };

  const dibujar = () => {
    if (!tinta) return;
    pasar("show", null, canvas.width, canvas.height, { d: tinta.r.t }, { dpx: [1 / tinta.r.w, 1 / tinta.r.h] });
  };

  /* Movimiento reducido: tres segundos de humo fuera de cámara y queda quieto. */
  const asentar = () => {
    entrada = 1;
    for (let i = 0; i < 180; i++) {
      tiempo += 1 / 60;
      paso(1 / 60);
    }
  };

  const medir = () => {
    W = Math.max(1, Math.round(caja.getBoundingClientRect().width));
    H = altoEscena(W);
    caja.style.setProperty("--humo-alto", H + "px");
    const dpr = Math.min(devicePixelRatio || 1, q.dpr);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    const gs = grillas(W, H, q);
    hornear(gs.dw, gs.dh);
    g.bindTexture(g.TEXTURE_2D, texMascara);
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, mascara);
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    soltar();
    vel = par(gs.vw, gs.vh);
    prs = par(gs.vw, gs.vh);
    tinta = par(gs.dw, gs.dh);
    curlF = fbo(gs.vw, gs.vh);
    divF = fbo(gs.vw, gs.vh);
    if (o.quieto) asentar();
    dibujar();
  };

  const cuadro = (ahora: number) => {
    raf = 0;
    if (!visible || document.hidden) return;
    if (ultimo && (ahora - ultimo) / 1000 < q.cuadro) {
      raf = requestAnimationFrame(cuadro);
      return;
    }
    const dt = ultimo ? Math.min((ahora - ultimo) / 1000, 1 / 25) : 1 / 60;
    ultimo = ahora;
    tiempo += dt;
    entrada = amortiguar(entrada, visto ? 1 : 0, dt, 0.9);
    paso(dt);
    dibujar();
    raf = requestAnimationFrame(cuadro);
  };
  const arrancar = () => {
    if (raf || o.quieto || !visible || document.hidden) return;
    ultimo = 0;
    raf = requestAnimationFrame(cuadro);
  };

  /* El viento: velocidad del puntero en anchos/altos de escena por segundo, con tope. */
  const mover = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = 1 - (e.clientY - r.top) / r.height;
    const ahora = performance.now();
    if (hayPrev) {
      const dtm = Math.max((ahora - pt) / 1000, 1 / 120);
      let fx = (x - px) / dtm, fy = (y - py) / dtm;
      const m = Math.hypot(fx * (r.width / r.height), fy);
      if (m > SOPLO_MAX) { fx *= SOPLO_MAX / m; fy *= SOPLO_MAX / m; }
      if (!pendiente) sa = [px, py];
      sb = [x, y];
      sf = [fx, fy];
      pendiente = true;
    }
    px = x; py = y; pt = ahora; hayPrev = true;
  };
  const salir = () => { hayPrev = false; };

  medir();
  if (!ok) {
    soltar();
    return;
  }
  caja.classList.add("is-vivo");

  new ResizeObserver(() => {
    if (Math.round(caja.getBoundingClientRect().width) !== W) medir();
  }).observe(caja);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) {
      visto = true;
      if (o.quieto) dibujar();
      else arrancar();
    }
  }, { threshold: 0.15 }).observe(caja);
  document.addEventListener("visibilitychange", arrancar);
  canvas.addEventListener("pointermove", mover, { passive: true });
  canvas.addEventListener("pointerleave", salir);
  canvas.addEventListener("pointercancel", salir);
}
