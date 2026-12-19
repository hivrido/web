import{a as T,b as L,c as q,d as C}from"./parte-EIITQXQL.js";import{e as M}from"./parte-KX5USHVK.js";import"./parte-HZJC7ONA.js";var F=`#version 300 es
precision highp float;
in vec2 vUv;
uniform vec2 uRes, uMouse;
uniform float uTime, uScroll, uGain;
out vec4 o;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

// Devuelve: xy = centro de la celda, z = distancia al borde (0 en la arista).
vec3 hex(vec2 p){
  const vec2 s = vec2(1.0, 1.7320508);
  vec4 c = floor(vec4(p, p - vec2(0.5, 1.0)) / s.xyxy) + 0.5;
  vec4 h = vec4(p - c.xy * s, p - (c.zw + 0.5) * s);
  vec2 q = dot(h.xy, h.xy) < dot(h.zw, h.zw) ? h.xy : h.zw;
  vec2 id = dot(h.xy, h.xy) < dot(h.zw, h.zw) ? c.xy : c.zw + 0.5;
  q = abs(q);
  float d = max(dot(q, s * 0.5), q.x);
  return vec3(id, 0.5 - d);
}

void main(){
  vec2 px = vUv * uRes;
  float scale = 46.0;
  vec2 p = (px + vec2(0.0, uScroll * 0.25)) / scale;
  vec3 h = hex(p);
  vec2 center = h.xy * vec2(1.0, 1.7320508) * scale - vec2(0.0, uScroll * 0.25);

  float edge = 1.0 - smoothstep(0.0, 0.035, h.z);
  float rnd = hash(h.xy);

  // Pulsos: frentes de onda que cruzan la grilla en diagonal, con su ritmo.
  float wave = sin(dot(h.xy, vec2(0.34, 0.21)) - uTime * 0.9 + rnd * 1.2);
  float pulse = smoothstep(0.86, 1.0, wave);
  // Celdas sueltas que se prenden y apagan.
  float blink = smoothstep(0.985, 1.0, sin(uTime * 0.6 + rnd * 40.0));

  // El puntero enciende la colmena a su alrededor.
  float md = length(center - uMouse) / scale;
  float near = exp(-md * md * 0.09);

  vec3 noche = vec3(0.235, 0.063, 0.325);
  vec3 neon = vec3(0.675, 0.31, 0.776);
  vec3 ultra = vec3(0.51, 0.275, 0.686);

  float line = edge * (0.10 + 0.55 * pulse + 0.9 * near);
  float fill = (1.0 - edge) * (0.10 * pulse + 0.22 * blink + 0.16 * near * (0.4 + rnd));
  vec3 c = mix(noche, neon, clamp(pulse + near, 0.0, 1.0)) * line + ultra * fill;

  // Se apaga hacia los bordes: acompa\xF1a, no compite.
  vec2 v = vUv - 0.5;
  float vig = smoothstep(0.85, 0.2, length(v * vec2(1.0, 1.25)));
  float a = clamp(max(c.r, max(c.g, c.b)) * 1.6, 0.0, 1.0) * vig * uGain;
  o = vec4(c * vig * uGain, a);
}`;async function H(r,a){let e=T(r);if(!e)return null;let d=await L(e,C,F);if(!d)return null;let s=q(e,d,["uRes","uMouse","uTime","uScroll","uGain"]);e.bindVertexArray(e.createVertexArray()),e.useProgram(d);let l=a.tier===2?Math.min(devicePixelRatio||1,1.5):1,c=0,f=0,o={x:-9999,y:-9999,tx:-9999,ty:-9999},G=()=>{let t=r.getBoundingClientRect(),n=Math.max(2,Math.round(t.width*l)),i=Math.max(2,Math.round(t.height*l));n===c&&i===f||(c=n,f=i,r.width=n,r.height=i,e.viewport(0,0,n,i))},x=t=>{if(t.pointerType==="touch")return;let n=r.getBoundingClientRect();o.tx=(t.clientX-n.left)*l,o.ty=(n.height-(t.clientY-n.top))*l};a.still||addEventListener("pointermove",x,{passive:!0});let g=0,y=()=>{G(),o.x+=(o.tx-o.x)*.12,o.y+=(o.ty-o.y)*.12,e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.uniform2f(s.uRes,c,f),e.uniform2f(s.uMouse,o.x,o.y),e.uniform1f(s.uTime,g),e.uniform1f(s.uScroll,scrollY*l),e.uniform1f(s.uGain,1),e.drawArrays(e.TRIANGLES,0,3)},w=new M(1),m=0,h=!1,p=!1,u=0,R=0,E=!1,b=1e3/30,z=t=>{if(m=requestAnimationFrame(z),t-R<b-2)return;let n=u?t-u:b;u=t,R=t,g+=Math.min(n,100)/1e3,y(),E||(E=!0,a.onReady());let i=w.tick(n/2);i==="degrade"?(l=.75,c=0):i==="freeze"&&(p=!0,v())},A=()=>{h||p||a.still||(h=!0,u=0,m=requestAnimationFrame(z))},v=()=>{h=!1,cancelAnimationFrame(m)},S=t=>{t.preventDefault(),p=!0,v()};return r.addEventListener("webglcontextlost",S),a.still&&(y(),a.onReady()),{setRunning(t){t?A():v()},stats:()=>({fps:w.fps*.5}),dispose(){v(),removeEventListener("pointermove",x),r.removeEventListener("webglcontextlost",S),e.getExtension("WEBGL_lose_context")?.loseContext()}}}export{H as createHive};
