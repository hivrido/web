import{a as q,b as N,c as z,d as W}from"./parte-KX5USHVK.js";var Z=["[data-lumen]","button","[role='button']","a[class*='btn']","a[class*='Btn']","a[class*='cta']","a[class*='boton']",".hh-haz",".hp-haz",".luz-borde"].join(","),j=[[.486,.227,.929],[.655,.545,.98],[.91,.788,.478]],ee=18,te=140,ne=720,oe=4,V=1.3,re=`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,ie=`#version 300 es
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
}`,ae=["uOrigen","uRes","uRadio","uDpr","uTime","uMouse","uBrillo","uPress","uClick","uC1","uC2","uC3","uGanancia"],R=null;function se(r,t){let l=r.trim();if(!l||(R??=document.createElement("canvas").getContext("2d"),!R))return t;let i="#010203";R.fillStyle=i,R.fillStyle=l;let d=String(R.fillStyle);if(d===i)return t;if(d.startsWith("#")){let s=parseInt(d.slice(1,7),16);return[(s>>16&255)/255,(s>>8&255)/255,(s&255)/255]}let n=d.match(/[\d.]+/g);return n&&n.length>=3?[+n[0]/255,+n[1]/255,+n[2]/255]:t}function le(r){let t=parseFloat(r.getPropertyValue("--lumen-ganancia"));if(t>0)return Math.min(t,1.5);if(r.backgroundImage.includes("gradient"))return .55;let l=r.backgroundColor.match(/[\d.]+/g);if(!l)return 1;let i=l.length>3?+l[3]:1,d=(.2126*+l[0]+.7152*+l[1]+.0722*+l[2])/255;return i>.5&&d>.12?.55:1}function ce(r,t){let l=r.borderTopLeftRadius,i=parseFloat(l)||0;return l.includes("%")?i/100*Math.min(t.width,t.height):i}var O=!1;function U(){if(O||typeof window>"u")return()=>{};O=!0;let r=q(),t=[],l=new WeakMap,i=null,d=null,n={},s=!1,u=1,m=0,p=0,E=2.3,y=-1e4,x=-1e4;function S(e){let o=(c,b)=>{let v=e.createShader(c);return e.shaderSource(v,b),e.compileShader(v),e.getShaderParameter(v,e.COMPILE_STATUS)?v:(console.error("[lumen]",e.getShaderInfoLog(v)),null)},a=o(e.VERTEX_SHADER,re),h=o(e.FRAGMENT_SHADER,ie);if(!a||!h)return!1;let f=e.createProgram();return e.attachShader(f,a),e.attachShader(f,h),e.linkProgram(f),e.deleteShader(a),e.deleteShader(h),e.getProgramParameter(f,e.LINK_STATUS)?(e.useProgram(f),n=Object.fromEntries(ae.map(c=>[c,e.getUniformLocation(f,c)])),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),!0):!1}function T(){if(d||s)return!!d;let e=document.createElement("canvas");e.setAttribute("aria-hidden","true"),e.className="lumen-capa";let o=CSS.supports("mix-blend-mode","plus-lighter")?"plus-lighter":"screen";e.style.cssText=`position:fixed;left:0;top:0;pointer-events:none;z-index:2147483000;mix-blend-mode:${o};display:none`;let a=e.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,powerPreference:"low-power"});return!a||!S(a)?(s=!0,!1):(e.addEventListener("webglcontextlost",h=>{h.preventDefault(),d=null}),e.addEventListener("webglcontextrestored",()=>{S(a)?d=a:s=!0}),document.body.appendChild(e),i=e,d=a,!0)}let L=6;function X(e){let o=1/0,a=1/0,h=-1/0,f=-1/0;for(let g of e)o=Math.min(o,g.left),a=Math.min(a,g.top),h=Math.max(h,g.right),f=Math.max(f,g.bottom);o=Math.max(0,Math.floor(o-L)),a=Math.max(0,Math.floor(a-L)),h=Math.min(innerWidth,Math.ceil(h+L)),f=Math.min(innerHeight,Math.ceil(f+L)),u=Math.min(window.devicePixelRatio||1,2);let c=i,b=Math.ceil((h-o)*u/32)*32,v=Math.ceil((f-a)*u/32)*32;return(c.width<b||c.height<v||c.width>b*2||c.height>v*2)&&(c.width=Math.max(b,32),c.height=Math.max(v,32),c.style.width=`${c.width/u}px`,c.style.height=`${c.height/u}px`),c.style.transform=`translate(${o}px, ${a}px)`,{l:o,t:a}}function H(e){let o=e?.closest?.(Z);if(!o||o.closest("[data-lumen='off']")||o.matches(":disabled, [aria-disabled='true']"))return null;let a=o.getBoundingClientRect();return a.height<ee||a.height>te||a.width>ne?null:o}function Y(e){if(r)return;let o=l.get(e);!o&&getComputedStyle(e).scale!=="none"||(o?.cancel(),l.set(e,e.animate([{scale:"1"},{scale:"0.965"}],{duration:110,easing:"cubic-bezier(.2,0,0,1)",fill:"forwards"})))}function K(e){let o=l.get(e);if(!o)return;o.cancel();let a=e.animate([{scale:"0.965"},{scale:"1.018",offset:.4},{scale:"0.996",offset:.72},{scale:"1"}],{duration:520,easing:"ease-out"});l.set(e,a),a.onfinish=()=>l.get(e)===a&&l.delete(e)}function P(e,o,a){if(Y(e),!T())return;let h=e.getBoundingClientRect(),f=getComputedStyle(e),c={el:e,fx:o===null?.5:(o-h.left)/h.width,fy:a===null?.5:(a-h.top)/h.height,inicio:performance.now(),edad:0,brillo:0,presionado:!0,colores:[1,2,3].map(v=>se(f.getPropertyValue(`--lumen-${v}`),j[v-1])),radio:ce(f,h),ganancia:le(f)},b=t.findIndex(v=>v.el===e);b>=0&&t.splice(b,1),t.push(c),t.length>oe&&t.shift(),m||(i.style.display="block",p=performance.now(),m=requestAnimationFrame(D))}function M(){for(let e of t)e.presionado&&K(e.el),e.presionado=!1}function D(e){let o=Math.min(Math.max(0,(e-p)/1e3),.25);p=e,r||(E+=o*1.6);let a=d;(!a||!i)&&(t.length=0);let h=new Map;for(let f=t.length-1;f>=0;f--){let c=t[f];c.edad=Math.max(0,(e-c.inicio)/1e3);let b=c.presionado||c.edad<.3?1:0,v=b>c.brillo?.06:.3;c.brillo+=(b-c.brillo)*(1-Math.exp(-o/v));let g=c.el.isConnected?c.el.getBoundingClientRect():null,I=g?g.left+g.width/2:0,k=g?g.top+g.height/2:0,Q=g&&I>=0&&k>=0&&I<innerWidth&&k<innerHeight&&!c.el.contains(document.elementFromPoint(I,k));if(!g||!g.width||Q||!c.presionado&&c.edad>V&&c.brillo<.02){t.splice(f,1);continue}h.set(c,g)}if(a&&i&&h.size){let{l:f,t:c}=X([...h.values()]);a.viewport(0,0,i.width,i.height),a.clearColor(0,0,0,0),a.clear(a.COLOR_BUFFER_BIT),h.forEach((b,v)=>J(a,v,b,f,c))}t.length?m=requestAnimationFrame(D):(m=0,i&&(i.style.display="none"))}function J(e,o,a,h,f){let c=a.width*u,b=a.height*u,v=(a.left-h)*u,g=i.height-(a.bottom-f)*u;e.viewport(Math.floor(v),Math.floor(g),Math.ceil(c)+1,Math.ceil(b)+1),e.uniform2f(n.uOrigen,v,g),e.uniform2f(n.uRes,c,b),e.uniform1f(n.uRadio,o.radio*u),e.uniform1f(n.uDpr,u),e.uniform1f(n.uTime,E),e.uniform2f(n.uMouse,(y-a.left)*u,(a.bottom-x)*u),e.uniform1f(n.uBrillo,o.brillo*o.ganancia),e.uniform1f(n.uGanancia,o.ganancia),e.uniform1f(n.uPress,o.presionado?1:0),e.uniform3f(n.uClick,o.fx*c,(1-o.fy)*b,r||o.edad>V?-1:o.edad),e.uniform3f(n.uC1,...o.colores[0]),e.uniform3f(n.uC2,...o.colores[1]),e.uniform3f(n.uC3,...o.colores[2]),e.drawArrays(e.TRIANGLES,0,3)}let A=e=>{if(d||s||!H(e.target))return;(window.requestIdleCallback??(a=>setTimeout(a,50)))(()=>T())},B=e=>{if(e.button!==0)return;y=e.clientX,x=e.clientY;let o=H(e.target);o&&P(o,e.clientX,e.clientY)},G=e=>{y=e.clientX,x=e.clientY},F=e=>{if(e.repeat||e.key!=="Enter"&&e.key!==" ")return;let o=H(document.activeElement);o&&P(o,null,null)},_=e=>{(e.key==="Enter"||e.key===" ")&&M()};return document.addEventListener("pointerover",A,{passive:!0}),document.addEventListener("focusin",A),document.addEventListener("pointerdown",B,{passive:!0}),document.addEventListener("pointermove",G,{passive:!0}),document.addEventListener("pointerup",M,{passive:!0}),document.addEventListener("pointercancel",M,{passive:!0}),document.addEventListener("keydown",F),document.addEventListener("keyup",_),window.addEventListener("blur",M),()=>{O=!1,cancelAnimationFrame(m),document.removeEventListener("pointerover",A),document.removeEventListener("focusin",A),document.removeEventListener("pointerdown",B),document.removeEventListener("pointermove",G),document.removeEventListener("pointerup",M),document.removeEventListener("pointercancel",M),document.removeEventListener("keydown",F),document.removeEventListener("keyup",_),window.removeEventListener("blur",M),d?.getExtension("WEBGL_lose_context")?.loseContext(),i?.remove()}}U();var w=document.querySelector(".hh"),C=q();if(w&&!C){w.classList.add("hh-rv");let r=new IntersectionObserver(n=>{for(let s of n)s.isIntersecting&&(s.target.classList.add("is-in"),r.unobserve(s.target))},{rootMargin:"0px 0px -12% 0px",threshold:.08});w.querySelectorAll("[data-rv]").forEach(n=>r.observe(n));let t=".hh-sec-t, .hh-cap-t",l=".hh-rot, .hh-cap-kicker, .hh-sec-p, .hh-cap-meta, .hh-cap-cuerpo, .hh-mani-p",i=new Map;w.querySelectorAll(`${t}, ${l}`).forEach(n=>{let s=n.parentElement??w,u=i.get(s)??[];n.style.setProperty("--tx-i",String(u.length)),n.classList.add("hh-tx",n.matches(t)?"is-t":"is-p"),i.set(s,[...u,n])});let d=new IntersectionObserver(n=>{for(let s of n)s.isIntersecting&&(i.get(s.target)?.forEach(u=>u.classList.add("is-in")),d.unobserve(s.target))},{rootMargin:"0px 0px -12% 0px",threshold:0});i.forEach((n,s)=>d.observe(s))}if(w&&!C){let r=[...w.querySelectorAll("[data-cuenta]")],t=r[0]?.closest("ul");if(t){let l=(u,m)=>{u.textContent=String(m).padStart(2,"0")};r.forEach(u=>l(u,0));let i=1600,d=180,n=u=>1-Math.pow(1-u,4),s=new IntersectionObserver(([u])=>{if(!u.isIntersecting)return;s.disconnect();let m=performance.now(),p=r.map(y=>Number(y.dataset.cuenta)||0),E=y=>{let x=!1;r.forEach((S,T)=>{let L=Math.min(1,Math.max(0,(y-m-T*d)/i));l(S,Math.round(p[T]*n(L))),L<1&&(x=!0)}),x&&requestAnimationFrame(E)};requestAnimationFrame(E)},{rootMargin:"0px 0px -12% 0px",threshold:.3});s.observe(t)}}if(!C){let r=new IntersectionObserver(t=>{for(let l of t){let i=l.target;!l.isIntersecting||i.dataset.corriendo||(i.dataset.corriendo="1",i.classList.remove("is-go"),i.getBoundingClientRect(),i.classList.add("is-go"))}},{threshold:.4});document.querySelectorAll(".hh .hv-logo--view").forEach(t=>{r.observe(t),t.addEventListener("animationend",l=>{let i=l.target;l.animationName==="hv-logo-stroke"&&i.matches(".hv-logo-stroke:last-of-type")&&delete t.dataset.corriendo})})}document.querySelectorAll("[data-app]").forEach(r=>new IntersectionObserver(([t])=>r.classList.toggle("is-viendo",t.isIntersecting)).observe(r));document.querySelectorAll(".hh-rayo").forEach(r=>new IntersectionObserver(([t])=>r.classList.toggle("is-viendo",t.isIntersecting)).observe(r));document.querySelectorAll("[data-colmena]").forEach(r=>{let t=JSON.parse(r.querySelector("[data-agentes]")?.textContent||"[]"),l=r.querySelector("[data-ficha]"),i=[...r.querySelectorAll(".hh-col-nodo")],d=[...r.querySelectorAll(".hh-col-enlace")],n=m=>l.querySelector(`[data-f="${m}"]`),s=-1,u=m=>{if(s=s===m?-1:m,i.forEach((y,x)=>y.setAttribute("aria-pressed",String(x===s))),d.forEach((y,x)=>y.classList.toggle("is-sel",x===s)),r.classList.toggle("is-abierta",s>=0),l.hidden=s<0,s<0)return;let p=t[s];n("rot").textContent=`Agente \xB7 ${p.label}`,n("headline").textContent=p.headline,n("desc").textContent=p.desc.replace(/\.\s+/g,`.
`),n("stat").textContent=p.stat,n("statLabel").textContent=p.statLabel,n("energy").textContent=`${p.energy}%`;let E=n("barra");E.style.width="0",requestAnimationFrame(()=>requestAnimationFrame(()=>{E.style.width=`${p.energy}%`})),n("wa").href=p.wa,n("connected").replaceChildren(...p.connected.map(y=>{let x=document.createElement("button");return x.type="button",x.textContent=y,x.addEventListener("click",()=>{s=-1,u(t.findIndex(S=>S.label===y))}),x}))};i.forEach((m,p)=>{m.addEventListener("click",()=>u(p)),m.addEventListener("keydown",E=>{(E.key==="Enter"||E.key===" ")&&(E.preventDefault(),u(p))}),m.addEventListener("mouseenter",()=>d[p]?.classList.add("is-on")),m.addEventListener("mouseleave",()=>d[p]?.classList.remove("is-on"))}),l.querySelector("[data-cerrar]")?.addEventListener("click",()=>{s=-1,u(-1),i[0]?.focus({preventScroll:!0})}),new IntersectionObserver(([m])=>r.classList.toggle("is-viendo",m.isIntersecting)).observe(r)});function $(r,t,l="0px"){let i=r.querySelector("canvas"),d=N();if(!i||d===0)return;let n=null,s=!1,u=!1,m=()=>n?.setRunning(s&&!document.hidden),p=async()=>{if(n||await z())return;n=await(await t())(i,{tier:d,still:C,onReady:()=>r.classList.add("is-live")}),m()};new IntersectionObserver(([E])=>{s=E.isIntersecting,s&&!u&&(u=!0,W(p,{waitForGesture:d<2})),m()},{rootMargin:l}).observe(r),document.addEventListener("visibilitychange",m)}document.querySelectorAll(".hh .hm").forEach(r=>$(r,async()=>(await import("./parte-5C3N5LP7.js")).createHMark,"80px"));document.querySelectorAll(".hh .hive").forEach(r=>$(r,async()=>(await import("./parte-VY65JVDZ.js")).createHive));matchMedia("(hover: hover) and (pointer: fine)").matches&&document.querySelectorAll("[data-carril]").forEach(r=>{let t=r.querySelector("ol"),l=[...r.querySelectorAll("[data-carril-paso]")],i=()=>{let d=t.scrollWidth-t.clientWidth>4;for(let n of l){n.hidden=!d;let s=Number(n.dataset.carrilPaso)<0?t.scrollLeft<=4:t.scrollLeft>=t.scrollWidth-t.clientWidth-4;n.toggleAttribute("data-tope",s)}};for(let d of l)d.addEventListener("click",()=>{let n=t.querySelector("li"),s=n?n.getBoundingClientRect().width+parseFloat(getComputedStyle(t).columnGap||"0"):t.clientWidth*.8,u=Math.max(1,Math.floor(t.clientWidth/s));t.scrollBy({left:Number(d.dataset.carrilPaso)*s*u,behavior:C?"auto":"smooth"})});t.addEventListener("scroll",i,{passive:!0}),new ResizeObserver(i).observe(t),i()});document.addEventListener("click",r=>{r.target.closest?.("[data-arriba]")&&(r.preventDefault(),scrollTo({top:0,behavior:C?"auto":"smooth"}))});
