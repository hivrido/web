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
}`,fe=["uOrigen","uRes","uRadio","uDpr","uTime","uMouse","uBrillo","uPress","uClick","uC1","uC2","uC3","uGanancia"],q=null;function he(t,o){let i=t.trim();if(!i||(q??=document.createElement("canvas").getContext("2d"),!q))return o;let a="#010203";q.fillStyle=a,q.fillStyle=i;let d=String(q.fillStyle);if(d===a)return o;if(d.startsWith("#")){let s=parseInt(d.slice(1,7),16);return[(s>>16&255)/255,(s>>8&255)/255,(s&255)/255]}let r=d.match(/[\d.]+/g);return r&&r.length>=3?[+r[0]/255,+r[1]/255,+r[2]/255]:o}function pe(t){let o=parseFloat(t.getPropertyValue("--lumen-ganancia"));if(o>0)return Math.min(o,1.5);if(t.backgroundImage.includes("gradient"))return .55;let i=t.backgroundColor.match(/[\d.]+/g);if(!i)return 1;let a=i.length>3?+i[3]:1,d=(.2126*+i[0]+.7152*+i[1]+.0722*+i[2])/255;return a>.5&&d>.12?.55:1}function ve(t,o){let i=t.borderTopLeftRadius,a=parseFloat(i)||0;return i.includes("%")?a/100*Math.min(o.width,o.height):a}var B=!1;function te(){if(B||typeof window>"u")return()=>{};B=!0;let t=I(),o=[],i=new Map,a=null,d=null,r={},s=!1,l=1,f=0,h=0,b=2.3,x=-1e4,y=-1e4;function C(e){let n=(u,M)=>{let E=e.createShader(u);return e.shaderSource(E,M),e.compileShader(E),e.getShaderParameter(E,e.COMPILE_STATUS)?E:(console.error("[lumen]",e.getShaderInfoLog(E)),null)},c=n(e.VERTEX_SHADER,de),g=n(e.FRAGMENT_SHADER,me);if(!c||!g)return!1;let p=e.createProgram();return e.attachShader(p,c),e.attachShader(p,g),e.linkProgram(p),e.deleteShader(c),e.deleteShader(g),e.getProgramParameter(p,e.LINK_STATUS)?(e.useProgram(p),r=Object.fromEntries(fe.map(u=>[u,e.getUniformLocation(p,u)])),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),!0):!1}function A(){if(d||s)return!!d;let e=document.createElement("canvas");e.setAttribute("aria-hidden","true"),e.className="lumen-capa";let n=CSS.supports("mix-blend-mode","plus-lighter")?"plus-lighter":"screen";e.style.cssText=`position:fixed;left:0;top:0;pointer-events:none;z-index:2147483000;mix-blend-mode:${n};display:none`;let c=e.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,powerPreference:"low-power"});return!c||!C(c)?(s=!0,!1):(e.addEventListener("webglcontextlost",g=>{g.preventDefault(),d=null}),e.addEventListener("webglcontextrestored",()=>{C(c)?d=c:s=!0}),document.body.appendChild(e),a=e,d=c,!0)}let m=6;function v(e){let n=1/0,c=1/0,g=-1/0,p=-1/0;for(let L of e)n=Math.min(n,L.left),c=Math.min(c,L.top),g=Math.max(g,L.right),p=Math.max(p,L.bottom);n=Math.max(0,Math.floor(n-m)),c=Math.max(0,Math.floor(c-m)),g=Math.min(innerWidth,Math.ceil(g+m)),p=Math.min(innerHeight,Math.ceil(p+m)),l=Math.min(window.devicePixelRatio||1,2);let u=a,M=Math.ceil((g-n)*l/32)*32,E=Math.ceil((p-c)*l/32)*32;return(u.width<M||u.height<E||u.width>M*2||u.height>E*2)&&(u.width=Math.max(M,32),u.height=Math.max(E,32),u.style.width=`${u.width/l}px`,u.style.height=`${u.height/l}px`),u.style.transform=`translate(${n}px, ${c}px)`,{l:n,t:c}}function w(e){let n=e?.closest?.(j);if(!n||n.closest("[data-lumen='off']")||n.matches(":disabled, [aria-disabled='true']"))return null;let c=n.getBoundingClientRect();return c.height<ae||c.height>se||c.width>le?null:n}function S(e,n,c){if(o.some(E=>E.el===e&&E.activo)||!A())return;let g=e.getBoundingClientRect(),p=getComputedStyle(e),u={el:e,fx:n===null?.5:(n-g.left)/g.width,fy:c===null?.5:(c-g.top)/g.height,inicio:performance.now(),edad:0,brillo:0,activo:!0,colores:[1,2,3].map(E=>he(p.getPropertyValue(`--lumen-${E}`),ie[E-1])),radio:ve(p,g),ganancia:pe(p)},M=o.findIndex(E=>E.el===e);M>=0&&o.splice(M,1),o.push(u),o.length>ce&&o.shift(),f||(a.style.display="block",h=performance.now(),f=requestAnimationFrame(N))}function T(e){for(let n of o)(!e||n.el===e)&&(n.activo=!1)}function G(e){let n=i.get(e);n&&clearTimeout(n),i.set(e,0),e.classList.add("lumen-pulso")}function O(){i.forEach((e,n)=>{e||i.set(n,setTimeout(()=>{n.classList.remove("lumen-pulso"),i.delete(n)},ue))})}function N(e){let n=Math.min(Math.max(0,(e-h)/1e3),.25);h=e,t||(b+=n*1.6);let c=d;(!c||!a)&&(o.length=0);let g=new Map;for(let p=o.length-1;p>=0;p--){let u=o[p];u.edad=Math.max(0,(e-u.inicio)/1e3);let M=u.activo||u.edad<.3?1:0,E=M>u.brillo?.06:.3;u.brillo+=(M-u.brillo)*(1-Math.exp(-n/E));let L=u.el.isConnected?u.el.getBoundingClientRect():null,F=L?L.left+L.width/2:0,D=L?L.top+L.height/2:0,re=L&&F>=0&&D>=0&&F<innerWidth&&D<innerHeight&&!u.el.contains(document.elementFromPoint(F,D));if(!L||!L.width||re||!u.activo&&u.edad>ee&&u.brillo<.02){o.splice(p,1);continue}g.set(u,L)}if(c&&a&&g.size){let{l:p,t:u}=v([...g.values()]);c.viewport(0,0,a.width,a.height),c.clearColor(0,0,0,0),c.clear(c.COLOR_BUFFER_BIT),g.forEach((M,E)=>oe(c,E,M,p,u))}o.length?f=requestAnimationFrame(N):(f=0,a&&(a.style.display="none"))}function oe(e,n,c,g,p){let u=c.width*l,M=c.height*l,E=(c.left-g)*l,L=a.height-(c.bottom-p)*l;e.viewport(Math.floor(E),Math.floor(L),Math.ceil(u)+1,Math.ceil(M)+1),e.uniform2f(r.uOrigen,E,L),e.uniform2f(r.uRes,u,M),e.uniform1f(r.uRadio,n.radio*l),e.uniform1f(r.uDpr,l),e.uniform1f(r.uTime,b),e.uniform2f(r.uMouse,(x-c.left)*l,(c.bottom-y)*l),e.uniform1f(r.uBrillo,n.brillo*n.ganancia),e.uniform1f(r.uGanancia,n.ganancia),e.uniform1f(r.uPress,n.activo?1:0),e.uniform3f(r.uClick,n.fx*u,(1-n.fy)*M,t||n.edad>ee?-1:n.edad),e.uniform3f(r.uC1,...n.colores[0]),e.uniform3f(r.uC2,...n.colores[1]),e.uniform3f(r.uC3,...n.colores[2]),e.drawArrays(e.TRIANGLES,0,3)}let k=new Set,_=e=>{if(e.pointerType==="touch")return;let n=w(e.target);n&&S(n,e.clientX,e.clientY)},z=e=>{if(e.pointerType==="touch")return;let n=e.target?.closest?.(j);n&&!n.contains(e.relatedTarget)&&T(n)},W=e=>{if(e.button!==0)return;x=e.clientX,y=e.clientY;let n=w(e.target);n&&(G(n),e.pointerType==="touch"&&(k.add(n),S(n,e.clientX,e.clientY)))},P=()=>{O(),k.forEach(e=>T(e)),k.clear()},U=e=>{x=e.clientX,y=e.clientY},V=e=>{let n=w(e.target);n?.matches(":focus-visible")&&S(n,null,null)},$=e=>{let n=w(e.target);n&&!n.matches(":hover")&&T(n)},X=e=>{if(e.repeat||e.key!=="Enter"&&e.key!==" ")return;let n=w(document.activeElement);n&&G(n)},Y=e=>{(e.key==="Enter"||e.key===" ")&&O()},K=()=>{T(),O()};return document.addEventListener("pointerover",_,{passive:!0}),document.addEventListener("pointerout",z,{passive:!0}),document.addEventListener("pointerdown",W,{passive:!0}),document.addEventListener("pointermove",U,{passive:!0}),document.addEventListener("pointerup",P,{passive:!0}),document.addEventListener("pointercancel",P,{passive:!0}),document.addEventListener("focusin",V),document.addEventListener("focusout",$),document.addEventListener("keydown",X),document.addEventListener("keyup",Y),window.addEventListener("blur",K),()=>{B=!1,cancelAnimationFrame(f),document.removeEventListener("pointerover",_),document.removeEventListener("pointerout",z),document.removeEventListener("pointerdown",W),document.removeEventListener("pointermove",U),document.removeEventListener("pointerup",P),document.removeEventListener("pointercancel",P),document.removeEventListener("focusin",V),document.removeEventListener("focusout",$),document.removeEventListener("keydown",X),document.removeEventListener("keyup",Y),window.removeEventListener("blur",K),i.forEach((e,n)=>{e&&clearTimeout(e),n.classList.remove("lumen-pulso")}),d?.getExtension("WEBGL_lose_context")?.loseContext(),a?.remove()}}te();var H=document.querySelector(".hh"),R=I();if(H&&!R){H.classList.add("hh-rv");let t=new IntersectionObserver(r=>{for(let s of r)s.isIntersecting&&(s.target.classList.add("is-in"),t.unobserve(s.target))},{rootMargin:"0px 0px -12% 0px",threshold:.08});H.querySelectorAll("[data-rv]").forEach(r=>t.observe(r));let o=".hh-sec-t, .hh-cap-t",i=".hh-rot, .hh-cap-kicker, .hh-sec-p, .hh-cap-meta, .hh-cap-cuerpo, .hh-mani-p",a=new Map;H.querySelectorAll(`${o}, ${i}`).forEach(r=>{let s=r.parentElement??H,l=a.get(s)??[];r.style.setProperty("--tx-i",String(l.length)),r.classList.add("hh-tx",r.matches(o)?"is-t":"is-p"),a.set(s,[...l,r])});let d=new IntersectionObserver(r=>{for(let s of r)s.isIntersecting&&(a.get(s.target)?.forEach(l=>l.classList.add("is-in")),d.unobserve(s.target))},{rootMargin:"0px 0px -12% 0px",threshold:0});a.forEach((r,s)=>d.observe(s))}if(H&&!R){let t=[...H.querySelectorAll("[data-cuenta]")],o=t[0]?.closest("ul");if(o){let i=(l,f)=>{l.textContent=String(f).padStart(2,"0")};t.forEach(l=>i(l,0));let a=1600,d=180,r=l=>1-Math.pow(1-l,4),s=new IntersectionObserver(([l])=>{if(!l.isIntersecting)return;s.disconnect();let f=performance.now(),h=t.map(x=>Number(x.dataset.cuenta)||0),b=x=>{let y=!1;t.forEach((C,A)=>{let m=Math.min(1,Math.max(0,(x-f-A*d)/a));i(C,Math.round(h[A]*r(m))),m<1&&(y=!0)}),y&&requestAnimationFrame(b)};requestAnimationFrame(b)},{rootMargin:"0px 0px -12% 0px",threshold:.3});s.observe(o)}}if(!R){let t=new IntersectionObserver(o=>{for(let i of o){let a=i.target;!i.isIntersecting||a.dataset.corriendo||(a.dataset.corriendo="1",a.classList.remove("is-go"),a.getBoundingClientRect(),a.classList.add("is-go"))}},{threshold:.4});document.querySelectorAll(".hh .hv-logo--view").forEach(o=>{t.observe(o),o.addEventListener("animationend",i=>{let a=i.target;i.animationName==="hv-logo-stroke"&&a.matches(".hv-logo-stroke:last-of-type")&&delete o.dataset.corriendo})})}document.querySelectorAll("[data-app]").forEach(t=>new IntersectionObserver(([o])=>t.classList.toggle("is-viendo",o.isIntersecting)).observe(t));document.querySelectorAll(".hh-rayo").forEach(t=>new IntersectionObserver(([o])=>t.classList.toggle("is-viendo",o.isIntersecting)).observe(t));document.querySelectorAll("[data-colmena]").forEach(t=>{let o=JSON.parse(t.querySelector("[data-agentes]")?.textContent||"[]"),i=t.querySelector("[data-ficha]"),a=[...t.querySelectorAll(".hh-col-nodo")],d=[...t.querySelectorAll(".hh-col-enlace")],r=f=>i.querySelector(`[data-f="${f}"]`),s=-1,l=f=>{if(s=s===f?-1:f,a.forEach((x,y)=>x.setAttribute("aria-pressed",String(y===s))),d.forEach((x,y)=>x.classList.toggle("is-sel",y===s)),t.classList.toggle("is-abierta",s>=0),i.hidden=s<0,s<0)return;let h=o[s];r("rot").textContent=`Agente \xB7 ${h.label}`,r("headline").textContent=h.headline,r("desc").textContent=h.desc.replace(/\.\s+/g,`.
`),r("stat").textContent=h.stat,r("statLabel").textContent=h.statLabel,r("energy").textContent=`${h.energy}%`;let b=r("barra");b.style.width="0",requestAnimationFrame(()=>requestAnimationFrame(()=>{b.style.width=`${h.energy}%`})),r("wa").href=h.wa,r("connected").replaceChildren(...h.connected.map(x=>{let y=document.createElement("button");return y.type="button",y.textContent=x,y.addEventListener("click",()=>{s=-1,l(o.findIndex(C=>C.label===x))}),y}))};a.forEach((f,h)=>{f.addEventListener("click",()=>l(h)),f.addEventListener("keydown",b=>{(b.key==="Enter"||b.key===" ")&&(b.preventDefault(),l(h))}),f.addEventListener("mouseenter",()=>d[h]?.classList.add("is-on")),f.addEventListener("mouseleave",()=>d[h]?.classList.remove("is-on"))}),i.querySelector("[data-cerrar]")?.addEventListener("click",()=>{s=-1,l(-1),a[0]?.focus({preventScroll:!0})}),new IntersectionObserver(([f])=>t.classList.toggle("is-viendo",f.isIntersecting)).observe(t)});function ne(t,o,i="0px"){let a=t.querySelector("canvas"),d=J();if(!a||d===0)return;let r=null,s=!1,l=!1,f=()=>r?.setRunning(s&&!document.hidden),h=async()=>{if(r||await Q())return;r=await(await o())(a,{tier:d,still:R,onReady:()=>t.classList.add("is-live")}),f()};new IntersectionObserver(([b])=>{s=b.isIntersecting,s&&!l&&(l=!0,Z(h,{waitForGesture:d<2})),f()},{rootMargin:i}).observe(t),document.addEventListener("visibilitychange",f)}document.querySelectorAll(".hh .hm").forEach(t=>ne(t,async()=>(await import("./parte-5C3N5LP7.js")).createHMark,"80px"));document.querySelectorAll(".hh .hive").forEach(t=>ne(t,async()=>(await import("./parte-VY65JVDZ.js")).createHive));matchMedia("(hover: hover) and (pointer: fine)").matches&&document.querySelectorAll("[data-carril]").forEach(t=>{let o=t.querySelector("ol"),i=[...t.querySelectorAll("[data-carril-paso]")],a=()=>{let d=o.scrollWidth-o.clientWidth>4;for(let r of i){r.hidden=!d;let s=Number(r.dataset.carrilPaso)<0?o.scrollLeft<=4:o.scrollLeft>=o.scrollWidth-o.clientWidth-4;r.toggleAttribute("data-tope",s)}};for(let d of i)d.addEventListener("click",()=>{let r=o.querySelector("li"),s=r?r.getBoundingClientRect().width+parseFloat(getComputedStyle(o).columnGap||"0"):o.clientWidth*.8,l=Math.max(1,Math.floor(o.clientWidth/s));o.scrollBy({left:Number(d.dataset.carrilPaso)*s*l,behavior:R?"auto":"smooth"})});o.addEventListener("scroll",a,{passive:!0}),new ResizeObserver(a).observe(o),a()});document.querySelectorAll("[data-pie]").forEach(t=>{let o=[...t.querySelectorAll(".hh-pie-l")];if(!o.length)return;let i={u:.5,x:0,y:0,dentro:!1},a=(m,v,w,S)=>{t.style.setProperty("--pb",m.toFixed(2)+"%"),t.style.setProperty("--ppx",v.toFixed(1)+"px"),t.style.setProperty("--ppy",w.toFixed(1)+"px"),t.style.setProperty("--pg",S.toFixed(3))},d=()=>{t.style.setProperty("--pie-w",t.offsetWidth+"px"),t.style.setProperty("--pie-h",t.offsetHeight+"px"),o.forEach((m,v)=>{let w=0,S=0,T=m;for(;T&&T!==t;)w+=T.offsetLeft,S+=T.offsetTop,T=T.offsetParent;m.style.setProperty("--lx",w+"px"),m.style.setProperty("--ly",S+"px"),v===0&&(t.style.setProperty("--pie-top",S+"px"),t.style.setProperty("--pie-bot",S+m.offsetHeight*.92+"px"))})};d(),new ResizeObserver(d).observe(t),document.fonts?.ready.then(d);let r=m=>{let v=t.getBoundingClientRect();i.x=m.clientX-v.left,i.y=m.clientY-v.top,i.u=v.width?i.x/v.width:.5,i.dentro=m.type!=="pointerleave",R&&a(58,i.x,i.y,i.dentro?1:0)};t.addEventListener("pointermove",r,{passive:!0}),t.addEventListener("pointerenter",r,{passive:!0}),t.addEventListener("pointerleave",r,{passive:!0}),t.addEventListener("click",m=>{let v=m.target.closest?.(".hh-pie-l");!v||R||(v.classList.remove("is-salto"),v.offsetWidth,v.classList.add("is-salto"))}),t.addEventListener("animationend",m=>m.target.classList?.remove("is-salto")),R||t.classList.add("is-oculto");let s=(m,v,w,S)=>v+(m-v)*Math.pow(1-w,S*60),l=0,f=0,h=performance.now()/1e3,b=58,x=0,y=0,C=0,A=m=>{let v=Math.min(.1,Math.max(0,(m-f)/1e3));f=m,h+=v;let w=58+9*(.7*Math.sin(h*.21)+.3*Math.sin(h*.077+1.3)),S=i.dentro?(30+52*Math.min(1,Math.max(0,i.u)))*.75+w*.25:w;b=s(b,S,.035,v),x=s(x,i.x,.16,v),y=s(y,i.y,.16,v),C=s(C,i.dentro?1:0,.06,v),a(b,x,y,C),l=requestAnimationFrame(A)};new IntersectionObserver(([m])=>{m.isIntersecting&&t.classList.remove("is-oculto"),!R&&(cancelAnimationFrame(l),l=0,m.isIntersecting&&(f=performance.now(),l=requestAnimationFrame(A)))},{threshold:.12}).observe(t)});document.addEventListener("click",t=>{t.target.closest?.("[data-arriba]")&&(t.preventDefault(),scrollTo({top:0,behavior:R?"auto":"smooth"}))});
