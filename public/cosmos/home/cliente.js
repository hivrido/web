import{a as I,b as J,c as Q,d as Z}from"./parte-KX5USHVK.js";var j=["[data-lumen]","button","[role='button']","a[class*='btn']","a[class*='Btn']","a[class*='cta']","a[class*='boton']",".hh-haz",".hp-haz",".luz-borde"].join(","),ie=[[.486,.227,.929],[.655,.545,.98],[.91,.788,.478]],ae=18,se=140,le=720,ce=4,ee=1.3,ue=550,de=`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,me=`#version 300 es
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
}`,fe=["uOrigen","uRes","uRadio","uDpr","uTime","uMouse","uBrillo","uPress","uClick","uC1","uC2","uC3","uGanancia"],P=null;function he(t,o){let i=t.trim();if(!i||(P??=document.createElement("canvas").getContext("2d"),!P))return o;let a="#010203";P.fillStyle=a,P.fillStyle=i;let h=String(P.fillStyle);if(h===a)return o;if(h.startsWith("#")){let u=parseInt(h.slice(1,7),16);return[(u>>16&255)/255,(u>>8&255)/255,(u&255)/255]}let r=h.match(/[\d.]+/g);return r&&r.length>=3?[+r[0]/255,+r[1]/255,+r[2]/255]:o}function pe(t){let o=parseFloat(t.getPropertyValue("--lumen-ganancia"));if(o>0)return Math.min(o,1.5);if(t.backgroundImage.includes("gradient"))return .55;let i=t.backgroundColor.match(/[\d.]+/g);if(!i)return 1;let a=i.length>3?+i[3]:1,h=(.2126*+i[0]+.7152*+i[1]+.0722*+i[2])/255;return a>.5&&h>.12?.55:1}function ve(t,o){let i=t.borderTopLeftRadius,a=parseFloat(i)||0;return i.includes("%")?a/100*Math.min(o.width,o.height):a}var B=!1;function te(){if(B||typeof window>"u")return()=>{};B=!0;let t=I(),o=[],i=new Map,a=null,h=null,r={},u=!1,s=1,v=0,y=0,M=2.3,T=-1e4,l=-1e4;function p(e){let n=(m,S)=>{let b=e.createShader(m);return e.shaderSource(b,S),e.compileShader(b),e.getShaderParameter(b,e.COMPILE_STATUS)?b:(console.error("[lumen]",e.getShaderInfoLog(b)),null)},d=n(e.VERTEX_SHADER,de),E=n(e.FRAGMENT_SHADER,me);if(!d||!E)return!1;let g=e.createProgram();return e.attachShader(g,d),e.attachShader(g,E),e.linkProgram(g),e.deleteShader(d),e.deleteShader(E),e.getProgramParameter(g,e.LINK_STATUS)?(e.useProgram(g),r=Object.fromEntries(fe.map(m=>[m,e.getUniformLocation(g,m)])),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),!0):!1}function x(){if(h||u)return!!h;let e=document.createElement("canvas");e.setAttribute("aria-hidden","true"),e.className="lumen-capa";let n=CSS.supports("mix-blend-mode","plus-lighter")?"plus-lighter":"screen";e.style.cssText=`position:fixed;left:0;top:0;pointer-events:none;z-index:2147483000;mix-blend-mode:${n};display:none`;let d=e.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,powerPreference:"low-power"});return!d||!p(d)?(u=!0,!1):(e.addEventListener("webglcontextlost",E=>{E.preventDefault(),h=null}),e.addEventListener("webglcontextrestored",()=>{p(d)?h=d:u=!0}),document.body.appendChild(e),a=e,h=d,!0)}let c=6;function f(e){let n=1/0,d=1/0,E=-1/0,g=-1/0;for(let L of e)n=Math.min(n,L.left),d=Math.min(d,L.top),E=Math.max(E,L.right),g=Math.max(g,L.bottom);n=Math.max(0,Math.floor(n-c)),d=Math.max(0,Math.floor(d-c)),E=Math.min(innerWidth,Math.ceil(E+c)),g=Math.min(innerHeight,Math.ceil(g+c)),s=Math.min(window.devicePixelRatio||1,2);let m=a,S=Math.ceil((E-n)*s/32)*32,b=Math.ceil((g-d)*s/32)*32;return(m.width<S||m.height<b||m.width>S*2||m.height>b*2)&&(m.width=Math.max(S,32),m.height=Math.max(b,32),m.style.width=`${m.width/s}px`,m.style.height=`${m.height/s}px`),m.style.transform=`translate(${n}px, ${d}px)`,{l:n,t:d}}function w(e){let n=e?.closest?.(j);if(!n||n.closest("[data-lumen='off']")||n.matches(":disabled, [aria-disabled='true']"))return null;let d=n.getBoundingClientRect();return d.height<ae||d.height>se||d.width>le?null:n}function C(e,n,d){if(o.some(b=>b.el===e&&b.activo)||!x())return;let E=e.getBoundingClientRect(),g=getComputedStyle(e),m={el:e,fx:n===null?.5:(n-E.left)/E.width,fy:d===null?.5:(d-E.top)/E.height,inicio:performance.now(),edad:0,brillo:0,activo:!0,colores:[1,2,3].map(b=>he(g.getPropertyValue(`--lumen-${b}`),ie[b-1])),radio:ve(g,E),ganancia:pe(g)},S=o.findIndex(b=>b.el===e);S>=0&&o.splice(S,1),o.push(m),o.length>ce&&o.shift(),v||(a.style.display="block",y=performance.now(),v=requestAnimationFrame(N))}function R(e){for(let n of o)(!e||n.el===e)&&(n.activo=!1)}function G(e){let n=i.get(e);n&&clearTimeout(n),i.set(e,0),e.classList.add("lumen-pulso")}function O(){i.forEach((e,n)=>{e||i.set(n,setTimeout(()=>{n.classList.remove("lumen-pulso"),i.delete(n)},ue))})}function N(e){let n=Math.min(Math.max(0,(e-y)/1e3),.25);y=e,t||(M+=n*1.6);let d=h;(!d||!a)&&(o.length=0);let E=new Map;for(let g=o.length-1;g>=0;g--){let m=o[g];m.edad=Math.max(0,(e-m.inicio)/1e3);let S=m.activo||m.edad<.3?1:0,b=S>m.brillo?.06:.3;m.brillo+=(S-m.brillo)*(1-Math.exp(-n/b));let L=m.el.isConnected?m.el.getBoundingClientRect():null,F=L?L.left+L.width/2:0,D=L?L.top+L.height/2:0,re=L&&F>=0&&D>=0&&F<innerWidth&&D<innerHeight&&!m.el.contains(document.elementFromPoint(F,D));if(!L||!L.width||re||!m.activo&&m.edad>ee&&m.brillo<.02){o.splice(g,1);continue}E.set(m,L)}if(d&&a&&E.size){let{l:g,t:m}=f([...E.values()]);d.viewport(0,0,a.width,a.height),d.clearColor(0,0,0,0),d.clear(d.COLOR_BUFFER_BIT),E.forEach((S,b)=>oe(d,b,S,g,m))}o.length?v=requestAnimationFrame(N):(v=0,a&&(a.style.display="none"))}function oe(e,n,d,E,g){let m=d.width*s,S=d.height*s,b=(d.left-E)*s,L=a.height-(d.bottom-g)*s;e.viewport(Math.floor(b),Math.floor(L),Math.ceil(m)+1,Math.ceil(S)+1),e.uniform2f(r.uOrigen,b,L),e.uniform2f(r.uRes,m,S),e.uniform1f(r.uRadio,n.radio*s),e.uniform1f(r.uDpr,s),e.uniform1f(r.uTime,M),e.uniform2f(r.uMouse,(T-d.left)*s,(d.bottom-l)*s),e.uniform1f(r.uBrillo,n.brillo*n.ganancia),e.uniform1f(r.uGanancia,n.ganancia),e.uniform1f(r.uPress,n.activo?1:0),e.uniform3f(r.uClick,n.fx*m,(1-n.fy)*S,t||n.edad>ee?-1:n.edad),e.uniform3f(r.uC1,...n.colores[0]),e.uniform3f(r.uC2,...n.colores[1]),e.uniform3f(r.uC3,...n.colores[2]),e.drawArrays(e.TRIANGLES,0,3)}let k=new Set,_=e=>{if(e.pointerType==="touch")return;let n=w(e.target);n&&C(n,e.clientX,e.clientY)},z=e=>{if(e.pointerType==="touch")return;let n=e.target?.closest?.(j);n&&!n.contains(e.relatedTarget)&&R(n)},W=e=>{if(e.button!==0)return;T=e.clientX,l=e.clientY;let n=w(e.target);n&&(G(n),e.pointerType==="touch"&&(k.add(n),C(n,e.clientX,e.clientY)))},q=()=>{O(),k.forEach(e=>R(e)),k.clear()},$=e=>{T=e.clientX,l=e.clientY},U=e=>{let n=w(e.target);n?.matches(":focus-visible")&&C(n,null,null)},V=e=>{let n=w(e.target);n&&!n.matches(":hover")&&R(n)},X=e=>{if(e.repeat||e.key!=="Enter"&&e.key!==" ")return;let n=w(document.activeElement);n&&G(n)},Y=e=>{(e.key==="Enter"||e.key===" ")&&O()},K=()=>{R(),O()};return document.addEventListener("pointerover",_,{passive:!0}),document.addEventListener("pointerout",z,{passive:!0}),document.addEventListener("pointerdown",W,{passive:!0}),document.addEventListener("pointermove",$,{passive:!0}),document.addEventListener("pointerup",q,{passive:!0}),document.addEventListener("pointercancel",q,{passive:!0}),document.addEventListener("focusin",U),document.addEventListener("focusout",V),document.addEventListener("keydown",X),document.addEventListener("keyup",Y),window.addEventListener("blur",K),()=>{B=!1,cancelAnimationFrame(v),document.removeEventListener("pointerover",_),document.removeEventListener("pointerout",z),document.removeEventListener("pointerdown",W),document.removeEventListener("pointermove",$),document.removeEventListener("pointerup",q),document.removeEventListener("pointercancel",q),document.removeEventListener("focusin",U),document.removeEventListener("focusout",V),document.removeEventListener("keydown",X),document.removeEventListener("keyup",Y),window.removeEventListener("blur",K),i.forEach((e,n)=>{e&&clearTimeout(e),n.classList.remove("lumen-pulso")}),h?.getExtension("WEBGL_lose_context")?.loseContext(),a?.remove()}}te();var H=document.querySelector(".hh"),A=I();if(H&&!A){H.classList.add("hh-rv");let t=new IntersectionObserver(r=>{for(let u of r)u.isIntersecting&&(u.target.classList.add("is-in"),t.unobserve(u.target))},{rootMargin:"0px 0px -12% 0px",threshold:.08});H.querySelectorAll("[data-rv]").forEach(r=>t.observe(r));let o=".hh-sec-t, .hh-cap-t",i=".hh-rot, .hh-cap-kicker, .hh-sec-p, .hh-cap-meta, .hh-cap-cuerpo, .hh-mani-p",a=new Map;H.querySelectorAll(`${o}, ${i}`).forEach(r=>{let u=r.parentElement??H,s=a.get(u)??[];r.style.setProperty("--tx-i",String(s.length)),r.classList.add("hh-tx",r.matches(o)?"is-t":"is-p"),a.set(u,[...s,r])});let h=new IntersectionObserver(r=>{for(let u of r)u.isIntersecting&&(a.get(u.target)?.forEach(s=>s.classList.add("is-in")),h.unobserve(u.target))},{rootMargin:"0px 0px -12% 0px",threshold:0});a.forEach((r,u)=>h.observe(u))}if(H&&!A){let t=[...H.querySelectorAll("[data-cuenta]")],o=t[0]?.closest("ul");if(o){let i=(s,v)=>{s.textContent=String(v).padStart(2,"0")};t.forEach(s=>i(s,0));let a=1600,h=180,r=s=>1-Math.pow(1-s,4),u=new IntersectionObserver(([s])=>{if(!s.isIntersecting)return;u.disconnect();let v=performance.now(),y=t.map(T=>Number(T.dataset.cuenta)||0),M=T=>{let l=!1;t.forEach((p,x)=>{let c=Math.min(1,Math.max(0,(T-v-x*h)/a));i(p,Math.round(y[x]*r(c))),c<1&&(l=!0)}),l&&requestAnimationFrame(M)};requestAnimationFrame(M)},{rootMargin:"0px 0px -12% 0px",threshold:.3});u.observe(o)}}if(!A){let t=new IntersectionObserver(o=>{for(let i of o){let a=i.target;!i.isIntersecting||a.dataset.corriendo||(a.dataset.corriendo="1",a.classList.remove("is-go"),a.getBoundingClientRect(),a.classList.add("is-go"))}},{threshold:.4});document.querySelectorAll(".hh .hv-logo--view").forEach(o=>{t.observe(o),o.addEventListener("animationend",i=>{let a=i.target;i.animationName==="hv-logo-stroke"&&a.matches(".hv-logo-stroke:last-of-type")&&delete o.dataset.corriendo})})}document.querySelectorAll("[data-app]").forEach(t=>new IntersectionObserver(([o])=>t.classList.toggle("is-viendo",o.isIntersecting)).observe(t));document.querySelectorAll(".hh-rayo").forEach(t=>new IntersectionObserver(([o])=>t.classList.toggle("is-viendo",o.isIntersecting)).observe(t));document.querySelectorAll("[data-colmena]").forEach(t=>{let o=JSON.parse(t.querySelector("[data-agentes]")?.textContent||"[]"),i=t.querySelector("[data-ficha]"),a=[...t.querySelectorAll(".hh-col-nodo")],h=[...t.querySelectorAll(".hh-col-puente")],r=l=>Number(l.getAttribute("data-i")),u=l=>String(o[l]?.id),s=(l,p)=>{let x=u(l);h.forEach(f=>f.classList.toggle(p,l>=0&&(f.dataset.a===x||f.dataset.b===x)));let c=l>=0?o[l].connected:[];a.forEach(f=>f.classList.toggle(p,c.includes(o[r(f)].label)))},v=l=>i.querySelector(`[data-f="${l}"]`),y=-1,M=l=>{if(y=y===l?-1:l,a.forEach(c=>c.setAttribute("aria-pressed",String(r(c)===y))),s(y,"is-sel"),t.classList.toggle("is-abierta",y>=0),i.hidden=y<0,y<0)return;let p=o[y];v("rot").textContent=`Agente \xB7 ${p.label}`,v("headline").textContent=p.headline,v("desc").textContent=p.desc.replace(/\.\s+/g,`.
`),v("stat").textContent=p.stat,v("statLabel").textContent=p.statLabel,v("energy").textContent=`${p.energy}%`;let x=v("barra");x.style.width="0",requestAnimationFrame(()=>requestAnimationFrame(()=>{x.style.width=`${p.energy}%`})),v("wa").href=p.wa,v("connected").replaceChildren(...p.connected.map(c=>{let f=document.createElement("button");return f.type="button",f.textContent=c,f.addEventListener("click",()=>{y=-1,M(o.findIndex(w=>w.label===c))}),f}))};a.forEach(l=>{let p=r(l);l.addEventListener("click",()=>M(p)),l.addEventListener("keydown",x=>{(x.key==="Enter"||x.key===" ")&&(x.preventDefault(),M(p))}),l.addEventListener("mouseenter",()=>s(p,"is-on")),l.addEventListener("mouseleave",()=>s(-1,"is-on"))}),i.querySelector("[data-cerrar]")?.addEventListener("click",()=>{y=-1,M(-1),a.find(l=>l.getClientRects().length)?.focus({preventScroll:!0})});let T=!matchMedia("(prefers-reduced-motion: reduce)").matches;if(T&&t.classList.add("is-lista"),new IntersectionObserver(([l])=>{t.classList.toggle("is-viendo",l.isIntersecting),l.isIntersecting&&l.intersectionRatio>.25&&t.classList.add("is-desplegada")},{threshold:[0,.3]}).observe(t),T&&matchMedia("(hover: hover) and (pointer: fine)").matches){let l=0;t.addEventListener("pointermove",p=>{l||(l=requestAnimationFrame(()=>{l=0;let x=t.getBoundingClientRect(),c=(p.clientX-x.left)/x.width-.5,f=(p.clientY-x.top)/x.height-.5;t.style.setProperty("--ry",`${(c*9).toFixed(2)}deg`),t.style.setProperty("--rx",`${(-f*7).toFixed(2)}deg`)}))}),t.addEventListener("pointerleave",()=>{t.style.removeProperty("--rx"),t.style.removeProperty("--ry")})}});function ne(t,o,i="0px"){let a=t.querySelector("canvas"),h=J();if(!a||h===0)return;let r=null,u=!1,s=!1,v=()=>r?.setRunning(u&&!document.hidden),y=async()=>{if(r||await Q())return;r=await(await o())(a,{tier:h,still:A,onReady:()=>t.classList.add("is-live")}),v()};new IntersectionObserver(([M])=>{u=M.isIntersecting,u&&!s&&(s=!0,Z(y,{waitForGesture:h<2})),v()},{rootMargin:i}).observe(t),document.addEventListener("visibilitychange",v)}document.querySelectorAll(".hh .hm").forEach(t=>ne(t,async()=>(await import("./parte-5C3N5LP7.js")).createHMark,"80px"));document.querySelectorAll(".hh .hive").forEach(t=>ne(t,async()=>(await import("./parte-VY65JVDZ.js")).createHive));matchMedia("(hover: hover) and (pointer: fine)").matches&&document.querySelectorAll("[data-carril]").forEach(t=>{let o=t.querySelector("ol"),i=[...t.querySelectorAll("[data-carril-paso]")],a=()=>{let h=o.scrollWidth-o.clientWidth>4;for(let r of i){r.hidden=!h;let u=Number(r.dataset.carrilPaso)<0?o.scrollLeft<=4:o.scrollLeft>=o.scrollWidth-o.clientWidth-4;r.toggleAttribute("data-tope",u)}};for(let h of i)h.addEventListener("click",()=>{let r=o.querySelector("li"),u=r?r.getBoundingClientRect().width+parseFloat(getComputedStyle(o).columnGap||"0"):o.clientWidth*.8,s=Math.max(1,Math.floor(o.clientWidth/u));o.scrollBy({left:Number(h.dataset.carrilPaso)*u*s,behavior:A?"auto":"smooth"})});o.addEventListener("scroll",a,{passive:!0}),new ResizeObserver(a).observe(o),a()});document.querySelectorAll("[data-pie]").forEach(t=>{let o=[...t.querySelectorAll(".hh-pie-l")];if(!o.length)return;let i={u:.5,x:0,y:0,dentro:!1},a=(c,f,w,C)=>{t.style.setProperty("--pb",c.toFixed(2)+"%"),t.style.setProperty("--ppx",f.toFixed(1)+"px"),t.style.setProperty("--ppy",w.toFixed(1)+"px"),t.style.setProperty("--pg",C.toFixed(3))},h=()=>{t.style.setProperty("--pie-w",t.offsetWidth+"px"),t.style.setProperty("--pie-h",t.offsetHeight+"px"),o.forEach((c,f)=>{let w=0,C=0,R=c;for(;R&&R!==t;)w+=R.offsetLeft,C+=R.offsetTop,R=R.offsetParent;c.style.setProperty("--lx",w+"px"),c.style.setProperty("--ly",C+"px"),f===0&&(t.style.setProperty("--pie-top",C+"px"),t.style.setProperty("--pie-bot",C+c.offsetHeight*.92+"px"))})};h(),new ResizeObserver(h).observe(t),document.fonts?.ready.then(h);let r=c=>{let f=t.getBoundingClientRect();i.x=c.clientX-f.left,i.y=c.clientY-f.top,i.u=f.width?i.x/f.width:.5,i.dentro=c.type!=="pointerleave",A&&a(58,i.x,i.y,i.dentro?1:0)};t.addEventListener("pointermove",r,{passive:!0}),t.addEventListener("pointerenter",r,{passive:!0}),t.addEventListener("pointerleave",r,{passive:!0}),t.addEventListener("click",c=>{let f=c.target.closest?.(".hh-pie-l");!f||A||(f.classList.remove("is-salto"),f.offsetWidth,f.classList.add("is-salto"))}),t.addEventListener("animationend",c=>c.target.classList?.remove("is-salto")),A||t.classList.add("is-oculto");let u=(c,f,w,C)=>f+(c-f)*Math.pow(1-w,C*60),s=0,v=0,y=performance.now()/1e3,M=58,T=0,l=0,p=0,x=c=>{let f=Math.min(.1,Math.max(0,(c-v)/1e3));v=c,y+=f;let w=58+9*(.7*Math.sin(y*.21)+.3*Math.sin(y*.077+1.3)),C=i.dentro?(30+52*Math.min(1,Math.max(0,i.u)))*.75+w*.25:w;M=u(M,C,.035,f),T=u(T,i.x,.16,f),l=u(l,i.y,.16,f),p=u(p,i.dentro?1:0,.06,f),a(M,T,l,p),s=requestAnimationFrame(x)};new IntersectionObserver(([c])=>{c.isIntersecting&&t.classList.remove("is-oculto"),!A&&(cancelAnimationFrame(s),s=0,c.isIntersecting&&(v=performance.now(),s=requestAnimationFrame(x)))},{threshold:.12}).observe(t)});document.addEventListener("click",t=>{t.target.closest?.("[data-arriba]")&&(t.preventDefault(),scrollTo({top:0,behavior:A?"auto":"smooth"}))});
