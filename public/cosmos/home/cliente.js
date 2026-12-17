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
}`,fe=["uOrigen","uRes","uRadio","uDpr","uTime","uMouse","uBrillo","uPress","uClick","uC1","uC2","uC3","uGanancia"],q=null;function he(t,o){let i=t.trim();if(!i||(q??=document.createElement("canvas").getContext("2d"),!q))return o;let a="#010203";q.fillStyle=a,q.fillStyle=i;let f=String(q.fillStyle);if(f===a)return o;if(f.startsWith("#")){let c=parseInt(f.slice(1,7),16);return[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]}let r=f.match(/[\d.]+/g);return r&&r.length>=3?[+r[0]/255,+r[1]/255,+r[2]/255]:o}function pe(t){let o=parseFloat(t.getPropertyValue("--lumen-ganancia"));if(o>0)return Math.min(o,1.5);if(t.backgroundImage.includes("gradient"))return .55;let i=t.backgroundColor.match(/[\d.]+/g);if(!i)return 1;let a=i.length>3?+i[3]:1,f=(.2126*+i[0]+.7152*+i[1]+.0722*+i[2])/255;return a>.5&&f>.12?.55:1}function ve(t,o){let i=t.borderTopLeftRadius,a=parseFloat(i)||0;return i.includes("%")?a/100*Math.min(o.width,o.height):a}var B=!1;function te(){if(B||typeof window>"u")return()=>{};B=!0;let t=I(),o=[],i=new Map,a=null,f=null,r={},c=!1,l=1,h=0,y=0,M=2.3,m=-1e4,p=-1e4;function x(e){let n=(d,w)=>{let E=e.createShader(d);return e.shaderSource(E,w),e.compileShader(E),e.getShaderParameter(E,e.COMPILE_STATUS)?E:(console.error("[lumen]",e.getShaderInfoLog(E)),null)},u=n(e.VERTEX_SHADER,de),b=n(e.FRAGMENT_SHADER,me);if(!u||!b)return!1;let g=e.createProgram();return e.attachShader(g,u),e.attachShader(g,b),e.linkProgram(g),e.deleteShader(u),e.deleteShader(b),e.getProgramParameter(g,e.LINK_STATUS)?(e.useProgram(g),r=Object.fromEntries(fe.map(d=>[d,e.getUniformLocation(g,d)])),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),!0):!1}function S(){if(f||c)return!!f;let e=document.createElement("canvas");e.setAttribute("aria-hidden","true"),e.className="lumen-capa";let n=CSS.supports("mix-blend-mode","plus-lighter")?"plus-lighter":"screen";e.style.cssText=`position:fixed;left:0;top:0;pointer-events:none;z-index:2147483000;mix-blend-mode:${n};display:none`;let u=e.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,powerPreference:"low-power"});return!u||!x(u)?(c=!0,!1):(e.addEventListener("webglcontextlost",b=>{b.preventDefault(),f=null}),e.addEventListener("webglcontextrestored",()=>{x(u)?f=u:c=!0}),document.body.appendChild(e),a=e,f=u,!0)}let s=6;function v(e){let n=1/0,u=1/0,b=-1/0,g=-1/0;for(let L of e)n=Math.min(n,L.left),u=Math.min(u,L.top),b=Math.max(b,L.right),g=Math.max(g,L.bottom);n=Math.max(0,Math.floor(n-s)),u=Math.max(0,Math.floor(u-s)),b=Math.min(innerWidth,Math.ceil(b+s)),g=Math.min(innerHeight,Math.ceil(g+s)),l=Math.min(window.devicePixelRatio||1,2);let d=a,w=Math.ceil((b-n)*l/32)*32,E=Math.ceil((g-u)*l/32)*32;return(d.width<w||d.height<E||d.width>w*2||d.height>E*2)&&(d.width=Math.max(w,32),d.height=Math.max(E,32),d.style.width=`${d.width/l}px`,d.style.height=`${d.height/l}px`),d.style.transform=`translate(${n}px, ${u}px)`,{l:n,t:u}}function T(e){let n=e?.closest?.(j);if(!n||n.closest("[data-lumen='off']")||n.matches(":disabled, [aria-disabled='true']"))return null;let u=n.getBoundingClientRect();return u.height<ae||u.height>se||u.width>le?null:n}function C(e,n,u){if(o.some(E=>E.el===e&&E.activo)||!S())return;let b=e.getBoundingClientRect(),g=getComputedStyle(e),d={el:e,fx:n===null?.5:(n-b.left)/b.width,fy:u===null?.5:(u-b.top)/b.height,inicio:performance.now(),edad:0,brillo:0,activo:!0,colores:[1,2,3].map(E=>he(g.getPropertyValue(`--lumen-${E}`),ie[E-1])),radio:ve(g,b),ganancia:pe(g)},w=o.findIndex(E=>E.el===e);w>=0&&o.splice(w,1),o.push(d),o.length>ce&&o.shift(),h||(a.style.display="block",y=performance.now(),h=requestAnimationFrame(N))}function R(e){for(let n of o)(!e||n.el===e)&&(n.activo=!1)}function G(e){let n=i.get(e);n&&clearTimeout(n),i.set(e,0),e.classList.add("lumen-pulso")}function O(){i.forEach((e,n)=>{e||i.set(n,setTimeout(()=>{n.classList.remove("lumen-pulso"),i.delete(n)},ue))})}function N(e){let n=Math.min(Math.max(0,(e-y)/1e3),.25);y=e,t||(M+=n*1.6);let u=f;(!u||!a)&&(o.length=0);let b=new Map;for(let g=o.length-1;g>=0;g--){let d=o[g];d.edad=Math.max(0,(e-d.inicio)/1e3);let w=d.activo||d.edad<.3?1:0,E=w>d.brillo?.06:.3;d.brillo+=(w-d.brillo)*(1-Math.exp(-n/E));let L=d.el.isConnected?d.el.getBoundingClientRect():null,F=L?L.left+L.width/2:0,D=L?L.top+L.height/2:0,re=L&&F>=0&&D>=0&&F<innerWidth&&D<innerHeight&&!d.el.contains(document.elementFromPoint(F,D));if(!L||!L.width||re||!d.activo&&d.edad>ee&&d.brillo<.02){o.splice(g,1);continue}b.set(d,L)}if(u&&a&&b.size){let{l:g,t:d}=v([...b.values()]);u.viewport(0,0,a.width,a.height),u.clearColor(0,0,0,0),u.clear(u.COLOR_BUFFER_BIT),b.forEach((w,E)=>oe(u,E,w,g,d))}o.length?h=requestAnimationFrame(N):(h=0,a&&(a.style.display="none"))}function oe(e,n,u,b,g){let d=u.width*l,w=u.height*l,E=(u.left-b)*l,L=a.height-(u.bottom-g)*l;e.viewport(Math.floor(E),Math.floor(L),Math.ceil(d)+1,Math.ceil(w)+1),e.uniform2f(r.uOrigen,E,L),e.uniform2f(r.uRes,d,w),e.uniform1f(r.uRadio,n.radio*l),e.uniform1f(r.uDpr,l),e.uniform1f(r.uTime,M),e.uniform2f(r.uMouse,(m-u.left)*l,(u.bottom-p)*l),e.uniform1f(r.uBrillo,n.brillo*n.ganancia),e.uniform1f(r.uGanancia,n.ganancia),e.uniform1f(r.uPress,n.activo?1:0),e.uniform3f(r.uClick,n.fx*d,(1-n.fy)*w,t||n.edad>ee?-1:n.edad),e.uniform3f(r.uC1,...n.colores[0]),e.uniform3f(r.uC2,...n.colores[1]),e.uniform3f(r.uC3,...n.colores[2]),e.drawArrays(e.TRIANGLES,0,3)}let k=new Set,_=e=>{if(e.pointerType==="touch")return;let n=T(e.target);n&&C(n,e.clientX,e.clientY)},z=e=>{if(e.pointerType==="touch")return;let n=e.target?.closest?.(j);n&&!n.contains(e.relatedTarget)&&R(n)},W=e=>{if(e.button!==0)return;m=e.clientX,p=e.clientY;let n=T(e.target);n&&(G(n),e.pointerType==="touch"&&(k.add(n),C(n,e.clientX,e.clientY)))},P=()=>{O(),k.forEach(e=>R(e)),k.clear()},U=e=>{m=e.clientX,p=e.clientY},V=e=>{let n=T(e.target);n?.matches(":focus-visible")&&C(n,null,null)},$=e=>{let n=T(e.target);n&&!n.matches(":hover")&&R(n)},X=e=>{if(e.repeat||e.key!=="Enter"&&e.key!==" ")return;let n=T(document.activeElement);n&&G(n)},Y=e=>{(e.key==="Enter"||e.key===" ")&&O()},K=()=>{R(),O()};return document.addEventListener("pointerover",_,{passive:!0}),document.addEventListener("pointerout",z,{passive:!0}),document.addEventListener("pointerdown",W,{passive:!0}),document.addEventListener("pointermove",U,{passive:!0}),document.addEventListener("pointerup",P,{passive:!0}),document.addEventListener("pointercancel",P,{passive:!0}),document.addEventListener("focusin",V),document.addEventListener("focusout",$),document.addEventListener("keydown",X),document.addEventListener("keyup",Y),window.addEventListener("blur",K),()=>{B=!1,cancelAnimationFrame(h),document.removeEventListener("pointerover",_),document.removeEventListener("pointerout",z),document.removeEventListener("pointerdown",W),document.removeEventListener("pointermove",U),document.removeEventListener("pointerup",P),document.removeEventListener("pointercancel",P),document.removeEventListener("focusin",V),document.removeEventListener("focusout",$),document.removeEventListener("keydown",X),document.removeEventListener("keyup",Y),window.removeEventListener("blur",K),i.forEach((e,n)=>{e&&clearTimeout(e),n.classList.remove("lumen-pulso")}),f?.getExtension("WEBGL_lose_context")?.loseContext(),a?.remove()}}te();var H=document.querySelector(".hh"),A=I();if(H&&!A){H.classList.add("hh-rv");let t=new IntersectionObserver(r=>{for(let c of r)c.isIntersecting&&(c.target.classList.add("is-in"),t.unobserve(c.target))},{rootMargin:"0px 0px -12% 0px",threshold:.08});H.querySelectorAll("[data-rv]").forEach(r=>t.observe(r));let o=".hh-sec-t, .hh-cap-t",i=".hh-rot, .hh-cap-kicker, .hh-sec-p, .hh-cap-meta, .hh-cap-cuerpo, .hh-mani-p",a=new Map;H.querySelectorAll(`${o}, ${i}`).forEach(r=>{let c=r.parentElement??H,l=a.get(c)??[];r.style.setProperty("--tx-i",String(l.length)),r.classList.add("hh-tx",r.matches(o)?"is-t":"is-p"),a.set(c,[...l,r])});let f=new IntersectionObserver(r=>{for(let c of r)c.isIntersecting&&(a.get(c.target)?.forEach(l=>l.classList.add("is-in")),f.unobserve(c.target))},{rootMargin:"0px 0px -12% 0px",threshold:0});a.forEach((r,c)=>f.observe(c))}if(H&&!A){let t=[...H.querySelectorAll("[data-cuenta]")],o=t[0]?.closest("ul");if(o){let i=(l,h)=>{l.textContent=String(h).padStart(2,"0")};t.forEach(l=>i(l,0));let a=1600,f=180,r=l=>1-Math.pow(1-l,4),c=new IntersectionObserver(([l])=>{if(!l.isIntersecting)return;c.disconnect();let h=performance.now(),y=t.map(m=>Number(m.dataset.cuenta)||0),M=m=>{let p=!1;t.forEach((x,S)=>{let s=Math.min(1,Math.max(0,(m-h-S*f)/a));i(x,Math.round(y[S]*r(s))),s<1&&(p=!0)}),p&&requestAnimationFrame(M)};requestAnimationFrame(M)},{rootMargin:"0px 0px -12% 0px",threshold:.3});c.observe(o)}}if(!A){let t=new IntersectionObserver(o=>{for(let i of o){let a=i.target;!i.isIntersecting||a.dataset.corriendo||(a.dataset.corriendo="1",a.classList.remove("is-go"),a.getBoundingClientRect(),a.classList.add("is-go"))}},{threshold:.4});document.querySelectorAll(".hh .hv-logo--view").forEach(o=>{t.observe(o),o.addEventListener("animationend",i=>{let a=i.target;i.animationName==="hv-logo-stroke"&&a.matches(".hv-logo-stroke:last-of-type")&&delete o.dataset.corriendo})})}document.querySelectorAll("[data-app]").forEach(t=>new IntersectionObserver(([o])=>t.classList.toggle("is-viendo",o.isIntersecting)).observe(t));document.querySelectorAll(".hh-rayo").forEach(t=>new IntersectionObserver(([o])=>t.classList.toggle("is-viendo",o.isIntersecting)).observe(t));document.querySelectorAll("[data-colmena]").forEach(t=>{let o=JSON.parse(t.querySelector("[data-agentes]")?.textContent||"[]"),i=t.querySelector("[data-ficha]"),a=[...t.querySelectorAll(".hh-col-nodo")],f=[...t.querySelectorAll(".hh-col-puente")],r=m=>Number(m.getAttribute("data-i")),c=m=>String(o[m]?.id),l=(m,p)=>{let x=c(m);f.forEach(s=>s.classList.toggle(p,m>=0&&(s.dataset.a===x||s.dataset.b===x)));let S=m>=0?o[m].connected:[];a.forEach(s=>s.classList.toggle(p,S.includes(o[r(s)].label)))},h=m=>i.querySelector(`[data-f="${m}"]`),y=-1,M=m=>{if(y=y===m?-1:m,a.forEach(S=>S.setAttribute("aria-pressed",String(r(S)===y))),l(y,"is-sel"),t.classList.toggle("is-abierta",y>=0),i.hidden=y<0,y<0)return;let p=o[y];h("rot").textContent=`Agente \xB7 ${p.label}`,h("headline").textContent=p.headline,h("desc").textContent=p.desc.replace(/\.\s+/g,`.
`),h("stat").textContent=p.stat,h("statLabel").textContent=p.statLabel,h("energy").textContent=`${p.energy}%`;let x=h("barra");x.style.width="0",requestAnimationFrame(()=>requestAnimationFrame(()=>{x.style.width=`${p.energy}%`})),h("wa").href=p.wa,h("connected").replaceChildren(...p.connected.map(S=>{let s=document.createElement("button");return s.type="button",s.textContent=S,s.addEventListener("click",()=>{y=-1,M(o.findIndex(v=>v.label===S))}),s}))};a.forEach(m=>{let p=r(m);m.addEventListener("click",()=>M(p)),m.addEventListener("keydown",x=>{(x.key==="Enter"||x.key===" ")&&(x.preventDefault(),M(p))}),m.addEventListener("mouseenter",()=>l(p,"is-on")),m.addEventListener("mouseleave",()=>l(-1,"is-on"))}),i.querySelector("[data-cerrar]")?.addEventListener("click",()=>{y=-1,M(-1),a.find(m=>m.getClientRects().length)?.focus({preventScroll:!0})}),new IntersectionObserver(([m])=>t.classList.toggle("is-viendo",m.isIntersecting)).observe(t)});function ne(t,o,i="0px"){let a=t.querySelector("canvas"),f=J();if(!a||f===0)return;let r=null,c=!1,l=!1,h=()=>r?.setRunning(c&&!document.hidden),y=async()=>{if(r||await Q())return;r=await(await o())(a,{tier:f,still:A,onReady:()=>t.classList.add("is-live")}),h()};new IntersectionObserver(([M])=>{c=M.isIntersecting,c&&!l&&(l=!0,Z(y,{waitForGesture:f<2})),h()},{rootMargin:i}).observe(t),document.addEventListener("visibilitychange",h)}document.querySelectorAll(".hh .hm").forEach(t=>ne(t,async()=>(await import("./parte-5C3N5LP7.js")).createHMark,"80px"));document.querySelectorAll(".hh .hive").forEach(t=>ne(t,async()=>(await import("./parte-VY65JVDZ.js")).createHive));matchMedia("(hover: hover) and (pointer: fine)").matches&&document.querySelectorAll("[data-carril]").forEach(t=>{let o=t.querySelector("ol"),i=[...t.querySelectorAll("[data-carril-paso]")],a=()=>{let f=o.scrollWidth-o.clientWidth>4;for(let r of i){r.hidden=!f;let c=Number(r.dataset.carrilPaso)<0?o.scrollLeft<=4:o.scrollLeft>=o.scrollWidth-o.clientWidth-4;r.toggleAttribute("data-tope",c)}};for(let f of i)f.addEventListener("click",()=>{let r=o.querySelector("li"),c=r?r.getBoundingClientRect().width+parseFloat(getComputedStyle(o).columnGap||"0"):o.clientWidth*.8,l=Math.max(1,Math.floor(o.clientWidth/c));o.scrollBy({left:Number(f.dataset.carrilPaso)*c*l,behavior:A?"auto":"smooth"})});o.addEventListener("scroll",a,{passive:!0}),new ResizeObserver(a).observe(o),a()});document.querySelectorAll("[data-pie]").forEach(t=>{let o=[...t.querySelectorAll(".hh-pie-l")];if(!o.length)return;let i={u:.5,x:0,y:0,dentro:!1},a=(s,v,T,C)=>{t.style.setProperty("--pb",s.toFixed(2)+"%"),t.style.setProperty("--ppx",v.toFixed(1)+"px"),t.style.setProperty("--ppy",T.toFixed(1)+"px"),t.style.setProperty("--pg",C.toFixed(3))},f=()=>{t.style.setProperty("--pie-w",t.offsetWidth+"px"),t.style.setProperty("--pie-h",t.offsetHeight+"px"),o.forEach((s,v)=>{let T=0,C=0,R=s;for(;R&&R!==t;)T+=R.offsetLeft,C+=R.offsetTop,R=R.offsetParent;s.style.setProperty("--lx",T+"px"),s.style.setProperty("--ly",C+"px"),v===0&&(t.style.setProperty("--pie-top",C+"px"),t.style.setProperty("--pie-bot",C+s.offsetHeight*.92+"px"))})};f(),new ResizeObserver(f).observe(t),document.fonts?.ready.then(f);let r=s=>{let v=t.getBoundingClientRect();i.x=s.clientX-v.left,i.y=s.clientY-v.top,i.u=v.width?i.x/v.width:.5,i.dentro=s.type!=="pointerleave",A&&a(58,i.x,i.y,i.dentro?1:0)};t.addEventListener("pointermove",r,{passive:!0}),t.addEventListener("pointerenter",r,{passive:!0}),t.addEventListener("pointerleave",r,{passive:!0}),t.addEventListener("click",s=>{let v=s.target.closest?.(".hh-pie-l");!v||A||(v.classList.remove("is-salto"),v.offsetWidth,v.classList.add("is-salto"))}),t.addEventListener("animationend",s=>s.target.classList?.remove("is-salto")),A||t.classList.add("is-oculto");let c=(s,v,T,C)=>v+(s-v)*Math.pow(1-T,C*60),l=0,h=0,y=performance.now()/1e3,M=58,m=0,p=0,x=0,S=s=>{let v=Math.min(.1,Math.max(0,(s-h)/1e3));h=s,y+=v;let T=58+9*(.7*Math.sin(y*.21)+.3*Math.sin(y*.077+1.3)),C=i.dentro?(30+52*Math.min(1,Math.max(0,i.u)))*.75+T*.25:T;M=c(M,C,.035,v),m=c(m,i.x,.16,v),p=c(p,i.y,.16,v),x=c(x,i.dentro?1:0,.06,v),a(M,m,p,x),l=requestAnimationFrame(S)};new IntersectionObserver(([s])=>{s.isIntersecting&&t.classList.remove("is-oculto"),!A&&(cancelAnimationFrame(l),l=0,s.isIntersecting&&(h=performance.now(),l=requestAnimationFrame(S)))},{threshold:.12}).observe(t)});document.addEventListener("click",t=>{t.target.closest?.("[data-arriba]")&&(t.preventDefault(),scrollTo({top:0,behavior:A?"auto":"smooth"}))});
