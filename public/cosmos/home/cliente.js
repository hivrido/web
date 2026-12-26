import{a as X,b as Y,c as Q,d as Z}from"./parte-SYHQQIWG.js";import"./parte-HZJC7ONA.js";var ae=["[data-lumen]","button","[role='button']","a[class*='btn']","a[class*='Btn']","a[class*='cta']","a[class*='boton']",".hh-haz",".hp-haz",".luz-borde"].join(","),ge=[[.486,.227,.929],[.655,.545,.98],[.91,.788,.478]],xe=18,ye=140,Ee=720,Le=4,ie=1.3,Ce=550,Me=`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,Se=`#version 300 es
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
}`,we=["uOrigen","uRes","uRadio","uDpr","uTime","uMouse","uBrillo","uPress","uClick","uC1","uC2","uC3","uGanancia"],$=null;function Ae(e,t){let n=e.trim();if(!n||($??=document.createElement("canvas").getContext("2d"),!$))return t;let r="#010203";$.fillStyle=r,$.fillStyle=n;let a=String($.fillStyle);if(a===r)return t;if(a.startsWith("#")){let u=parseInt(a.slice(1,7),16);return[(u>>16&255)/255,(u>>8&255)/255,(u&255)/255]}let i=a.match(/[\d.]+/g);return i&&i.length>=3?[+i[0]/255,+i[1]/255,+i[2]/255]:t}function Re(e){let t=parseFloat(e.getPropertyValue("--lumen-ganancia"));if(t>0)return Math.min(t,1.5);if(e.backgroundImage.includes("gradient"))return .55;let n=e.backgroundColor.match(/[\d.]+/g);if(!n)return 1;let r=n.length>3?+n[3]:1,a=(.2126*+n[0]+.7152*+n[1]+.0722*+n[2])/255;return r>.5&&a>.12?.55:1}function Te(e,t){let n=e.borderTopLeftRadius,r=parseFloat(n)||0;return n.includes("%")?r/100*Math.min(t.width,t.height):r}var j=!1;function se(){if(j||typeof window>"u")return()=>{};j=!0;let e=X(),t=[],n=new Map,r=null,a=null,i={},u=!1,s=1,d=0,v=0,L=2.3,E=-1e4,C=-1e4;function T(o){let l=(b,H)=>{let q=o.createShader(b);return o.shaderSource(q,H),o.compileShader(q),o.getShaderParameter(q,o.COMPILE_STATUS)?q:(console.error("[lumen]",o.getShaderInfoLog(q)),null)},g=l(o.VERTEX_SHADER,Me),P=l(o.FRAGMENT_SHADER,Se);if(!g||!P)return!1;let R=o.createProgram();return o.attachShader(R,g),o.attachShader(R,P),o.linkProgram(R),o.deleteShader(g),o.deleteShader(P),o.getProgramParameter(R,o.LINK_STATUS)?(o.useProgram(R),i=Object.fromEntries(we.map(b=>[b,o.getUniformLocation(R,b)])),o.enable(o.BLEND),o.blendFunc(o.ONE,o.ONE_MINUS_SRC_ALPHA),!0):!1}function p(){if(a||u)return!!a;let o=document.createElement("canvas");o.setAttribute("aria-hidden","true"),o.className="lumen-capa";let l=CSS.supports("mix-blend-mode","plus-lighter")?"plus-lighter":"screen";o.style.cssText=`position:fixed;left:0;top:0;pointer-events:none;z-index:2147483000;mix-blend-mode:${l};display:none`;let g=o.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,powerPreference:"low-power"});return!g||!T(g)?(u=!0,!1):(o.addEventListener("webglcontextlost",P=>{P.preventDefault(),a=null}),o.addEventListener("webglcontextrestored",()=>{T(g)?a=g:u=!0}),document.body.appendChild(o),r=o,a=g,!0)}let f=6;function w(o){let l=1/0,g=1/0,P=-1/0,R=-1/0;for(let G of o)l=Math.min(l,G.left),g=Math.min(g,G.top),P=Math.max(P,G.right),R=Math.max(R,G.bottom);l=Math.max(0,Math.floor(l-f)),g=Math.max(0,Math.floor(g-f)),P=Math.min(innerWidth,Math.ceil(P+f)),R=Math.min(innerHeight,Math.ceil(R+f)),s=Math.min(window.devicePixelRatio||1,2);let b=r,H=Math.ceil((P-l)*s/32)*32,q=Math.ceil((R-g)*s/32)*32;(b.width<H||b.height<q||b.width>H*2||b.height>q*2)&&(b.width=Math.max(H,32),b.height=Math.max(q,32));let F=`${b.width/s}px`,V=`${b.height/s}px`;return b.style.width!==F&&(b.style.width=F),b.style.height!==V&&(b.style.height=V),b.style.transform=`translate(${l}px, ${g}px)`,{l,t:g}}function A(o){let l=o?.closest?.(ae);if(!l||l.closest("[data-lumen]")?.getAttribute("data-lumen")==="off"||l.matches(":disabled, [aria-disabled='true']"))return null;let g=l.getBoundingClientRect();return g.height<xe||g.height>ye||g.width>Ee?null:l}function h(o,l,g){if(t.some(q=>q.el===o&&q.activo)||!p())return;let P=o.getBoundingClientRect(),R=getComputedStyle(o),b={el:o,fx:l===null?.5:(l-P.left)/P.width,fy:g===null?.5:(g-P.top)/P.height,inicio:performance.now(),edad:0,brillo:0,activo:!0,colores:[1,2,3].map(q=>Ae(R.getPropertyValue(`--lumen-${q}`),ge[q-1])),radio:Te(R,P),ganancia:Re(R)},H=t.findIndex(q=>q.el===o);H>=0&&t.splice(H,1),t.push(b),t.length>Le&&t.shift(),d||(r.style.display="block",v=performance.now(),d=requestAnimationFrame(c))}function S(o){for(let l of t)(!o||l.el===o)&&(l.activo=!1)}function y(o){let l=n.get(o);l&&clearTimeout(l),n.set(o,0),o.classList.add("lumen-pulso")}function m(){n.forEach((o,l)=>{o||n.set(l,setTimeout(()=>{l.classList.remove("lumen-pulso"),n.delete(l)},Ce))})}function c(o){let l=Math.min(Math.max(0,(o-v)/1e3),.25);v=o,e||(L+=l*1.6);let g=a;(!g||!r)&&(t.length=0);let P=new Map;for(let R=t.length-1;R>=0;R--){let b=t[R];b.edad=Math.max(0,(o-b.inicio)/1e3);let H=b.activo||b.edad<.3?1:0,q=H>b.brillo?.06:.3;b.brillo+=(H-b.brillo)*(1-Math.exp(-l/q));let F=b.el.isConnected?b.el.getBoundingClientRect():null,V=F?F.left+F.width/2:0,G=F?F.top+F.height/2:0,be=F&&V>=0&&G>=0&&V<innerWidth&&G<innerHeight&&!b.el.contains(document.elementFromPoint(V,G));if(!F||!F.width||be||!b.activo&&b.edad>ie&&b.brillo<.02){t.splice(R,1);continue}P.set(b,F)}if(g&&r&&P.size){let{l:R,t:b}=w([...P.values()]);g.viewport(0,0,r.width,r.height),g.clearColor(0,0,0,0),g.clear(g.COLOR_BUFFER_BIT),P.forEach((H,q)=>x(g,q,H,R,b))}t.length?d=requestAnimationFrame(c):(d=0,r&&(r.style.display="none"))}function x(o,l,g,P,R){let b=g.width*s,H=g.height*s,q=(g.left-P)*s,F=r.height-(g.bottom-R)*s;o.viewport(Math.floor(q),Math.floor(F),Math.ceil(b)+1,Math.ceil(H)+1),o.uniform2f(i.uOrigen,q,F),o.uniform2f(i.uRes,b,H),o.uniform1f(i.uRadio,l.radio*s),o.uniform1f(i.uDpr,s),o.uniform1f(i.uTime,L),o.uniform2f(i.uMouse,(E-g.left)*s,(g.bottom-C)*s),o.uniform1f(i.uBrillo,l.brillo*l.ganancia),o.uniform1f(i.uGanancia,l.ganancia),o.uniform1f(i.uPress,l.activo?1:0),o.uniform3f(i.uClick,l.fx*b,(1-l.fy)*H,e||l.edad>ie?-1:l.edad),o.uniform3f(i.uC1,...l.colores[0]),o.uniform3f(i.uC2,...l.colores[1]),o.uniform3f(i.uC3,...l.colores[2]),o.drawArrays(o.TRIANGLES,0,3)}let M=new Set,I=o=>{if(o.pointerType==="touch")return;let l=A(o.target);l&&h(l,o.clientX,o.clientY)},D=o=>{if(o.pointerType==="touch")return;let l=o.target?.closest?.(ae);l&&!l.contains(o.relatedTarget)&&S(l)},k=o=>{if(o.button!==0)return;E=o.clientX,C=o.clientY;let l=A(o.target);l&&(y(l),o.pointerType==="touch"&&(M.add(l),h(l,o.clientX,o.clientY)))},O=()=>{m(),M.forEach(o=>S(o)),M.clear()},z=o=>{E=o.clientX,C=o.clientY},W=o=>{let l=A(o.target);l?.matches(":focus-visible")&&h(l,null,null)},U=o=>{let l=A(o.target);l&&!l.matches(":hover")&&S(l)},N=o=>{if(o.repeat||o.key!=="Enter"&&o.key!==" ")return;let l=A(document.activeElement);l&&y(l)},oe=o=>{(o.key==="Enter"||o.key===" ")&&m()},re=()=>{S(),m()};return document.addEventListener("pointerover",I,{passive:!0}),document.addEventListener("pointerout",D,{passive:!0}),document.addEventListener("pointerdown",k,{passive:!0}),document.addEventListener("pointermove",z,{passive:!0}),document.addEventListener("pointerup",O,{passive:!0}),document.addEventListener("pointercancel",O,{passive:!0}),document.addEventListener("focusin",W),document.addEventListener("focusout",U),document.addEventListener("keydown",N),document.addEventListener("keyup",oe),window.addEventListener("blur",re),()=>{j=!1,cancelAnimationFrame(d),document.removeEventListener("pointerover",I),document.removeEventListener("pointerout",D),document.removeEventListener("pointerdown",k),document.removeEventListener("pointermove",z),document.removeEventListener("pointerup",O),document.removeEventListener("pointercancel",O),document.removeEventListener("focusin",W),document.removeEventListener("focusout",U),document.removeEventListener("keydown",N),document.removeEventListener("keyup",oe),window.removeEventListener("blur",re),n.forEach((o,l)=>{o&&clearTimeout(o),l.classList.remove("lumen-pulso")}),a?.getExtension("WEBGL_lose_context")?.loseContext(),r?.remove()}}function le(e,t){let n=[...e.querySelectorAll(".hh-pie-l")];if(!n.length)return()=>{};let r={u:.5,x:0,y:0,dentro:!1},a=(m,c,x,M)=>{e.style.setProperty("--pb",m.toFixed(2)+"%"),e.style.setProperty("--ppx",c.toFixed(1)+"px"),e.style.setProperty("--ppy",x.toFixed(1)+"px"),e.style.setProperty("--pg",M.toFixed(3))},i=()=>{e.style.setProperty("--pie-w",e.offsetWidth+"px"),e.style.setProperty("--pie-h",e.offsetHeight+"px"),n.forEach((m,c)=>{let x=0,M=0,I=m;for(;I&&I!==e;)x+=I.offsetLeft,M+=I.offsetTop,I=I.offsetParent;m.style.setProperty("--lx",x+"px"),m.style.setProperty("--ly",M+"px"),c===0&&(e.style.setProperty("--pie-top",M+"px"),e.style.setProperty("--pie-bot",M+m.offsetHeight*.92+"px"))})},u=!0;i();let s=new ResizeObserver(i);s.observe(e),document.fonts?.ready.then(()=>u&&i());let d=m=>{let c=e.getBoundingClientRect();r.x=m.clientX-c.left,r.y=m.clientY-c.top,r.u=c.width?r.x/c.width:.5,r.dentro=m.type!=="pointerleave",t&&a(58,r.x,r.y,r.dentro?1:0)};e.addEventListener("pointermove",d,{passive:!0}),e.addEventListener("pointerenter",d,{passive:!0}),e.addEventListener("pointerleave",d,{passive:!0});let v=m=>{let c=m.target.closest?.(".hh-pie-l");!c||t||(c.classList.remove("is-salto"),c.offsetWidth,c.classList.add("is-salto"))},L=m=>m.target.classList?.remove("is-salto");e.addEventListener("click",v),e.addEventListener("animationend",L),t||e.classList.add("is-oculto");let E=(m,c,x,M)=>c+(m-c)*Math.pow(1-x,M*60),C=0,T=0,p=performance.now()/1e3,f=58,w=0,A=0,h=0,S=m=>{let c=Math.min(.1,Math.max(0,(m-T)/1e3));T=m,p+=c;let x=58+9*(.7*Math.sin(p*.21)+.3*Math.sin(p*.077+1.3)),M=r.dentro?(30+52*Math.min(1,Math.max(0,r.u)))*.75+x*.25:x;f=E(f,M,.035,c),w=E(w,r.x,.16,c),A=E(A,r.y,.16,c),h=E(h,r.dentro?1:0,.06,c),a(f,w,A,h),C=requestAnimationFrame(S)},y=new IntersectionObserver(([m])=>{m.isIntersecting&&e.classList.remove("is-oculto"),!t&&(cancelAnimationFrame(C),C=0,m.isIntersecting&&(T=performance.now(),C=requestAnimationFrame(S)))},{threshold:.12});return y.observe(e),()=>{u=!1,cancelAnimationFrame(C),y.disconnect(),s.disconnect(),e.removeEventListener("pointermove",d),e.removeEventListener("pointerenter",d),e.removeEventListener("pointerleave",d),e.removeEventListener("click",v),e.removeEventListener("animationend",L)}}async function ce(e,t=[600,2500]){for(let n=0;;n++)try{return await e()}catch{if(n>=t.length)return null;await new Promise(r=>setTimeout(r,t[n]))}}function me(e){if(e.dataset.montada)return;e.dataset.montada="1";let t=JSON.parse(e.querySelector("[data-agentes]")?.textContent||"[]"),n=e.querySelector("[data-ficha]"),r=[...e.querySelectorAll(".hh-col-nodo")],a=[...e.querySelectorAll(".hh-col-puente")],i=p=>Number(p.getAttribute("data-i")),u=p=>String(t[p]?.id),s=(p,f)=>{let w=u(p);a.forEach(h=>h.classList.toggle(f,p>=0&&(h.dataset.a===w||h.dataset.b===w)));let A=p>=0?t[p].connected:[];r.forEach(h=>h.classList.toggle(f,A.includes(t[i(h)].label)))},d=p=>n.querySelector(`[data-f="${p}"]`),v=-1,L=-1,E=0,C=p=>{if(v=v===p?-1:p,r.forEach(A=>A.setAttribute("aria-pressed",String(i(A)===v))),s(v,"is-sel"),e.classList.toggle("is-abierta",v>=0),n.hidden=v<0,v<0)return;let f=t[v];d("rot").textContent=`Agente \xB7 ${f.label}`,d("headline").textContent=f.headline,d("desc").textContent=f.desc.replace(/\.\s+/g,`.
`),d("stat").textContent=f.stat,d("statLabel").textContent=f.statLabel,d("energy").textContent=`${f.energy}%`;let w=d("barra");w.style.width="0",requestAnimationFrame(()=>requestAnimationFrame(()=>{w.style.width=`${f.energy}%`})),d("wa").href=f.wa,d("connected").replaceChildren(...f.connected.map(A=>{let h=document.createElement("button");return h.type="button",h.textContent=A,h.addEventListener("click",()=>{v=-1,C(t.findIndex(S=>S.label===A))}),h}))};r.forEach(p=>{let f=i(p);p.addEventListener("click",()=>C(f)),p.addEventListener("keydown",w=>{(w.key==="Enter"||w.key===" ")&&(w.preventDefault(),C(f))}),p.addEventListener("mouseenter",()=>{L=f,E=performance.now(),s(f,"is-on")}),p.addEventListener("mouseleave",()=>{L=-1,s(-1,"is-on")})}),n.querySelector("[data-cerrar]")?.addEventListener("click",()=>{v=-1,C(-1),r.find(p=>p.getClientRects().length)?.focus({preventScroll:!0})});let T=!matchMedia("(prefers-reduced-motion: reduce)").matches;if(Pe(e,r,()=>performance.now()-E<1400?L:-1,T),T&&e.classList.add("is-lista"),new IntersectionObserver(([p])=>{e.classList.toggle("is-viendo",p.isIntersecting),p.isIntersecting&&p.intersectionRatio>.25&&e.classList.add("is-desplegada")},{threshold:[0,.3]}).observe(e),T&&matchMedia("(hover: hover) and (pointer: fine)").matches){let p=0;e.addEventListener("pointermove",f=>{p||(p=requestAnimationFrame(()=>{p=0;let w=e.getBoundingClientRect(),A=(f.clientX-w.left)/w.width-.5,h=(f.clientY-w.top)/w.height-.5;e.style.setProperty("--ry",`${(A*9).toFixed(2)}deg`),e.style.setProperty("--rx",`${(-h*7).toFixed(2)}deg`)}))}),e.addEventListener("pointerleave",()=>{e.style.removeProperty("--rx"),e.style.removeProperty("--ry")})}}var ue=6e3;function Pe(e,t,n,r){let a=e.querySelector(".hh-col-puny");if(!a||Y()===0)return;let i=[],u="x",s=null,d=null,v=!1,L=0,E=0,C=0,T=()=>{let y=[...e.querySelectorAll(".hh-colmena-svg")].find(k=>k.getClientRects().length);if(!y)return;u=y.classList.contains("is-alto")?"y":"x",s=y.querySelector(".hh-col-haz");let m=a.getBoundingClientRect(),c=m.left+m.width/2,x=m.top+m.height/2;i=t.filter(k=>y.contains(k)).map(k=>{let O=k.getBoundingClientRect();return{i:Number(k.dataset.i),x:(O.left+O.width/2-c)/m.width,y:(O.top+O.height/2-x)/m.height,d:0}});let M=k=>u==="x"?k.x:k.y,I=Math.min(...i.map(M),0),D=Math.max(...i.map(M),0);i.forEach(k=>{k.d=(M(k)-I)/(D-I)})},p=y=>{let m=Math.max(...i.map(M=>Math.abs(u==="x"?M.y:M.x)),.001),c=(u==="x"?y.y:y.x)/m*.85,x=y.d*2-1;return u==="x"?[x,c]:[c,x]},f=y=>{let m=[...i].sort((x,M)=>Math.abs(x.d-y)-Math.abs(M.d-y)),c=m.filter(x=>Math.abs(x.d-m[0].d)<.02);return c[C%c.length]},w=y=>{let[m,c]=p(f(y)),x=y*2-1;return u==="x"?[x,c]:[m,x]},A=()=>{if(L=0,!d||!v)return;let m=Number(s?.getAnimations()[0]?.currentTime??0)%ue/ue;m<E&&C++,E<.25&&m>=.25&&d.parpadear(),E=m;let c=i.find(M=>M.i===n()),x=[0,0];c?x=p(c):m<.5?x=w(m/.5):m>=.57&&m<.84&&(x=w(1-(m-.57)/.267)),d.mirar(x),L=requestAnimationFrame(A)},h=()=>{d?.setRunning(v&&!document.hidden),v&&!L&&r&&(L=requestAnimationFrame(A))},S=!1;new IntersectionObserver(([y])=>{v=y.isIntersecting,v&&!S&&(S=!0,ce(()=>import("./parte-UJUX5BOW.js")).then(m=>{m&&(d=m.crearPeekBlob(a,{color:"#7c3aed",eyeColor:"#ffffff",background:"#7c3aed",glow:"#7c3aed",borde:0,textColor:"#ffd1ea",wordmark:"PUNY",font:'"Orbitron", system-ui, sans-serif',energy:.62,aberration:1.1,floor:.3,zoom:1.85,alzarOjos:80,alcance:2.3,quieto:!r,alPerder:()=>{d=null,e.classList.remove("is-puny")}}),d&&(e.classList.add("is-puny"),T(),setTimeout(T,2200),new ResizeObserver(T).observe(e),e.querySelectorAll("[data-nucleo]").forEach(c=>c.addEventListener("click",()=>d?.agachar())),h()))})),h()}).observe(e),document.addEventListener("visibilitychange",h)}function te(e){let t=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((e||"").trim());if(!t)return[.6,.4,1];let n=t[1];n.length===3&&(n=n.split("").map(a=>a+a).join(""));let r=parseInt(n,16);return[(r>>16&255)/255,(r>>8&255)/255,(r&255)/255]}function qe(e){return"#"+e.map(t=>Math.round(Math.max(0,Math.min(1,t))*255).toString(16).padStart(2,"0")).join("")}function ee(e,t,n=0){let[r,a,i]=te(e),u=Math.max(r,a,i),s=Math.min(r,a,i),d=0,v=0,L=(u+s)/2;if(u!==s){let f=u-s;v=L>.5?f/(2-u-s):f/(u+s),d=u===r?(a-i)/f+(a<i?6:0):u===a?(i-r)/f+2:(r-a)/f+4,d*=60}d=(d+t+360)%360;let E=Math.max(0,Math.min(1,L+n)),C=E<.5?E*(1+v):E+v-E*v,T=2*E-C,p=f=>(f=(f+1)%1,f<1/6?T+(C-T)*6*f:f<1/2?C:f<2/3?T+(C-T)*(2/3-f)*6:T);return qe([p(d/360+1/3),p(d/360),p(d/360-1/3)])}function ne(e){return e.colors&&e.colors.length>=3?[e.colors[0],e.colors[1],e.colors[2]]:[ee(e.color,0,-.08),ee(e.color,48,.05),ee(e.color,-70,.05)]}var de={cloud:0,sprout:1,pebble:2,drop:3},ke="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}",He=`
precision highp float;
uniform vec2 uRes;
uniform float uShape;
uniform float uPhase;
uniform vec2 uLook;
uniform float uBlink;
uniform float uSquish;
uniform float uBob;
uniform float uHue;
uniform float uGlint;
uniform vec3 uColA;
uniform vec3 uColB;
uniform vec3 uColC;

mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float sdE(vec3 p,vec3 r){float k0=length(p/r);float k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float sdS(vec3 p,float r){return length(p)-r;}
float sdCap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}

vec3 toObj(vec3 p){
  p.y-=uBob*.05;
  p.xz=rot(-uLook.x*.32+.06*sin(uPhase*4.+1.3))*p.xz;
  p.yz=rot(uLook.y*.22)*p.yz;
  float s=uSquish*.11;
  p.y=(p.y+.78)/(1.-s)-.78;
  p.xz/=(1.+s*.8);
  return p;
}

float body(vec3 p){
  float d;
  if(uShape<.5){
    vec3 q=p;q.z*=1.22;
    d=sdS(q-vec3(0.,-.06,0.),.55);
    d=smin(d,sdS(q-vec3(-.52,-.2,0.),.38),.2);
    d=smin(d,sdS(q-vec3(.52,-.2,0.),.38),.2);
    d=smin(d,sdS(q-vec3(-.27,.33,0.),.4),.2);
    d=smin(d,sdS(q-vec3(.25,.39,0.),.44),.2);
    d=smin(d,sdE(q-vec3(0.,-.36,0.),vec3(.84,.32,.5)),.22);
    d/=1.22;
  }else if(uShape<1.5){
    d=sdE(p-vec3(0.,-.1,0.),vec3(.56,.64,.5));
    d=smin(d,sdE(p-vec3(-.25,-.7,.06),vec3(.17,.12,.17)),.12);
    d=smin(d,sdE(p-vec3(.25,-.7,.06),vec3(.17,.12,.17)),.12);
    d=smin(d,sdE(p-vec3(-.56,-.18,.02),vec3(.12,.17,.12)),.1);
    d=smin(d,sdE(p-vec3(.56,-.18,.02),vec3(.12,.17,.12)),.1);
    d=smin(d,sdCap(p,vec3(0.,.45,0.),vec3(.02,.7,0.),.055),.08);
    vec3 l=p-vec3(-.22,.78,0.);l.xy=rot(.55)*l.xy;
    d=smin(d,sdE(l,vec3(.26,.1,.075)),.05);
    vec3 r=p-vec3(.25,.83,0.);r.xy=rot(-.6)*r.xy;
    d=smin(d,sdE(r,vec3(.3,.115,.075)),.05);
  }else if(uShape<2.5){
    d=sdE(p-vec3(0.,-.16,0.),vec3(.74,.54,.58));
    d=smin(d,sdS(p-vec3(-.47,.3,-.02),.18),.13);
    d=smin(d,sdS(p-vec3(.47,.3,-.02),.18),.13);
    d=smin(d,sdE(p-vec3(-.74,-.26,.06),vec3(.17,.13,.13)),.1);
    d=smin(d,sdE(p-vec3(.74,-.26,.06),vec3(.17,.13,.13)),.1);
    d=smin(d,sdE(p-vec3(-.32,-.68,.08),vec3(.16,.11,.15)),.1);
    d=smin(d,sdE(p-vec3(.32,-.68,.08),vec3(.16,.11,.15)),.1);
  }else{
    vec3 q=p;q.z*=1.12;
    d=sdS(q-vec3(0.,-.24,0.),.58);
    d=smin(d,sdS(q-vec3(.03,.2,0.),.38),.26);
    d=smin(d,sdS(q-vec3(.08,.48,0.),.22),.18);
    d=smin(d,sdS(q-vec3(.17,.66,0.),.13),.14);
    d=smin(d,sdS(q-vec3(.27,.77,0.),.075),.1);
    d=smin(d,sdS(q-vec3(.37,.81,0.),.045),.07);
    d=smin(d,sdE(q-vec3(-.6,-.32,.05),vec3(.15,.11,.11)),.1);
    d=smin(d,sdE(q-vec3(.6,-.32,.05),vec3(.15,.11,.11)),.1);
    d/=1.12;
  }
  return d;
}
float map(vec3 p){return body(toObj(p))*.92;}
vec3 calcN(vec3 p){vec2 e=vec2(.0015,-.0015);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
float calcAO(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<=5;i++){float h=.04*float(i);o+=(h-map(p+n*h))*s;s*=.7;}return clamp(1.-2.4*o,0.,1.);}
float sbox(vec2 p,vec2 b,float k){vec2 d=abs(p)-b;float o=length(max(d,0.))+min(max(d.x,d.y),0.);return 1.-smoothstep(-k,k,o);}
vec3 film(float f){
  f=fract(f)*3.;
  return f<1.?mix(uColA,uColB,smoothstep(0.,1.,f)):f<2.?mix(uColB,uColC,smoothstep(0.,1.,f-1.)):mix(uColC,uColA,smoothstep(0.,1.,f-2.));
}
vec3 spectral(float x){return .5+.5*cos(6.2832*(x+vec3(0.,.33,.67)));}
float envLight(vec3 r){
  float u=atan(r.x,r.z);float v=r.y;
  float sky=smoothstep(-.3,1.,v)*.05;
  float b1=sbox(vec2(u+.62,v-.42),vec2(.1,.26),.09);
  float b2=sbox(vec2(u+.34,v-.46),vec2(.06,.22),.08);
  float b3=sbox(vec2(u-.6,v-.6),vec2(.26,.1),.12);
  float fl=smoothstep(.35,-.9,v)*.03;
  return sky+1.5*b1+1.1*b2+.55*b3+fl;
}

void main(){
  vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  float fov=.57;
  vec3 ro=vec3(0.,0.,3.4);
  vec3 rd=normalize(vec3(uv*fov,-1.));
  float px=fov/uRes.y;
  float t=2.2;float hit=-1.;float minR=1e9;float tMin=t;
  for(int i=0;i<110;i++){
    vec3 p=ro+rd*t;float d=map(p);
    float r=d/(t*px);
    if(r<minR){minR=r;tMin=t;}
    if(d<.0004*t){hit=t;break;}
    t+=d;
    if(t>4.8)break;
  }
  float a=hit>0.?1.:clamp(1.-minR,0.,1.);
  if(a<=0.){gl_FragColor=vec4(0.);return;}
  float tt=hit>0.?hit:tMin;
  vec3 p=ro+rd*tt;
  vec3 N=calcN(p);
  vec3 V=-rd;
  vec3 q=toObj(p);
  float ndv=max(dot(N,V),0.);
  float fres=pow(1.-ndv,2.6);
  vec3 L=normalize(vec3(-.55,.78,.6));
  float dif=clamp(dot(N,L)*.5+.5,0.,1.);
  float ao=calcAO(p,N);

  float band=.08*sin(uPhase*2.+q.y*4.2+q.x*2.6)+.05*sin(uPhase*3.-q.x*5.+q.y*2.);
  float f=.4*N.x+.5*N.y+.45*fres+uHue+band;
  vec3 base=film(f);
  vec3 deep=film(f+.4);

  vec3 col=base*(.1+1.*dif*dif*dif)+deep*.34*(1.-dif)*ndv;
  col+=base*base*1.05*pow(ndv,2.2);
  col*=mix(.3,1.,ao);
  float edge=smoothstep(.3,.9,1.-ndv);
  vec3 rim=spectral(f*1.3+fres*1.1+.12);
  col=mix(col,rim*1.3+base*.15,edge*.86*mix(.45,1.,ao));
  vec3 R=reflect(rd,N);
  float env=envLight(R);
  col+=vec3(1.)*env*(.16+.85*fres)*mix(.45,1.,ao);
  col+=vec3(1.)*pow(max(dot(R,L),0.),80.)*1.2;
  col+=rim*pow(max(dot(R,normalize(vec3(.8,-.25,.5))),0.),14.)*.4;

  float front=smoothstep(.12,.3,q.z);
  vec2 fx=q.xy;
  vec3 eyeCol=vec3(.035,.03,.07);
  vec3 blushCol=vec3(1.,.42,.62);
  vec3 glowCol=vec3(.75,1.,1.);
  vec2 eyeC;vec2 eyeR;float mouthY;float blush=0.;
  if(uShape<.5){eyeC=vec2(.19,.06);eyeR=vec2(.068,.098);mouthY=-.12;blush=1.;}
  else if(uShape<1.5){eyeC=vec2(.18,.04);eyeR=vec2(.064,.094);mouthY=-.15;}
  else if(uShape<2.5){eyeC=vec2(.22,-.04);eyeR=vec2(.07,.092);mouthY=-.2;blush=1.;}
  else{eyeC=vec2(.18,-.12);eyeR=vec2(.075,.075);mouthY=-.3;}
  vec2 look=vec2(uLook.x,-uLook.y)*.035;
  float sx=fx.x<0.?-1.:1.;
  vec2 e=fx-vec2(sx*eyeC.x,eyeC.y)-look;
  if(uShape<2.5){
    vec2 er=vec2(eyeR.x,eyeR.y*max(.08,1.-uBlink));
    float ed=length(e/er);
    float em=(1.-smoothstep(.82,1.,ed))*front;
    vec3 eye=eyeCol+vec3(1.)*env*.55+vec3(.3,.35,.5)*fres;
    vec2 cl=e/er-vec2(-.32,.38);
    eye+=vec3(1.)*(1.-smoothstep(.2,.32,length(cl)))*(1.-uBlink);
    eye+=vec3(1.)*(1.-smoothstep(.08,.14,length(e/er-vec2(.3,-.36))))*.6*(1.-uBlink);
    col=mix(col,eye,em);
  }else{
    float ad=abs(length(e+vec2(0.,.03))-.07);
    float up=smoothstep(-.045,-.015,e.y);
    float am=(1.-smoothstep(.012,.026,ad))*up*front;
    col=mix(col,eyeCol,am*.85);
    col+=glowCol*am*1.2;
    col+=glowCol*.3*(1.-smoothstep(0.,.05,ad))*up*front*(1.-smoothstep(.06,.12,length(e)));
  }
  vec2 mc=fx-vec2(look.x,mouthY+.055+look.y);
  float md=abs(length(mc)-.055);
  float mm=(1.-smoothstep(.01,.022,md))*step(mc.y,-.018)*front;
  col=mix(col,eyeCol,mm*.9);
  if(blush>.5){
    vec2 bc=vec2(abs(fx.x)-eyeC.x-.13,fx.y-eyeC.y+.12)-look;
    col+=blushCol*.32*exp(-dot(bc,bc)/.006)*front;
  }
  vec3 pearl=vec3(.94,.93,.97)+rim*.12*(1.-ndv)+vec3(1.)*env*.3;
  col=mix(col,pearl,uGlint*.7*smoothstep(.15,.7,ndv));
  col=1.-exp(-col*1.35);
  col=max(mix(vec3(dot(col,vec3(.299,.587,.114))),col,1.2),0.);
  col=pow(col,vec3(.96));
  gl_FragColor=vec4(col*a,a);
}`,K=class e{constructor(t,n,r){this.u={};this.alPerder=null;this.canvas=t,this.gl=n,t.addEventListener("webglcontextlost",()=>this.alPerder?.()),n.useProgram(r);let a=n.createBuffer();n.bindBuffer(n.ARRAY_BUFFER,a),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),n.STATIC_DRAW);let i=n.getAttribLocation(r,"a");n.enableVertexAttribArray(i),n.vertexAttribPointer(i,2,n.FLOAT,!1,0,0);for(let u of["uRes","uShape","uPhase","uLook","uBlink","uSquish","uBob","uHue","uGlint","uColA","uColB","uColC"])this.u[u]=n.getUniformLocation(r,u)}static async crear(){try{return await e.compilar()}catch{return null}}static async compilar(){let t=document.createElement("canvas"),n=t.getContext("webgl",{premultipliedAlpha:!0,alpha:!0,antialias:!1,preserveDrawingBuffer:!1,powerPreference:"low-power"});if(!n)return null;let r=(s,d)=>{let v=n.createShader(s);return n.shaderSource(v,d),n.compileShader(v),v},a=n.createProgram();n.attachShader(a,r(n.VERTEX_SHADER,ke)),n.attachShader(a,r(n.FRAGMENT_SHADER,He)),n.linkProgram(a);let i=n.getExtension("KHR_parallel_shader_compile"),u=()=>new Promise(s=>requestAnimationFrame(()=>s()));if(i)for(;!n.isContextLost()&&!n.getProgramParameter(a,i.COMPLETION_STATUS_KHR);)await u();else await u();return n.getProgramParameter(a,n.LINK_STATUS)?new e(t,n,a):null}draw(t,n,r){let a=this.gl;(this.canvas.width!==n||this.canvas.height!==r)&&(this.canvas.width=n,this.canvas.height=r),a.viewport(0,0,n,r),a.clearColor(0,0,0,0),a.clear(a.COLOR_BUFFER_BIT),a.uniform2f(this.u.uRes,n,r),a.uniform1f(this.u.uShape,t.shape),a.uniform1f(this.u.uPhase,t.phase),a.uniform2f(this.u.uLook,t.look[0],t.look[1]),a.uniform1f(this.u.uBlink,t.blink),a.uniform1f(this.u.uSquish,t.squish),a.uniform1f(this.u.uBob,t.bob),a.uniform1f(this.u.uHue,t.hue),a.uniform1f(this.u.uGlint,t.glint),a.uniform3fv(this.u.uColA,t.cols[0]),a.uniform3fv(this.u.uColB,t.cols[1]),a.uniform3fv(this.u.uColC,t.cols[2]),a.drawArrays(a.TRIANGLES,0,3)}dispose(){this.alPerder=null;let t=this.gl.getExtension("WEBGL_lose_context");t&&t.loseContext()}};function fe(e,t,n,r,a,i){e.clearRect(0,0,t,n);let u=n/300;e.save(),e.translate(t/2,n/2-i*6*u),e.scale(1+a*.08,1-a*.1);let s=110*u,d=e.createRadialGradient(-s*.35,-s*.4,s*.1,0,0,s);d.addColorStop(0,r[1]),d.addColorStop(.55,r[0]),d.addColorStop(1,r[2]),e.fillStyle=d,e.beginPath(),e.ellipse(0,0,s,s*.86,0,0,Math.PI*2),e.fill();let v=e.createRadialGradient(-s*.4,-s*.45,0,-s*.4,-s*.45,s*.45);v.addColorStop(0,"rgba(255,255,255,0.85)"),v.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=v,e.fill(),e.fillStyle="#0b0a12";for(let L of[-.24,.24])e.beginPath(),e.ellipse(L*s,-.02*s,.085*s,.12*s,0,0,Math.PI*2),e.fill();e.restore()}var he={puny:{id:"puny",nombre:"puny",shape:"drop",rol:`El cerebro
de la colmena`,funcion:`Coordina a los agentes,
decide y ejecuta
mientras dorm\xEDs.`,color:"#8B5CF6",colors:["#4C1D95","#8B5CF6","#E8C97A"],href:"/colmena-agentes/"},nimbo:{id:"nimbo",nombre:"Adys",shape:"cloud",rol:`Agente de
publicidad`,funcion:`Optimiza tus campa\xF1as
en Meta y Google
en tiempo real.`,color:"#A78BFA",colors:["#7C3AED","#FF1B8D","#E8C97A"],href:"/publicidad/"},brote:{id:"brote",nombre:"Pixel",shape:"sprout",rol:`Agente de
branding`,funcion:`Hace crecer tu marca
con piezas que llevan
su mismo tono.`,color:"#FF1B8D",colors:["#9D174D","#FF1B8D","#A78BFA"],href:"/branding/"},pixel:{id:"pixel",nombre:"Prompy",shape:"pebble",rol:`Agente de
dise\xF1o web`,funcion:`Cuida tu web y
responde a cada visita
en el primer minuto.`,color:"#E8C97A",colors:["#B07A1E","#E8C97A","#FF1B8D"],href:"/diseno-web/"}};var J=(e,t,n,r,a)=>{e.v+=((t-e.x)*n-e.v*r)*a,e.x+=e.v*a};function pe(e,{quieto:t,tier:n}){let r=null;n>0&&K.crear().then(h=>{r=h,h&&(h.alPerder=()=>{r=null,f()}),f()});let a=[];if(e.querySelectorAll("[data-agente]").forEach((h,S)=>{let y=h.querySelector("canvas"),m=y?.getContext("2d");if(!y||!m)return;let c={cv:y,ctx:m,id:h.dataset.agente,fase:S*1.37,lx:{v:0,x:0},ly:{v:0,x:0},sq:{v:0,x:0},hov:{v:0,x:0},encima:!1},x=()=>{c.sq.v-=9,f()};h.addEventListener("pointerenter",()=>{c.encima=!0,x()}),h.addEventListener("pointerleave",()=>{c.encima=!1,f()}),h.addEventListener("pointerdown",x),a.push(c)}),!a.length)return;let i=Math.min(n===2?1.5:1,devicePixelRatio||1),u=()=>{for(let h of a){let S=h.cv.getBoundingClientRect(),y=Math.max(40,Math.round(S.width*i)),m=Math.max(32,Math.round(S.height*i));(h.cv.width!==y||h.cv.height!==m)&&(h.cv.width=y,h.cv.height=m)}f()},s={x:0,y:0,hay:!1,cuando:-1};addEventListener("pointermove",h=>{s.x=h.clientX,s.y=h.clientY,s.hay=!0,s.cuando=performance.now(),d&&f()},{passive:!0});let d=!1,v=0,L=-1,E=-1,C=-1,T=h=>n===2&&h-s.cuando<1500||a.some(S=>S.encima)?0:1/31,p=h=>{if(v=0,!d){E=-1;return}L<0&&(L=h);let S=(h-L)/1e3;t||(v=requestAnimationFrame(p));let y=T(h);if(y&&C>=0&&S-C<y)return;let m=E<0?1/60:Math.min(.05,(h-E)/1e3);E=h,C=S;for(let c of a){let x=he[c.id],M=0,I=0;if(s.hay&&!t){let N=c.cv.getBoundingClientRect();M=Math.max(-1,Math.min(1,(s.x-(N.left+N.width/2))/(innerWidth*.35))),I=Math.max(-1,Math.min(1,(N.top+N.height/2-s.y)/(innerHeight*.45)))}else t||(M=.35*Math.sin(S*.45+c.fase),I=.18*Math.sin(S*.7+c.fase*2));J(c.lx,M,60,11,m),J(c.ly,I,60,11,m),J(c.hov,c.encima?1:0,40,12,m),J(c.sq,0,260,9,m);let D=t?0:c.lx.x,k=t?0:c.ly.x,O=(S+c.fase*1.3)%4.4,z={shape:de[x.shape],phase:t?.6:S*.9+c.fase,look:[D,k],blink:t?0:Math.max(0,1-Math.abs(O-.25)/.085),squish:t?0:Math.max(-1.2,Math.min(1.2,c.sq.x*.12)),bob:t?0:Math.sin(S*1.6+c.fase),hue:(t?0:.12*Math.sin(S*.5+c.fase))+.4*D+.3*k,glint:Math.max(0,Math.min(1,c.hov.x))*.8,cols:ne(x).map(te)},{width:W,height:U}=c.cv;r?(r.draw(z,W,U),c.ctx.clearRect(0,0,W,U),c.ctx.drawImage(r.canvas,0,0)):fe(c.ctx,W,U,ne(x),z.squish,z.bob)}};function f(){!v&&d&&(v=requestAnimationFrame(p))}let w=h=>{d=h&&!document.hidden,f()},A=!1;new IntersectionObserver(([h])=>{A=h.isIntersecting,w(A)}).observe(e),document.addEventListener("visibilitychange",()=>w(A)),new ResizeObserver(u).observe(e),u()}se();var _=document.querySelector(".hh"),B=X();if(_&&!B){_.classList.add("hh-rv");let e=new IntersectionObserver(i=>{for(let u of i)u.isIntersecting&&(u.target.classList.add("is-in"),e.unobserve(u.target))},{rootMargin:"0px 0px -12% 0px",threshold:.08});_.querySelectorAll("[data-rv]").forEach(i=>e.observe(i));let t=".hh-sec-t, .hh-cap-t",n=".hh-rot, .hh-cap-kicker, .hh-sec-p, .hh-cap-meta, .hh-cap-cuerpo, .hh-mani-p",r=new Map;_.querySelectorAll(`${t}, ${n}`).forEach(i=>{let u=i.parentElement??_,s=r.get(u)??[];i.style.setProperty("--tx-i",String(s.length)),i.classList.add("hh-tx",i.matches(t)?"is-t":"is-p"),r.set(u,[...s,i])});let a=new IntersectionObserver(i=>{for(let u of i)u.isIntersecting&&(r.get(u.target)?.forEach(s=>s.classList.add("is-in")),a.unobserve(u.target))},{rootMargin:"0px 0px -12% 0px",threshold:0});r.forEach((i,u)=>a.observe(u))}if(_&&!B){let e=[..._.querySelectorAll("[data-cuenta]")],t=e[0]?.closest("ul");if(t){let n=(s,d)=>{s.textContent=String(d).padStart(2,"0")};e.forEach(s=>n(s,0));let r=1600,a=180,i=s=>1-Math.pow(1-s,4),u=new IntersectionObserver(([s])=>{if(!s.isIntersecting)return;u.disconnect();let d=performance.now(),v=e.map(E=>Number(E.dataset.cuenta)||0),L=E=>{let C=!1;e.forEach((T,p)=>{let f=Math.min(1,Math.max(0,(E-d-p*a)/r));n(T,Math.round(v[p]*i(f))),f<1&&(C=!0)}),C&&requestAnimationFrame(L)};requestAnimationFrame(L)},{rootMargin:"0px 0px -12% 0px",threshold:.3});u.observe(t)}}if(!B){let e=new IntersectionObserver(t=>{for(let n of t){let r=n.target;!n.isIntersecting||r.dataset.corriendo||(r.dataset.corriendo="1",r.classList.remove("is-go"),r.getBoundingClientRect(),r.classList.add("is-go"))}},{threshold:.4});document.querySelectorAll(".hh .hv-logo--view").forEach(t=>{e.observe(t),t.addEventListener("animationend",n=>{let r=n.target;n.animationName==="hv-logo-stroke"&&r.matches(".hv-logo-stroke:last-of-type")&&delete t.dataset.corriendo})})}document.querySelectorAll("[data-app]").forEach(e=>new IntersectionObserver(([t])=>e.classList.toggle("is-viendo",t.isIntersecting)).observe(e));if("IntersectionObserver"in window){let e=new IntersectionObserver(t=>t.forEach(n=>n.target.classList.toggle("is-quieto",!n.isIntersecting)),{rootMargin:"300px 0px"});document.querySelectorAll(".hh > main > *, .hh > footer").forEach(t=>e.observe(t))}document.querySelectorAll(".hh-rayo").forEach(e=>new IntersectionObserver(([t])=>e.classList.toggle("is-viendo",t.isIntersecting)).observe(e));document.querySelectorAll("[data-colmena]").forEach(me);function ve(e,t,n="0px"){let r=e.querySelector("canvas"),a=Y();if(!r||a===0)return;let i=null,u=!1,s=!1,d=()=>i?.setRunning(u&&!document.hidden),v=async()=>{if(i||await Q())return;i=await(await t())(r,{tier:a,still:B,onReady:()=>e.classList.add("is-live")}),d()};new IntersectionObserver(([L])=>{u=L.isIntersecting,u&&!s&&(s=!0,Z(v,{waitForGesture:a<2})),d()},{rootMargin:n}).observe(e),document.addEventListener("visibilitychange",d)}document.querySelectorAll(".hh .hm").forEach(e=>ve(e,async()=>(await import("./parte-4LV4X53O.js")).createHMark,"80px"));document.querySelectorAll(".hh .hive").forEach(e=>ve(e,async()=>(await import("./parte-TMVWNHLW.js")).createHive));document.querySelectorAll("[data-humo]").forEach(e=>{let t=Y();if(t===0)return;let n=new IntersectionObserver(([r])=>{r.isIntersecting&&(n.disconnect(),Z(async()=>{if(await Q())return;let{montarHumo:a}=await import("./parte-5SZQ4SLM.js");a(e,{quieto:B,tier:t})},{timeout:800}))},{rootMargin:"400px 0px"});n.observe(e)});matchMedia("(hover: hover) and (pointer: fine)").matches&&document.querySelectorAll("[data-carril]").forEach(e=>{let t=e.querySelector("ol"),n=[...e.querySelectorAll("[data-carril-paso]")],r=()=>{let a=t.scrollWidth-t.clientWidth>4;for(let i of n){i.hidden=!a;let u=Number(i.dataset.carrilPaso)<0?t.scrollLeft<=4:t.scrollLeft>=t.scrollWidth-t.clientWidth-4;i.toggleAttribute("data-tope",u)}};for(let a of n)a.addEventListener("click",()=>{let i=t.querySelector("li"),u=i?i.getBoundingClientRect().width+parseFloat(getComputedStyle(t).columnGap||"0"):t.clientWidth*.8,s=Math.max(1,Math.floor(t.clientWidth/u));t.scrollBy({left:Number(a.dataset.carrilPaso)*u*s,behavior:B?"auto":"smooth"})});t.addEventListener("scroll",r,{passive:!0}),new ResizeObserver(r).observe(t),r()});document.querySelectorAll("[data-pie]").forEach(e=>le(e,B));document.addEventListener("click",e=>{e.target.closest?.("[data-arriba]")&&(e.preventDefault(),scrollTo({top:0,behavior:B?"auto":"smooth"}))});document.querySelectorAll("[data-testimonios]").forEach(e=>{let t=new IntersectionObserver(([n])=>{n.isIntersecting&&(t.disconnect(),import("./parte-BO6CVAHS.js").then(({montarTestimonios:r})=>r(e)))},{rootMargin:"600px 0px"});t.observe(e)});document.querySelectorAll("[data-agentes-hero]").forEach(e=>{let t=new IntersectionObserver(([n])=>{n.isIntersecting&&(t.disconnect(),pe(e,{quieto:B,tier:Y()}))},{rootMargin:"400px 0px"});t.observe(e)});
