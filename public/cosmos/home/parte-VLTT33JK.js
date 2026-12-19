import{a as Se,b as S,c as U,d as Z,e as N,f as Ue,g as Ne,h as Xe}from"./parte-EIITQXQL.js";import{e as Be}from"./parte-KX5USHVK.js";import"./parte-HZJC7ONA.js";var Ve=.6599999999999999,Ge=-.17-.83,Oe=Math.hypot(.906- -.17,.83),we=-.17+.244,De=.83-.244*(Oe+.83)/(.906- -.17),je=.906-.244*Oe/.83,X=[[-.906,1],[-.906,-1],[-.581,-.802],[-.581,-.19],[-.17,-.19],[-.17,Ge],[.906,-.17],[-.17,Ve],[-.17,.12],[-.581,.12],[-.581,.802]],w=[[we,-.17+De],[je,-.17],[we,-.17-De]];var me=.56,fe=1e3,We=([i,n])=>{let t=fe*me/2;return`${(fe/2+i*t).toFixed(1)} ${(fe/2-n*t).toFixed(1)}`},q=i=>`M${i.map(We).join("L")}Z`,nt=`${q(X)}${q(w)}`,rt=q(X),at=q(w);var Ie=.42,ve=.05,He=28*Math.PI/180,D=Ie/2,Ce=D+1/(me*Math.tan(He/2));function $(i,n){let t=i.length;return i.map((f,b)=>{let m=i[(b+t-1)%t],o=i[(b+1)%t],l=f[0]-m[0],u=f[1]-m[1],r=Math.hypot(l,u);l/=r,u/=r;let a=o[0]-f[0],c=o[1]-f[1],s=Math.hypot(a,c);a/=s,c/=s;let x=-u-c,F=l+a,p=n/(1+u*c+l*a);return[f[0]+x*p,f[1]+F*p]})}var Y=(i,n,t)=>(n[0]-i[0])*(t[1]-i[1])-(n[1]-i[1])*(t[0]-i[0]),de=(i,n)=>Math.abs(i[0]-n[0])<1e-6&&Math.abs(i[1]-n[1])<1e-6;function Ze(i,n){let t=0;n.forEach((r,a)=>{r[0]>n[t][0]&&(t=a)});let f=0,b=1/0;i.forEach((r,a)=>{let c=Math.hypot(r[0]-n[t][0],r[1]-n[t][1]);r[0]>=n[t][0]&&c<b&&(b=c,f=a)});let m=[...i.slice(0,f+1),...n.slice(t),...n.slice(0,t+1),...i.slice(f)],o=m.map((r,a)=>a),l=[],u=400;for(;o.length>3&&u-- >0;){let r=!1;for(let a=0;a<o.length;a++){let c=m[o[(a+o.length-1)%o.length]],s=m[o[a]],x=m[o[(a+1)%o.length]];if(!(Y(c,s,x)<=1e-9||o.some(p=>{let A=m[p];return de(A,c)||de(A,s)||de(A,x)?!1:Y(c,s,A)>=-1e-9&&Y(s,x,A)>=-1e-9&&Y(x,c,A)>=-1e-9}))){l.push(c,s,x),o.splice(a,1),r=!0;break}}if(!r)break}return o.length===3&&l.push(m[o[0]],m[o[1]],m[o[2]]),l}function qe(){let i=[],n=D-ve,t=-Ie/2,f=Math.SQRT1_2,b=[[X,$(X,ve)],[w,$(w,ve)]];for(let o of Ze(b[0][1],b[1][1]))i.push(o[0],o[1],D,0,0,1,0);let m=(o,l,u,r,a,c)=>{for(let s of[o,l,u,o,u,r])i.push(s[0],s[1],s[2],a[0],a[1],a[2],c)};for(let[o,l]of b){let u=o.length;for(let r=0;r<u;r++){let a=(r+1)%u,c=o[a][0]-o[r][0],s=o[a][1]-o[r][1],x=Math.hypot(c,s),F=s/x,p=-c/x;m([o[r][0],o[r][1],n],[o[a][0],o[a][1],n],[l[a][0],l[a][1],D],[l[r][0],l[r][1],D],[F*f,p*f,f],1),m([o[r][0],o[r][1],t],[o[a][0],o[a][1],t],[o[a][0],o[a][1],n],[o[r][0],o[r][1],n],[F,p,0],2)}}return new Float32Array(i)}function Ye(){let i=[],n=D+.006,t=0;for(let f of[X,w]){let b=$(f,-.012),m=$(f,.024),o=f.length;for(let l=0;l<o;l++){let u=(l+1)%o,r=t++,a=[[b[l],0],[b[u],0],[m[u],1],[b[l],0],[m[u],1],[m[l],1]];for(let[c,s]of a)i.push(c[0],c[1],n,s,r)}}return new Float32Array(i)}var $e=`#version 300 es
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
}`,Ke=`#version 300 es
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
}`,Qe=`#version 300 es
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
}`,Je=`#version 300 es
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
}`,et=`#version 300 es
precision highp float;
in vec2 vUv; uniform sampler2D uTex; out vec4 o;
void main(){
  vec3 c = texture(uTex, vUv).rgb;
  float l = max(c.r, max(c.g, c.b));
  // Un NaN suelto ac\xE1 se desparrama por todo el desenfoque.
  if (!(l >= 0.0 && l < 64.0)) { c = vec3(0.0); l = 0.0; }
  o = vec4(c * smoothstep(0.72, 1.15, l), 1.0);
}`,tt=`#version 300 es
precision highp float;
in vec2 vUv; uniform sampler2D uTex; uniform vec2 uDir; out vec4 o;
void main(){
  vec3 c = texture(uTex, vUv).rgb * 0.227;
  c += (texture(uTex, vUv + uDir * 1.385).rgb + texture(uTex, vUv - uDir * 1.385).rgb) * 0.316;
  c += (texture(uTex, vUv + uDir * 3.231).rgb + texture(uTex, vUv - uDir * 3.231).rgb) * 0.070;
  o = vec4(c, 1.0);
}`,ot=`#version 300 es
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
}`;async function st(i,n){let t=Se(i);if(!t)return null;let[f,b,m,o,l]=await Promise.all([S(t,$e,Ke),S(t,Qe,Je),S(t,Z,et),S(t,Z,tt),S(t,Z,ot)]);if(!f||!b||!m||!o||!l)return null;let u=U(t,f,["uProj","uModel","uCamZ","uTime","uLight","uOn","uSheen"]),r=U(t,b,["uProj","uModel","uCamZ","uOn","uTime","uFlick"]),a=U(t,m,["uTex"]),c=U(t,o,["uTex","uDir"]),s=U(t,l,["uScene","uBloomA","uBloomB","uBloom","uCa"]),x=(e,T)=>{let v=t.createVertexArray();t.bindVertexArray(v),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,e,t.STATIC_DRAW);let d=T.reduce((h,E)=>h+E,0)*4,R=0;return T.forEach((h,E)=>{t.enableVertexAttribArray(E),t.vertexAttribPointer(E,h,t.FLOAT,!1,d,R),R+=h*4}),{vao:v,count:e.length/(d/4)}},F=x(qe(),[3,3,1]),p=x(Ye(),[3,1,1]),A=t.createVertexArray(),L=!!t.getExtension("EXT_color_buffer_float")||!!t.getExtension("EXT_color_buffer_half_float"),be=n.tier===2?1.75:1.25,K=!0,Q=0,_=null,O=null,g=null,J=null,M=null,ee=null,y=0,P=0;function ze(){let e=i.getBoundingClientRect(),T=Math.min(window.devicePixelRatio||1,be),v=Math.max(64,Math.round(e.width*T)),d=Math.max(64,Math.round(e.height*T));if(v===y&&d===P)return;y=v,P=d,i.width=v,i.height=d,_&&(t.deleteFramebuffer(_.fbo),t.deleteRenderbuffer(_.color),t.deleteRenderbuffer(_.depth)),[O,g,J,M,ee].forEach(ke=>Ue(t,ke));let R=Math.min(4,t.getParameter(t.MAX_SAMPLES)),h=t.createRenderbuffer();t.bindRenderbuffer(t.RENDERBUFFER,h),t.renderbufferStorageMultisample(t.RENDERBUFFER,R,L?t.RGBA16F:t.RGBA8,v,d);let E=t.createRenderbuffer();t.bindRenderbuffer(t.RENDERBUFFER,E),t.renderbufferStorageMultisample(t.RENDERBUFFER,R,t.DEPTH_COMPONENT24,v,d);let Me=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,Me),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.RENDERBUFFER,h),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.RENDERBUFFER,E),_={fbo:Me,color:h,depth:E},O=N(t,v,d,L);let ye=Math.max(2,v>>1),_e=Math.max(2,d>>1),Pe=Math.max(2,v>>3),Le=Math.max(2,d>>3);g=N(t,ye,_e,L),J=N(t,ye,_e,L),M=N(t,Pe,Le,L),ee=N(t,Pe,Le,L)}let C=n.still?1:0,te=n.still?1:.2,oe=n.still?9:-2,I=-1,ne=0,re=0,ae=0,ie=0,V=0,G=0,H=0,ce=-1e9,he=e=>{e.pointerType!=="touch"&&(V=(e.clientX/innerWidth*2-1)*.42,G=(e.clientY/innerHeight*2-1)*.26,ce=performance.now())},Ee=e=>{e.gamma==null||e.beta==null||(V=Math.max(-1,Math.min(1,e.gamma/32))*.4,G=Math.max(-1,Math.min(1,(e.beta-45)/36))*.24,ce=performance.now())};n.still||(addEventListener("pointermove",he,{passive:!0}),addEventListener("deviceorientation",Ee,{passive:!0}));function z(e,T,v,d){t.bindFramebuffer(t.FRAMEBUFFER,T?T.fbo:null),t.viewport(0,0,v,d),t.useProgram(e)}let k=()=>t.drawArrays(t.TRIANGLES,0,3);function le(){ze();let e=t,T=Ne(He,y/P,1,20),v=Xe(ne,re,1);if(e.bindFramebuffer(e.FRAMEBUFFER,_.fbo),e.viewport(0,0,y,P),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.enable(e.DEPTH_TEST),e.disable(e.BLEND),e.useProgram(f),e.uniformMatrix4fv(u.uProj,!1,T),e.uniformMatrix4fv(u.uModel,!1,v),e.uniform1f(u.uCamZ,Ce),e.uniform1f(u.uTime,H),e.uniform1f(u.uLight,te),e.uniform1f(u.uOn,C),e.uniform1f(u.uSheen,oe),e.bindVertexArray(F.vao),e.drawArrays(e.TRIANGLES,0,F.count),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.depthMask(!1),e.useProgram(b),e.uniformMatrix4fv(r.uProj,!1,T),e.uniformMatrix4fv(r.uModel,!1,v),e.uniform1f(r.uCamZ,Ce),e.uniform1f(r.uOn,C),e.uniform1f(r.uTime,H),e.uniform1f(r.uFlick,C<.999?1:.06),e.bindVertexArray(p.vao),e.drawArrays(e.TRIANGLES,0,p.count),e.depthMask(!0),e.disable(e.BLEND),e.disable(e.DEPTH_TEST),e.bindFramebuffer(e.READ_FRAMEBUFFER,_.fbo),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,O.fbo),e.blitFramebuffer(0,0,y,P,0,0,y,P,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindVertexArray(A),e.activeTexture(e.TEXTURE0),K){z(m,g,g.w,g.h),e.bindTexture(e.TEXTURE_2D,O.tex),e.uniform1i(a.uTex,0),k();let d=(R,h,E)=>{z(o,h,h.w,h.h),e.bindTexture(e.TEXTURE_2D,R.tex),e.uniform1i(c.uTex,0),e.uniform2f(c.uDir,1/R.w,0),k(),z(o,E,E.w,E.h),e.bindTexture(e.TEXTURE_2D,h.tex),e.uniform2f(c.uDir,0,1/h.h),k()};d(g,J,g),z(o,M,M.w,M.h),e.bindTexture(e.TEXTURE_2D,g.tex),e.uniform1i(c.uTex,0),e.uniform2f(c.uDir,0,0),k(),d(M,ee,M)}z(l,null,y,P),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,O.tex),e.uniform1i(s.uScene,0),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,g.tex),e.uniform1i(s.uBloomA,1),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,M.tex),e.uniform1i(s.uBloomB,2),e.uniform1f(s.uBloom,K?1:0),e.uniform1f(s.uCa,n.tier===2?.05:0),k()}let Te=new Be(2),ue=0,se=!1,B=!1,j=0,xe=!1;function Re(e){ue=requestAnimationFrame(Re);let T=j?e-j:16.7;j=e;let v=Math.min(T,50)/1e3;if(H+=v,I>=0){let E=(e-I)/1e3;C=Math.min(1,E/1.25),te=.2+.8*Math.min(1,Math.max(0,(E-.35)/1.1)),oe=-1.6+Math.max(0,E-.9)*2.4,E>2.6&&(I=-1)}e-ce>2600&&(V=Math.sin(H*.42)*.2,G=Math.sin(H*.31+1.3)*.07);let d=42,R=2*Math.sqrt(d);ae+=((V-ne)*d-ae*R)*v,ne+=ae*v,ie+=((G-re)*d-ie*R)*v,re+=ie*v,le(),xe||(xe=!0,n.onReady());let h=Te.tick(T);h==="degrade"?(Q++,Q===1?(be=1,y=0):K=!1):h==="freeze"&&(B=!0,W())}function pe(){se||B||n.still||(se=!0,j=0,ue=requestAnimationFrame(Re))}function W(){se=!1,cancelAnimationFrame(ue)}let ge=e=>{e.preventDefault(),B=!0,W()};i.addEventListener("webglcontextlost",ge);let Fe=0,Ae=()=>{clearTimeout(Fe),Fe=window.setTimeout(()=>{(n.still||B)&&le()},150)};return addEventListener("resize",Ae,{passive:!0}),n.still?(le(),n.onReady()):(I=performance.now(),pe()),{ignite(){n.still||B||(C=0,te=.2,oe=-2,I=performance.now())},setRunning(e){e?pe():W()},stats:()=>({fps:Te.fps,level:Q,frozen:B}),dispose(){W(),removeEventListener("pointermove",he),removeEventListener("deviceorientation",Ee),removeEventListener("resize",Ae),i.removeEventListener("webglcontextlost",ge),t.getExtension("WEBGL_lose_context")?.loseContext()}}}export{st as createHMark};
