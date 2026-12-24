import{a as V,b as z,c as $,d as U}from"./parte-KX5USHVK.js";import"./parte-HZJC7ONA.js";var ee=["[data-lumen]","button","[role='button']","a[class*='btn']","a[class*='Btn']","a[class*='cta']","a[class*='boton']",".hh-haz",".hp-haz",".luz-borde"].join(","),le=[[.486,.227,.929],[.655,.545,.98],[.91,.788,.478]],ce=18,ue=140,de=720,me=4,te=1.3,fe=550,he=`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,pe=`#version 300 es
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
}`,ve=["uOrigen","uRes","uRadio","uDpr","uTime","uMouse","uBrillo","uPress","uClick","uC1","uC2","uC3","uGanancia"],_=null;function ge(e,n){let s=e.trim();if(!s||(_??=document.createElement("canvas").getContext("2d"),!_))return n;let r="#010203";_.fillStyle=r,_.fillStyle=s;let c=String(_.fillStyle);if(c===r)return n;if(c.startsWith("#")){let l=parseInt(c.slice(1,7),16);return[(l>>16&255)/255,(l>>8&255)/255,(l&255)/255]}let i=c.match(/[\d.]+/g);return i&&i.length>=3?[+i[0]/255,+i[1]/255,+i[2]/255]:n}function be(e){let n=parseFloat(e.getPropertyValue("--lumen-ganancia"));if(n>0)return Math.min(n,1.5);if(e.backgroundImage.includes("gradient"))return .55;let s=e.backgroundColor.match(/[\d.]+/g);if(!s)return 1;let r=s.length>3?+s[3]:1,c=(.2126*+s[0]+.7152*+s[1]+.0722*+s[2])/255;return r>.5&&c>.12?.55:1}function ye(e,n){let s=e.borderTopLeftRadius,r=parseFloat(s)||0;return s.includes("%")?r/100*Math.min(n.width,n.height):r}var X=!1;function ne(){if(X||typeof window>"u")return()=>{};X=!0;let e=V(),n=[],s=new Map,r=null,c=null,i={},l=!1,u=1,h=0,b=0,C=2.3,R=-1e4,A=-1e4;function q(t){let o=(m,H)=>{let M=t.createShader(m);return t.shaderSource(M,H),t.compileShader(M),t.getShaderParameter(M,t.COMPILE_STATUS)?M:(console.error("[lumen]",t.getShaderInfoLog(M)),null)},p=o(t.VERTEX_SHADER,he),L=o(t.FRAGMENT_SHADER,pe);if(!p||!L)return!1;let x=t.createProgram();return t.attachShader(x,p),t.attachShader(x,L),t.linkProgram(x),t.deleteShader(p),t.deleteShader(L),t.getProgramParameter(x,t.LINK_STATUS)?(t.useProgram(x),i=Object.fromEntries(ve.map(m=>[m,t.getUniformLocation(x,m)])),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),!0):!1}function d(){if(c||l)return!!c;let t=document.createElement("canvas");t.setAttribute("aria-hidden","true"),t.className="lumen-capa";let o=CSS.supports("mix-blend-mode","plus-lighter")?"plus-lighter":"screen";t.style.cssText=`position:fixed;left:0;top:0;pointer-events:none;z-index:2147483000;mix-blend-mode:${o};display:none`;let p=t.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,powerPreference:"low-power"});return!p||!q(p)?(l=!0,!1):(t.addEventListener("webglcontextlost",L=>{L.preventDefault(),c=null}),t.addEventListener("webglcontextrestored",()=>{q(p)?c=p:l=!0}),document.body.appendChild(t),r=t,c=p,!0)}let v=6;function w(t){let o=1/0,p=1/0,L=-1/0,x=-1/0;for(let D of t)o=Math.min(o,D.left),p=Math.min(p,D.top),L=Math.max(L,D.right),x=Math.max(x,D.bottom);o=Math.max(0,Math.floor(o-v)),p=Math.max(0,Math.floor(p-v)),L=Math.min(innerWidth,Math.ceil(L+v)),x=Math.min(innerHeight,Math.ceil(x+v)),u=Math.min(window.devicePixelRatio||1,2);let m=r,H=Math.ceil((L-o)*u/32)*32,M=Math.ceil((x-p)*u/32)*32;(m.width<H||m.height<M||m.width>H*2||m.height>M*2)&&(m.width=Math.max(H,32),m.height=Math.max(M,32));let P=`${m.width/u}px`,N=`${m.height/u}px`;return m.style.width!==P&&(m.style.width=P),m.style.height!==N&&(m.style.height=N),m.style.transform=`translate(${o}px, ${p}px)`,{l:o,t:p}}function T(t){let o=t?.closest?.(ee);if(!o||o.closest("[data-lumen]")?.getAttribute("data-lumen")==="off"||o.matches(":disabled, [aria-disabled='true']"))return null;let p=o.getBoundingClientRect();return p.height<ce||p.height>ue||p.width>de?null:o}function y(t,o,p){if(n.some(M=>M.el===t&&M.activo)||!d())return;let L=t.getBoundingClientRect(),x=getComputedStyle(t),m={el:t,fx:o===null?.5:(o-L.left)/L.width,fy:p===null?.5:(p-L.top)/L.height,inicio:performance.now(),edad:0,brillo:0,activo:!0,colores:[1,2,3].map(M=>ge(x.getPropertyValue(`--lumen-${M}`),le[M-1])),radio:ye(x,L),ganancia:be(x)},H=n.findIndex(M=>M.el===t);H>=0&&n.splice(H,1),n.push(m),n.length>me&&n.shift(),h||(r.style.display="block",b=performance.now(),h=requestAnimationFrame(f))}function O(t){for(let o of n)(!t||o.el===t)&&(o.activo=!1)}function S(t){let o=s.get(t);o&&clearTimeout(o),s.set(t,0),t.classList.add("lumen-pulso")}function a(){s.forEach((t,o)=>{t||s.set(o,setTimeout(()=>{o.classList.remove("lumen-pulso"),s.delete(o)},fe))})}function f(t){let o=Math.min(Math.max(0,(t-b)/1e3),.25);b=t,e||(C+=o*1.6);let p=c;(!p||!r)&&(n.length=0);let L=new Map;for(let x=n.length-1;x>=0;x--){let m=n[x];m.edad=Math.max(0,(t-m.inicio)/1e3);let H=m.activo||m.edad<.3?1:0,M=H>m.brillo?.06:.3;m.brillo+=(H-m.brillo)*(1-Math.exp(-o/M));let P=m.el.isConnected?m.el.getBoundingClientRect():null,N=P?P.left+P.width/2:0,D=P?P.top+P.height/2:0,ae=P&&N>=0&&D>=0&&N<innerWidth&&D<innerHeight&&!m.el.contains(document.elementFromPoint(N,D));if(!P||!P.width||ae||!m.activo&&m.edad>te&&m.brillo<.02){n.splice(x,1);continue}L.set(m,P)}if(p&&r&&L.size){let{l:x,t:m}=w([...L.values()]);p.viewport(0,0,r.width,r.height),p.clearColor(0,0,0,0),p.clear(p.COLOR_BUFFER_BIT),L.forEach((H,M)=>g(p,M,H,x,m))}n.length?h=requestAnimationFrame(f):(h=0,r&&(r.style.display="none"))}function g(t,o,p,L,x){let m=p.width*u,H=p.height*u,M=(p.left-L)*u,P=r.height-(p.bottom-x)*u;t.viewport(Math.floor(M),Math.floor(P),Math.ceil(m)+1,Math.ceil(H)+1),t.uniform2f(i.uOrigen,M,P),t.uniform2f(i.uRes,m,H),t.uniform1f(i.uRadio,o.radio*u),t.uniform1f(i.uDpr,u),t.uniform1f(i.uTime,C),t.uniform2f(i.uMouse,(R-p.left)*u,(p.bottom-A)*u),t.uniform1f(i.uBrillo,o.brillo*o.ganancia),t.uniform1f(i.uGanancia,o.ganancia),t.uniform1f(i.uPress,o.activo?1:0),t.uniform3f(i.uClick,o.fx*m,(1-o.fy)*H,e||o.edad>te?-1:o.edad),t.uniform3f(i.uC1,...o.colores[0]),t.uniform3f(i.uC2,...o.colores[1]),t.uniform3f(i.uC3,...o.colores[2]),t.drawArrays(t.TRIANGLES,0,3)}let E=new Set,k=t=>{if(t.pointerType==="touch")return;let o=T(t.target);o&&y(o,t.clientX,t.clientY)},W=t=>{if(t.pointerType==="touch")return;let o=t.target?.closest?.(ee);o&&!o.contains(t.relatedTarget)&&O(o)},I=t=>{if(t.button!==0)return;R=t.clientX,A=t.clientY;let o=T(t.target);o&&(S(o),t.pointerType==="touch"&&(E.add(o),y(o,t.clientX,t.clientY)))},F=()=>{a(),E.forEach(t=>O(t)),E.clear()},Y=t=>{R=t.clientX,A=t.clientY},K=t=>{let o=T(t.target);o?.matches(":focus-visible")&&y(o,null,null)},J=t=>{let o=T(t.target);o&&!o.matches(":hover")&&O(o)},Q=t=>{if(t.repeat||t.key!=="Enter"&&t.key!==" ")return;let o=T(document.activeElement);o&&S(o)},Z=t=>{(t.key==="Enter"||t.key===" ")&&a()},j=()=>{O(),a()};return document.addEventListener("pointerover",k,{passive:!0}),document.addEventListener("pointerout",W,{passive:!0}),document.addEventListener("pointerdown",I,{passive:!0}),document.addEventListener("pointermove",Y,{passive:!0}),document.addEventListener("pointerup",F,{passive:!0}),document.addEventListener("pointercancel",F,{passive:!0}),document.addEventListener("focusin",K),document.addEventListener("focusout",J),document.addEventListener("keydown",Q),document.addEventListener("keyup",Z),window.addEventListener("blur",j),()=>{X=!1,cancelAnimationFrame(h),document.removeEventListener("pointerover",k),document.removeEventListener("pointerout",W),document.removeEventListener("pointerdown",I),document.removeEventListener("pointermove",Y),document.removeEventListener("pointerup",F),document.removeEventListener("pointercancel",F),document.removeEventListener("focusin",K),document.removeEventListener("focusout",J),document.removeEventListener("keydown",Q),document.removeEventListener("keyup",Z),window.removeEventListener("blur",j),s.forEach((t,o)=>{t&&clearTimeout(t),o.classList.remove("lumen-pulso")}),c?.getExtension("WEBGL_lose_context")?.loseContext(),r?.remove()}}function oe(e,n){let s=[...e.querySelectorAll(".hh-pie-l")];if(!s.length)return()=>{};let r={u:.5,x:0,y:0,dentro:!1},c=(a,f,g,E)=>{e.style.setProperty("--pb",a.toFixed(2)+"%"),e.style.setProperty("--ppx",f.toFixed(1)+"px"),e.style.setProperty("--ppy",g.toFixed(1)+"px"),e.style.setProperty("--pg",E.toFixed(3))},i=()=>{e.style.setProperty("--pie-w",e.offsetWidth+"px"),e.style.setProperty("--pie-h",e.offsetHeight+"px"),s.forEach((a,f)=>{let g=0,E=0,k=a;for(;k&&k!==e;)g+=k.offsetLeft,E+=k.offsetTop,k=k.offsetParent;a.style.setProperty("--lx",g+"px"),a.style.setProperty("--ly",E+"px"),f===0&&(e.style.setProperty("--pie-top",E+"px"),e.style.setProperty("--pie-bot",E+a.offsetHeight*.92+"px"))})},l=!0;i();let u=new ResizeObserver(i);u.observe(e),document.fonts?.ready.then(()=>l&&i());let h=a=>{let f=e.getBoundingClientRect();r.x=a.clientX-f.left,r.y=a.clientY-f.top,r.u=f.width?r.x/f.width:.5,r.dentro=a.type!=="pointerleave",n&&c(58,r.x,r.y,r.dentro?1:0)};e.addEventListener("pointermove",h,{passive:!0}),e.addEventListener("pointerenter",h,{passive:!0}),e.addEventListener("pointerleave",h,{passive:!0});let b=a=>{let f=a.target.closest?.(".hh-pie-l");!f||n||(f.classList.remove("is-salto"),f.offsetWidth,f.classList.add("is-salto"))},C=a=>a.target.classList?.remove("is-salto");e.addEventListener("click",b),e.addEventListener("animationend",C),n||e.classList.add("is-oculto");let R=(a,f,g,E)=>f+(a-f)*Math.pow(1-g,E*60),A=0,q=0,d=performance.now()/1e3,v=58,w=0,T=0,y=0,O=a=>{let f=Math.min(.1,Math.max(0,(a-q)/1e3));q=a,d+=f;let g=58+9*(.7*Math.sin(d*.21)+.3*Math.sin(d*.077+1.3)),E=r.dentro?(30+52*Math.min(1,Math.max(0,r.u)))*.75+g*.25:g;v=R(v,E,.035,f),w=R(w,r.x,.16,f),T=R(T,r.y,.16,f),y=R(y,r.dentro?1:0,.06,f),c(v,w,T,y),A=requestAnimationFrame(O)},S=new IntersectionObserver(([a])=>{a.isIntersecting&&e.classList.remove("is-oculto"),!n&&(cancelAnimationFrame(A),A=0,a.isIntersecting&&(q=performance.now(),A=requestAnimationFrame(O)))},{threshold:.12});return S.observe(e),()=>{l=!1,cancelAnimationFrame(A),S.disconnect(),u.disconnect(),e.removeEventListener("pointermove",h),e.removeEventListener("pointerenter",h),e.removeEventListener("pointerleave",h),e.removeEventListener("click",b),e.removeEventListener("animationend",C)}}function ie(e){if(e.dataset.montada)return;e.dataset.montada="1";let n=JSON.parse(e.querySelector("[data-agentes]")?.textContent||"[]"),s=e.querySelector("[data-ficha]"),r=[...e.querySelectorAll(".hh-col-nodo")],c=[...e.querySelectorAll(".hh-col-puente")],i=d=>Number(d.getAttribute("data-i")),l=d=>String(n[d]?.id),u=(d,v)=>{let w=l(d);c.forEach(y=>y.classList.toggle(v,d>=0&&(y.dataset.a===w||y.dataset.b===w)));let T=d>=0?n[d].connected:[];r.forEach(y=>y.classList.toggle(v,T.includes(n[i(y)].label)))},h=d=>s.querySelector(`[data-f="${d}"]`),b=-1,C=-1,R=0,A=d=>{if(b=b===d?-1:d,r.forEach(T=>T.setAttribute("aria-pressed",String(i(T)===b))),u(b,"is-sel"),e.classList.toggle("is-abierta",b>=0),s.hidden=b<0,b<0)return;let v=n[b];h("rot").textContent=`Agente \xB7 ${v.label}`,h("headline").textContent=v.headline,h("desc").textContent=v.desc.replace(/\.\s+/g,`.
`),h("stat").textContent=v.stat,h("statLabel").textContent=v.statLabel,h("energy").textContent=`${v.energy}%`;let w=h("barra");w.style.width="0",requestAnimationFrame(()=>requestAnimationFrame(()=>{w.style.width=`${v.energy}%`})),h("wa").href=v.wa,h("connected").replaceChildren(...v.connected.map(T=>{let y=document.createElement("button");return y.type="button",y.textContent=T,y.addEventListener("click",()=>{b=-1,A(n.findIndex(O=>O.label===T))}),y}))};r.forEach(d=>{let v=i(d);d.addEventListener("click",()=>A(v)),d.addEventListener("keydown",w=>{(w.key==="Enter"||w.key===" ")&&(w.preventDefault(),A(v))}),d.addEventListener("mouseenter",()=>{C=v,R=performance.now(),u(v,"is-on")}),d.addEventListener("mouseleave",()=>{C=-1,u(-1,"is-on")})}),s.querySelector("[data-cerrar]")?.addEventListener("click",()=>{b=-1,A(-1),r.find(d=>d.getClientRects().length)?.focus({preventScroll:!0})});let q=!matchMedia("(prefers-reduced-motion: reduce)").matches;if(Ee(e,r,()=>performance.now()-R<1400?C:-1,q),q&&e.classList.add("is-lista"),new IntersectionObserver(([d])=>{e.classList.toggle("is-viendo",d.isIntersecting),d.isIntersecting&&d.intersectionRatio>.25&&e.classList.add("is-desplegada")},{threshold:[0,.3]}).observe(e),q&&matchMedia("(hover: hover) and (pointer: fine)").matches){let d=0;e.addEventListener("pointermove",v=>{d||(d=requestAnimationFrame(()=>{d=0;let w=e.getBoundingClientRect(),T=(v.clientX-w.left)/w.width-.5,y=(v.clientY-w.top)/w.height-.5;e.style.setProperty("--ry",`${(T*9).toFixed(2)}deg`),e.style.setProperty("--rx",`${(-y*7).toFixed(2)}deg`)}))}),e.addEventListener("pointerleave",()=>{e.style.removeProperty("--rx"),e.style.removeProperty("--ry")})}}var re=6e3;function Ee(e,n,s,r){let c=e.querySelector(".hh-col-puny");if(!c||z()===0)return;let i=[],l="x",u=null,h=null,b=!1,C=0,R=0,A=0,q=()=>{let S=[...e.querySelectorAll(".hh-colmena-svg")].find(I=>I.getClientRects().length);if(!S)return;l=S.classList.contains("is-alto")?"y":"x",u=S.querySelector(".hh-col-haz");let a=c.getBoundingClientRect(),f=a.left+a.width/2,g=a.top+a.height/2;i=n.filter(I=>S.contains(I)).map(I=>{let F=I.getBoundingClientRect();return{i:Number(I.dataset.i),x:(F.left+F.width/2-f)/a.width,y:(F.top+F.height/2-g)/a.height,d:0}});let E=I=>l==="x"?I.x:I.y,k=Math.min(...i.map(E),0),W=Math.max(...i.map(E),0);i.forEach(I=>{I.d=(E(I)-k)/(W-k)})},d=S=>{let a=Math.max(...i.map(E=>Math.abs(l==="x"?E.y:E.x)),.001),f=(l==="x"?S.y:S.x)/a*.85,g=S.d*2-1;return l==="x"?[g,f]:[f,g]},v=S=>{let a=[...i].sort((g,E)=>Math.abs(g.d-S)-Math.abs(E.d-S)),f=a.filter(g=>Math.abs(g.d-a[0].d)<.02);return f[A%f.length]},w=S=>{let[a,f]=d(v(S)),g=S*2-1;return l==="x"?[g,f]:[a,g]},T=()=>{if(C=0,!h||!b)return;let a=Number(u?.getAnimations()[0]?.currentTime??0)%re/re;a<R&&A++,R<.25&&a>=.25&&h.parpadear(),R=a;let f=i.find(E=>E.i===s()),g=[0,0];f?g=d(f):a<.5?g=w(a/.5):a>=.57&&a<.84&&(g=w(1-(a-.57)/.267)),h.mirar(g),C=requestAnimationFrame(T)},y=()=>{h?.setRunning(b&&!document.hidden),b&&!C&&r&&(C=requestAnimationFrame(T))},O=!1;new IntersectionObserver(([S])=>{b=S.isIntersecting,b&&!O&&(O=!0,import("./parte-UJUX5BOW.js").then(({crearPeekBlob:a})=>{h=a(c,{color:"#7c3aed",eyeColor:"#ffffff",background:"#7c3aed",glow:"#7c3aed",borde:0,textColor:"#ffd1ea",wordmark:"PUNY",font:'"Orbitron", system-ui, sans-serif',energy:.62,aberration:1.1,floor:.3,zoom:1.85,alzarOjos:80,alcance:2.3,quieto:!r,alPerder:()=>{h=null,e.classList.remove("is-puny")}}),h&&(e.classList.add("is-puny"),q(),setTimeout(q,2200),new ResizeObserver(q).observe(e),e.querySelectorAll("[data-nucleo]").forEach(f=>f.addEventListener("click",()=>h?.agachar())),y())})),y()}).observe(e),document.addEventListener("visibilitychange",y)}ne();var G=document.querySelector(".hh"),B=V();if(G&&!B){G.classList.add("hh-rv");let e=new IntersectionObserver(i=>{for(let l of i)l.isIntersecting&&(l.target.classList.add("is-in"),e.unobserve(l.target))},{rootMargin:"0px 0px -12% 0px",threshold:.08});G.querySelectorAll("[data-rv]").forEach(i=>e.observe(i));let n=".hh-sec-t, .hh-cap-t",s=".hh-rot, .hh-cap-kicker, .hh-sec-p, .hh-cap-meta, .hh-cap-cuerpo, .hh-mani-p",r=new Map;G.querySelectorAll(`${n}, ${s}`).forEach(i=>{let l=i.parentElement??G,u=r.get(l)??[];i.style.setProperty("--tx-i",String(u.length)),i.classList.add("hh-tx",i.matches(n)?"is-t":"is-p"),r.set(l,[...u,i])});let c=new IntersectionObserver(i=>{for(let l of i)l.isIntersecting&&(r.get(l.target)?.forEach(u=>u.classList.add("is-in")),c.unobserve(l.target))},{rootMargin:"0px 0px -12% 0px",threshold:0});r.forEach((i,l)=>c.observe(l))}if(G&&!B){let e=[...G.querySelectorAll("[data-cuenta]")],n=e[0]?.closest("ul");if(n){let s=(u,h)=>{u.textContent=String(h).padStart(2,"0")};e.forEach(u=>s(u,0));let r=1600,c=180,i=u=>1-Math.pow(1-u,4),l=new IntersectionObserver(([u])=>{if(!u.isIntersecting)return;l.disconnect();let h=performance.now(),b=e.map(R=>Number(R.dataset.cuenta)||0),C=R=>{let A=!1;e.forEach((q,d)=>{let v=Math.min(1,Math.max(0,(R-h-d*c)/r));s(q,Math.round(b[d]*i(v))),v<1&&(A=!0)}),A&&requestAnimationFrame(C)};requestAnimationFrame(C)},{rootMargin:"0px 0px -12% 0px",threshold:.3});l.observe(n)}}if(!B){let e=new IntersectionObserver(n=>{for(let s of n){let r=s.target;!s.isIntersecting||r.dataset.corriendo||(r.dataset.corriendo="1",r.classList.remove("is-go"),r.getBoundingClientRect(),r.classList.add("is-go"))}},{threshold:.4});document.querySelectorAll(".hh .hv-logo--view").forEach(n=>{e.observe(n),n.addEventListener("animationend",s=>{let r=s.target;s.animationName==="hv-logo-stroke"&&r.matches(".hv-logo-stroke:last-of-type")&&delete n.dataset.corriendo})})}document.querySelectorAll("[data-app]").forEach(e=>new IntersectionObserver(([n])=>e.classList.toggle("is-viendo",n.isIntersecting)).observe(e));if("IntersectionObserver"in window){let e=new IntersectionObserver(n=>n.forEach(s=>s.target.classList.toggle("is-quieto",!s.isIntersecting)),{rootMargin:"300px 0px"});document.querySelectorAll(".hh > main > *, .hh > footer").forEach(n=>e.observe(n))}document.querySelectorAll(".hh-rayo").forEach(e=>new IntersectionObserver(([n])=>e.classList.toggle("is-viendo",n.isIntersecting)).observe(e));document.querySelectorAll("[data-colmena]").forEach(ie);function se(e,n,s="0px"){let r=e.querySelector("canvas"),c=z();if(!r||c===0)return;let i=null,l=!1,u=!1,h=()=>i?.setRunning(l&&!document.hidden),b=async()=>{if(i||await $())return;i=await(await n())(r,{tier:c,still:B,onReady:()=>e.classList.add("is-live")}),h()};new IntersectionObserver(([C])=>{l=C.isIntersecting,l&&!u&&(u=!0,U(b,{waitForGesture:c<2})),h()},{rootMargin:s}).observe(e),document.addEventListener("visibilitychange",h)}document.querySelectorAll(".hh .hm").forEach(e=>se(e,async()=>(await import("./parte-VLTT33JK.js")).createHMark,"80px"));document.querySelectorAll(".hh .hive").forEach(e=>se(e,async()=>(await import("./parte-G6SSVPGR.js")).createHive));document.querySelectorAll("[data-humo]").forEach(e=>{let n=z();if(n===0)return;let s=new IntersectionObserver(([r])=>{r.isIntersecting&&(s.disconnect(),U(async()=>{if(await $())return;let{montarHumo:c}=await import("./parte-5SZQ4SLM.js");c(e,{quieto:B,tier:n})},{timeout:800}))},{rootMargin:"400px 0px"});s.observe(e)});matchMedia("(hover: hover) and (pointer: fine)").matches&&document.querySelectorAll("[data-carril]").forEach(e=>{let n=e.querySelector("ol"),s=[...e.querySelectorAll("[data-carril-paso]")],r=()=>{let c=n.scrollWidth-n.clientWidth>4;for(let i of s){i.hidden=!c;let l=Number(i.dataset.carrilPaso)<0?n.scrollLeft<=4:n.scrollLeft>=n.scrollWidth-n.clientWidth-4;i.toggleAttribute("data-tope",l)}};for(let c of s)c.addEventListener("click",()=>{let i=n.querySelector("li"),l=i?i.getBoundingClientRect().width+parseFloat(getComputedStyle(n).columnGap||"0"):n.clientWidth*.8,u=Math.max(1,Math.floor(n.clientWidth/l));n.scrollBy({left:Number(c.dataset.carrilPaso)*l*u,behavior:B?"auto":"smooth"})});n.addEventListener("scroll",r,{passive:!0}),new ResizeObserver(r).observe(n),r()});document.querySelectorAll("[data-pie]").forEach(e=>oe(e,B));document.addEventListener("click",e=>{e.target.closest?.("[data-arriba]")&&(e.preventDefault(),scrollTo({top:0,behavior:B?"auto":"smooth"}))});document.querySelectorAll("[data-testimonios]").forEach(e=>{let n=new IntersectionObserver(([s])=>{s.isIntersecting&&(n.disconnect(),import("./parte-BO6CVAHS.js").then(({montarTestimonios:r})=>r(e)))},{rootMargin:"600px 0px"});n.observe(e)});document.querySelectorAll("[data-agentes-hero]").forEach(e=>{let n=new IntersectionObserver(([s])=>{if(!s.isIntersecting)return;n.disconnect();let r=z();U(()=>import("./parte-3RIEKZGK.js").then(({montarAgentes:c})=>c(e,{quieto:B,tier:r})),{timeout:800})},{rootMargin:"400px 0px"});n.observe(e)});
