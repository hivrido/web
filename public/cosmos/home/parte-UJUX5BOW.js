import"./parte-HZJC7ONA.js";var t={stageW:958,stageCx:479,ledgeY:707.2263,gap:291,topRoom:140,ledgeCx:485,ledgeK:2791e-7,ledgeSoft:.6,haloDrop:5.0531,haloLedgeK:181e-6,haloLedgeSoft:2.937,haloCx:485.9113,haloTop:294.0528,haloA:321.5422,haloR:24.1414,haloArch:3664e-7,haloBarrel:15.8132,haloSigSide:12.2682,haloSigTop:8.5797,bodyCx:490.4514,bodyCy:660.8353,bodyA:254.5313,bodyB:235.7081,bodySig:40.1026,bodyTop:480.4994,bodyBot:710.9736,bodyV0:.388,eyeL:[414.9962,654.3234,70.9136,97.7624,-27.1065],eyeR:[627.1312,626.6387,63.8664,93.16,5.9697],eyeSoft:.65,eyeShade:.36,eyeEdge:.12,eyeRim:2,eyeRimW:4,eyeIn:.25,eyeCyan:.3,eyeCyanW:12,eyeLine:2,eyeLineW:5,cyanTurn:-28,cyanLight:.74,rimAmt:.8,rimA0:.12,rimA1:.25,rimA2:.45,rimY0:560,rimY1:680,rimTurn:96,rimLight:.93,textCx:480,textBase:392.5,fontRef:19.5,caCx:485.7538,caKx:.1082,caCy:586.9862,caKy:.1056,caBand:.4414,caPow:2.8055,textKy:.014,textKx:.006},ie=10,le=[[0,0,0],[.55,0,0],[.85,-.8,.08],[2.45,-.8,.08],[2.8,.82,-.2],[4.55,.82,-.2],[4.85,.3,.36],[6.4,.3,.36],[6.75,-.45,-.4],[8.4,-.45,-.4],[8.85,0,0],[10,0,0]],Ye=`attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`,Ne=`precision highp float;
uniform vec2 uRes;
uniform vec3 uMap;
uniform vec3 uBg;
uniform vec3 uGlow;
uniform vec3 uBody;
uniform vec3 uEye;
uniform vec3 uInk;
uniform vec4 uHalo;
uniform vec4 uHalo2;
uniform vec4 uBodyE;
uniform vec4 uBodyV;
uniform vec4 uLedge;
uniform vec3 uLedgeHalo;
uniform vec2 uEyeLc;
uniform vec4 uEyeLm;
uniform vec2 uEyeRc;
uniform vec4 uEyeRm;
uniform vec4 uEyeShade;
uniform vec4 uEyeFx;
uniform float uEyeIn;
uniform vec3 uCyan;
uniform vec3 uRimCol;
uniform vec4 uRim;
uniform vec2 uRimY;
uniform float uEyeAA;
uniform vec4 uText;
uniform float uTextOn;
uniform sampler2D uTex;
uniform vec2 uCAc;
uniform float uCAp;
uniform vec2 uK;
uniform vec2 uKt;
uniform vec3 uW[16];
uniform float uS[16];
uniform float uN;
uniform float uSeed;

float th(float x) { x = clamp(x, -9.0, 9.0); float e = exp(2.0 * x); return (e - 1.0) / (e + 1.0); }
float soft(float d, float s) { return 0.5 - 0.5 * th(0.85 * d / s); }
float gsoft(float d, float s) {
  float x = d / (s * 1.41421356);
  float x2 = x * x;
  float e = sqrt(1.0 - exp(-x2 * (1.2732395 + 0.147 * x2) / (1.0 + 0.147 * x2)));
  return 0.5 - 0.5 * sign(x) * e;
}
float ledgeY(float x) { float dx = x - uLedge.z; return uLedge.x - uLedge.y * dx * dx; }

float halo(vec2 p) {
  float x = p.x - uHalo.x;
  float top = uHalo.y + uHalo2.y * x * x;
  float yy = (p.y - 560.0) / 180.0;
  float hw = uHalo.z + uHalo2.x * max(0.0, 1.0 - yy * yy);
  float R = uHalo.w;
  vec2 q = vec2(abs(x) - (hw - R), (top + R) - p.y);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - R;
  vec2 n = max(q, 0.0);
  float up = q.y > 0.0 ? (q.x > 0.0 ? n.y * n.y / max(dot(n, n), 1e-6) : 1.0) : 0.0;
  return gsoft(d, mix(uHalo2.z, uHalo2.w, up));
}

float body(vec2 p) {
  vec2 q = (p - uBodyE.xy) / uBodyE.zw;
  float r = max(length(q), 1e-4);
  vec2 g = q / uBodyE.zw / r;
  float d = (r - 1.0) / max(length(g), 1e-6);
  float t = clamp((p.y - uBodyV.y) / (uBodyV.w - uBodyV.y), 0.0, 1.0);
  return gsoft(d, uBodyV.x) * (uBodyV.z + (1.0 - uBodyV.z) * t);
}

float eye(vec2 p, vec2 c, vec4 m, out float sd, out float r, out float v, out float u) {
  vec2 q = p - c;
  vec2 l = vec2(m.x * q.x + m.y * q.y, m.z * q.x + m.w * q.y);
  r = max(length(l), 1e-4);
  vec2 g = vec2(m.x * l.x + m.z * l.y, m.y * l.x + m.w * l.y) / r;
  sd = (r - 1.0) / max(length(g), 1e-6);
  v = l.y;
  u = l.x;
  return soft(sd, uEyeAA);
}

vec3 eyeCol(float r, float v, float u) {
  vec3 tint = mix(uEye, uBody, 0.55);
  float low = smoothstep(-0.4, 0.5, v);
  float k = 0.02 + uEyeShade.x * smoothstep(-0.2, 0.6, v) + uEyeShade.y * smoothstep(0.7, 1.0, r) * low;
  k += uEyeIn * smoothstep(0.25, 1.0, dot(vec2(u, v), vec2(-0.7071, 0.7071)));
  return mix(uEye, tint, clamp(k, 0.0, 1.0));
}

vec3 haloLayer(vec2 p) {
  float hx = p.x - uLedge.z;
  float h = halo(p) * soft(p.y - (uLedge.x + uLedgeHalo.x - uLedgeHalo.z * hx * hx), uLedgeHalo.y);
  return mix(uBg, uGlow, h);
}

vec3 scene(vec2 p, vec2 pt, vec3 base) {
  vec3 col = base;
  float ly = ledgeY(p.x);
  float cb = soft(p.y - ly, uLedge.w);
  float ba = body(p) * cb;
  col = mix(col, uBody, ba);
  float sdL; float rL; float vL; float uL;
  float sdR; float rR; float vR; float uR;
  float aL = eye(p, uEyeLc, uEyeLm, sdL, rL, vL, uL) * cb;
  float aR = eye(p, uEyeRc, uEyeRm, sdR, rR, vR, uR) * cb;
  float kL = abs(uEyeLc.x - uCAc.x) / 200.0;
  float kR = abs(uEyeRc.x - uCAc.x) / 200.0;
  float oL = smoothstep(-10.0, 30.0, (p.x - uEyeLc.x) * sign(uEyeLc.x - uCAc.x)) * cb * (1.0 - aL);
  float oR = smoothstep(-10.0, 30.0, (p.x - uEyeRc.x) * sign(uEyeRc.x - uCAc.x)) * cb * (1.0 - aR);
  float rim = uEyeShade.z * cb * (exp(-max(sdL, 0.0) / uEyeShade.w) * (1.0 - aL) * smoothstep(-1.1, 0.1, vL) * (1.0 - 0.6 * oL) + exp(-max(sdR, 0.0) / uEyeShade.w) * (1.0 - aR) * smoothstep(-1.1, 0.1, vR) * (1.0 - 0.6 * oR));
  col = mix(col, col * mix(vec3(1.0), uBody, 0.25) * 0.92, clamp(rim, 0.0, 1.0));
  float wL = uEyeFx.y * kL;
  float wR = uEyeFx.y * kR;
  float lnL = (sdL - 4.0 - wL * 1.6) / uEyeFx.w;
  float lnR = (sdR - 4.0 - wR * 1.6) / uEyeFx.w;
  col = mix(col, col * 0.86, clamp(uEyeFx.z * (oL * exp(-lnL * lnL) * smoothstep(-0.9, 0.2, vL) + oR * exp(-lnR * lnR) * smoothstep(-0.9, 0.2, vR)), 0.0, 1.0));
  col = mix(col, uCyan, clamp(uEyeFx.x * (oL * exp(-max(sdL, 0.0) / max(wL, 0.5)) + oR * exp(-max(sdR, 0.0) / max(wR, 0.5))), 0.0, 1.0));
  col = mix(col, eyeCol(rL, vL, uL), aL);
  col = mix(col, eyeCol(rR, vR, uR), aR);
  if (uTextOn > 0.5) {
    vec2 t = (pt - uText.xy) / uText.zw;
    if (t.x > 0.0 && t.x < 1.0 && t.y > 0.0 && t.y < 1.0) col = mix(col, uInk, texture2D(uTex, t).a);
  }
  return col;
}

float hash(vec2 p) { p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 p = uMap.yz + px * uMap.x;
  vec3 acc = vec3(0.0);
  vec3 base = haloLayer(p);
  vec2 d = p - uCAc;
  vec2 bend = d * pow(min(length(d), 380.0) / 200.0 + 1e-6, uCAp - 1.0);
  for (int i = 0; i < 16; i++) {
    if (float(i) >= uN) break;
    vec2 pb = p - uS[i] * uK * bend;
    vec2 pt = p - uS[i] * uKt * bend;
    acc += uW[i] * scene(pb, pt, base);
  }
  float ba = body(p) * soft(p.y - ledgeY(p.x), uLedge.w);
  float band = smoothstep(uRim.y, uRim.z, ba) * (1.0 - smoothstep(uRim.z, uRim.w, ba));
  acc = mix(acc, uRimCol, uRim.x * band * smoothstep(uRimY.x, uRimY.y, p.y));
  float n = hash(gl_FragCoord.xy + uSeed) + hash(gl_FragCoord.yx * 1.37 + uSeed + 7.1) - 1.0;
  gl_FragColor = vec4(clamp(acc + n / 255.0, 0.0, 1.0), 1.0);
}`;function F(o,r){let e=document.createElement("canvas").getContext("2d");if(!e)return r;e.fillStyle="#000000",e.fillStyle=o;let u=String(e.fillStyle);if(u[0]==="#"&&u.length>=7)return[parseInt(u.slice(1,3),16)/255,parseInt(u.slice(3,5),16)/255,parseInt(u.slice(5,7),16)/255];let a=u.match(/[\d.]+/g);return a&&a.length>=3?[+a[0]/255,+a[1]/255,+a[2]/255]:r}function Me(o,r,e){let u=Math.max(...o),a=Math.min(...o),c=u-a,i=0;c>1e-6&&(u===o[0]?i=((o[1]-o[2])/c+6)%6:u===o[1]?i=(o[2]-o[0])/c+2:i=(o[0]-o[1])/c+4),i=((i*60+r)%360+360)%360;let n=Math.min(e,1-e),s=d=>{let h=(d+i/30)%12;return e-n*Math.max(-1,Math.min(h-3,9-h,1))};return[s(0),s(8),s(4)]}var N=(o,r,e)=>Math.min(e,Math.max(r,o)),ke=o=>{let r=N(o,0,1);return r*r*r*(r*(r*6-15)+10)},Xe=o=>(o%ie+ie)%ie;function Ve(o){let r=Xe(o);for(let e=1;e<le.length;e++){let u=le[e-1],a=le[e];if(r<=a[0]){let c=ke((r-u[0])/Math.max(1e-6,a[0]-u[0]));return[u[1]+(a[1]-u[1])*c,u[2]+(a[2]-u[2])*c]}}return[0,0]}function Se(o){return o<0||o>.27?0:o<.075?(o/.075)**2:o<.105?1:1-ke((o-.105)/.165)}function je(o){if(o<0)return 0;if(o<.13)return 1-(1-o/.13)**3;if(o<.2)return 1;let r=o-.2;return r>2.5?0:Math.exp(-5.2*r)*Math.cos(8.4*r)}function $e(o,r){let e=[],u=[],a=[0,0,0],c=(i,n)=>Math.max(0,1-((i-n)/r)**2)**2;for(let i=0;i<o;i++){let n=o===1?.5:(i+.5)/o;e.push(o===1?0:2*n-1);let s=o===1?[1,1,1]:[c(n,.12),c(n,.5),c(n,.88)];u.push(...s),a[0]+=s[0],a[1]+=s[1],a[2]+=s[2]}for(let i=0;i<o;i++)for(let n=0;n<3;n++)u[i*3+n]/=a[n];for(;e.length<16;)e.push(0),u.push(0,0,0);return{S:e,W:u}}function Be(o,r,e,u){let a=t.ledgeY+t.gap*N(e,0,3);return{s:Math.max(.05,Math.min(o/t.stageW,r/Math.max(200,a-t.topRoom)))*u,yBottom:a}}function Je(o,r,e,u){let a=document.createElement("canvas"),c=a.getContext("2d");if(!c)return null;let i=e*u,n=`800 ${i}px ${r}`;c.font=n;let s=c.measureText(o).width,d=Math.ceil(i*.5),h=d+Math.ceil(i*1.05);return a.width=Math.max(2,Math.ceil(s+d*2)),a.height=Math.max(2,Math.ceil(h+i*.35+d)),c.font=n,c.fillStyle="#ffffff",c.textBaseline="alphabetic",c.fillText(o,d,h),{canvas:a,base:h}}function Qe(o,r,e,u,a,c){o.vx+=(a*a*(r-o.gx)-2*c*a*o.vx)*u,o.vy+=(a*a*(e-o.gy)-2*c*a*o.vy)*u,o.gx+=o.vx*u,o.gy+=o.vy*u}var Ze=o=>({omega:10+8*o,zeta:.66-.14*o}),eo=["uRes","uMap","uBg","uGlow","uBody","uEye","uInk","uHalo","uHalo2","uBodyE","uBodyV","uLedge","uLedgeHalo","uEyeLc","uEyeLm","uEyeRc","uEyeRm","uEyeShade","uEyeFx","uEyeIn","uCyan","uRimCol","uRim","uRimY","uEyeAA","uText","uTextOn","uTex","uCAc","uCAp","uK","uKt","uW","uS","uN","uSeed"];function oo(o,r){let e=o.getContext("webgl",{antialias:!1,alpha:!1,premultipliedAlpha:!1,powerPreference:"high-performance"});if(!e)return null;let u=(l,m)=>{let f=e.createShader(l);return e.shaderSource(f,m),e.compileShader(f),e.getShaderParameter(f,e.COMPILE_STATUS)?f:null},a=u(e.VERTEX_SHADER,Ye),c=u(e.FRAGMENT_SHADER,Ne);if(!a||!c)return null;let i=e.createProgram();if(e.attachShader(i,a),e.attachShader(i,c),e.bindAttribLocation(i,0,"aPos"),e.linkProgram(i),!e.getProgramParameter(i,e.LINK_STATUS))return null;e.useProgram(i),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);let n=Object.fromEntries(eo.map(l=>[l,e.getUniformLocation(i,l)])),s=e.createTexture();e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(4)),e.uniform1i(n.uTex,0);let d=F(r.background,[.05,.03,.06]),h=F(r.glow,[1,1,1]),X=F(r.color,[.49,.23,.93]),Pe=F(r.eyeColor,[1,1,1]),_e=F(r.textColor,[1,1,1]),Fe=Me(X,t.cyanTurn,t.cyanLight),Ie=Me(X,t.rimTurn,t.rimLight),A=N(r.energy,0,1),w=N(r.aberration,0,2),I=1,U=1,E=1,V=1,C=0,M=Be(1,1,r.floor,r.zoom),p={x0:0,y0:0,w:1,h:1,on:!1},b=0,j=!1,S=!1,z=performance.now(),$=0,g={gx:0,gy:0,vx:0,vy:0,blink:0,duck:0,breath:0},ce=null,me=2.2+Math.random()*2.5,H=-10,fe=-10,se=-10,ye=()=>{if(!r.wordmark){p={...p,on:!1};return}let l=Math.max(9,t.fontRef*M.s),m=Je(r.wordmark,r.font,l,E);if(!m)return;let f=1/(E*M.s),y=m.canvas.width*f,R=m.canvas.height*f;p={x0:t.textCx-y/2,y0:t.textBase-m.base*f,w:y,h:R,on:!0},e.bindTexture(e.TEXTURE_2D,s),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,m.canvas)},J=()=>{let l=o.getBoundingClientRect();I=Math.max(1,l.width),U=Math.max(1,l.height),E=Math.min(2,window.devicePixelRatio||1)*V,o.width=Math.max(1,Math.round(I*E)),o.height=Math.max(1,Math.round(U*E)),M=Be(I,U,r.floor,r.zoom),ye()},G=(l,m)=>{let f=M.s,y=l.gx,R=l.gy,v=l.breath,x=l.duck,B=r.alzarOjos,k=r.alcance,q=t.bodyCx+y*9*k,D=t.bodyCy-B*.6+R*4+x*64,Ue=t.bodyB*(1+.016*v),ze=t.bodyTop-B*.6-3*v+x*64,He=t.haloCx+y*3,Ge=t.haloTop-1.2*v+x*12,he=l.vx*30,pe=l.vy*20,P=Math.hypot(he,pe),be=Math.min(.16,P/900*(.7+.6*A)),K=P>.001?he/P:1,W=P>.001?pe/P:0,Z=Math.max(.045,(1-.955*l.blink)*(1-.32*Math.max(0,x))),ge=(t.eyeL[0]+t.eyeR[0])/2,Re=(_,qe)=>{let Le=(_[4]+y*6)*Math.PI/180,O=Math.cos(Le),Y=Math.sin(Le),Te=_[2]*(1-.1*Math.max(0,qe*y)),oe=_[3]*(1-.03*R),De=.42*oe,Ke=ge+(_[0]-ge)*(1-.07*Math.abs(y))+y*30*k,We=_[1]-B+R*20*k-1.6*v+x*66+De*(1-Z),te=1/(1+be)-1,ne=1+be-1,re=-W,ae=K,Ae=1+te*K*K+ne*re*re,ue=te*K*W+ne*re*ae,Oe=1+te*W*W+ne*ae*ae,we=ue/Z,Ce=Oe/Z;return[Ke,We,(O*Ae+Y*we)/Te,(O*ue+Y*Ce)/Te,(-Y*Ae+O*we)/oe,(-Y*ue+O*Ce)/oe]},L=Re(t.eyeL,-1),T=Re(t.eyeR,1),ee=1/(f*E);e.viewport(0,0,o.width,o.height),e.uniform2f(n.uRes,o.width,o.height),e.uniform3f(n.uMap,ee,t.stageCx-I/2/f,M.yBottom-U/f),e.uniform3fv(n.uBg,d),e.uniform3fv(n.uGlow,h),e.uniform3fv(n.uBody,X),e.uniform3fv(n.uEye,Pe),e.uniform3fv(n.uInk,_e),e.uniform4f(n.uHalo,He,Ge,t.haloA,t.haloR),e.uniform4f(n.uHalo2,t.haloBarrel,t.haloArch,t.haloSigSide,t.haloSigTop),e.uniform4f(n.uBodyE,q,D,t.bodyA,Ue),e.uniform4f(n.uBodyV,t.bodySig,ze,t.bodyV0,t.bodyBot+x*64),e.uniform4f(n.uLedge,t.ledgeY,t.ledgeK,t.ledgeCx,Math.max(t.ledgeSoft,.6*ee)),e.uniform3f(n.uLedgeHalo,t.haloDrop,t.haloLedgeSoft,t.haloLedgeK),e.uniform2f(n.uEyeLc,L[0],L[1]),e.uniform4f(n.uEyeLm,L[2],L[3],L[4],L[5]),e.uniform2f(n.uEyeRc,T[0],T[1]),e.uniform4f(n.uEyeRm,T[2],T[3],T[4],T[5]),e.uniform4f(n.uEyeShade,t.eyeShade,t.eyeEdge,t.eyeRim,t.eyeRimW),e.uniform4f(n.uEyeFx,t.eyeCyan,t.eyeCyanW,t.eyeLine,t.eyeLineW),e.uniform1f(n.uEyeIn,t.eyeIn),e.uniform3fv(n.uCyan,Fe),e.uniform3fv(n.uRimCol,Ie),e.uniform4f(n.uRim,t.rimAmt*r.borde,t.rimA0,t.rimA1,t.rimA2),e.uniform2f(n.uRimY,t.rimY0,t.rimY1),e.uniform1f(n.uEyeAA,Math.max(t.eyeSoft,.55*ee)),e.uniform4f(n.uText,p.x0,p.y0,p.w,p.h),e.uniform1f(n.uTextOn,p.on?1:0);let ve=w<=.001?1:12,Ee=$e(ve,t.caBand);e.uniform2f(n.uCAc,t.caCx,t.caCy),e.uniform1f(n.uCAp,t.caPow),e.uniform2f(n.uK,t.caKx*w,t.caKy*w),e.uniform2f(n.uKt,t.textKx*w,t.textKy*w),e.uniform3fv(n.uW,Ee.W),e.uniform1fv(n.uS,Ee.S),e.uniform1f(n.uN,ve),e.uniform1f(n.uSeed,m*60%97),e.drawArrays(e.TRIANGLES,0,3)},xe=l=>{if(b=0,S||!j)return;let m=(l-z)/1e3,f=m-$;f>.024&&f<.2?C++:f<=.02&&(C=Math.max(0,C-1)),C>45&&V>.55&&(V*=.8,C=0,J());let y=Math.min(.05,Math.max(0,f));$=m;let R=.7+.6*A,v=Ve(m),x=ce??[v[0]*R,v[1]*R],{omega:B,zeta:k}=Ze(A),q=Math.max(1,Math.ceil(y*240));for(let D=0;D<q;D++)Qe(g,x[0],x[1],y/q,B,k);m>=me&&(H=m,fe=Math.random()<.18?m+.27:-10,me=m+(1.8+Math.random()*3.6)*(1.25-.5*A)),g.blink=Math.max(Se(m-H),Se(m-fe)),g.duck=je(m-se),g.breath=Math.sin(2*Math.PI*m/5)*(.5+A),G(g,m),b=requestAnimationFrame(xe)},Q=new ResizeObserver(()=>{J(),(r.quieto||!j)&&G(g,0)});Q.observe(o),document.fonts?.ready.then(()=>{S||(ye(),r.quieto&&G(g,0))});let de=()=>{S=!0,b&&cancelAnimationFrame(b),Q.disconnect(),r.alPerder?.()};return o.addEventListener("webglcontextlost",de),J(),G(g,0),{mirar(l){ce=l},agachar(){se=(performance.now()-z)/1e3},parpadear(){let l=(performance.now()-z)/1e3;l-H>.4&&(H=l)},setRunning(l){r.quieto||(j=l,l&&!b&&!S&&($=(performance.now()-z)/1e3,b=requestAnimationFrame(xe)))},dispose(){S=!0,b&&cancelAnimationFrame(b),Q.disconnect(),o.removeEventListener("webglcontextlost",de),e.getExtension("WEBGL_lose_context")?.loseContext()}}}export{oo as crearPeekBlob};
