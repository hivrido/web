import{a as _e,b as L,c as S,d as Z,e as w,f as Ue,g as Le,h as Se}from"./parte-EIITQXQL.js";import{e as Pe}from"./parte-KX5USHVK.js";import{a as W,b as G,c as Be}from"./parte-RCB6VZSP.js";import"./parte-HZJC7ONA.js";var De=.42,se=.05,Ne=28*Math.PI/180,D=De/2,we=D+1/(Be*Math.tan(Ne/2));function Y(i,a){let t=i.length;return i.map((f,b)=>{let m=i[(b+t-1)%t],o=i[(b+1)%t],u=f[0]-m[0],l=f[1]-m[1],n=Math.hypot(u,l);u/=n,l/=n;let r=o[0]-f[0],c=o[1]-f[1],s=Math.hypot(r,c);r/=s,c/=s;let x=-l-c,F=u+r,R=a/(1+l*c+u*r);return[f[0]+x*R,f[1]+F*R]})}var q=(i,a,t)=>(a[0]-i[0])*(t[1]-i[1])-(a[1]-i[1])*(t[0]-i[0]),fe=(i,a)=>Math.abs(i[0]-a[0])<1e-6&&Math.abs(i[1]-a[1])<1e-6;function ze(i,a){let t=0;a.forEach((n,r)=>{n[0]>a[t][0]&&(t=r)});let f=0,b=1/0;i.forEach((n,r)=>{let c=Math.hypot(n[0]-a[t][0],n[1]-a[t][1]);n[0]>=a[t][0]&&c<b&&(b=c,f=r)});let m=[...i.slice(0,f+1),...a.slice(t),...a.slice(0,t+1),...i.slice(f)],o=m.map((n,r)=>r),u=[],l=400;for(;o.length>3&&l-- >0;){let n=!1;for(let r=0;r<o.length;r++){let c=m[o[(r+o.length-1)%o.length]],s=m[o[r]],x=m[o[(r+1)%o.length]];if(!(q(c,s,x)<=1e-9||o.some(R=>{let M=m[R];return fe(M,c)||fe(M,s)||fe(M,x)?!1:q(c,s,M)>=-1e-9&&q(s,x,M)>=-1e-9&&q(x,c,M)>=-1e-9}))){u.push(c,s,x),o.splice(r,1),n=!0;break}}if(!n)break}return o.length===3&&u.push(m[o[0]],m[o[1]],m[o[2]]),u}function He(){let i=[],a=D-se,t=-De/2,f=Math.SQRT1_2,b=[[W,Y(W,se)],[G,Y(G,se)]];for(let o of ze(b[0][1],b[1][1]))i.push(o[0],o[1],D,0,0,1,0);let m=(o,u,l,n,r,c)=>{for(let s of[o,u,l,o,l,n])i.push(s[0],s[1],s[2],r[0],r[1],r[2],c)};for(let[o,u]of b){let l=o.length;for(let n=0;n<l;n++){let r=(n+1)%l,c=o[r][0]-o[n][0],s=o[r][1]-o[n][1],x=Math.hypot(c,s),F=s/x,R=-c/x;m([o[n][0],o[n][1],a],[o[r][0],o[r][1],a],[u[r][0],u[r][1],D],[u[n][0],u[n][1],D],[F*f,R*f,f],1),m([o[n][0],o[n][1],t],[o[r][0],o[r][1],t],[o[r][0],o[r][1],a],[o[n][0],o[n][1],a],[F,R,0],2)}}return new Float32Array(i)}function ke(){let i=[],a=D+.006,t=0;for(let f of[W,G]){let b=Y(f,-.012),m=Y(f,.024),o=f.length;for(let u=0;u<o;u++){let l=(u+1)%o,n=t++,r=[[b[u],0],[b[l],0],[m[l],1],[b[u],0],[m[l],1],[m[u],1]];for(let[c,s]of r)i.push(c[0],c[1],a,s,n)}}return new Float32Array(i)}var Ve=`#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNrm;
layout(location=2) in float aFace;
uniform mat4 uProj, uModel;
uniform float uCamZ;
out vec3 vW, vN, vL;
out float vFace;
void main(){
  vec4 w = uModel * vec4(aPos, 1.0);
  vW = w.xyz; vN = mat3(uModel) * aNrm; vL = aPos; vFace = aFace;
  gl_Position = uProj * vec4(w.xy, w.z - uCamZ, 1.0);
}`,Ie=`#version 300 es
precision highp float;
in vec3 vW, vN, vL;
in float vFace;
uniform mat4 uModel;
uniform float uCamZ, uTime, uLight, uOn, uSheen;
out vec4 o;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float band(float x, float c, float w){ return 1.0 - smoothstep(0.0, w, abs(x - c)); }

/* El estudio que refleja el cromo. Paleta de marca: negro #0D0717, violeta
   noche #3C1053, el\xE9ctrico #5F259F, ultravioleta #8246AF, ne\xF3n lila #AC4FC6. */
vec3 env(vec3 d){
  float y = d.y;
  float az = atan(d.x, d.z);
  vec3 sky = mix(vec3(0.05, 0.022, 0.09), vec3(0.3, 0.115, 0.5), smoothstep(0.0, 0.9, y));
  vec3 ground = mix(vec3(0.012, 0.006, 0.022), vec3(0.14, 0.04, 0.2), smoothstep(-0.9, 0.0, y));
  vec3 c = mix(ground, sky, smoothstep(-0.04, 0.04, y));
  // La l\xEDnea de horizonte: lo que hace que se lea como cromo y no como gris.
  c += vec3(0.96, 0.9, 1.0) * band(y, 0.03, 0.09) * 1.5;
  c += vec3(0.51, 0.275, 0.686) * band(y, -0.12, 0.2) * 0.5;
  // Luz principal arriba, y dos paneles a los costados.
  c += vec3(1.0, 0.97, 1.0) * band(y, 0.72, 0.3) * band(az, 0.25, 1.3) * 2.3;
  c += vec3(0.675, 0.31, 0.776) * band(az, 1.25, 0.42) * band(y, 0.12, 0.75) * 2.0;
  c += vec3(0.373, 0.145, 0.624) * band(az, -1.15, 0.5) * band(y, 0.05, 0.8) * 1.9;
  c += vec3(0.9, 0.86, 1.0) * band(az, -0.42, 0.07) * band(y, 0.1, 0.55) * 0.9;
  return c;
}

void main(){
  vec3 N = normalize(vN);
  if (vFace < 0.5) {
    // Relieve m\xEDnimo en la cara: cromo l\xEDquido en vez de un espejo plano.
    vec2 p = vL.xy * 1.7 + vec2(uTime * 0.035, -uTime * 0.02);
    float e = 0.06;
    vec2 g = vec2(noise(p + vec2(e, 0)) - noise(p - vec2(e, 0)), noise(p + vec2(0, e)) - noise(p - vec2(0, e))) / (2.0 * e);
    N = normalize(N + mat3(uModel) * vec3(g * 0.075, 0.0));
  }
  vec3 V = normalize(vec3(0.0, 0.0, uCamZ) - vW);
  vec3 R = reflect(-V, N);
  float fres = pow(clamp(1.0 - dot(N, V), 0.0, 1.0), 5.0);
  vec3 c = env(R) * mix(vec3(0.58, 0.55, 0.66), vec3(1.0), fres);
  // El ne\xF3n ti\xF1e los biseles que tiene pegados.
  c += vec3(0.675, 0.31, 0.776) * uOn * (vFace > 0.5 ? 0.22 : 0.02);
  // Barrido de luz que recorre la cara al encenderse.
  float sw = band(vL.x * 0.6 + vL.y * 0.35, uSheen, 0.22);
  c += vec3(1.0, 0.94, 1.0) * sw * 0.55 * step(vFace, 0.5);
  o = vec4(c * uLight, 1.0);
}`,Xe=`#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in float aV;
layout(location=2) in float aSeg;
uniform mat4 uProj, uModel;
uniform float uCamZ;
out float vV, vH, vSeg;
void main(){
  vec4 w = uModel * vec4(aPos, 1.0);
  vV = aV; vH = aPos.y; vSeg = aSeg;
  gl_Position = uProj * vec4(w.xy, w.z - uCamZ, 1.0);
}`,je=`#version 300 es
precision highp float;
in float vV, vH, vSeg;
uniform float uOn, uTime, uFlick;
out vec4 o;
float hash(float n){ return fract(sin(n * 91.345) * 47453.5453); }
void main(){
  float core = clamp(1.0 - abs(vV * 2.0 - 1.0), 0.0, 1.0);
  float a = smoothstep(0.0, 0.5, core);
  // El encendido sube desde la base: debajo del frente ya prendi\xF3.
  float front = mix(-1.3, 1.3, uOn);
  float lit = 1.0 - smoothstep(front - 0.16, front + 0.02, vH);
  // Cerca del frente el tubo todav\xEDa titila, como un cartel que arranca.
  float near = smoothstep(front - 0.55, front, vH);
  float fl = 1.0 - uFlick * near * step(0.45, hash(vSeg * 3.1 + floor(uTime * 22.0)));
  vec3 hot = mix(vec3(0.675, 0.31, 0.776), vec3(1.0, 0.9, 1.0), pow(core, 5.0));
  vec3 off = vec3(0.19, 0.09, 0.25);
  vec3 c = mix(off, hot * 1.45, lit * fl);
  o = vec4(c * a, a);
}`,We=`#version 300 es
precision highp float;
in vec2 vUv; uniform sampler2D uTex; out vec4 o;
void main(){
  vec3 c = texture(uTex, vUv).rgb;
  float l = max(c.r, max(c.g, c.b));
  // Un NaN suelto ac\xE1 se desparrama por todo el desenfoque.
  if (!(l >= 0.0 && l < 64.0)) { c = vec3(0.0); l = 0.0; }
  o = vec4(c * smoothstep(0.72, 1.15, l), 1.0);
}`,Ge=`#version 300 es
precision highp float;
in vec2 vUv; uniform sampler2D uTex; uniform vec2 uDir; out vec4 o;
void main(){
  vec3 c = texture(uTex, vUv).rgb * 0.227;
  c += (texture(uTex, vUv + uDir * 1.385).rgb + texture(uTex, vUv - uDir * 1.385).rgb) * 0.316;
  c += (texture(uTex, vUv + uDir * 3.231).rgb + texture(uTex, vUv - uDir * 3.231).rgb) * 0.070;
  o = vec4(c, 1.0);
}`,Ze=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uScene, uBloomA, uBloomB;
uniform float uBloom, uCa;
out vec4 o;
void main(){
  vec2 d = vUv - 0.5;
  vec2 k = d * dot(d, d) * uCa;
  vec4 s = texture(uScene, vUv);
  vec3 c = vec3(texture(uScene, vUv + k).r, s.g, texture(uScene, vUv - k).b);
  vec3 b = (texture(uBloomA, vUv).rgb * 0.5 + texture(uBloomB, vUv).rgb * 0.85) * uBloom;
  c += b;
  c = 1.0 - exp(-c * 1.15);
  float glow = max(b.r, max(b.g, b.b));
  o = vec4(c, clamp(s.a + glow * 1.4, 0.0, 1.0));
}`;async function Je(i,a){let t=_e(i);if(!t)return null;let[f,b,m,o,u]=await Promise.all([L(t,Ve,Ie),L(t,Xe,je),L(t,Z,We),L(t,Z,Ge),L(t,Z,Ze)]);if(!f||!b||!m||!o||!u)return null;let l=S(t,f,["uProj","uModel","uCamZ","uTime","uLight","uOn","uSheen"]),n=S(t,b,["uProj","uModel","uCamZ","uOn","uTime","uFlick"]),r=S(t,m,["uTex"]),c=S(t,o,["uTex","uDir"]),s=S(t,u,["uScene","uBloomA","uBloomB","uBloom","uCa"]),x=(e,T)=>{let v=t.createVertexArray();t.bindVertexArray(v),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,e,t.STATIC_DRAW);let d=T.reduce((h,E)=>h+E,0)*4,p=0;return T.forEach((h,E)=>{t.enableVertexAttribArray(E),t.vertexAttribPointer(E,h,t.FLOAT,!1,d,p),p+=h*4}),{vao:v,count:e.length/(d/4)}},F=x(He(),[3,3,1]),R=x(ke(),[3,1,1]),M=t.createVertexArray(),_=!!t.getExtension("EXT_color_buffer_float")||!!t.getExtension("EXT_color_buffer_half_float"),me=a.tier===2?1.75:1.25,Q=!0,J=0,P=null,N=null,g=null,K=null,y=null,$=null,A=0,B=0;function Ce(){let e=i.getBoundingClientRect(),T=Math.min(window.devicePixelRatio||1,me),v=Math.max(64,Math.round(e.width*T)),d=Math.max(64,Math.round(e.height*T));if(v===A&&d===B)return;A=v,B=d,i.width=v,i.height=d,P&&(t.deleteFramebuffer(P.fbo),t.deleteRenderbuffer(P.color),t.deleteRenderbuffer(P.depth)),[N,g,K,y,$].forEach(Oe=>Ue(t,Oe));let p=Math.min(4,t.getParameter(t.MAX_SAMPLES)),h=t.createRenderbuffer();t.bindRenderbuffer(t.RENDERBUFFER,h),t.renderbufferStorageMultisample(t.RENDERBUFFER,p,_?t.RGBA16F:t.RGBA8,v,d);let E=t.createRenderbuffer();t.bindRenderbuffer(t.RENDERBUFFER,E),t.renderbufferStorageMultisample(t.RENDERBUFFER,p,t.DEPTH_COMPONENT24,v,d);let ge=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,ge),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.RENDERBUFFER,h),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.RENDERBUFFER,E),P={fbo:ge,color:h,depth:E},N=w(t,v,d,_);let Fe=Math.max(2,v>>1),Me=Math.max(2,d>>1),ye=Math.max(2,v>>3),Ae=Math.max(2,d>>3);g=w(t,Fe,Me,_),K=w(t,Fe,Me,_),y=w(t,ye,Ae,_),$=w(t,ye,Ae,_)}let C=a.still?1:0,ee=a.still?1:.2,te=a.still?9:-2,O=-1,oe=0,ne=0,re=0,ae=0,V=0,I=0,z=0,ie=-1e9,ve=e=>{e.pointerType!=="touch"&&(V=(e.clientX/innerWidth*2-1)*.42,I=(e.clientY/innerHeight*2-1)*.26,ie=performance.now())},de=e=>{e.gamma==null||e.beta==null||(V=Math.max(-1,Math.min(1,e.gamma/32))*.4,I=Math.max(-1,Math.min(1,(e.beta-45)/36))*.24,ie=performance.now())};a.still||(addEventListener("pointermove",ve,{passive:!0}),addEventListener("deviceorientation",de,{passive:!0}));function H(e,T,v,d){t.bindFramebuffer(t.FRAMEBUFFER,T?T.fbo:null),t.viewport(0,0,v,d),t.useProgram(e)}let k=()=>t.drawArrays(t.TRIANGLES,0,3);function ce(){Ce();let e=t,T=Le(Ne,A/B,1,20),v=Se(oe,ne,1);if(e.bindFramebuffer(e.FRAMEBUFFER,P.fbo),e.viewport(0,0,A,B),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.enable(e.DEPTH_TEST),e.disable(e.BLEND),e.useProgram(f),e.uniformMatrix4fv(l.uProj,!1,T),e.uniformMatrix4fv(l.uModel,!1,v),e.uniform1f(l.uCamZ,we),e.uniform1f(l.uTime,z),e.uniform1f(l.uLight,ee),e.uniform1f(l.uOn,C),e.uniform1f(l.uSheen,te),e.bindVertexArray(F.vao),e.drawArrays(e.TRIANGLES,0,F.count),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.depthMask(!1),e.useProgram(b),e.uniformMatrix4fv(n.uProj,!1,T),e.uniformMatrix4fv(n.uModel,!1,v),e.uniform1f(n.uCamZ,we),e.uniform1f(n.uOn,C),e.uniform1f(n.uTime,z),e.uniform1f(n.uFlick,C<.999?1:.06),e.bindVertexArray(R.vao),e.drawArrays(e.TRIANGLES,0,R.count),e.depthMask(!0),e.disable(e.BLEND),e.disable(e.DEPTH_TEST),e.bindFramebuffer(e.READ_FRAMEBUFFER,P.fbo),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,N.fbo),e.blitFramebuffer(0,0,A,B,0,0,A,B,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindVertexArray(M),e.activeTexture(e.TEXTURE0),Q){H(m,g,g.w,g.h),e.bindTexture(e.TEXTURE_2D,N.tex),e.uniform1i(r.uTex,0),k();let d=(p,h,E)=>{H(o,h,h.w,h.h),e.bindTexture(e.TEXTURE_2D,p.tex),e.uniform1i(c.uTex,0),e.uniform2f(c.uDir,1/p.w,0),k(),H(o,E,E.w,E.h),e.bindTexture(e.TEXTURE_2D,h.tex),e.uniform2f(c.uDir,0,1/h.h),k()};d(g,K,g),H(o,y,y.w,y.h),e.bindTexture(e.TEXTURE_2D,g.tex),e.uniform1i(c.uTex,0),e.uniform2f(c.uDir,0,0),k(),d(y,$,y)}H(u,null,A,B),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,N.tex),e.uniform1i(s.uScene,0),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,g.tex),e.uniform1i(s.uBloomA,1),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,y.tex),e.uniform1i(s.uBloomB,2),e.uniform1f(s.uBloom,Q?1:0),e.uniform1f(s.uCa,a.tier===2?.05:0),k()}let be=new Pe(2),ue=0,le=!1,U=!1,X=0,he=!1;function Ee(e){ue=requestAnimationFrame(Ee);let T=X?e-X:16.7;X=e;let v=Math.min(T,50)/1e3;if(z+=v,O>=0){let E=(e-O)/1e3;C=Math.min(1,E/1.25),ee=.2+.8*Math.min(1,Math.max(0,(E-.35)/1.1)),te=-1.6+Math.max(0,E-.9)*2.4,E>2.6&&(O=-1)}e-ie>2600&&(V=Math.sin(z*.42)*.2,I=Math.sin(z*.31+1.3)*.07);let d=42,p=2*Math.sqrt(d);re+=((V-oe)*d-re*p)*v,oe+=re*v,ae+=((I-ne)*d-ae*p)*v,ne+=ae*v,ce(),he||(he=!0,a.onReady());let h=be.tick(T);h==="degrade"?(J++,J===1?(me=1,A=0):Q=!1):h==="freeze"&&(U=!0,j())}function Te(){le||U||a.still||(le=!0,X=0,ue=requestAnimationFrame(Ee))}function j(){le=!1,cancelAnimationFrame(ue)}let xe=e=>{e.preventDefault(),U=!0,j()};i.addEventListener("webglcontextlost",xe);let pe=0,Re=()=>{clearTimeout(pe),pe=window.setTimeout(()=>{(a.still||U)&&ce()},150)};return addEventListener("resize",Re,{passive:!0}),a.still?(ce(),a.onReady()):(O=performance.now(),Te()),{ignite(){a.still||U||(C=0,ee=.2,te=-2,O=performance.now())},setRunning(e){e?Te():j()},stats:()=>({fps:be.fps,level:J,frozen:U}),dispose(){j(),removeEventListener("pointermove",ve),removeEventListener("deviceorientation",de),removeEventListener("resize",Re),i.removeEventListener("webglcontextlost",xe),t.getExtension("WEBGL_lose_context")?.loseContext()}}}export{Je as createHMark};
