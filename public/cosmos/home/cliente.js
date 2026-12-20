import{a as W,b as z,c as $,d as U}from"./parte-KX5USHVK.js";import"./parte-HZJC7ONA.js";var ee=["[data-lumen]","button","[role='button']","a[class*='btn']","a[class*='Btn']","a[class*='cta']","a[class*='boton']",".hh-haz",".hp-haz",".luz-borde"].join(","),ae=[[.486,.227,.929],[.655,.545,.98],[.91,.788,.478]],le=18,ce=140,ue=720,de=4,te=1.3,me=550,fe=`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,he=`#version 300 es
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
}`,pe=["uOrigen","uRes","uRadio","uDpr","uTime","uMouse","uBrillo","uPress","uClick","uC1","uC2","uC3","uGanancia"],_=null;function ve(t,n){let a=t.trim();if(!a||(_??=document.createElement("canvas").getContext("2d"),!_))return n;let o="#010203";_.fillStyle=o,_.fillStyle=a;let u=String(_.fillStyle);if(u===o)return n;if(u.startsWith("#")){let l=parseInt(u.slice(1,7),16);return[(l>>16&255)/255,(l>>8&255)/255,(l&255)/255]}let i=u.match(/[\d.]+/g);return i&&i.length>=3?[+i[0]/255,+i[1]/255,+i[2]/255]:n}function ge(t){let n=parseFloat(t.getPropertyValue("--lumen-ganancia"));if(n>0)return Math.min(n,1.5);if(t.backgroundImage.includes("gradient"))return .55;let a=t.backgroundColor.match(/[\d.]+/g);if(!a)return 1;let o=a.length>3?+a[3]:1,u=(.2126*+a[0]+.7152*+a[1]+.0722*+a[2])/255;return o>.5&&u>.12?.55:1}function be(t,n){let a=t.borderTopLeftRadius,o=parseFloat(a)||0;return a.includes("%")?o/100*Math.min(n.width,n.height):o}var X=!1;function ne(){if(X||typeof window>"u")return()=>{};X=!0;let t=W(),n=[],a=new Map,o=null,u=null,i={},l=!1,c=1,f=0,g=0,L=2.3,R=-1e4,A=-1e4;function q(e){let r=(m,H)=>{let w=e.createShader(m);return e.shaderSource(w,H),e.compileShader(w),e.getShaderParameter(w,e.COMPILE_STATUS)?w:(console.error("[lumen]",e.getShaderInfoLog(w)),null)},p=r(e.VERTEX_SHADER,fe),M=r(e.FRAGMENT_SHADER,he);if(!p||!M)return!1;let x=e.createProgram();return e.attachShader(x,p),e.attachShader(x,M),e.linkProgram(x),e.deleteShader(p),e.deleteShader(M),e.getProgramParameter(x,e.LINK_STATUS)?(e.useProgram(x),i=Object.fromEntries(pe.map(m=>[m,e.getUniformLocation(x,m)])),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),!0):!1}function d(){if(u||l)return!!u;let e=document.createElement("canvas");e.setAttribute("aria-hidden","true"),e.className="lumen-capa";let r=CSS.supports("mix-blend-mode","plus-lighter")?"plus-lighter":"screen";e.style.cssText=`position:fixed;left:0;top:0;pointer-events:none;z-index:2147483000;mix-blend-mode:${r};display:none`;let p=e.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,powerPreference:"low-power"});return!p||!q(p)?(l=!0,!1):(e.addEventListener("webglcontextlost",M=>{M.preventDefault(),u=null}),e.addEventListener("webglcontextrestored",()=>{q(p)?u=p:l=!0}),document.body.appendChild(e),o=e,u=p,!0)}let v=6;function S(e){let r=1/0,p=1/0,M=-1/0,x=-1/0;for(let G of e)r=Math.min(r,G.left),p=Math.min(p,G.top),M=Math.max(M,G.right),x=Math.max(x,G.bottom);r=Math.max(0,Math.floor(r-v)),p=Math.max(0,Math.floor(p-v)),M=Math.min(innerWidth,Math.ceil(M+v)),x=Math.min(innerHeight,Math.ceil(x+v)),c=Math.min(window.devicePixelRatio||1,2);let m=o,H=Math.ceil((M-r)*c/32)*32,w=Math.ceil((x-p)*c/32)*32;(m.width<H||m.height<w||m.width>H*2||m.height>w*2)&&(m.width=Math.max(H,32),m.height=Math.max(w,32));let P=`${m.width/c}px`,N=`${m.height/c}px`;return m.style.width!==P&&(m.style.width=P),m.style.height!==N&&(m.style.height=N),m.style.transform=`translate(${r}px, ${p}px)`,{l:r,t:p}}function C(e){let r=e?.closest?.(ee);if(!r||r.closest("[data-lumen]")?.getAttribute("data-lumen")==="off"||r.matches(":disabled, [aria-disabled='true']"))return null;let p=r.getBoundingClientRect();return p.height<le||p.height>ce||p.width>ue?null:r}function E(e,r,p){if(n.some(w=>w.el===e&&w.activo)||!d())return;let M=e.getBoundingClientRect(),x=getComputedStyle(e),m={el:e,fx:r===null?.5:(r-M.left)/M.width,fy:p===null?.5:(p-M.top)/M.height,inicio:performance.now(),edad:0,brillo:0,activo:!0,colores:[1,2,3].map(w=>ve(x.getPropertyValue(`--lumen-${w}`),ae[w-1])),radio:be(x,M),ganancia:ge(x)},H=n.findIndex(w=>w.el===e);H>=0&&n.splice(H,1),n.push(m),n.length>de&&n.shift(),f||(o.style.display="block",g=performance.now(),f=requestAnimationFrame(h))}function O(e){for(let r of n)(!e||r.el===e)&&(r.activo=!1)}function T(e){let r=a.get(e);r&&clearTimeout(r),a.set(e,0),e.classList.add("lumen-pulso")}function s(){a.forEach((e,r)=>{e||a.set(r,setTimeout(()=>{r.classList.remove("lumen-pulso"),a.delete(r)},me))})}function h(e){let r=Math.min(Math.max(0,(e-g)/1e3),.25);g=e,t||(L+=r*1.6);let p=u;(!p||!o)&&(n.length=0);let M=new Map;for(let x=n.length-1;x>=0;x--){let m=n[x];m.edad=Math.max(0,(e-m.inicio)/1e3);let H=m.activo||m.edad<.3?1:0,w=H>m.brillo?.06:.3;m.brillo+=(H-m.brillo)*(1-Math.exp(-r/w));let P=m.el.isConnected?m.el.getBoundingClientRect():null,N=P?P.left+P.width/2:0,G=P?P.top+P.height/2:0,se=P&&N>=0&&G>=0&&N<innerWidth&&G<innerHeight&&!m.el.contains(document.elementFromPoint(N,G));if(!P||!P.width||se||!m.activo&&m.edad>te&&m.brillo<.02){n.splice(x,1);continue}M.set(m,P)}if(p&&o&&M.size){let{l:x,t:m}=S([...M.values()]);p.viewport(0,0,o.width,o.height),p.clearColor(0,0,0,0),p.clear(p.COLOR_BUFFER_BIT),M.forEach((H,w)=>b(p,w,H,x,m))}n.length?f=requestAnimationFrame(h):(f=0,o&&(o.style.display="none"))}function b(e,r,p,M,x){let m=p.width*c,H=p.height*c,w=(p.left-M)*c,P=o.height-(p.bottom-x)*c;e.viewport(Math.floor(w),Math.floor(P),Math.ceil(m)+1,Math.ceil(H)+1),e.uniform2f(i.uOrigen,w,P),e.uniform2f(i.uRes,m,H),e.uniform1f(i.uRadio,r.radio*c),e.uniform1f(i.uDpr,c),e.uniform1f(i.uTime,L),e.uniform2f(i.uMouse,(R-p.left)*c,(p.bottom-A)*c),e.uniform1f(i.uBrillo,r.brillo*r.ganancia),e.uniform1f(i.uGanancia,r.ganancia),e.uniform1f(i.uPress,r.activo?1:0),e.uniform3f(i.uClick,r.fx*m,(1-r.fy)*H,t||r.edad>te?-1:r.edad),e.uniform3f(i.uC1,...r.colores[0]),e.uniform3f(i.uC2,...r.colores[1]),e.uniform3f(i.uC3,...r.colores[2]),e.drawArrays(e.TRIANGLES,0,3)}let y=new Set,k=e=>{if(e.pointerType==="touch")return;let r=C(e.target);r&&E(r,e.clientX,e.clientY)},V=e=>{if(e.pointerType==="touch")return;let r=e.target?.closest?.(ee);r&&!r.contains(e.relatedTarget)&&O(r)},I=e=>{if(e.button!==0)return;R=e.clientX,A=e.clientY;let r=C(e.target);r&&(T(r),e.pointerType==="touch"&&(y.add(r),E(r,e.clientX,e.clientY)))},F=()=>{s(),y.forEach(e=>O(e)),y.clear()},Y=e=>{R=e.clientX,A=e.clientY},K=e=>{let r=C(e.target);r?.matches(":focus-visible")&&E(r,null,null)},J=e=>{let r=C(e.target);r&&!r.matches(":hover")&&O(r)},Q=e=>{if(e.repeat||e.key!=="Enter"&&e.key!==" ")return;let r=C(document.activeElement);r&&T(r)},Z=e=>{(e.key==="Enter"||e.key===" ")&&s()},j=()=>{O(),s()};return document.addEventListener("pointerover",k,{passive:!0}),document.addEventListener("pointerout",V,{passive:!0}),document.addEventListener("pointerdown",I,{passive:!0}),document.addEventListener("pointermove",Y,{passive:!0}),document.addEventListener("pointerup",F,{passive:!0}),document.addEventListener("pointercancel",F,{passive:!0}),document.addEventListener("focusin",K),document.addEventListener("focusout",J),document.addEventListener("keydown",Q),document.addEventListener("keyup",Z),window.addEventListener("blur",j),()=>{X=!1,cancelAnimationFrame(f),document.removeEventListener("pointerover",k),document.removeEventListener("pointerout",V),document.removeEventListener("pointerdown",I),document.removeEventListener("pointermove",Y),document.removeEventListener("pointerup",F),document.removeEventListener("pointercancel",F),document.removeEventListener("focusin",K),document.removeEventListener("focusout",J),document.removeEventListener("keydown",Q),document.removeEventListener("keyup",Z),window.removeEventListener("blur",j),a.forEach((e,r)=>{e&&clearTimeout(e),r.classList.remove("lumen-pulso")}),u?.getExtension("WEBGL_lose_context")?.loseContext(),o?.remove()}}function oe(t,n){let a=[...t.querySelectorAll(".hh-pie-l")];if(!a.length)return()=>{};let o={u:.5,x:0,y:0,dentro:!1},u=(s,h,b,y)=>{t.style.setProperty("--pb",s.toFixed(2)+"%"),t.style.setProperty("--ppx",h.toFixed(1)+"px"),t.style.setProperty("--ppy",b.toFixed(1)+"px"),t.style.setProperty("--pg",y.toFixed(3))},i=()=>{t.style.setProperty("--pie-w",t.offsetWidth+"px"),t.style.setProperty("--pie-h",t.offsetHeight+"px"),a.forEach((s,h)=>{let b=0,y=0,k=s;for(;k&&k!==t;)b+=k.offsetLeft,y+=k.offsetTop,k=k.offsetParent;s.style.setProperty("--lx",b+"px"),s.style.setProperty("--ly",y+"px"),h===0&&(t.style.setProperty("--pie-top",y+"px"),t.style.setProperty("--pie-bot",y+s.offsetHeight*.92+"px"))})},l=!0;i();let c=new ResizeObserver(i);c.observe(t),document.fonts?.ready.then(()=>l&&i());let f=s=>{let h=t.getBoundingClientRect();o.x=s.clientX-h.left,o.y=s.clientY-h.top,o.u=h.width?o.x/h.width:.5,o.dentro=s.type!=="pointerleave",n&&u(58,o.x,o.y,o.dentro?1:0)};t.addEventListener("pointermove",f,{passive:!0}),t.addEventListener("pointerenter",f,{passive:!0}),t.addEventListener("pointerleave",f,{passive:!0});let g=s=>{let h=s.target.closest?.(".hh-pie-l");!h||n||(h.classList.remove("is-salto"),h.offsetWidth,h.classList.add("is-salto"))},L=s=>s.target.classList?.remove("is-salto");t.addEventListener("click",g),t.addEventListener("animationend",L),n||t.classList.add("is-oculto");let R=(s,h,b,y)=>h+(s-h)*Math.pow(1-b,y*60),A=0,q=0,d=performance.now()/1e3,v=58,S=0,C=0,E=0,O=s=>{let h=Math.min(.1,Math.max(0,(s-q)/1e3));q=s,d+=h;let b=58+9*(.7*Math.sin(d*.21)+.3*Math.sin(d*.077+1.3)),y=o.dentro?(30+52*Math.min(1,Math.max(0,o.u)))*.75+b*.25:b;v=R(v,y,.035,h),S=R(S,o.x,.16,h),C=R(C,o.y,.16,h),E=R(E,o.dentro?1:0,.06,h),u(v,S,C,E),A=requestAnimationFrame(O)},T=new IntersectionObserver(([s])=>{s.isIntersecting&&t.classList.remove("is-oculto"),!n&&(cancelAnimationFrame(A),A=0,s.isIntersecting&&(q=performance.now(),A=requestAnimationFrame(O)))},{threshold:.12});return T.observe(t),()=>{l=!1,cancelAnimationFrame(A),T.disconnect(),c.disconnect(),t.removeEventListener("pointermove",f),t.removeEventListener("pointerenter",f),t.removeEventListener("pointerleave",f),t.removeEventListener("click",g),t.removeEventListener("animationend",L)}}ne();var B=document.querySelector(".hh"),D=W();if(B&&!D){B.classList.add("hh-rv");let t=new IntersectionObserver(i=>{for(let l of i)l.isIntersecting&&(l.target.classList.add("is-in"),t.unobserve(l.target))},{rootMargin:"0px 0px -12% 0px",threshold:.08});B.querySelectorAll("[data-rv]").forEach(i=>t.observe(i));let n=".hh-sec-t, .hh-cap-t",a=".hh-rot, .hh-cap-kicker, .hh-sec-p, .hh-cap-meta, .hh-cap-cuerpo, .hh-mani-p",o=new Map;B.querySelectorAll(`${n}, ${a}`).forEach(i=>{let l=i.parentElement??B,c=o.get(l)??[];i.style.setProperty("--tx-i",String(c.length)),i.classList.add("hh-tx",i.matches(n)?"is-t":"is-p"),o.set(l,[...c,i])});let u=new IntersectionObserver(i=>{for(let l of i)l.isIntersecting&&(o.get(l.target)?.forEach(c=>c.classList.add("is-in")),u.unobserve(l.target))},{rootMargin:"0px 0px -12% 0px",threshold:0});o.forEach((i,l)=>u.observe(l))}if(B&&!D){let t=[...B.querySelectorAll("[data-cuenta]")],n=t[0]?.closest("ul");if(n){let a=(c,f)=>{c.textContent=String(f).padStart(2,"0")};t.forEach(c=>a(c,0));let o=1600,u=180,i=c=>1-Math.pow(1-c,4),l=new IntersectionObserver(([c])=>{if(!c.isIntersecting)return;l.disconnect();let f=performance.now(),g=t.map(R=>Number(R.dataset.cuenta)||0),L=R=>{let A=!1;t.forEach((q,d)=>{let v=Math.min(1,Math.max(0,(R-f-d*u)/o));a(q,Math.round(g[d]*i(v))),v<1&&(A=!0)}),A&&requestAnimationFrame(L)};requestAnimationFrame(L)},{rootMargin:"0px 0px -12% 0px",threshold:.3});l.observe(n)}}if(!D){let t=new IntersectionObserver(n=>{for(let a of n){let o=a.target;!a.isIntersecting||o.dataset.corriendo||(o.dataset.corriendo="1",o.classList.remove("is-go"),o.getBoundingClientRect(),o.classList.add("is-go"))}},{threshold:.4});document.querySelectorAll(".hh .hv-logo--view").forEach(n=>{t.observe(n),n.addEventListener("animationend",a=>{let o=a.target;a.animationName==="hv-logo-stroke"&&o.matches(".hv-logo-stroke:last-of-type")&&delete n.dataset.corriendo})})}document.querySelectorAll("[data-app]").forEach(t=>new IntersectionObserver(([n])=>t.classList.toggle("is-viendo",n.isIntersecting)).observe(t));document.querySelectorAll(".hh-rayo").forEach(t=>new IntersectionObserver(([n])=>t.classList.toggle("is-viendo",n.isIntersecting)).observe(t));document.querySelectorAll("[data-colmena]").forEach(t=>{let n=JSON.parse(t.querySelector("[data-agentes]")?.textContent||"[]"),a=t.querySelector("[data-ficha]"),o=[...t.querySelectorAll(".hh-col-nodo")],u=[...t.querySelectorAll(".hh-col-puente")],i=d=>Number(d.getAttribute("data-i")),l=d=>String(n[d]?.id),c=(d,v)=>{let S=l(d);u.forEach(E=>E.classList.toggle(v,d>=0&&(E.dataset.a===S||E.dataset.b===S)));let C=d>=0?n[d].connected:[];o.forEach(E=>E.classList.toggle(v,C.includes(n[i(E)].label)))},f=d=>a.querySelector(`[data-f="${d}"]`),g=-1,L=-1,R=0,A=d=>{if(g=g===d?-1:d,o.forEach(C=>C.setAttribute("aria-pressed",String(i(C)===g))),c(g,"is-sel"),t.classList.toggle("is-abierta",g>=0),a.hidden=g<0,g<0)return;let v=n[g];f("rot").textContent=`Agente \xB7 ${v.label}`,f("headline").textContent=v.headline,f("desc").textContent=v.desc.replace(/\.\s+/g,`.
`),f("stat").textContent=v.stat,f("statLabel").textContent=v.statLabel,f("energy").textContent=`${v.energy}%`;let S=f("barra");S.style.width="0",requestAnimationFrame(()=>requestAnimationFrame(()=>{S.style.width=`${v.energy}%`})),f("wa").href=v.wa,f("connected").replaceChildren(...v.connected.map(C=>{let E=document.createElement("button");return E.type="button",E.textContent=C,E.addEventListener("click",()=>{g=-1,A(n.findIndex(O=>O.label===C))}),E}))};o.forEach(d=>{let v=i(d);d.addEventListener("click",()=>A(v)),d.addEventListener("keydown",S=>{(S.key==="Enter"||S.key===" ")&&(S.preventDefault(),A(v))}),d.addEventListener("mouseenter",()=>{L=v,R=performance.now(),c(v,"is-on")}),d.addEventListener("mouseleave",()=>{L=-1,c(-1,"is-on")})}),a.querySelector("[data-cerrar]")?.addEventListener("click",()=>{g=-1,A(-1),o.find(d=>d.getClientRects().length)?.focus({preventScroll:!0})});let q=!matchMedia("(prefers-reduced-motion: reduce)").matches;if(Ee(t,o,()=>performance.now()-R<1400?L:-1,q),q&&t.classList.add("is-lista"),new IntersectionObserver(([d])=>{t.classList.toggle("is-viendo",d.isIntersecting),d.isIntersecting&&d.intersectionRatio>.25&&t.classList.add("is-desplegada")},{threshold:[0,.3]}).observe(t),q&&matchMedia("(hover: hover) and (pointer: fine)").matches){let d=0;t.addEventListener("pointermove",v=>{d||(d=requestAnimationFrame(()=>{d=0;let S=t.getBoundingClientRect(),C=(v.clientX-S.left)/S.width-.5,E=(v.clientY-S.top)/S.height-.5;t.style.setProperty("--ry",`${(C*9).toFixed(2)}deg`),t.style.setProperty("--rx",`${(-E*7).toFixed(2)}deg`)}))}),t.addEventListener("pointerleave",()=>{t.style.removeProperty("--rx"),t.style.removeProperty("--ry")})}});var re=6e3;function Ee(t,n,a,o){let u=t.querySelector(".hh-col-puny");if(!u||z()===0)return;let i=[],l="x",c=null,f=null,g=!1,L=0,R=0,A=0,q=()=>{let T=[...t.querySelectorAll(".hh-colmena-svg")].find(I=>I.getClientRects().length);if(!T)return;l=T.classList.contains("is-alto")?"y":"x",c=T.querySelector(".hh-col-haz");let s=u.getBoundingClientRect(),h=s.left+s.width/2,b=s.top+s.height/2;i=n.filter(I=>T.contains(I)).map(I=>{let F=I.getBoundingClientRect();return{i:Number(I.dataset.i),x:(F.left+F.width/2-h)/s.width,y:(F.top+F.height/2-b)/s.height,d:0}});let y=I=>l==="x"?I.x:I.y,k=Math.min(...i.map(y),0),V=Math.max(...i.map(y),0);i.forEach(I=>{I.d=(y(I)-k)/(V-k)})},d=T=>{let s=Math.max(...i.map(y=>Math.abs(l==="x"?y.y:y.x)),.001),h=(l==="x"?T.y:T.x)/s*.85,b=T.d*2-1;return l==="x"?[b,h]:[h,b]},v=T=>{let s=[...i].sort((b,y)=>Math.abs(b.d-T)-Math.abs(y.d-T)),h=s.filter(b=>Math.abs(b.d-s[0].d)<.02);return h[A%h.length]},S=T=>{let[s,h]=d(v(T)),b=T*2-1;return l==="x"?[b,h]:[s,b]},C=()=>{if(L=0,!f||!g)return;let s=Number(c?.getAnimations()[0]?.currentTime??0)%re/re;s<R&&A++,R<.25&&s>=.25&&f.parpadear(),R=s;let h=i.find(y=>y.i===a()),b=[0,0];h?b=d(h):s<.5?b=S(s/.5):s>=.57&&s<.84&&(b=S(1-(s-.57)/.267)),f.mirar(b),L=requestAnimationFrame(C)},E=()=>{f?.setRunning(g&&!document.hidden),g&&!L&&o&&(L=requestAnimationFrame(C))},O=!1;new IntersectionObserver(([T])=>{g=T.isIntersecting,g&&!O&&(O=!0,import("./parte-IXWTCHTH.js").then(({crearPeekBlob:s})=>{f=s(u,{color:"#7c3aed",eyeColor:"#ffffff",background:"#7c3aed",glow:"#7c3aed",borde:0,textColor:"#ffd1ea",wordmark:"PUNY",font:'"Orbitron", system-ui, sans-serif',energy:.62,aberration:1.1,floor:.3,zoom:1.85,alzarOjos:80,alcance:2.3,quieto:!o}),f&&(t.classList.add("is-puny"),q(),setTimeout(q,2200),new ResizeObserver(q).observe(t),t.querySelectorAll("[data-nucleo]").forEach(h=>h.addEventListener("click",()=>f?.agachar())),E())})),E()}).observe(t),document.addEventListener("visibilitychange",E)}function ie(t,n,a="0px"){let o=t.querySelector("canvas"),u=z();if(!o||u===0)return;let i=null,l=!1,c=!1,f=()=>i?.setRunning(l&&!document.hidden),g=async()=>{if(i||await $())return;i=await(await n())(o,{tier:u,still:D,onReady:()=>t.classList.add("is-live")}),f()};new IntersectionObserver(([L])=>{l=L.isIntersecting,l&&!c&&(c=!0,U(g,{waitForGesture:u<2})),f()},{rootMargin:a}).observe(t),document.addEventListener("visibilitychange",f)}document.querySelectorAll(".hh .hm:not(.hh-mani-hmark)").forEach(t=>ie(t,async()=>(await import("./parte-V6HY3M3W.js")).createHMark,"80px"));document.querySelectorAll(".hh .hive").forEach(t=>ie(t,async()=>(await import("./parte-G6SSVPGR.js")).createHive));document.querySelectorAll("[data-vidrio]").forEach(t=>{let n=z();if(n===0)return;let a=t.parentElement,o=new IntersectionObserver(([u])=>{u.isIntersecting&&(o.disconnect(),U(async()=>{if(await $())return;let[{startEngine:i,loadLogo:l,BUDGETS:c},{HIVRIDO_GLASS:f,HMARK_GLASS_SVG:g}]=await Promise.all([import("./parte-ZABC5VSS.js"),import("./parte-BUTJFNOJ.js")]),L=i(t,{current:{settings:f,loop:!1,speed:1,mode:"form",glassAt:1.3}},()=>a.classList.add("is-vidrio"),c[n]);L&&(L.setLogo(await l(g)),t.addEventListener("click",()=>L.replay()))},{waitForGesture:n<2}))},{rootMargin:"600px 0px"});o.observe(t)});matchMedia("(hover: hover) and (pointer: fine)").matches&&document.querySelectorAll("[data-carril]").forEach(t=>{let n=t.querySelector("ol"),a=[...t.querySelectorAll("[data-carril-paso]")],o=()=>{let u=n.scrollWidth-n.clientWidth>4;for(let i of a){i.hidden=!u;let l=Number(i.dataset.carrilPaso)<0?n.scrollLeft<=4:n.scrollLeft>=n.scrollWidth-n.clientWidth-4;i.toggleAttribute("data-tope",l)}};for(let u of a)u.addEventListener("click",()=>{let i=n.querySelector("li"),l=i?i.getBoundingClientRect().width+parseFloat(getComputedStyle(n).columnGap||"0"):n.clientWidth*.8,c=Math.max(1,Math.floor(n.clientWidth/l));n.scrollBy({left:Number(u.dataset.carrilPaso)*l*c,behavior:D?"auto":"smooth"})});n.addEventListener("scroll",o,{passive:!0}),new ResizeObserver(o).observe(n),o()});document.querySelectorAll("[data-pie]").forEach(t=>oe(t,D));document.addEventListener("click",t=>{t.target.closest?.("[data-arriba]")&&(t.preventDefault(),scrollTo({top:0,behavior:D?"auto":"smooth"}))});document.querySelectorAll("[data-testimonios]").forEach(t=>{let n=new IntersectionObserver(([a])=>{a.isIntersecting&&(n.disconnect(),import("./parte-WL5UQIXO.js").then(({montarTestimonios:o})=>o(t)))},{rootMargin:"600px 0px"});n.observe(t)});document.querySelectorAll("[data-agentes-hero]").forEach(t=>{let n=new IntersectionObserver(([a])=>{if(!a.isIntersecting)return;n.disconnect();let o=z();U(()=>import("./parte-4CQAXB4W.js").then(({montarAgentes:u})=>u(t,{quieto:D,tier:o})),{timeout:800})},{rootMargin:"400px 0px"});n.observe(t)});
