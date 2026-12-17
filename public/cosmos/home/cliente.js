import{a as z,b as V,c as Z,d as j}from"./parte-KX5USHVK.js";var ee=["[data-lumen]","button","[role='button']","a[class*='btn']","a[class*='Btn']","a[class*='cta']","a[class*='boton']",".hh-haz",".hp-haz",".luz-borde"].join(","),se=[[.486,.227,.929],[.655,.545,.98],[.91,.788,.478]],ae=18,le=140,ce=720,ue=4,te=1.3,de=550,me=`#version 300 es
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
}`,he=["uOrigen","uRes","uRadio","uDpr","uTime","uMouse","uBrillo","uPress","uClick","uC1","uC2","uC3","uGanancia"],G=null;function pe(t,o){let i=t.trim();if(!i||(G??=document.createElement("canvas").getContext("2d"),!G))return o;let s="#010203";G.fillStyle=s,G.fillStyle=i;let f=String(G.fillStyle);if(f===s)return o;if(f.startsWith("#")){let c=parseInt(f.slice(1,7),16);return[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]}let r=f.match(/[\d.]+/g);return r&&r.length>=3?[+r[0]/255,+r[1]/255,+r[2]/255]:o}function ve(t){let o=parseFloat(t.getPropertyValue("--lumen-ganancia"));if(o>0)return Math.min(o,1.5);if(t.backgroundImage.includes("gradient"))return .55;let i=t.backgroundColor.match(/[\d.]+/g);if(!i)return 1;let s=i.length>3?+i[3]:1,f=(.2126*+i[0]+.7152*+i[1]+.0722*+i[2])/255;return s>.5&&f>.12?.55:1}function ge(t,o){let i=t.borderTopLeftRadius,s=parseFloat(i)||0;return i.includes("%")?s/100*Math.min(o.width,o.height):s}var U=!1;function ne(){if(U||typeof window>"u")return()=>{};U=!0;let t=z(),o=[],i=new Map,s=null,f=null,r={},c=!1,l=1,p=0,y=0,w=2.3,S=-1e4,R=-1e4;function u(e){let n=(m,A)=>{let M=e.createShader(m);return e.shaderSource(M,A),e.compileShader(M),e.getShaderParameter(M,e.COMPILE_STATUS)?M:(console.error("[lumen]",e.getShaderInfoLog(M)),null)},d=n(e.VERTEX_SHADER,me),L=n(e.FRAGMENT_SHADER,fe);if(!d||!L)return!1;let x=e.createProgram();return e.attachShader(x,d),e.attachShader(x,L),e.linkProgram(x),e.deleteShader(d),e.deleteShader(L),e.getProgramParameter(x,e.LINK_STATUS)?(e.useProgram(x),r=Object.fromEntries(he.map(m=>[m,e.getUniformLocation(x,m)])),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),!0):!1}function g(){if(f||c)return!!f;let e=document.createElement("canvas");e.setAttribute("aria-hidden","true"),e.className="lumen-capa";let n=CSS.supports("mix-blend-mode","plus-lighter")?"plus-lighter":"screen";e.style.cssText=`position:fixed;left:0;top:0;pointer-events:none;z-index:2147483000;mix-blend-mode:${n};display:none`;let d=e.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,powerPreference:"low-power"});return!d||!u(d)?(c=!0,!1):(e.addEventListener("webglcontextlost",L=>{L.preventDefault(),f=null}),e.addEventListener("webglcontextrestored",()=>{u(d)?f=d:c=!0}),document.body.appendChild(e),s=e,f=d,!0)}let a=6;function h(e){let n=1/0,d=1/0,L=-1/0,x=-1/0;for(let T of e)n=Math.min(n,T.left),d=Math.min(d,T.top),L=Math.max(L,T.right),x=Math.max(x,T.bottom);n=Math.max(0,Math.floor(n-a)),d=Math.max(0,Math.floor(d-a)),L=Math.min(innerWidth,Math.ceil(L+a)),x=Math.min(innerHeight,Math.ceil(x+a)),l=Math.min(window.devicePixelRatio||1,2);let m=s,A=Math.ceil((L-n)*l/32)*32,M=Math.ceil((x-d)*l/32)*32;return(m.width<A||m.height<M||m.width>A*2||m.height>M*2)&&(m.width=Math.max(A,32),m.height=Math.max(M,32),m.style.width=`${m.width/l}px`,m.style.height=`${m.height/l}px`),m.style.transform=`translate(${n}px, ${d}px)`,{l:n,t:d}}function v(e){let n=e?.closest?.(ee);if(!n||n.closest("[data-lumen='off']")||n.matches(":disabled, [aria-disabled='true']"))return null;let d=n.getBoundingClientRect();return d.height<ae||d.height>le||d.width>ce?null:n}function C(e,n,d){if(o.some(M=>M.el===e&&M.activo)||!g())return;let L=e.getBoundingClientRect(),x=getComputedStyle(e),m={el:e,fx:n===null?.5:(n-L.left)/L.width,fy:d===null?.5:(d-L.top)/L.height,inicio:performance.now(),edad:0,brillo:0,activo:!0,colores:[1,2,3].map(M=>pe(x.getPropertyValue(`--lumen-${M}`),se[M-1])),radio:ge(x,L),ganancia:ve(x)},A=o.findIndex(M=>M.el===e);A>=0&&o.splice(A,1),o.push(m),o.length>ue&&o.shift(),p||(s.style.display="block",y=performance.now(),p=requestAnimationFrame(I))}function E(e){for(let n of o)(!e||n.el===e)&&(n.activo=!1)}function b(e){let n=i.get(e);n&&clearTimeout(n),i.set(e,0),e.classList.add("lumen-pulso")}function q(){i.forEach((e,n)=>{e||i.set(n,setTimeout(()=>{n.classList.remove("lumen-pulso"),i.delete(n)},de))})}function I(e){let n=Math.min(Math.max(0,(e-y)/1e3),.25);y=e,t||(w+=n*1.6);let d=f;(!d||!s)&&(o.length=0);let L=new Map;for(let x=o.length-1;x>=0;x--){let m=o[x];m.edad=Math.max(0,(e-m.inicio)/1e3);let A=m.activo||m.edad<.3?1:0,M=A>m.brillo?.06:.3;m.brillo+=(A-m.brillo)*(1-Math.exp(-n/M));let T=m.el.isConnected?m.el.getBoundingClientRect():null,_=T?T.left+T.width/2:0,W=T?T.top+T.height/2:0,ie=T&&_>=0&&W>=0&&_<innerWidth&&W<innerHeight&&!m.el.contains(document.elementFromPoint(_,W));if(!T||!T.width||ie||!m.activo&&m.edad>te&&m.brillo<.02){o.splice(x,1);continue}L.set(m,T)}if(d&&s&&L.size){let{l:x,t:m}=h([...L.values()]);d.viewport(0,0,s.width,s.height),d.clearColor(0,0,0,0),d.clear(d.COLOR_BUFFER_BIT),L.forEach((A,M)=>P(d,M,A,x,m))}o.length?p=requestAnimationFrame(I):(p=0,s&&(s.style.display="none"))}function P(e,n,d,L,x){let m=d.width*l,A=d.height*l,M=(d.left-L)*l,T=s.height-(d.bottom-x)*l;e.viewport(Math.floor(M),Math.floor(T),Math.ceil(m)+1,Math.ceil(A)+1),e.uniform2f(r.uOrigen,M,T),e.uniform2f(r.uRes,m,A),e.uniform1f(r.uRadio,n.radio*l),e.uniform1f(r.uDpr,l),e.uniform1f(r.uTime,w),e.uniform2f(r.uMouse,(S-d.left)*l,(d.bottom-R)*l),e.uniform1f(r.uBrillo,n.brillo*n.ganancia),e.uniform1f(r.uGanancia,n.ganancia),e.uniform1f(r.uPress,n.activo?1:0),e.uniform3f(r.uClick,n.fx*m,(1-n.fy)*A,t||n.edad>te?-1:n.edad),e.uniform3f(r.uC1,...n.colores[0]),e.uniform3f(r.uC2,...n.colores[1]),e.uniform3f(r.uC3,...n.colores[2]),e.drawArrays(e.TRIANGLES,0,3)}let k=new Set,D=e=>{if(e.pointerType==="touch")return;let n=v(e.target);n&&C(n,e.clientX,e.clientY)},H=e=>{if(e.pointerType==="touch")return;let n=e.target?.closest?.(ee);n&&!n.contains(e.relatedTarget)&&E(n)},F=e=>{if(e.button!==0)return;S=e.clientX,R=e.clientY;let n=v(e.target);n&&(b(n),e.pointerType==="touch"&&(k.add(n),C(n,e.clientX,e.clientY)))},N=()=>{q(),k.forEach(e=>E(e)),k.clear()},$=e=>{S=e.clientX,R=e.clientY},X=e=>{let n=v(e.target);n?.matches(":focus-visible")&&C(n,null,null)},Y=e=>{let n=v(e.target);n&&!n.matches(":hover")&&E(n)},K=e=>{if(e.repeat||e.key!=="Enter"&&e.key!==" ")return;let n=v(document.activeElement);n&&b(n)},J=e=>{(e.key==="Enter"||e.key===" ")&&q()},Q=()=>{E(),q()};return document.addEventListener("pointerover",D,{passive:!0}),document.addEventListener("pointerout",H,{passive:!0}),document.addEventListener("pointerdown",F,{passive:!0}),document.addEventListener("pointermove",$,{passive:!0}),document.addEventListener("pointerup",N,{passive:!0}),document.addEventListener("pointercancel",N,{passive:!0}),document.addEventListener("focusin",X),document.addEventListener("focusout",Y),document.addEventListener("keydown",K),document.addEventListener("keyup",J),window.addEventListener("blur",Q),()=>{U=!1,cancelAnimationFrame(p),document.removeEventListener("pointerover",D),document.removeEventListener("pointerout",H),document.removeEventListener("pointerdown",F),document.removeEventListener("pointermove",$),document.removeEventListener("pointerup",N),document.removeEventListener("pointercancel",N),document.removeEventListener("focusin",X),document.removeEventListener("focusout",Y),document.removeEventListener("keydown",K),document.removeEventListener("keyup",J),window.removeEventListener("blur",Q),i.forEach((e,n)=>{e&&clearTimeout(e),n.classList.remove("lumen-pulso")}),f?.getExtension("WEBGL_lose_context")?.loseContext(),s?.remove()}}ne();var B=document.querySelector(".hh"),O=z();if(B&&!O){B.classList.add("hh-rv");let t=new IntersectionObserver(r=>{for(let c of r)c.isIntersecting&&(c.target.classList.add("is-in"),t.unobserve(c.target))},{rootMargin:"0px 0px -12% 0px",threshold:.08});B.querySelectorAll("[data-rv]").forEach(r=>t.observe(r));let o=".hh-sec-t, .hh-cap-t",i=".hh-rot, .hh-cap-kicker, .hh-sec-p, .hh-cap-meta, .hh-cap-cuerpo, .hh-mani-p",s=new Map;B.querySelectorAll(`${o}, ${i}`).forEach(r=>{let c=r.parentElement??B,l=s.get(c)??[];r.style.setProperty("--tx-i",String(l.length)),r.classList.add("hh-tx",r.matches(o)?"is-t":"is-p"),s.set(c,[...l,r])});let f=new IntersectionObserver(r=>{for(let c of r)c.isIntersecting&&(s.get(c.target)?.forEach(l=>l.classList.add("is-in")),f.unobserve(c.target))},{rootMargin:"0px 0px -12% 0px",threshold:0});s.forEach((r,c)=>f.observe(c))}if(B&&!O){let t=[...B.querySelectorAll("[data-cuenta]")],o=t[0]?.closest("ul");if(o){let i=(l,p)=>{l.textContent=String(p).padStart(2,"0")};t.forEach(l=>i(l,0));let s=1600,f=180,r=l=>1-Math.pow(1-l,4),c=new IntersectionObserver(([l])=>{if(!l.isIntersecting)return;c.disconnect();let p=performance.now(),y=t.map(S=>Number(S.dataset.cuenta)||0),w=S=>{let R=!1;t.forEach((u,g)=>{let a=Math.min(1,Math.max(0,(S-p-g*f)/s));i(u,Math.round(y[g]*r(a))),a<1&&(R=!0)}),R&&requestAnimationFrame(w)};requestAnimationFrame(w)},{rootMargin:"0px 0px -12% 0px",threshold:.3});c.observe(o)}}if(!O){let t=new IntersectionObserver(o=>{for(let i of o){let s=i.target;!i.isIntersecting||s.dataset.corriendo||(s.dataset.corriendo="1",s.classList.remove("is-go"),s.getBoundingClientRect(),s.classList.add("is-go"))}},{threshold:.4});document.querySelectorAll(".hh .hv-logo--view").forEach(o=>{t.observe(o),o.addEventListener("animationend",i=>{let s=i.target;i.animationName==="hv-logo-stroke"&&s.matches(".hv-logo-stroke:last-of-type")&&delete o.dataset.corriendo})})}document.querySelectorAll("[data-app]").forEach(t=>new IntersectionObserver(([o])=>t.classList.toggle("is-viendo",o.isIntersecting)).observe(t));document.querySelectorAll(".hh-rayo").forEach(t=>new IntersectionObserver(([o])=>t.classList.toggle("is-viendo",o.isIntersecting)).observe(t));document.querySelectorAll("[data-colmena]").forEach(t=>{let o=JSON.parse(t.querySelector("[data-agentes]")?.textContent||"[]"),i=t.querySelector("[data-ficha]"),s=[...t.querySelectorAll(".hh-col-nodo")],f=[...t.querySelectorAll(".hh-col-puente")],r=u=>Number(u.getAttribute("data-i")),c=u=>String(o[u]?.id),l=(u,g)=>{let a=c(u);f.forEach(v=>v.classList.toggle(g,u>=0&&(v.dataset.a===a||v.dataset.b===a)));let h=u>=0?o[u].connected:[];s.forEach(v=>v.classList.toggle(g,h.includes(o[r(v)].label)))},p=u=>i.querySelector(`[data-f="${u}"]`),y=-1,w=-1,S=u=>{if(y=y===u?-1:u,s.forEach(h=>h.setAttribute("aria-pressed",String(r(h)===y))),l(y,"is-sel"),t.classList.toggle("is-abierta",y>=0),i.hidden=y<0,y<0)return;let g=o[y];p("rot").textContent=`Agente \xB7 ${g.label}`,p("headline").textContent=g.headline,p("desc").textContent=g.desc.replace(/\.\s+/g,`.
`),p("stat").textContent=g.stat,p("statLabel").textContent=g.statLabel,p("energy").textContent=`${g.energy}%`;let a=p("barra");a.style.width="0",requestAnimationFrame(()=>requestAnimationFrame(()=>{a.style.width=`${g.energy}%`})),p("wa").href=g.wa,p("connected").replaceChildren(...g.connected.map(h=>{let v=document.createElement("button");return v.type="button",v.textContent=h,v.addEventListener("click",()=>{y=-1,S(o.findIndex(C=>C.label===h))}),v}))};s.forEach(u=>{let g=r(u);u.addEventListener("click",()=>S(g)),u.addEventListener("keydown",a=>{(a.key==="Enter"||a.key===" ")&&(a.preventDefault(),S(g))}),u.addEventListener("mouseenter",()=>{w=g,l(g,"is-on")}),u.addEventListener("mouseleave",()=>{w=-1,l(-1,"is-on")})}),i.querySelector("[data-cerrar]")?.addEventListener("click",()=>{y=-1,S(-1),s.find(u=>u.getClientRects().length)?.focus({preventScroll:!0})});let R=!matchMedia("(prefers-reduced-motion: reduce)").matches;if(be(t,s,()=>w,R),R&&t.classList.add("is-lista"),new IntersectionObserver(([u])=>{t.classList.toggle("is-viendo",u.isIntersecting),u.isIntersecting&&u.intersectionRatio>.25&&t.classList.add("is-desplegada")},{threshold:[0,.3]}).observe(t),R&&matchMedia("(hover: hover) and (pointer: fine)").matches){let u=0;t.addEventListener("pointermove",g=>{u||(u=requestAnimationFrame(()=>{u=0;let a=t.getBoundingClientRect(),h=(g.clientX-a.left)/a.width-.5,v=(g.clientY-a.top)/a.height-.5;t.style.setProperty("--ry",`${(h*9).toFixed(2)}deg`),t.style.setProperty("--rx",`${(-v*7).toFixed(2)}deg`)}))}),t.addEventListener("pointerleave",()=>{t.style.removeProperty("--rx"),t.style.removeProperty("--ry")})}});var oe=6e3;function be(t,o,i,s){let f=t.querySelector(".hh-col-puny");if(!f||V()===0)return;let r=[],c="x",l=null,p=null,y=!1,w=0,S=0,R=0,u=()=>{let E=[...t.querySelectorAll(".hh-colmena-svg")].find(H=>H.getClientRects().length);if(!E)return;c=E.classList.contains("is-alto")?"y":"x",l=E.querySelector(".hh-col-haz");let b=f.getBoundingClientRect(),q=b.left+b.width/2,I=b.top+b.height/2;r=o.filter(H=>E.contains(H)).map(H=>{let F=H.getBoundingClientRect();return{i:Number(H.dataset.i),x:(F.left+F.width/2-q)/b.width,y:(F.top+F.height/2-I)/b.height,d:0}});let P=H=>c==="x"?H.x:H.y,k=Math.min(...r.map(P),0),D=Math.max(...r.map(P),0);r.forEach(H=>{H.d=(P(H)-k)/(D-k)})},g=E=>{let b=E.x/1.4,q=E.y/1.2;return[b/Math.sqrt(1+b*b),q/Math.sqrt(1+q*q)]},a=E=>{let b=[...r].sort((I,P)=>Math.abs(I.d-E)-Math.abs(P.d-E)),q=b.filter(I=>Math.abs(I.d-b[0].d)<.02);return q[R%q.length]},h=()=>{if(w=0,!p||!y)return;let b=Number(l?.getAnimations()[0]?.currentTime??0)%oe/oe;b<S&&R++,S<.25&&b>=.25&&p.parpadear(),S=b;let q=i(),I=r.find(k=>k.i===q),P=null;I?P=g(I):b>=.2&&b<.3?P=[0,-.75]:b<.5?P=g(a(Math.min(1,b/.5+.06))):b>=.57&&b<.84&&(P=g(a(1-(b-.57)/.267))),p.mirar(P),w=requestAnimationFrame(h)},v=()=>{p?.setRunning(y&&!document.hidden),y&&!w&&s&&(w=requestAnimationFrame(h))},C=!1;new IntersectionObserver(([E])=>{y=E.isIntersecting,y&&!C&&(C=!0,import("./parte-CKWXI7PP.js").then(({crearPeekBlob:b})=>{p=b(f,{color:"#a855f7",eyeColor:"#ffffff",background:"#3b0f7a",glow:"#6d28d9",textColor:"#ffd1ea",wordmark:"PUNY",font:'"Orbitron", system-ui, sans-serif',energy:.62,aberration:1.1,floor:.3,zoom:1.85,alzarOjos:80,alcance:1.5,quieto:!s}),p&&(t.classList.add("is-puny"),u(),setTimeout(u,2200),new ResizeObserver(u).observe(t),t.querySelectorAll("[data-nucleo]").forEach(q=>q.addEventListener("click",()=>p?.agachar())),v())})),v()}).observe(t),document.addEventListener("visibilitychange",v)}function re(t,o,i="0px"){let s=t.querySelector("canvas"),f=V();if(!s||f===0)return;let r=null,c=!1,l=!1,p=()=>r?.setRunning(c&&!document.hidden),y=async()=>{if(r||await Z())return;r=await(await o())(s,{tier:f,still:O,onReady:()=>t.classList.add("is-live")}),p()};new IntersectionObserver(([w])=>{c=w.isIntersecting,c&&!l&&(l=!0,j(y,{waitForGesture:f<2})),p()},{rootMargin:i}).observe(t),document.addEventListener("visibilitychange",p)}document.querySelectorAll(".hh .hm").forEach(t=>re(t,async()=>(await import("./parte-5C3N5LP7.js")).createHMark,"80px"));document.querySelectorAll(".hh .hive").forEach(t=>re(t,async()=>(await import("./parte-VY65JVDZ.js")).createHive));matchMedia("(hover: hover) and (pointer: fine)").matches&&document.querySelectorAll("[data-carril]").forEach(t=>{let o=t.querySelector("ol"),i=[...t.querySelectorAll("[data-carril-paso]")],s=()=>{let f=o.scrollWidth-o.clientWidth>4;for(let r of i){r.hidden=!f;let c=Number(r.dataset.carrilPaso)<0?o.scrollLeft<=4:o.scrollLeft>=o.scrollWidth-o.clientWidth-4;r.toggleAttribute("data-tope",c)}};for(let f of i)f.addEventListener("click",()=>{let r=o.querySelector("li"),c=r?r.getBoundingClientRect().width+parseFloat(getComputedStyle(o).columnGap||"0"):o.clientWidth*.8,l=Math.max(1,Math.floor(o.clientWidth/c));o.scrollBy({left:Number(f.dataset.carrilPaso)*c*l,behavior:O?"auto":"smooth"})});o.addEventListener("scroll",s,{passive:!0}),new ResizeObserver(s).observe(o),s()});document.querySelectorAll("[data-pie]").forEach(t=>{let o=[...t.querySelectorAll(".hh-pie-l")];if(!o.length)return;let i={u:.5,x:0,y:0,dentro:!1},s=(a,h,v,C)=>{t.style.setProperty("--pb",a.toFixed(2)+"%"),t.style.setProperty("--ppx",h.toFixed(1)+"px"),t.style.setProperty("--ppy",v.toFixed(1)+"px"),t.style.setProperty("--pg",C.toFixed(3))},f=()=>{t.style.setProperty("--pie-w",t.offsetWidth+"px"),t.style.setProperty("--pie-h",t.offsetHeight+"px"),o.forEach((a,h)=>{let v=0,C=0,E=a;for(;E&&E!==t;)v+=E.offsetLeft,C+=E.offsetTop,E=E.offsetParent;a.style.setProperty("--lx",v+"px"),a.style.setProperty("--ly",C+"px"),h===0&&(t.style.setProperty("--pie-top",C+"px"),t.style.setProperty("--pie-bot",C+a.offsetHeight*.92+"px"))})};f(),new ResizeObserver(f).observe(t),document.fonts?.ready.then(f);let r=a=>{let h=t.getBoundingClientRect();i.x=a.clientX-h.left,i.y=a.clientY-h.top,i.u=h.width?i.x/h.width:.5,i.dentro=a.type!=="pointerleave",O&&s(58,i.x,i.y,i.dentro?1:0)};t.addEventListener("pointermove",r,{passive:!0}),t.addEventListener("pointerenter",r,{passive:!0}),t.addEventListener("pointerleave",r,{passive:!0}),t.addEventListener("click",a=>{let h=a.target.closest?.(".hh-pie-l");!h||O||(h.classList.remove("is-salto"),h.offsetWidth,h.classList.add("is-salto"))}),t.addEventListener("animationend",a=>a.target.classList?.remove("is-salto")),O||t.classList.add("is-oculto");let c=(a,h,v,C)=>h+(a-h)*Math.pow(1-v,C*60),l=0,p=0,y=performance.now()/1e3,w=58,S=0,R=0,u=0,g=a=>{let h=Math.min(.1,Math.max(0,(a-p)/1e3));p=a,y+=h;let v=58+9*(.7*Math.sin(y*.21)+.3*Math.sin(y*.077+1.3)),C=i.dentro?(30+52*Math.min(1,Math.max(0,i.u)))*.75+v*.25:v;w=c(w,C,.035,h),S=c(S,i.x,.16,h),R=c(R,i.y,.16,h),u=c(u,i.dentro?1:0,.06,h),s(w,S,R,u),l=requestAnimationFrame(g)};new IntersectionObserver(([a])=>{a.isIntersecting&&t.classList.remove("is-oculto"),!O&&(cancelAnimationFrame(l),l=0,a.isIntersecting&&(p=performance.now(),l=requestAnimationFrame(g)))},{threshold:.12}).observe(t)});document.addEventListener("click",t=>{t.target.closest?.("[data-arriba]")&&(t.preventDefault(),scrollTo({top:0,behavior:O?"auto":"smooth"}))});
