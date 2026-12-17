import{a as W,b as V,c as Z,d as j}from"./parte-KX5USHVK.js";var ee=["[data-lumen]","button","[role='button']","a[class*='btn']","a[class*='Btn']","a[class*='cta']","a[class*='boton']",".hh-haz",".hp-haz",".luz-borde"].join(","),ae=[[.486,.227,.929],[.655,.545,.98],[.91,.788,.478]],se=18,le=140,ce=720,ue=4,te=1.3,de=550,me=`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,fe=`#version 300 es
precision highp float;
out vec4 outColor;

uniform vec2 uOrigen;   // esquina inferior izquierda del bot\xF3n, px de dispositivo
uniform vec2 uRes;
uniform float uRadio;
uniform float uDpr;
uniform float uTime;
uniform vec2 uMouse;
uniform float uBrillo;
uniform float uPress;
uniform vec3 uClick;    // xy = origen local, z = edad (<0 = sin onda)
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform float uGanancia;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
const mat2 mRot = mat2(1.6, 1.2, -1.2, 1.6);
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = mRot * p; a *= 0.5; }
  return v;
}
vec3 ramp(float t) {
  t = fract(t) * 3.0;
  float f = smoothstep(0.0, 1.0, fract(t));
  if (t < 1.0) return mix(uC1, uC2, f);
  if (t < 2.0) return mix(uC2, uC3, f);
  return mix(uC3, uC1, f);
}
float hash21(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec2 px = gl_FragCoord.xy - uOrigen;
  vec2 p = px - uRes * 0.5;
  float H = uRes.y;

  float d = sdRoundBox(p, uRes * 0.5, min(uRadio, min(uRes.x, uRes.y) * 0.5));
  float edge = -d;
  float cover = clamp(edge + 0.5, 0.0, 1.0);
  if (cover <= 0.0) discard;

  vec2 uv = p / H;

  /* La onda: se expande desde el toque y refracta el flujo a su paso */
  float age = uClick.z;
  float ring = 0.0;
  vec2 wuv = uv;
  if (age >= 0.0) {
    float R = age * max(H * 2.6, uRes.x * 1.2);
    float w = H * 0.22;
    float dist = length(px - uClick.xy);
    ring = exp(-pow((dist - R) / w, 2.0)) * exp(-age * 2.4);
    vec2 dir = dist > 0.001 ? (px - uClick.xy) / dist : vec2(0.0);
    wuv += dir * ring * 0.10;
  }

  vec2 q = vec2(fbm(wuv + 0.05 * uTime), fbm(wuv + vec2(5.2, 1.3) + 0.06 * uTime));
  vec2 r = vec2(fbm(wuv + 4.0 * q + vec2(1.7, 9.2) + 0.07 * uTime),
                fbm(wuv + 4.0 * q + vec2(8.3, 2.8) + 0.04 * uTime));
  float f = fbm(wuv + 4.0 * r + 0.08 * uTime);
  vec3 iri = ramp(f * 1.15 + r.x * 0.6 + uTime * 0.03);

  /* El l\xEDquido por dentro del borde; el centro queda calmo para el texto */
  float rimW = H * 0.5 * (1.0 - 0.22 * uPress);
  float rim = pow(1.0 - smoothstep(0.0, rimW, edge), 1.7);
  float bias = mix(0.55, 1.0, smoothstep(0.45, -0.55, p.y / H));
  float k = rim * bias * (0.55 + 0.45 * smoothstep(0.25, 0.75, f));
  vec3 col = iri * k * 0.95 * uBrillo;
  col += iri * 0.035 * smoothstep(0.2, 0.8, f) * uBrillo;

  /* Aro de 1 px y reflejo del vidrio arriba */
  float line = 1.0 - smoothstep(0.0, 1.25 * uDpr, abs(edge - 0.75 * uDpr));
  vec3 lineColor = mix(vec3(1.0), ramp(atan(p.y, p.x) / 6.2831853 + uTime * 0.05), 0.65);
  col += lineColor * line * 0.85 * uBrillo;
  col += vec3(1.0) * line * smoothstep(0.0, 0.6, p.y / H) * 0.18 * uBrillo;

  /* Especular del l\xEDquido hacia el cursor */
  vec2 grad = vec2(dFdx(f), dFdy(f));
  vec3 n = normalize(vec3(-grad * 40.0, 1.0));
  vec3 L = normalize(vec3((uMouse - px) / H, 0.6));
  float spec = pow(max(dot(n, normalize(L + vec3(0.0, 0.0, 1.0))), 0.0), 48.0);
  col += spec * 0.22 * (0.4 + 0.6 * rim) * uBrillo;

  /* Luz de la onda y destello cuando llega al canto */
  if (age >= 0.0) {
    col += iri * ring * 0.45 * uGanancia;
    col += iri * rim * exp(-pow((age - 0.42) / 0.22, 2.0)) * 0.9 * uGanancia;
  }

  col = 1.0 - exp(-col * 1.6);
  col += (hash21(px + fract(uTime) * 91.0) - 0.5) / 255.0;
  col = max(col, 0.0);
  float a = max(col.r, max(col.g, col.b));
  outColor = vec4(col, a) * cover;
}`,he=["uOrigen","uRes","uRadio","uDpr","uTime","uMouse","uBrillo","uPress","uClick","uC1","uC2","uC3","uGanancia"],z=null;function pe(t,o){let i=t.trim();if(!i||(z??=document.createElement("canvas").getContext("2d"),!z))return o;let a="#010203";z.fillStyle=a,z.fillStyle=i;let h=String(z.fillStyle);if(h===a)return o;if(h.startsWith("#")){let l=parseInt(h.slice(1,7),16);return[(l>>16&255)/255,(l>>8&255)/255,(l&255)/255]}let r=h.match(/[\d.]+/g);return r&&r.length>=3?[+r[0]/255,+r[1]/255,+r[2]/255]:o}function ve(t){let o=parseFloat(t.getPropertyValue("--lumen-ganancia"));if(o>0)return Math.min(o,1.5);if(t.backgroundImage.includes("gradient"))return .55;let i=t.backgroundColor.match(/[\d.]+/g);if(!i)return 1;let a=i.length>3?+i[3]:1,h=(.2126*+i[0]+.7152*+i[1]+.0722*+i[2])/255;return a>.5&&h>.12?.55:1}function ge(t,o){let i=t.borderTopLeftRadius,a=parseFloat(i)||0;return i.includes("%")?a/100*Math.min(o.width,o.height):a}var U=!1;function ne(){if(U||typeof window>"u")return()=>{};U=!0;let t=W(),o=[],i=new Map,a=null,h=null,r={},l=!1,c=1,p=0,g=0,M=2.3,S=-1e4,C=-1e4;function q(e){let n=(d,A)=>{let L=e.createShader(d);return e.shaderSource(L,A),e.compileShader(L),e.getShaderParameter(L,e.COMPILE_STATUS)?L:(console.error("[lumen]",e.getShaderInfoLog(L)),null)},f=n(e.VERTEX_SHADER,me),x=n(e.FRAGMENT_SHADER,fe);if(!f||!x)return!1;let E=e.createProgram();return e.attachShader(E,f),e.attachShader(E,x),e.linkProgram(E),e.deleteShader(f),e.deleteShader(x),e.getProgramParameter(E,e.LINK_STATUS)?(e.useProgram(E),r=Object.fromEntries(he.map(d=>[d,e.getUniformLocation(E,d)])),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),!0):!1}function m(){if(h||l)return!!h;let e=document.createElement("canvas");e.setAttribute("aria-hidden","true"),e.className="lumen-capa";let n=CSS.supports("mix-blend-mode","plus-lighter")?"plus-lighter":"screen";e.style.cssText=`position:fixed;left:0;top:0;pointer-events:none;z-index:2147483000;mix-blend-mode:${n};display:none`;let f=e.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,powerPreference:"low-power"});return!f||!q(f)?(l=!0,!1):(e.addEventListener("webglcontextlost",x=>{x.preventDefault(),h=null}),e.addEventListener("webglcontextrestored",()=>{q(f)?h=f:l=!0}),document.body.appendChild(e),a=e,h=f,!0)}let s=6;function u(e){let n=1/0,f=1/0,x=-1/0,E=-1/0;for(let B of e)n=Math.min(n,B.left),f=Math.min(f,B.top),x=Math.max(x,B.right),E=Math.max(E,B.bottom);n=Math.max(0,Math.floor(n-s)),f=Math.max(0,Math.floor(f-s)),x=Math.min(innerWidth,Math.ceil(x+s)),E=Math.min(innerHeight,Math.ceil(E+s)),c=Math.min(window.devicePixelRatio||1,2);let d=a,A=Math.ceil((x-n)*c/32)*32,L=Math.ceil((E-f)*c/32)*32;(d.width<A||d.height<L||d.width>A*2||d.height>L*2)&&(d.width=Math.max(A,32),d.height=Math.max(L,32));let P=`${d.width/c}px`,G=`${d.height/c}px`;return d.style.width!==P&&(d.style.width=P),d.style.height!==G&&(d.style.height=G),d.style.transform=`translate(${n}px, ${f}px)`,{l:n,t:f}}function b(e){let n=e?.closest?.(ee);if(!n||n.closest("[data-lumen='off']")||n.matches(":disabled, [aria-disabled='true']"))return null;let f=n.getBoundingClientRect();return f.height<se||f.height>le||f.width>ce?null:n}function v(e,n,f){if(o.some(L=>L.el===e&&L.activo)||!m())return;let x=e.getBoundingClientRect(),E=getComputedStyle(e),d={el:e,fx:n===null?.5:(n-x.left)/x.width,fy:f===null?.5:(f-x.top)/x.height,inicio:performance.now(),edad:0,brillo:0,activo:!0,colores:[1,2,3].map(L=>pe(E.getPropertyValue(`--lumen-${L}`),ae[L-1])),radio:ge(E,x),ganancia:ve(E)},A=o.findIndex(L=>L.el===e);A>=0&&o.splice(A,1),o.push(d),o.length>ue&&o.shift(),p||(a.style.display="block",g=performance.now(),p=requestAnimationFrame(R))}function H(e){for(let n of o)(!e||n.el===e)&&(n.activo=!1)}function w(e){let n=i.get(e);n&&clearTimeout(n),i.set(e,0),e.classList.add("lumen-pulso")}function y(){i.forEach((e,n)=>{e||i.set(n,setTimeout(()=>{n.classList.remove("lumen-pulso"),i.delete(n)},de))})}function R(e){let n=Math.min(Math.max(0,(e-g)/1e3),.25);g=e,t||(M+=n*1.6);let f=h;(!f||!a)&&(o.length=0);let x=new Map;for(let E=o.length-1;E>=0;E--){let d=o[E];d.edad=Math.max(0,(e-d.inicio)/1e3);let A=d.activo||d.edad<.3?1:0,L=A>d.brillo?.06:.3;d.brillo+=(A-d.brillo)*(1-Math.exp(-n/L));let P=d.el.isConnected?d.el.getBoundingClientRect():null,G=P?P.left+P.width/2:0,B=P?P.top+P.height/2:0,ie=P&&G>=0&&B>=0&&G<innerWidth&&B<innerHeight&&!d.el.contains(document.elementFromPoint(G,B));if(!P||!P.width||ie||!d.activo&&d.edad>te&&d.brillo<.02){o.splice(E,1);continue}x.set(d,P)}if(f&&a&&x.size){let{l:E,t:d}=u([...x.values()]);f.viewport(0,0,a.width,a.height),f.clearColor(0,0,0,0),f.clear(f.COLOR_BUFFER_BIT),x.forEach((A,L)=>T(f,L,A,E,d))}o.length?p=requestAnimationFrame(R):(p=0,a&&(a.style.display="none"))}function T(e,n,f,x,E){let d=f.width*c,A=f.height*c,L=(f.left-x)*c,P=a.height-(f.bottom-E)*c;e.viewport(Math.floor(L),Math.floor(P),Math.ceil(d)+1,Math.ceil(A)+1),e.uniform2f(r.uOrigen,L,P),e.uniform2f(r.uRes,d,A),e.uniform1f(r.uRadio,n.radio*c),e.uniform1f(r.uDpr,c),e.uniform1f(r.uTime,M),e.uniform2f(r.uMouse,(S-f.left)*c,(f.bottom-C)*c),e.uniform1f(r.uBrillo,n.brillo*n.ganancia),e.uniform1f(r.uGanancia,n.ganancia),e.uniform1f(r.uPress,n.activo?1:0),e.uniform3f(r.uClick,n.fx*d,(1-n.fy)*A,t||n.edad>te?-1:n.edad),e.uniform3f(r.uC1,...n.colores[0]),e.uniform3f(r.uC2,...n.colores[1]),e.uniform3f(r.uC3,...n.colores[2]),e.drawArrays(e.TRIANGLES,0,3)}let O=new Set,N=e=>{if(e.pointerType==="touch")return;let n=b(e.target);n&&v(n,e.clientX,e.clientY)},_=e=>{if(e.pointerType==="touch")return;let n=e.target?.closest?.(ee);n&&!n.contains(e.relatedTarget)&&H(n)},I=e=>{if(e.button!==0)return;S=e.clientX,C=e.clientY;let n=b(e.target);n&&(w(n),e.pointerType==="touch"&&(O.add(n),v(n,e.clientX,e.clientY)))},F=()=>{y(),O.forEach(e=>H(e)),O.clear()},$=e=>{S=e.clientX,C=e.clientY},X=e=>{let n=b(e.target);n?.matches(":focus-visible")&&v(n,null,null)},Y=e=>{let n=b(e.target);n&&!n.matches(":hover")&&H(n)},K=e=>{if(e.repeat||e.key!=="Enter"&&e.key!==" ")return;let n=b(document.activeElement);n&&w(n)},J=e=>{(e.key==="Enter"||e.key===" ")&&y()},Q=()=>{H(),y()};return document.addEventListener("pointerover",N,{passive:!0}),document.addEventListener("pointerout",_,{passive:!0}),document.addEventListener("pointerdown",I,{passive:!0}),document.addEventListener("pointermove",$,{passive:!0}),document.addEventListener("pointerup",F,{passive:!0}),document.addEventListener("pointercancel",F,{passive:!0}),document.addEventListener("focusin",X),document.addEventListener("focusout",Y),document.addEventListener("keydown",K),document.addEventListener("keyup",J),window.addEventListener("blur",Q),()=>{U=!1,cancelAnimationFrame(p),document.removeEventListener("pointerover",N),document.removeEventListener("pointerout",_),document.removeEventListener("pointerdown",I),document.removeEventListener("pointermove",$),document.removeEventListener("pointerup",F),document.removeEventListener("pointercancel",F),document.removeEventListener("focusin",X),document.removeEventListener("focusout",Y),document.removeEventListener("keydown",K),document.removeEventListener("keyup",J),window.removeEventListener("blur",Q),i.forEach((e,n)=>{e&&clearTimeout(e),n.classList.remove("lumen-pulso")}),h?.getExtension("WEBGL_lose_context")?.loseContext(),a?.remove()}}ne();var D=document.querySelector(".hh"),k=W();if(D&&!k){D.classList.add("hh-rv");let t=new IntersectionObserver(r=>{for(let l of r)l.isIntersecting&&(l.target.classList.add("is-in"),t.unobserve(l.target))},{rootMargin:"0px 0px -12% 0px",threshold:.08});D.querySelectorAll("[data-rv]").forEach(r=>t.observe(r));let o=".hh-sec-t, .hh-cap-t",i=".hh-rot, .hh-cap-kicker, .hh-sec-p, .hh-cap-meta, .hh-cap-cuerpo, .hh-mani-p",a=new Map;D.querySelectorAll(`${o}, ${i}`).forEach(r=>{let l=r.parentElement??D,c=a.get(l)??[];r.style.setProperty("--tx-i",String(c.length)),r.classList.add("hh-tx",r.matches(o)?"is-t":"is-p"),a.set(l,[...c,r])});let h=new IntersectionObserver(r=>{for(let l of r)l.isIntersecting&&(a.get(l.target)?.forEach(c=>c.classList.add("is-in")),h.unobserve(l.target))},{rootMargin:"0px 0px -12% 0px",threshold:0});a.forEach((r,l)=>h.observe(l))}if(D&&!k){let t=[...D.querySelectorAll("[data-cuenta]")],o=t[0]?.closest("ul");if(o){let i=(c,p)=>{c.textContent=String(p).padStart(2,"0")};t.forEach(c=>i(c,0));let a=1600,h=180,r=c=>1-Math.pow(1-c,4),l=new IntersectionObserver(([c])=>{if(!c.isIntersecting)return;l.disconnect();let p=performance.now(),g=t.map(S=>Number(S.dataset.cuenta)||0),M=S=>{let C=!1;t.forEach((q,m)=>{let s=Math.min(1,Math.max(0,(S-p-m*h)/a));i(q,Math.round(g[m]*r(s))),s<1&&(C=!0)}),C&&requestAnimationFrame(M)};requestAnimationFrame(M)},{rootMargin:"0px 0px -12% 0px",threshold:.3});l.observe(o)}}if(!k){let t=new IntersectionObserver(o=>{for(let i of o){let a=i.target;!i.isIntersecting||a.dataset.corriendo||(a.dataset.corriendo="1",a.classList.remove("is-go"),a.getBoundingClientRect(),a.classList.add("is-go"))}},{threshold:.4});document.querySelectorAll(".hh .hv-logo--view").forEach(o=>{t.observe(o),o.addEventListener("animationend",i=>{let a=i.target;i.animationName==="hv-logo-stroke"&&a.matches(".hv-logo-stroke:last-of-type")&&delete o.dataset.corriendo})})}document.querySelectorAll("[data-app]").forEach(t=>new IntersectionObserver(([o])=>t.classList.toggle("is-viendo",o.isIntersecting)).observe(t));document.querySelectorAll(".hh-rayo").forEach(t=>new IntersectionObserver(([o])=>t.classList.toggle("is-viendo",o.isIntersecting)).observe(t));document.querySelectorAll("[data-colmena]").forEach(t=>{let o=JSON.parse(t.querySelector("[data-agentes]")?.textContent||"[]"),i=t.querySelector("[data-ficha]"),a=[...t.querySelectorAll(".hh-col-nodo")],h=[...t.querySelectorAll(".hh-col-puente")],r=m=>Number(m.getAttribute("data-i")),l=m=>String(o[m]?.id),c=(m,s)=>{let u=l(m);h.forEach(v=>v.classList.toggle(s,m>=0&&(v.dataset.a===u||v.dataset.b===u)));let b=m>=0?o[m].connected:[];a.forEach(v=>v.classList.toggle(s,b.includes(o[r(v)].label)))},p=m=>i.querySelector(`[data-f="${m}"]`),g=-1,M=-1,S=0,C=m=>{if(g=g===m?-1:m,a.forEach(b=>b.setAttribute("aria-pressed",String(r(b)===g))),c(g,"is-sel"),t.classList.toggle("is-abierta",g>=0),i.hidden=g<0,g<0)return;let s=o[g];p("rot").textContent=`Agente \xB7 ${s.label}`,p("headline").textContent=s.headline,p("desc").textContent=s.desc.replace(/\.\s+/g,`.
`),p("stat").textContent=s.stat,p("statLabel").textContent=s.statLabel,p("energy").textContent=`${s.energy}%`;let u=p("barra");u.style.width="0",requestAnimationFrame(()=>requestAnimationFrame(()=>{u.style.width=`${s.energy}%`})),p("wa").href=s.wa,p("connected").replaceChildren(...s.connected.map(b=>{let v=document.createElement("button");return v.type="button",v.textContent=b,v.addEventListener("click",()=>{g=-1,C(o.findIndex(H=>H.label===b))}),v}))};a.forEach(m=>{let s=r(m);m.addEventListener("click",()=>C(s)),m.addEventListener("keydown",u=>{(u.key==="Enter"||u.key===" ")&&(u.preventDefault(),C(s))}),m.addEventListener("mouseenter",()=>{M=s,S=performance.now(),c(s,"is-on")}),m.addEventListener("mouseleave",()=>{M=-1,c(-1,"is-on")})}),i.querySelector("[data-cerrar]")?.addEventListener("click",()=>{g=-1,C(-1),a.find(m=>m.getClientRects().length)?.focus({preventScroll:!0})});let q=!matchMedia("(prefers-reduced-motion: reduce)").matches;if(be(t,a,()=>performance.now()-S<1400?M:-1,q),q&&t.classList.add("is-lista"),new IntersectionObserver(([m])=>{t.classList.toggle("is-viendo",m.isIntersecting),m.isIntersecting&&m.intersectionRatio>.25&&t.classList.add("is-desplegada")},{threshold:[0,.3]}).observe(t),q&&matchMedia("(hover: hover) and (pointer: fine)").matches){let m=0;t.addEventListener("pointermove",s=>{m||(m=requestAnimationFrame(()=>{m=0;let u=t.getBoundingClientRect(),b=(s.clientX-u.left)/u.width-.5,v=(s.clientY-u.top)/u.height-.5;t.style.setProperty("--ry",`${(b*9).toFixed(2)}deg`),t.style.setProperty("--rx",`${(-v*7).toFixed(2)}deg`)}))}),t.addEventListener("pointerleave",()=>{t.style.removeProperty("--rx"),t.style.removeProperty("--ry")})}});var oe=6e3;function be(t,o,i,a){let h=t.querySelector(".hh-col-puny");if(!h||V()===0)return;let r=[],l="x",c=null,p=null,g=!1,M=0,S=0,C=0,q=()=>{let w=[...t.querySelectorAll(".hh-colmena-svg")].find(I=>I.getClientRects().length);if(!w)return;l=w.classList.contains("is-alto")?"y":"x",c=w.querySelector(".hh-col-haz");let y=h.getBoundingClientRect(),R=y.left+y.width/2,T=y.top+y.height/2;r=o.filter(I=>w.contains(I)).map(I=>{let F=I.getBoundingClientRect();return{i:Number(I.dataset.i),x:(F.left+F.width/2-R)/y.width,y:(F.top+F.height/2-T)/y.height,d:0}});let O=I=>l==="x"?I.x:I.y,N=Math.min(...r.map(O),0),_=Math.max(...r.map(O),0);r.forEach(I=>{I.d=(O(I)-N)/(_-N)})},m=w=>{let y=Math.max(...r.map(O=>Math.abs(l==="x"?O.y:O.x)),.001),R=(l==="x"?w.y:w.x)/y*.85,T=w.d*2-1;return l==="x"?[T,R]:[R,T]},s=w=>{let y=[...r].sort((T,O)=>Math.abs(T.d-w)-Math.abs(O.d-w)),R=y.filter(T=>Math.abs(T.d-y[0].d)<.02);return R[C%R.length]},u=w=>{let[y,R]=m(s(w)),T=w*2-1;return l==="x"?[T,R]:[y,T]},b=()=>{if(M=0,!p||!g)return;let y=Number(c?.getAnimations()[0]?.currentTime??0)%oe/oe;y<S&&C++,S<.25&&y>=.25&&p.parpadear(),S=y;let R=r.find(O=>O.i===i()),T=[0,0];R?T=m(R):y<.5?T=u(y/.5):y>=.57&&y<.84&&(T=u(1-(y-.57)/.267)),p.mirar(T),M=requestAnimationFrame(b)},v=()=>{p?.setRunning(g&&!document.hidden),g&&!M&&a&&(M=requestAnimationFrame(b))},H=!1;new IntersectionObserver(([w])=>{g=w.isIntersecting,g&&!H&&(H=!0,import("./parte-HTD2Q3IF.js").then(({crearPeekBlob:y})=>{p=y(h,{color:"#7c3aed",eyeColor:"#ffffff",background:"#7c3aed",glow:"#7c3aed",borde:0,textColor:"#ffd1ea",wordmark:"PUNY",font:'"Orbitron", system-ui, sans-serif',energy:.62,aberration:1.1,floor:.3,zoom:1.85,alzarOjos:80,alcance:2.3,quieto:!a}),p&&(t.classList.add("is-puny"),q(),setTimeout(q,2200),new ResizeObserver(q).observe(t),t.querySelectorAll("[data-nucleo]").forEach(R=>R.addEventListener("click",()=>p?.agachar())),v())})),v()}).observe(t),document.addEventListener("visibilitychange",v)}function re(t,o,i="0px"){let a=t.querySelector("canvas"),h=V();if(!a||h===0)return;let r=null,l=!1,c=!1,p=()=>r?.setRunning(l&&!document.hidden),g=async()=>{if(r||await Z())return;r=await(await o())(a,{tier:h,still:k,onReady:()=>t.classList.add("is-live")}),p()};new IntersectionObserver(([M])=>{l=M.isIntersecting,l&&!c&&(c=!0,j(g,{waitForGesture:h<2})),p()},{rootMargin:i}).observe(t),document.addEventListener("visibilitychange",p)}document.querySelectorAll(".hh .hm").forEach(t=>re(t,async()=>(await import("./parte-5C3N5LP7.js")).createHMark,"80px"));document.querySelectorAll(".hh .hive").forEach(t=>re(t,async()=>(await import("./parte-VY65JVDZ.js")).createHive));matchMedia("(hover: hover) and (pointer: fine)").matches&&document.querySelectorAll("[data-carril]").forEach(t=>{let o=t.querySelector("ol"),i=[...t.querySelectorAll("[data-carril-paso]")],a=()=>{let h=o.scrollWidth-o.clientWidth>4;for(let r of i){r.hidden=!h;let l=Number(r.dataset.carrilPaso)<0?o.scrollLeft<=4:o.scrollLeft>=o.scrollWidth-o.clientWidth-4;r.toggleAttribute("data-tope",l)}};for(let h of i)h.addEventListener("click",()=>{let r=o.querySelector("li"),l=r?r.getBoundingClientRect().width+parseFloat(getComputedStyle(o).columnGap||"0"):o.clientWidth*.8,c=Math.max(1,Math.floor(o.clientWidth/l));o.scrollBy({left:Number(h.dataset.carrilPaso)*l*c,behavior:k?"auto":"smooth"})});o.addEventListener("scroll",a,{passive:!0}),new ResizeObserver(a).observe(o),a()});document.querySelectorAll("[data-pie]").forEach(t=>{let o=[...t.querySelectorAll(".hh-pie-l")];if(!o.length)return;let i={u:.5,x:0,y:0,dentro:!1},a=(s,u,b,v)=>{t.style.setProperty("--pb",s.toFixed(2)+"%"),t.style.setProperty("--ppx",u.toFixed(1)+"px"),t.style.setProperty("--ppy",b.toFixed(1)+"px"),t.style.setProperty("--pg",v.toFixed(3))},h=()=>{t.style.setProperty("--pie-w",t.offsetWidth+"px"),t.style.setProperty("--pie-h",t.offsetHeight+"px"),o.forEach((s,u)=>{let b=0,v=0,H=s;for(;H&&H!==t;)b+=H.offsetLeft,v+=H.offsetTop,H=H.offsetParent;s.style.setProperty("--lx",b+"px"),s.style.setProperty("--ly",v+"px"),u===0&&(t.style.setProperty("--pie-top",v+"px"),t.style.setProperty("--pie-bot",v+s.offsetHeight*.92+"px"))})};h(),new ResizeObserver(h).observe(t),document.fonts?.ready.then(h);let r=s=>{let u=t.getBoundingClientRect();i.x=s.clientX-u.left,i.y=s.clientY-u.top,i.u=u.width?i.x/u.width:.5,i.dentro=s.type!=="pointerleave",k&&a(58,i.x,i.y,i.dentro?1:0)};t.addEventListener("pointermove",r,{passive:!0}),t.addEventListener("pointerenter",r,{passive:!0}),t.addEventListener("pointerleave",r,{passive:!0}),t.addEventListener("click",s=>{let u=s.target.closest?.(".hh-pie-l");!u||k||(u.classList.remove("is-salto"),u.offsetWidth,u.classList.add("is-salto"))}),t.addEventListener("animationend",s=>s.target.classList?.remove("is-salto")),k||t.classList.add("is-oculto");let l=(s,u,b,v)=>u+(s-u)*Math.pow(1-b,v*60),c=0,p=0,g=performance.now()/1e3,M=58,S=0,C=0,q=0,m=s=>{let u=Math.min(.1,Math.max(0,(s-p)/1e3));p=s,g+=u;let b=58+9*(.7*Math.sin(g*.21)+.3*Math.sin(g*.077+1.3)),v=i.dentro?(30+52*Math.min(1,Math.max(0,i.u)))*.75+b*.25:b;M=l(M,v,.035,u),S=l(S,i.x,.16,u),C=l(C,i.y,.16,u),q=l(q,i.dentro?1:0,.06,u),a(M,S,C,q),c=requestAnimationFrame(m)};new IntersectionObserver(([s])=>{s.isIntersecting&&t.classList.remove("is-oculto"),!k&&(cancelAnimationFrame(c),c=0,s.isIntersecting&&(p=performance.now(),c=requestAnimationFrame(m)))},{threshold:.12}).observe(t)});document.addEventListener("click",t=>{t.target.closest?.("[data-arriba]")&&(t.preventDefault(),scrollTo({top:0,behavior:k?"auto":"smooth"}))});
