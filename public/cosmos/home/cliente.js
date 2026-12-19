import{a as W,b as V,c as Z,d as j}from"./parte-KX5USHVK.js";var ee=["[data-lumen]","button","[role='button']","a[class*='btn']","a[class*='Btn']","a[class*='cta']","a[class*='boton']",".hh-haz",".hp-haz",".luz-borde"].join(","),se=[[.486,.227,.929],[.655,.545,.98],[.91,.788,.478]],le=18,ce=140,ue=720,de=4,te=1.3,me=550,fe=`#version 300 es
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
}`,pe=["uOrigen","uRes","uRadio","uDpr","uTime","uMouse","uBrillo","uPress","uClick","uC1","uC2","uC3","uGanancia"],z=null;function ve(t,o){let s=t.trim();if(!s||(z??=document.createElement("canvas").getContext("2d"),!z))return o;let r="#010203";z.fillStyle=r,z.fillStyle=s;let p=String(z.fillStyle);if(p===r)return o;if(p.startsWith("#")){let l=parseInt(p.slice(1,7),16);return[(l>>16&255)/255,(l>>8&255)/255,(l&255)/255]}let i=p.match(/[\d.]+/g);return i&&i.length>=3?[+i[0]/255,+i[1]/255,+i[2]/255]:o}function ge(t){let o=parseFloat(t.getPropertyValue("--lumen-ganancia"));if(o>0)return Math.min(o,1.5);if(t.backgroundImage.includes("gradient"))return .55;let s=t.backgroundColor.match(/[\d.]+/g);if(!s)return 1;let r=s.length>3?+s[3]:1,p=(.2126*+s[0]+.7152*+s[1]+.0722*+s[2])/255;return r>.5&&p>.12?.55:1}function be(t,o){let s=t.borderTopLeftRadius,r=parseFloat(s)||0;return s.includes("%")?r/100*Math.min(o.width,o.height):r}var U=!1;function ne(){if(U||typeof window>"u")return()=>{};U=!0;let t=W(),o=[],s=new Map,r=null,p=null,i={},l=!1,c=1,h=0,b=0,T=2.3,A=-1e4,R=-1e4;function H(e){let n=(d,P)=>{let M=e.createShader(d);return e.shaderSource(M,P),e.compileShader(M),e.getShaderParameter(M,e.COMPILE_STATUS)?M:(console.error("[lumen]",e.getShaderInfoLog(M)),null)},f=n(e.VERTEX_SHADER,fe),L=n(e.FRAGMENT_SHADER,he);if(!f||!L)return!1;let x=e.createProgram();return e.attachShader(x,f),e.attachShader(x,L),e.linkProgram(x),e.deleteShader(f),e.deleteShader(L),e.getProgramParameter(x,e.LINK_STATUS)?(e.useProgram(x),i=Object.fromEntries(pe.map(d=>[d,e.getUniformLocation(x,d)])),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),!0):!1}function u(){if(p||l)return!!p;let e=document.createElement("canvas");e.setAttribute("aria-hidden","true"),e.className="lumen-capa";let n=CSS.supports("mix-blend-mode","plus-lighter")?"plus-lighter":"screen";e.style.cssText=`position:fixed;left:0;top:0;pointer-events:none;z-index:2147483000;mix-blend-mode:${n};display:none`;let f=e.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,powerPreference:"low-power"});return!f||!H(f)?(l=!0,!1):(e.addEventListener("webglcontextlost",L=>{L.preventDefault(),p=null}),e.addEventListener("webglcontextrestored",()=>{H(f)?p=f:l=!0}),document.body.appendChild(e),r=e,p=f,!0)}let v=6;function w(e){let n=1/0,f=1/0,L=-1/0,x=-1/0;for(let B of e)n=Math.min(n,B.left),f=Math.min(f,B.top),L=Math.max(L,B.right),x=Math.max(x,B.bottom);n=Math.max(0,Math.floor(n-v)),f=Math.max(0,Math.floor(f-v)),L=Math.min(innerWidth,Math.ceil(L+v)),x=Math.min(innerHeight,Math.ceil(x+v)),c=Math.min(window.devicePixelRatio||1,2);let d=r,P=Math.ceil((L-n)*c/32)*32,M=Math.ceil((x-f)*c/32)*32;(d.width<P||d.height<M||d.width>P*2||d.height>M*2)&&(d.width=Math.max(P,32),d.height=Math.max(M,32));let q=`${d.width/c}px`,N=`${d.height/c}px`;return d.style.width!==q&&(d.style.width=q),d.style.height!==N&&(d.style.height=N),d.style.transform=`translate(${n}px, ${f}px)`,{l:n,t:f}}function C(e){let n=e?.closest?.(ee);if(!n||n.closest("[data-lumen]")?.getAttribute("data-lumen")==="off"||n.matches(":disabled, [aria-disabled='true']"))return null;let f=n.getBoundingClientRect();return f.height<le||f.height>ce||f.width>ue?null:n}function y(e,n,f){if(o.some(M=>M.el===e&&M.activo)||!u())return;let L=e.getBoundingClientRect(),x=getComputedStyle(e),d={el:e,fx:n===null?.5:(n-L.left)/L.width,fy:f===null?.5:(f-L.top)/L.height,inicio:performance.now(),edad:0,brillo:0,activo:!0,colores:[1,2,3].map(M=>ve(x.getPropertyValue(`--lumen-${M}`),se[M-1])),radio:be(x,L),ganancia:ge(x)},P=o.findIndex(M=>M.el===e);P>=0&&o.splice(P,1),o.push(d),o.length>de&&o.shift(),h||(r.style.display="block",b=performance.now(),h=requestAnimationFrame(m))}function O(e){for(let n of o)(!e||n.el===e)&&(n.activo=!1)}function S(e){let n=s.get(e);n&&clearTimeout(n),s.set(e,0),e.classList.add("lumen-pulso")}function a(){s.forEach((e,n)=>{e||s.set(n,setTimeout(()=>{n.classList.remove("lumen-pulso"),s.delete(n)},me))})}function m(e){let n=Math.min(Math.max(0,(e-b)/1e3),.25);b=e,t||(T+=n*1.6);let f=p;(!f||!r)&&(o.length=0);let L=new Map;for(let x=o.length-1;x>=0;x--){let d=o[x];d.edad=Math.max(0,(e-d.inicio)/1e3);let P=d.activo||d.edad<.3?1:0,M=P>d.brillo?.06:.3;d.brillo+=(P-d.brillo)*(1-Math.exp(-n/M));let q=d.el.isConnected?d.el.getBoundingClientRect():null,N=q?q.left+q.width/2:0,B=q?q.top+q.height/2:0,ae=q&&N>=0&&B>=0&&N<innerWidth&&B<innerHeight&&!d.el.contains(document.elementFromPoint(N,B));if(!q||!q.width||ae||!d.activo&&d.edad>te&&d.brillo<.02){o.splice(x,1);continue}L.set(d,q)}if(f&&r&&L.size){let{l:x,t:d}=w([...L.values()]);f.viewport(0,0,r.width,r.height),f.clearColor(0,0,0,0),f.clear(f.COLOR_BUFFER_BIT),L.forEach((P,M)=>g(f,M,P,x,d))}o.length?h=requestAnimationFrame(m):(h=0,r&&(r.style.display="none"))}function g(e,n,f,L,x){let d=f.width*c,P=f.height*c,M=(f.left-L)*c,q=r.height-(f.bottom-x)*c;e.viewport(Math.floor(M),Math.floor(q),Math.ceil(d)+1,Math.ceil(P)+1),e.uniform2f(i.uOrigen,M,q),e.uniform2f(i.uRes,d,P),e.uniform1f(i.uRadio,n.radio*c),e.uniform1f(i.uDpr,c),e.uniform1f(i.uTime,T),e.uniform2f(i.uMouse,(A-f.left)*c,(f.bottom-R)*c),e.uniform1f(i.uBrillo,n.brillo*n.ganancia),e.uniform1f(i.uGanancia,n.ganancia),e.uniform1f(i.uPress,n.activo?1:0),e.uniform3f(i.uClick,n.fx*d,(1-n.fy)*P,t||n.edad>te?-1:n.edad),e.uniform3f(i.uC1,...n.colores[0]),e.uniform3f(i.uC2,...n.colores[1]),e.uniform3f(i.uC3,...n.colores[2]),e.drawArrays(e.TRIANGLES,0,3)}let E=new Set,k=e=>{if(e.pointerType==="touch")return;let n=C(e.target);n&&y(n,e.clientX,e.clientY)},_=e=>{if(e.pointerType==="touch")return;let n=e.target?.closest?.(ee);n&&!n.contains(e.relatedTarget)&&O(n)},I=e=>{if(e.button!==0)return;A=e.clientX,R=e.clientY;let n=C(e.target);n&&(S(n),e.pointerType==="touch"&&(E.add(n),y(n,e.clientX,e.clientY)))},F=()=>{a(),E.forEach(e=>O(e)),E.clear()},$=e=>{A=e.clientX,R=e.clientY},X=e=>{let n=C(e.target);n?.matches(":focus-visible")&&y(n,null,null)},Y=e=>{let n=C(e.target);n&&!n.matches(":hover")&&O(n)},K=e=>{if(e.repeat||e.key!=="Enter"&&e.key!==" ")return;let n=C(document.activeElement);n&&S(n)},J=e=>{(e.key==="Enter"||e.key===" ")&&a()},Q=()=>{O(),a()};return document.addEventListener("pointerover",k,{passive:!0}),document.addEventListener("pointerout",_,{passive:!0}),document.addEventListener("pointerdown",I,{passive:!0}),document.addEventListener("pointermove",$,{passive:!0}),document.addEventListener("pointerup",F,{passive:!0}),document.addEventListener("pointercancel",F,{passive:!0}),document.addEventListener("focusin",X),document.addEventListener("focusout",Y),document.addEventListener("keydown",K),document.addEventListener("keyup",J),window.addEventListener("blur",Q),()=>{U=!1,cancelAnimationFrame(h),document.removeEventListener("pointerover",k),document.removeEventListener("pointerout",_),document.removeEventListener("pointerdown",I),document.removeEventListener("pointermove",$),document.removeEventListener("pointerup",F),document.removeEventListener("pointercancel",F),document.removeEventListener("focusin",X),document.removeEventListener("focusout",Y),document.removeEventListener("keydown",K),document.removeEventListener("keyup",J),window.removeEventListener("blur",Q),s.forEach((e,n)=>{e&&clearTimeout(e),n.classList.remove("lumen-pulso")}),p?.getExtension("WEBGL_lose_context")?.loseContext(),r?.remove()}}function oe(t,o){let s=[...t.querySelectorAll(".hh-pie-l")];if(!s.length)return()=>{};let r={u:.5,x:0,y:0,dentro:!1},p=(a,m,g,E)=>{t.style.setProperty("--pb",a.toFixed(2)+"%"),t.style.setProperty("--ppx",m.toFixed(1)+"px"),t.style.setProperty("--ppy",g.toFixed(1)+"px"),t.style.setProperty("--pg",E.toFixed(3))},i=()=>{t.style.setProperty("--pie-w",t.offsetWidth+"px"),t.style.setProperty("--pie-h",t.offsetHeight+"px"),s.forEach((a,m)=>{let g=0,E=0,k=a;for(;k&&k!==t;)g+=k.offsetLeft,E+=k.offsetTop,k=k.offsetParent;a.style.setProperty("--lx",g+"px"),a.style.setProperty("--ly",E+"px"),m===0&&(t.style.setProperty("--pie-top",E+"px"),t.style.setProperty("--pie-bot",E+a.offsetHeight*.92+"px"))})},l=!0;i();let c=new ResizeObserver(i);c.observe(t),document.fonts?.ready.then(()=>l&&i());let h=a=>{let m=t.getBoundingClientRect();r.x=a.clientX-m.left,r.y=a.clientY-m.top,r.u=m.width?r.x/m.width:.5,r.dentro=a.type!=="pointerleave",o&&p(58,r.x,r.y,r.dentro?1:0)};t.addEventListener("pointermove",h,{passive:!0}),t.addEventListener("pointerenter",h,{passive:!0}),t.addEventListener("pointerleave",h,{passive:!0});let b=a=>{let m=a.target.closest?.(".hh-pie-l");!m||o||(m.classList.remove("is-salto"),m.offsetWidth,m.classList.add("is-salto"))},T=a=>a.target.classList?.remove("is-salto");t.addEventListener("click",b),t.addEventListener("animationend",T),o||t.classList.add("is-oculto");let A=(a,m,g,E)=>m+(a-m)*Math.pow(1-g,E*60),R=0,H=0,u=performance.now()/1e3,v=58,w=0,C=0,y=0,O=a=>{let m=Math.min(.1,Math.max(0,(a-H)/1e3));H=a,u+=m;let g=58+9*(.7*Math.sin(u*.21)+.3*Math.sin(u*.077+1.3)),E=r.dentro?(30+52*Math.min(1,Math.max(0,r.u)))*.75+g*.25:g;v=A(v,E,.035,m),w=A(w,r.x,.16,m),C=A(C,r.y,.16,m),y=A(y,r.dentro?1:0,.06,m),p(v,w,C,y),R=requestAnimationFrame(O)},S=new IntersectionObserver(([a])=>{a.isIntersecting&&t.classList.remove("is-oculto"),!o&&(cancelAnimationFrame(R),R=0,a.isIntersecting&&(H=performance.now(),R=requestAnimationFrame(O)))},{threshold:.12});return S.observe(t),()=>{l=!1,cancelAnimationFrame(R),S.disconnect(),c.disconnect(),t.removeEventListener("pointermove",h),t.removeEventListener("pointerenter",h),t.removeEventListener("pointerleave",h),t.removeEventListener("click",b),t.removeEventListener("animationend",T)}}ne();var D=document.querySelector(".hh"),G=W();if(D&&!G){D.classList.add("hh-rv");let t=new IntersectionObserver(i=>{for(let l of i)l.isIntersecting&&(l.target.classList.add("is-in"),t.unobserve(l.target))},{rootMargin:"0px 0px -12% 0px",threshold:.08});D.querySelectorAll("[data-rv]").forEach(i=>t.observe(i));let o=".hh-sec-t, .hh-cap-t",s=".hh-rot, .hh-cap-kicker, .hh-sec-p, .hh-cap-meta, .hh-cap-cuerpo, .hh-mani-p",r=new Map;D.querySelectorAll(`${o}, ${s}`).forEach(i=>{let l=i.parentElement??D,c=r.get(l)??[];i.style.setProperty("--tx-i",String(c.length)),i.classList.add("hh-tx",i.matches(o)?"is-t":"is-p"),r.set(l,[...c,i])});let p=new IntersectionObserver(i=>{for(let l of i)l.isIntersecting&&(r.get(l.target)?.forEach(c=>c.classList.add("is-in")),p.unobserve(l.target))},{rootMargin:"0px 0px -12% 0px",threshold:0});r.forEach((i,l)=>p.observe(l))}if(D&&!G){let t=[...D.querySelectorAll("[data-cuenta]")],o=t[0]?.closest("ul");if(o){let s=(c,h)=>{c.textContent=String(h).padStart(2,"0")};t.forEach(c=>s(c,0));let r=1600,p=180,i=c=>1-Math.pow(1-c,4),l=new IntersectionObserver(([c])=>{if(!c.isIntersecting)return;l.disconnect();let h=performance.now(),b=t.map(A=>Number(A.dataset.cuenta)||0),T=A=>{let R=!1;t.forEach((H,u)=>{let v=Math.min(1,Math.max(0,(A-h-u*p)/r));s(H,Math.round(b[u]*i(v))),v<1&&(R=!0)}),R&&requestAnimationFrame(T)};requestAnimationFrame(T)},{rootMargin:"0px 0px -12% 0px",threshold:.3});l.observe(o)}}if(!G){let t=new IntersectionObserver(o=>{for(let s of o){let r=s.target;!s.isIntersecting||r.dataset.corriendo||(r.dataset.corriendo="1",r.classList.remove("is-go"),r.getBoundingClientRect(),r.classList.add("is-go"))}},{threshold:.4});document.querySelectorAll(".hh .hv-logo--view").forEach(o=>{t.observe(o),o.addEventListener("animationend",s=>{let r=s.target;s.animationName==="hv-logo-stroke"&&r.matches(".hv-logo-stroke:last-of-type")&&delete o.dataset.corriendo})})}document.querySelectorAll("[data-app]").forEach(t=>new IntersectionObserver(([o])=>t.classList.toggle("is-viendo",o.isIntersecting)).observe(t));document.querySelectorAll(".hh-rayo").forEach(t=>new IntersectionObserver(([o])=>t.classList.toggle("is-viendo",o.isIntersecting)).observe(t));document.querySelectorAll("[data-colmena]").forEach(t=>{let o=JSON.parse(t.querySelector("[data-agentes]")?.textContent||"[]"),s=t.querySelector("[data-ficha]"),r=[...t.querySelectorAll(".hh-col-nodo")],p=[...t.querySelectorAll(".hh-col-puente")],i=u=>Number(u.getAttribute("data-i")),l=u=>String(o[u]?.id),c=(u,v)=>{let w=l(u);p.forEach(y=>y.classList.toggle(v,u>=0&&(y.dataset.a===w||y.dataset.b===w)));let C=u>=0?o[u].connected:[];r.forEach(y=>y.classList.toggle(v,C.includes(o[i(y)].label)))},h=u=>s.querySelector(`[data-f="${u}"]`),b=-1,T=-1,A=0,R=u=>{if(b=b===u?-1:u,r.forEach(C=>C.setAttribute("aria-pressed",String(i(C)===b))),c(b,"is-sel"),t.classList.toggle("is-abierta",b>=0),s.hidden=b<0,b<0)return;let v=o[b];h("rot").textContent=`Agente \xB7 ${v.label}`,h("headline").textContent=v.headline,h("desc").textContent=v.desc.replace(/\.\s+/g,`.
`),h("stat").textContent=v.stat,h("statLabel").textContent=v.statLabel,h("energy").textContent=`${v.energy}%`;let w=h("barra");w.style.width="0",requestAnimationFrame(()=>requestAnimationFrame(()=>{w.style.width=`${v.energy}%`})),h("wa").href=v.wa,h("connected").replaceChildren(...v.connected.map(C=>{let y=document.createElement("button");return y.type="button",y.textContent=C,y.addEventListener("click",()=>{b=-1,R(o.findIndex(O=>O.label===C))}),y}))};r.forEach(u=>{let v=i(u);u.addEventListener("click",()=>R(v)),u.addEventListener("keydown",w=>{(w.key==="Enter"||w.key===" ")&&(w.preventDefault(),R(v))}),u.addEventListener("mouseenter",()=>{T=v,A=performance.now(),c(v,"is-on")}),u.addEventListener("mouseleave",()=>{T=-1,c(-1,"is-on")})}),s.querySelector("[data-cerrar]")?.addEventListener("click",()=>{b=-1,R(-1),r.find(u=>u.getClientRects().length)?.focus({preventScroll:!0})});let H=!matchMedia("(prefers-reduced-motion: reduce)").matches;if(ye(t,r,()=>performance.now()-A<1400?T:-1,H),H&&t.classList.add("is-lista"),new IntersectionObserver(([u])=>{t.classList.toggle("is-viendo",u.isIntersecting),u.isIntersecting&&u.intersectionRatio>.25&&t.classList.add("is-desplegada")},{threshold:[0,.3]}).observe(t),H&&matchMedia("(hover: hover) and (pointer: fine)").matches){let u=0;t.addEventListener("pointermove",v=>{u||(u=requestAnimationFrame(()=>{u=0;let w=t.getBoundingClientRect(),C=(v.clientX-w.left)/w.width-.5,y=(v.clientY-w.top)/w.height-.5;t.style.setProperty("--ry",`${(C*9).toFixed(2)}deg`),t.style.setProperty("--rx",`${(-y*7).toFixed(2)}deg`)}))}),t.addEventListener("pointerleave",()=>{t.style.removeProperty("--rx"),t.style.removeProperty("--ry")})}});var re=6e3;function ye(t,o,s,r){let p=t.querySelector(".hh-col-puny");if(!p||V()===0)return;let i=[],l="x",c=null,h=null,b=!1,T=0,A=0,R=0,H=()=>{let S=[...t.querySelectorAll(".hh-colmena-svg")].find(I=>I.getClientRects().length);if(!S)return;l=S.classList.contains("is-alto")?"y":"x",c=S.querySelector(".hh-col-haz");let a=p.getBoundingClientRect(),m=a.left+a.width/2,g=a.top+a.height/2;i=o.filter(I=>S.contains(I)).map(I=>{let F=I.getBoundingClientRect();return{i:Number(I.dataset.i),x:(F.left+F.width/2-m)/a.width,y:(F.top+F.height/2-g)/a.height,d:0}});let E=I=>l==="x"?I.x:I.y,k=Math.min(...i.map(E),0),_=Math.max(...i.map(E),0);i.forEach(I=>{I.d=(E(I)-k)/(_-k)})},u=S=>{let a=Math.max(...i.map(E=>Math.abs(l==="x"?E.y:E.x)),.001),m=(l==="x"?S.y:S.x)/a*.85,g=S.d*2-1;return l==="x"?[g,m]:[m,g]},v=S=>{let a=[...i].sort((g,E)=>Math.abs(g.d-S)-Math.abs(E.d-S)),m=a.filter(g=>Math.abs(g.d-a[0].d)<.02);return m[R%m.length]},w=S=>{let[a,m]=u(v(S)),g=S*2-1;return l==="x"?[g,m]:[a,g]},C=()=>{if(T=0,!h||!b)return;let a=Number(c?.getAnimations()[0]?.currentTime??0)%re/re;a<A&&R++,A<.25&&a>=.25&&h.parpadear(),A=a;let m=i.find(E=>E.i===s()),g=[0,0];m?g=u(m):a<.5?g=w(a/.5):a>=.57&&a<.84&&(g=w(1-(a-.57)/.267)),h.mirar(g),T=requestAnimationFrame(C)},y=()=>{h?.setRunning(b&&!document.hidden),b&&!T&&r&&(T=requestAnimationFrame(C))},O=!1;new IntersectionObserver(([S])=>{b=S.isIntersecting,b&&!O&&(O=!0,import("./parte-HTD2Q3IF.js").then(({crearPeekBlob:a})=>{h=a(p,{color:"#7c3aed",eyeColor:"#ffffff",background:"#7c3aed",glow:"#7c3aed",borde:0,textColor:"#ffd1ea",wordmark:"PUNY",font:'"Orbitron", system-ui, sans-serif',energy:.62,aberration:1.1,floor:.3,zoom:1.85,alzarOjos:80,alcance:2.3,quieto:!r}),h&&(t.classList.add("is-puny"),H(),setTimeout(H,2200),new ResizeObserver(H).observe(t),t.querySelectorAll("[data-nucleo]").forEach(m=>m.addEventListener("click",()=>h?.agachar())),y())})),y()}).observe(t),document.addEventListener("visibilitychange",y)}function ie(t,o,s="0px"){let r=t.querySelector("canvas"),p=V();if(!r||p===0)return;let i=null,l=!1,c=!1,h=()=>i?.setRunning(l&&!document.hidden),b=async()=>{if(i||await Z())return;i=await(await o())(r,{tier:p,still:G,onReady:()=>t.classList.add("is-live")}),h()};new IntersectionObserver(([T])=>{l=T.isIntersecting,l&&!c&&(c=!0,j(b,{waitForGesture:p<2})),h()},{rootMargin:s}).observe(t),document.addEventListener("visibilitychange",h)}document.querySelectorAll(".hh .hm").forEach(t=>ie(t,async()=>(await import("./parte-5C3N5LP7.js")).createHMark,"80px"));document.querySelectorAll(".hh .hive").forEach(t=>ie(t,async()=>(await import("./parte-VY65JVDZ.js")).createHive));matchMedia("(hover: hover) and (pointer: fine)").matches&&document.querySelectorAll("[data-carril]").forEach(t=>{let o=t.querySelector("ol"),s=[...t.querySelectorAll("[data-carril-paso]")],r=()=>{let p=o.scrollWidth-o.clientWidth>4;for(let i of s){i.hidden=!p;let l=Number(i.dataset.carrilPaso)<0?o.scrollLeft<=4:o.scrollLeft>=o.scrollWidth-o.clientWidth-4;i.toggleAttribute("data-tope",l)}};for(let p of s)p.addEventListener("click",()=>{let i=o.querySelector("li"),l=i?i.getBoundingClientRect().width+parseFloat(getComputedStyle(o).columnGap||"0"):o.clientWidth*.8,c=Math.max(1,Math.floor(o.clientWidth/l));o.scrollBy({left:Number(p.dataset.carrilPaso)*l*c,behavior:G?"auto":"smooth"})});o.addEventListener("scroll",r,{passive:!0}),new ResizeObserver(r).observe(o),r()});document.querySelectorAll("[data-pie]").forEach(t=>oe(t,G));document.addEventListener("click",t=>{t.target.closest?.("[data-arriba]")&&(t.preventDefault(),scrollTo({top:0,behavior:G?"auto":"smooth"}))});
