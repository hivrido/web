import{a as H,b as K,c as J,d as Q}from"./parte-KX5USHVK.js";var Z=["[data-lumen]","button","[role='button']","a[class*='btn']","a[class*='Btn']","a[class*='cta']","a[class*='boton']",".hh-haz",".hp-haz",".luz-borde"].join(","),ie=[[.486,.227,.929],[.655,.545,.98],[.91,.788,.478]],ae=18,se=140,le=720,ce=4,j=1.3,ue=550,de=`#version 300 es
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
}`,fe=["uOrigen","uRes","uRadio","uDpr","uTime","uMouse","uBrillo","uPress","uClick","uC1","uC2","uC3","uGanancia"],C=null;function he(r,n){let s=r.trim();if(!s||(C??=document.createElement("canvas").getContext("2d"),!C))return n;let i="#010203";C.fillStyle=i,C.fillStyle=s;let d=String(C.fillStyle);if(d===i)return n;if(d.startsWith("#")){let a=parseInt(d.slice(1,7),16);return[(a>>16&255)/255,(a>>8&255)/255,(a&255)/255]}let o=d.match(/[\d.]+/g);return o&&o.length>=3?[+o[0]/255,+o[1]/255,+o[2]/255]:n}function pe(r){let n=parseFloat(r.getPropertyValue("--lumen-ganancia"));if(n>0)return Math.min(n,1.5);if(r.backgroundImage.includes("gradient"))return .55;let s=r.backgroundColor.match(/[\d.]+/g);if(!s)return 1;let i=s.length>3?+s[3]:1,d=(.2126*+s[0]+.7152*+s[1]+.0722*+s[2])/255;return i>.5&&d>.12?.55:1}function ve(r,n){let s=r.borderTopLeftRadius,i=parseFloat(s)||0;return s.includes("%")?i/100*Math.min(n.width,n.height):i}var F=!1;function ee(){if(F||typeof window>"u")return()=>{};F=!0;let r=H(),n=[],s=new Map,i=null,d=null,o={},a=!1,u=1,m=0,v=0,b=2.3,L=-1e4,y=-1e4;function w(e){let t=(c,E)=>{let p=e.createShader(c);return e.shaderSource(p,E),e.compileShader(p),e.getShaderParameter(p,e.COMPILE_STATUS)?p:(console.error("[lumen]",e.getShaderInfoLog(p)),null)},l=t(e.VERTEX_SHADER,de),h=t(e.FRAGMENT_SHADER,me);if(!l||!h)return!1;let f=e.createProgram();return e.attachShader(f,l),e.attachShader(f,h),e.linkProgram(f),e.deleteShader(l),e.deleteShader(h),e.getProgramParameter(f,e.LINK_STATUS)?(e.useProgram(f),o=Object.fromEntries(fe.map(c=>[c,e.getUniformLocation(f,c)])),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),!0):!1}function R(){if(d||a)return!!d;let e=document.createElement("canvas");e.setAttribute("aria-hidden","true"),e.className="lumen-capa";let t=CSS.supports("mix-blend-mode","plus-lighter")?"plus-lighter":"screen";e.style.cssText=`position:fixed;left:0;top:0;pointer-events:none;z-index:2147483000;mix-blend-mode:${t};display:none`;let l=e.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,powerPreference:"low-power"});return!l||!w(l)?(a=!0,!1):(e.addEventListener("webglcontextlost",h=>{h.preventDefault(),d=null}),e.addEventListener("webglcontextrestored",()=>{w(l)?d=l:a=!0}),document.body.appendChild(e),i=e,d=l,!0)}let x=6;function ne(e){let t=1/0,l=1/0,h=-1/0,f=-1/0;for(let g of e)t=Math.min(t,g.left),l=Math.min(l,g.top),h=Math.max(h,g.right),f=Math.max(f,g.bottom);t=Math.max(0,Math.floor(t-x)),l=Math.max(0,Math.floor(l-x)),h=Math.min(innerWidth,Math.ceil(h+x)),f=Math.min(innerHeight,Math.ceil(f+x)),u=Math.min(window.devicePixelRatio||1,2);let c=i,E=Math.ceil((h-t)*u/32)*32,p=Math.ceil((f-l)*u/32)*32;return(c.width<E||c.height<p||c.width>E*2||c.height>p*2)&&(c.width=Math.max(E,32),c.height=Math.max(p,32),c.style.width=`${c.width/u}px`,c.style.height=`${c.height/u}px`),c.style.transform=`translate(${t}px, ${l}px)`,{l:t,t:l}}function T(e){let t=e?.closest?.(Z);if(!t||t.closest("[data-lumen='off']")||t.matches(":disabled, [aria-disabled='true']"))return null;let l=t.getBoundingClientRect();return l.height<ae||l.height>se||l.width>le?null:t}function I(e,t,l){if(n.some(p=>p.el===e&&p.activo)||!R())return;let h=e.getBoundingClientRect(),f=getComputedStyle(e),c={el:e,fx:t===null?.5:(t-h.left)/h.width,fy:l===null?.5:(l-h.top)/h.height,inicio:performance.now(),edad:0,brillo:0,activo:!0,colores:[1,2,3].map(p=>he(f.getPropertyValue(`--lumen-${p}`),ie[p-1])),radio:ve(f,h),ganancia:pe(f)},E=n.findIndex(p=>p.el===e);E>=0&&n.splice(E,1),n.push(c),n.length>ce&&n.shift(),m||(i.style.display="block",v=performance.now(),m=requestAnimationFrame(G))}function A(e){for(let t of n)(!e||t.el===e)&&(t.activo=!1)}function B(e){let t=s.get(e);t&&clearTimeout(t),s.set(e,0),e.classList.add("lumen-pulso")}function O(){s.forEach((e,t)=>{e||s.set(t,setTimeout(()=>{t.classList.remove("lumen-pulso"),s.delete(t)},ue))})}function G(e){let t=Math.min(Math.max(0,(e-v)/1e3),.25);v=e,r||(b+=t*1.6);let l=d;(!l||!i)&&(n.length=0);let h=new Map;for(let f=n.length-1;f>=0;f--){let c=n[f];c.edad=Math.max(0,(e-c.inicio)/1e3);let E=c.activo||c.edad<.3?1:0,p=E>c.brillo?.06:.3;c.brillo+=(E-c.brillo)*(1-Math.exp(-t/p));let g=c.el.isConnected?c.el.getBoundingClientRect():null,P=g?g.left+g.width/2:0,D=g?g.top+g.height/2:0,re=g&&P>=0&&D>=0&&P<innerWidth&&D<innerHeight&&!c.el.contains(document.elementFromPoint(P,D));if(!g||!g.width||re||!c.activo&&c.edad>j&&c.brillo<.02){n.splice(f,1);continue}h.set(c,g)}if(l&&i&&h.size){let{l:f,t:c}=ne([...h.values()]);l.viewport(0,0,i.width,i.height),l.clearColor(0,0,0,0),l.clear(l.COLOR_BUFFER_BIT),h.forEach((E,p)=>oe(l,p,E,f,c))}n.length?m=requestAnimationFrame(G):(m=0,i&&(i.style.display="none"))}function oe(e,t,l,h,f){let c=l.width*u,E=l.height*u,p=(l.left-h)*u,g=i.height-(l.bottom-f)*u;e.viewport(Math.floor(p),Math.floor(g),Math.ceil(c)+1,Math.ceil(E)+1),e.uniform2f(o.uOrigen,p,g),e.uniform2f(o.uRes,c,E),e.uniform1f(o.uRadio,t.radio*u),e.uniform1f(o.uDpr,u),e.uniform1f(o.uTime,b),e.uniform2f(o.uMouse,(L-l.left)*u,(l.bottom-y)*u),e.uniform1f(o.uBrillo,t.brillo*t.ganancia),e.uniform1f(o.uGanancia,t.ganancia),e.uniform1f(o.uPress,t.activo?1:0),e.uniform3f(o.uClick,t.fx*c,(1-t.fy)*E,r||t.edad>j?-1:t.edad),e.uniform3f(o.uC1,...t.colores[0]),e.uniform3f(o.uC2,...t.colores[1]),e.uniform3f(o.uC3,...t.colores[2]),e.drawArrays(e.TRIANGLES,0,3)}let k=new Set,N=e=>{if(e.pointerType==="touch")return;let t=T(e.target);t&&I(t,e.clientX,e.clientY)},_=e=>{if(e.pointerType==="touch")return;let t=e.target?.closest?.(Z);t&&!t.contains(e.relatedTarget)&&A(t)},z=e=>{if(e.button!==0)return;L=e.clientX,y=e.clientY;let t=T(e.target);t&&(B(t),e.pointerType==="touch"&&(k.add(t),I(t,e.clientX,e.clientY)))},q=()=>{O(),k.forEach(e=>A(e)),k.clear()},W=e=>{L=e.clientX,y=e.clientY},U=e=>{let t=T(e.target);t?.matches(":focus-visible")&&I(t,null,null)},V=e=>{let t=T(e.target);t&&!t.matches(":hover")&&A(t)},$=e=>{if(e.repeat||e.key!=="Enter"&&e.key!==" ")return;let t=T(document.activeElement);t&&B(t)},X=e=>{(e.key==="Enter"||e.key===" ")&&O()},Y=()=>{A(),O()};return document.addEventListener("pointerover",N,{passive:!0}),document.addEventListener("pointerout",_,{passive:!0}),document.addEventListener("pointerdown",z,{passive:!0}),document.addEventListener("pointermove",W,{passive:!0}),document.addEventListener("pointerup",q,{passive:!0}),document.addEventListener("pointercancel",q,{passive:!0}),document.addEventListener("focusin",U),document.addEventListener("focusout",V),document.addEventListener("keydown",$),document.addEventListener("keyup",X),window.addEventListener("blur",Y),()=>{F=!1,cancelAnimationFrame(m),document.removeEventListener("pointerover",N),document.removeEventListener("pointerout",_),document.removeEventListener("pointerdown",z),document.removeEventListener("pointermove",W),document.removeEventListener("pointerup",q),document.removeEventListener("pointercancel",q),document.removeEventListener("focusin",U),document.removeEventListener("focusout",V),document.removeEventListener("keydown",$),document.removeEventListener("keyup",X),window.removeEventListener("blur",Y),s.forEach((e,t)=>{e&&clearTimeout(e),t.classList.remove("lumen-pulso")}),d?.getExtension("WEBGL_lose_context")?.loseContext(),i?.remove()}}ee();var M=document.querySelector(".hh"),S=H();if(M&&!S){M.classList.add("hh-rv");let r=new IntersectionObserver(o=>{for(let a of o)a.isIntersecting&&(a.target.classList.add("is-in"),r.unobserve(a.target))},{rootMargin:"0px 0px -12% 0px",threshold:.08});M.querySelectorAll("[data-rv]").forEach(o=>r.observe(o));let n=".hh-sec-t, .hh-cap-t",s=".hh-rot, .hh-cap-kicker, .hh-sec-p, .hh-cap-meta, .hh-cap-cuerpo, .hh-mani-p",i=new Map;M.querySelectorAll(`${n}, ${s}`).forEach(o=>{let a=o.parentElement??M,u=i.get(a)??[];o.style.setProperty("--tx-i",String(u.length)),o.classList.add("hh-tx",o.matches(n)?"is-t":"is-p"),i.set(a,[...u,o])});let d=new IntersectionObserver(o=>{for(let a of o)a.isIntersecting&&(i.get(a.target)?.forEach(u=>u.classList.add("is-in")),d.unobserve(a.target))},{rootMargin:"0px 0px -12% 0px",threshold:0});i.forEach((o,a)=>d.observe(a))}if(M&&!S){let r=[...M.querySelectorAll("[data-cuenta]")],n=r[0]?.closest("ul");if(n){let s=(u,m)=>{u.textContent=String(m).padStart(2,"0")};r.forEach(u=>s(u,0));let i=1600,d=180,o=u=>1-Math.pow(1-u,4),a=new IntersectionObserver(([u])=>{if(!u.isIntersecting)return;a.disconnect();let m=performance.now(),v=r.map(L=>Number(L.dataset.cuenta)||0),b=L=>{let y=!1;r.forEach((w,R)=>{let x=Math.min(1,Math.max(0,(L-m-R*d)/i));s(w,Math.round(v[R]*o(x))),x<1&&(y=!0)}),y&&requestAnimationFrame(b)};requestAnimationFrame(b)},{rootMargin:"0px 0px -12% 0px",threshold:.3});a.observe(n)}}if(!S){let r=new IntersectionObserver(n=>{for(let s of n){let i=s.target;!s.isIntersecting||i.dataset.corriendo||(i.dataset.corriendo="1",i.classList.remove("is-go"),i.getBoundingClientRect(),i.classList.add("is-go"))}},{threshold:.4});document.querySelectorAll(".hh .hv-logo--view").forEach(n=>{r.observe(n),n.addEventListener("animationend",s=>{let i=s.target;s.animationName==="hv-logo-stroke"&&i.matches(".hv-logo-stroke:last-of-type")&&delete n.dataset.corriendo})})}document.querySelectorAll("[data-app]").forEach(r=>new IntersectionObserver(([n])=>r.classList.toggle("is-viendo",n.isIntersecting)).observe(r));document.querySelectorAll(".hh-rayo").forEach(r=>new IntersectionObserver(([n])=>r.classList.toggle("is-viendo",n.isIntersecting)).observe(r));document.querySelectorAll("[data-colmena]").forEach(r=>{let n=JSON.parse(r.querySelector("[data-agentes]")?.textContent||"[]"),s=r.querySelector("[data-ficha]"),i=[...r.querySelectorAll(".hh-col-nodo")],d=[...r.querySelectorAll(".hh-col-enlace")],o=m=>s.querySelector(`[data-f="${m}"]`),a=-1,u=m=>{if(a=a===m?-1:m,i.forEach((L,y)=>L.setAttribute("aria-pressed",String(y===a))),d.forEach((L,y)=>L.classList.toggle("is-sel",y===a)),r.classList.toggle("is-abierta",a>=0),s.hidden=a<0,a<0)return;let v=n[a];o("rot").textContent=`Agente \xB7 ${v.label}`,o("headline").textContent=v.headline,o("desc").textContent=v.desc.replace(/\.\s+/g,`.
`),o("stat").textContent=v.stat,o("statLabel").textContent=v.statLabel,o("energy").textContent=`${v.energy}%`;let b=o("barra");b.style.width="0",requestAnimationFrame(()=>requestAnimationFrame(()=>{b.style.width=`${v.energy}%`})),o("wa").href=v.wa,o("connected").replaceChildren(...v.connected.map(L=>{let y=document.createElement("button");return y.type="button",y.textContent=L,y.addEventListener("click",()=>{a=-1,u(n.findIndex(w=>w.label===L))}),y}))};i.forEach((m,v)=>{m.addEventListener("click",()=>u(v)),m.addEventListener("keydown",b=>{(b.key==="Enter"||b.key===" ")&&(b.preventDefault(),u(v))}),m.addEventListener("mouseenter",()=>d[v]?.classList.add("is-on")),m.addEventListener("mouseleave",()=>d[v]?.classList.remove("is-on"))}),s.querySelector("[data-cerrar]")?.addEventListener("click",()=>{a=-1,u(-1),i[0]?.focus({preventScroll:!0})}),new IntersectionObserver(([m])=>r.classList.toggle("is-viendo",m.isIntersecting)).observe(r)});function te(r,n,s="0px"){let i=r.querySelector("canvas"),d=K();if(!i||d===0)return;let o=null,a=!1,u=!1,m=()=>o?.setRunning(a&&!document.hidden),v=async()=>{if(o||await J())return;o=await(await n())(i,{tier:d,still:S,onReady:()=>r.classList.add("is-live")}),m()};new IntersectionObserver(([b])=>{a=b.isIntersecting,a&&!u&&(u=!0,Q(v,{waitForGesture:d<2})),m()},{rootMargin:s}).observe(r),document.addEventListener("visibilitychange",m)}document.querySelectorAll(".hh .hm").forEach(r=>te(r,async()=>(await import("./parte-5C3N5LP7.js")).createHMark,"80px"));document.querySelectorAll(".hh .hive").forEach(r=>te(r,async()=>(await import("./parte-VY65JVDZ.js")).createHive));matchMedia("(hover: hover) and (pointer: fine)").matches&&document.querySelectorAll("[data-carril]").forEach(r=>{let n=r.querySelector("ol"),s=[...r.querySelectorAll("[data-carril-paso]")],i=()=>{let d=n.scrollWidth-n.clientWidth>4;for(let o of s){o.hidden=!d;let a=Number(o.dataset.carrilPaso)<0?n.scrollLeft<=4:n.scrollLeft>=n.scrollWidth-n.clientWidth-4;o.toggleAttribute("data-tope",a)}};for(let d of s)d.addEventListener("click",()=>{let o=n.querySelector("li"),a=o?o.getBoundingClientRect().width+parseFloat(getComputedStyle(n).columnGap||"0"):n.clientWidth*.8,u=Math.max(1,Math.floor(n.clientWidth/a));n.scrollBy({left:Number(d.dataset.carrilPaso)*a*u,behavior:S?"auto":"smooth"})});n.addEventListener("scroll",i,{passive:!0}),new ResizeObserver(i).observe(n),i()});document.addEventListener("click",r=>{r.target.closest?.("[data-arriba]")&&(r.preventDefault(),scrollTo({top:0,behavior:S?"auto":"smooth"}))});
