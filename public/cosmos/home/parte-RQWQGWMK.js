var z={tileSize:256,logoScale:.7,finalScale:.69,logoOffset:[0,0],iconPlate:!1,keepPlate:!1,originalColors:!1,transparent:!1,opticalDepth:1.1,dispersion:1.7,colorBleed:1.25,doubleBevel:1,bevelWidth:.14,corner:4.8,cornerPull:2.1,cornerWidth:2.2,cornerFocus:.58,edgeSmear:2.85,stretch:0,tilt:.35,bulge:1,specular:1,halo:0,shadow:1,ripple:1,bounce:0,response:.42,startSize:.2,startZoom:2.6,glide:2.3,present:2.4,drift:.12,swell:.5,focus:1,sheen:1,lightTurn:.9,hold:1,background:"#e9e9eb",plateColor:"#ffffff",logoColor:"#0e1428",rimColor:"#ccdef8",haloColor:"#9eb0cc"},te={light:z,dark:{...z,logoScale:.72,finalScale:1,iconPlate:!0,halo:1,shadow:0,ripple:.5,startZoom:1.6,drift:.05,opticalDepth:.75,bevelWidth:.22,dispersion:.9,colorBleed:.45,corner:5,cornerPull:1.4,edgeSmear:1.2,tilt:0,cornerWidth:1.2,cornerFocus:.4,background:"#000000",plateColor:"#05070b",logoColor:"#ffffff"}},c=1024,j=.75;function oe(o){return new Promise((t,e)=>{let a=new Image;o.startsWith("data:")||(a.crossOrigin="anonymous"),a.onload=()=>t(a),a.onerror=()=>e(new Error("GlassReveal: no se pudo cargar el logo")),a.src=o})}var ae=o=>o.trimStart().startsWith("<");function re(o){let t=new DOMParser().parseFromString(o,"image/svg+xml").documentElement;if(!t||t.nodeName.toLowerCase()!=="svg")throw new Error("GlassReveal: no se pudo leer el SVG");let e=parseFloat(t.getAttribute("width")||""),a=parseFloat(t.getAttribute("height")||""),r=(t.getAttribute("viewBox")||"").split(/[\s,]+/).map(Number);r.length===4&&r[2]>0&&r[3]>0&&([e,a]=[r[2],r[3]]),e>0&&a>0||(e=a=100);let n=c/Math.max(e,a);t.setAttribute("width",String(Math.round(e*n))),t.setAttribute("height",String(Math.round(a*n)));let f=new XMLSerializer().serializeToString(t).replace(/currentColor/g,"#ffffff");return"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(f)}var ne=o=>ae(o)?re(o):o;function le(o,t,e){let a=document.createElement("canvas");a.width=a.height=c;let r=a.getContext("2d",{willReadFrequently:!0}),n=Math.min(c/t,c/e),f=(c-t*n)/2,i=(c-e*n)/2;r.drawImage(o,f,i,t*n,e*n);let l=r.getImageData(0,0,c,c).data,p=!0;for(let d=3;d<l.length;d+=388)if(l[d]<250){p=!1;break}let s=[l[0],l[1],l[2]],g=(d,x,v)=>Math.min(1,Math.max(0,(Math.hypot(d-s[0],x-s[1],v-s[2])/441-.08)/.2)),u=c,h=c,b=-1,C=-1;for(let d=0;d<c;d++)for(let x=0;x<c;x++){let v=(d*c+x)*4;(p?g(l[v],l[v+1],l[v+2])*255:l[v+3])>8&&(x<u&&(u=x),x>b&&(b=x),d<h&&(h=d),d>C&&(C=d))}if(b<0)throw new Error("GlassReveal: el logo est\xE1 vac\xEDo");let m=b-u+1,A=C-h+1,R=c*j/Math.max(m,A),S=document.createElement("canvas");S.width=S.height=c;let E=S.getContext("2d",{willReadFrequently:!0});if(E.imageSmoothingQuality="high",E.drawImage(o,c/2-(u+m/2-f)*R,c/2-(h+A/2-i)*R,t*n*R,e*n*R),p){let d=E.getImageData(0,0,c,c),x=d.data;for(let v=0;v<x.length;v+=4)x[v+3]=Math.round(x[v+3]*g(x[v],x[v+1],x[v+2]));E.putImageData(d,0,0)}return S}function se(o){let t=c*c,e=o.getContext("2d",{willReadFrequently:!0}).getImageData(0,0,c,c).data,a=1e20,r=new Float64Array(t),n=new Float64Array(t);for(let s=0;s<t;s++){let g=e[s*4+3]/255;if(g>=1)r[s]=0,n[s]=a;else if(g<=0)r[s]=a,n[s]=0;else{let u=.5-g;r[s]=u>0?u*u:0,n[s]=u<0?u*u:0}}let f=new Float64Array(c),i=new Float64Array(c+1),l=new Uint16Array(c);X(r,f,l,i,a),X(n,f,l,i,a);let p=new Float32Array(t);for(let s=0;s<t;s++)p[s]=(Math.sqrt(r[s])-Math.sqrt(n[s]))/c;return p}function X(o,t,e,a,r){for(let n=0;n<c;n++)K(o,n,c,t,e,a,r);for(let n=0;n<c;n++)K(o,n*c,1,t,e,a,r)}function K(o,t,e,a,r,n,f){r[0]=0,n[0]=-f,n[1]=f,a[0]=o[t];for(let i=1,l=0,p=0;i<c;i++){a[i]=o[t+i*e];let s=i*i;do{let g=r[l];p=(a[i]-a[g]+s-g*g)/(i-g)/2}while(p<=n[l]&&--l>-1);l++,r[l]=i,n[l]=p,n[l+1]=f}for(let i=0,l=0;i<c;i++){for(;n[l+1]<i;)l++;let p=r[l],s=i-p;o[t+i*e]=a[p]+s*s}}var I=new Map;function ge(o){let t=I.get(o);return t||(t=oe(ne(o)).then(e=>{let a=le(e,e.naturalWidth||c,e.naturalHeight||c);return{canvas:a,sdf:se(a)}}),I.set(o,t),t.catch(()=>I.delete(o))),t}var ue=`#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`,ie=`#version 300 es
precision highp float;
out vec4 outColor;

uniform vec2 uCenter;
uniform float uTile;
uniform sampler2D uSdf;
uniform sampler2D uCol;
uniform float uTexSize;
uniform float uBoxFrac;

uniform float uPlateScale;
uniform float uShapeN;
uniform float uCornerN;
uniform float uOptics;
uniform float uPlateAlpha;
uniform float uLogoHalf;
uniform vec2 uLogoOff;
uniform float uBold;
uniform float uBlur;
uniform float uFrost;
uniform float uDome;
uniform float uDrop;
uniform float uPinch;
uniform float uTilt;
uniform float uRim;
uniform float uHalo;
uniform float uShadow;
uniform float uGhost;
uniform float uRipR;
uniform float uRipA;
uniform float uBare;
uniform float uReach;
uniform float uCornerPull;
uniform float uStreak;
uniform float uWiden;
uniform float uSlab;
uniform float uEtaSpread;
uniform float uFocus;
uniform float uFocusK;
uniform float uFocusSplit;
uniform float uRimLine;
uniform float uCornerOn;
uniform float uDissolve;
uniform float uGlow;
uniform float uFaceDisp;
uniform float uVivid;

uniform float uDisp;
uniform float uDouble;
uniform float uBevelW;
uniform float uSpec;
uniform float uIconPlate;
uniform float uUseColor;
uniform float uLightScene;
uniform float uLightGlass;
uniform float uKeep;
uniform float uSheen;
uniform float uSweep;
uniform float uLightAng;
uniform float uTransparent;

uniform vec3 uBg;
uniform vec3 uPlateCol;
uniform vec3 uLogoCol;
uniform vec3 uRimCol;
uniform vec3 uHaloCol;

float px;

vec2 rot(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }

vec4 logoAt(vec2 q, float blur, float aa) {
  float L = uLogoHalf;
  float k = 0.5 * uBoxFrac / L;
  vec2 uv = vec2(0.5 + (q.x - uLogoOff.x) * k, 0.5 - (q.y - uLogoOff.y) * k);
  float d = texture(uSdf, uv).r / k;
  float w = 0.75 * aa + blur;
  float a = 1.0 - smoothstep(-w, w, d - uBold * L);
  vec3 c = uLogoCol;
  if (uUseColor > 0.5) {
    float lod = log2(max(1.0, w * k * uTexSize));
    vec4 c0 = textureLod(uCol, uv, lod);
    vec4 c1 = textureLod(uCol, uv, lod + 3.0);
    vec4 c2 = textureLod(uCol, uv, 7.0);
    c = c2.rgb / max(c2.a, 1e-4);
    c = mix(c, c1.rgb / max(c1.a, 1e-4), smoothstep(0.0, 0.06, c1.a));
    c = mix(c, c0.rgb / max(c0.a, 1e-4), smoothstep(0.02, 0.3, c0.a));
  }
  return vec4(c, a);
}

float shape(vec2 p, float scale, float n, out vec2 nOut, out float g, out vec2 dg) {
  vec2 pp = p / scale;
  vec2 a = max(abs(pp), vec2(1e-6));
  g = pow(pow(a.x, n) + pow(a.y, n), 1.0 / n);
  dg = sign(pp) * pow(a, vec2(n - 1.0)) * pow(max(g, 1e-6), 1.0 - n);
  float dgl = max(length(dg), 1e-6);
  nOut = dg / dgl;
  return (g - 1.0) / dgl * scale;
}

float contourRadius(vec2 p, float scale, float n) {
  vec2 a = max(abs(p / scale), vec2(1e-4));
  vec2 a1 = pow(a, vec2(n - 1.0));
  vec2 a2 = pow(a, vec2(n - 2.0));
  float k = (n - 1.0) * (a2.x * a1.y * a1.y + a2.y * a1.x * a1.x) / pow(max(dot(a1, a1), 1e-30), 1.5);
  return scale / max(k, 1e-3);
}

vec2 refractSample(float x, float bwF, float eta, float R, vec2 dirOut, vec2 p, float dome, float offMul) {
  float u = clamp(1.0 - x, 0.0, 0.995);
  float th = asin(u), thr = asin(u / eta);
  float z = uSlab + bwF * sqrt(1.0 - u * u);
  float off = offMul * z * tan(th - thr);
  off = off / (1.0 + off / (6.0 * R));
  return p - (dirOut * off + p * dome) * uOptics;
}

float gauss(float x, float c, float w) { float d = (x - c) / w; return exp(-0.5 * d * d); }
float band(float x, float a, float b, float w) { return smoothstep(a - w, a, x) * (1.0 - smoothstep(b, b + w, x)); }

float bump(float x, float c, float w) { float d = (x - c) / w; return exp(-0.5 * d * d); }
vec3 spectrum(float x) {
  return vec3(bump(x, 0.34, 0.2) + 0.08 * bump(x, 0.93, 0.05), bump(x, 0.58, 0.1), bump(x, 0.8, 0.11));
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  px = 2.0 / uTile;
  vec2 p = (gl_FragCoord.xy - uCenter) * px;

  vec4 lg = logoAt(p, uBlur, px);
  vec3 plain = mix(uBg, lg.rgb, lg.a * uBare);

  vec2 nOut, dg; float g;
  float sd = shape(p, uPlateScale, uShapeN, nOut, g, dg);
  float s = -sd;
  float bw = max(uBevelW, 0.004) * uPlateScale;
  float x = clamp(s / bw, 0.0, 1.0);
  float R = contourRadius(p, uPlateScale, uShapeN);
  vec2 pq = p * p;
  float diag = 4.0 * pq.x * pq.y / max((pq.x + pq.y) * (pq.x + pq.y), 1e-6);
  float tilt = mix(1.0 - uTilt, 1.0, smoothstep(-0.02, 0.02, p.x * p.y));
  float pinchPart = uPinch * min(g * g, 1.0) * diag * diag * tilt;
  float dome = uDome * (1.0 - min(g * g, 1.0)) + pinchPart;
  vec2 dirOut = normalize(mix(nOut, p / max(length(p), 1e-4), 0.2));
  float cornerness = max(smoothstep(0.1, 0.9, 4.0 * nOut.x * nOut.x * nOut.y * nOut.y), smoothstep(0.15, 0.75, diag));
  float offMul = 1.0 + 0.4 * max(uCornerPull - 1.0, 0.0) * tilt * cornerness * uCornerOn;
  vec2 focus = sign(p) * (pow(0.5, 1.0 / uShapeN) - uFocus * 0.70710678) * uPlateScale;
  float focusW = tilt * cornerness * uOptics * uCornerOn;
  float bwF = max(uReach, 0.004) * (1.0 + uWiden * tilt * cornerness * uCornerOn);
  float xf = clamp(s / bwF, 0.0, 1.0);
  vec2 qc = refractSample(xf, bwF, 1.5, R, dirOut, p, dome, offMul);
  float foot = max(max(length(dFdx(qc)), length(dFdy(qc))), 0.25 * px);

  vec3 bg = uBg;
  vec3 lift = mix(uBg + vec3(0.06), mix(uBg, vec3(1.0), 0.55), uLightScene);
  if (uGhost > 0.001) {
    vec2 gn, gdg; float gg;
    float gsd = shape(p, 1.0, uCornerN, gn, gg, gdg);
    bg = mix(bg, lift, uGhost * 0.12 * (1.0 - smoothstep(-0.16, 0.14, gsd)));
    bg *= 1.0 - uGhost * 0.03 * uLightScene * exp(-max(gsd, 0.0) / 0.12) * step(0.0, gsd);
  }
  float outside = max(sd, 0.0);
  if (uRipA > 0.001) {
    float d0 = (uRipR - 1.0) * uPlateScale;
    float rx = (sd - d0) / 0.022;
    float ring = exp(-rx * rx);
    bg += uRipA * ring * (0.04 * (0.55 + 0.45 * dot(nOut, normalize(vec2(-0.5, 0.8))))) * mix(0.5, 1.0, uLightScene);
    bg -= uRipA * 0.016 * uLightScene * exp(-(rx - 1.6) * (rx - 1.6));
  }
  float shadowFall = max(sd, 0.0) / (0.9 * uPlateScale);
  bg *= 1.0 - uShadow * 0.03 * exp(-shadowFall * shadowFall) * step(0.0, sd);
  vec3 haloCol = mix(uHaloCol, vec3(1.0), uLightScene);
  bg = mix(bg, haloCol, clamp(uHalo * (0.30 * exp(-outside / (0.025 * uPlateScale)) + 0.07 * exp(-outside / (0.12 * uPlateScale))), 0.0, 1.0) * step(0.0, sd));

  vec3 col = bg;
  float soft = px + uBlur * 0.8 + 0.06 * uDissolve * (1.0 - uKeep) * uPlateScale;
  if (sd < soft) {
    float y1 = 1.0 - x;
    const float K = 2.6;
    float base1 = max(1.0 - pow(y1, K), 1e-4);
    float db = min(pow(y1, K - 1.0) * pow(base1, 1.0 / K - 1.0), 25.0);
    float s1 = bw * 0.62;
    float w2 = bw * 0.22;
    float t2 = clamp((s - s1) / w2, -1.0, 1.0);
    float dh2 = uDouble * bw * 0.16;
    float dd = dh2 * 0.5 * cos(t2 * 1.5707963) * 1.5707963 / w2 * step(abs(t2), 0.999);
    vec2 gDome = -uDome * 2.0 * g * dg * step(g, 1.0);
    vec2 grad = -(db + dd) * nOut + gDome;

    vec3 back = mix(uBg, uPlateCol, uIconPlate);
    vec3 liftG = mix(back + vec3(0.06), mix(back, vec3(1.0), 0.55), uLightGlass);
    float rblur = uBlur + 0.05 * length(qc - p) + min(uGlow * uOptics * (1.0 - xf) * foot / px, 0.04);

    float cornerW = smoothstep(0.1, 0.9, 4.0 * nOut.x * nOut.x * nOut.y * nOut.y);
    float streak = 0.35 * uStreak * bw * mix(0.15, 1.0, cornerW) * pow(1.0 - xf, 1.5) * uOptics;
    vec2 tangent = vec2(-nOut.y, nOut.x);
    vec3 acc = vec3(0.0), wsum = vec3(0.0);
    for (int i = 0; i < 20; i++) {
      float lam = (float(i) + 0.5) / 20.0;
      float c = uDisp * (1.0 - 2.0 * lam);
      vec2 along = tangent * (streak * 2.0 * (fract(float(i) * 0.618034 + 0.31) - 0.5));
      float cf = uDisp * (1.0 - 2.0 * lam) * (lam > 0.5 ? 1.0 : 0.5);
      vec2 sp = refractSample(xf, bwF, 1.5 + uEtaSpread * c, R, dirOut, p + along,
                              dome + pinchPart * 0.3 * c, offMul);
      vec2 focusL = focus - sign(p) * (0.70710678 * uFocusSplit * c * uPlateScale);
      float wFocus = pow(1.0 - xf, uFocusK) * smoothstep(0.0, uRimLine * (1.0 + 0.6 * c), xf);
      sp = mix(sp, mix(p + along, focusL, wFocus), focusW);
      float faceOnly = smoothstep(0.7, 1.0, xf) * uOptics;
      sp *= 1.0 + uFaceDisp * cf * faceOnly;
      vec4 l = logoAt(sp, rblur + 0.12 * streak + uFaceDisp * 0.5 * max(c, 0.0) * faceOnly, foot);
      vec3 w = spectrum(lam);
      acc += mix(back, l.rgb, l.a) * w;
      wsum += w;
    }
    vec3 trans = acc / wsum;
    float tl = dot(trans, vec3(0.2126, 0.7152, 0.0722));
    trans = clamp(tl + (trans - tl) * (1.0 + uVivid * uOptics), 0.0, 1.0);
    float hazeLum = dot(trans, vec3(0.2126, 0.7152, 0.0722));
    float hazeGate = mix(1.0 - smoothstep(0.25, 0.75, hazeLum), smoothstep(0.25, 0.75, hazeLum), uLightGlass);
    trans = mix(trans, liftG, uFrost * 0.45 * hazeGate);

    float glassAmt = pow(1.0 - uDissolve, 1.5);
    float lit = uSpec * glassAmt;
    vec3 rimCol = mix(uRimCol, vec3(1.0), uLightGlass);

    float sc = uPlateScale;
    float tLum = dot(trans, vec3(0.2126, 0.7152, 0.0722));
    float lightOnly = smoothstep(0.35, 0.85, tLum);
    float hw = smoothstep(-0.85, 0.5, dot(nOut, rot(vec2(0.5, 0.866), uLightAng)));
    float tileBand = band(s, 0.016 * sc, 0.075 * sc, 0.022 * sc);
    float dropBand = (1.0 - smoothstep(0.06 * sc, 0.13 * sc, s)) * smoothstep(0.0, 0.004 * sc, s);
    float glow = mix(0.32 * tileBand, 0.75 * dropBand, uDrop) * lightOnly;
    float edgeLine = gauss(s, 0.005 * sc, 0.0045 * sc);
    float lip = gauss(s, 0.15 * sc, 0.007 * sc) * uDouble * (1.0 - uDrop);
    vec3 lightGlass = mix(trans, vec3(1.0), glow * glassAmt);
    lightGlass += (0.075 * hw * edgeLine + 0.06 * (0.4 + 0.6 * hw) * lip) * lit;
    lightGlass *= 1.0 - 0.05 * (1.0 - hw) * edgeLine * glassAmt * (1.0 - uDrop);
    lightGlass = mix(lightGlass, vec3(1.0), 0.55 * uDrop * glassAmt * edgeLine);

    vec3 Nl = normalize(vec3(-grad, 1.0));
    float edge = 1.0 - Nl.z;
    vec2 ldir = rot(normalize(vec2(-0.62, 0.78)), uLightAng);
    float side = dot(nOut, ldir);
    float fres = pow(edge, 1.5);
    vec3 rim = rimCol * fres * (0.35 + 0.65 * max(side, -side * 0.8)) * uRim * 0.65;
    vec3 Hv = normalize(normalize(vec3(-0.45, 0.6, 0.66)) + vec3(0.0, 0.0, 1.0));
    float spc = pow(max(dot(Nl, Hv), 0.0), 140.0) * 0.8 * smoothstep(0.0, 0.25, y1);
    vec3 darkGlass = trans * (1.0 - 0.25 * fres) + (rim + vec3(spc)) * lit;
    darkGlass = mix(darkGlass, rimCol, uDrop * 0.4 * uSpec * (1.0 - smoothstep(0.0, 0.1 * uPlateScale, s)));
    vec3 glass = mix(darkGlass, lightGlass, uLightGlass);

    float sweepD = dot(p / uPlateScale, normalize(vec2(0.8, 0.6))) - uSweep;
    float sheen = uSheen * glassAmt * exp(-sweepD * sweepD / 0.03) * (0.55 + 0.45 * (1.0 - x));
    glass = mix(glass, vec3(1.0), sheen * mix(0.22, 0.42, uLightGlass));

    float cov = clamp(0.5 - sd / soft, 0.0, 1.0);
    col = mix(bg, glass, cov);
  }

  vec3 outc = mix(plain, col, uPlateAlpha);
  if (uTransparent > 0.5) {
    // Solo luz: sobre fondo negro el color ya es premultiplicado, y el alfa es su brillo.
    outc = clamp(outc, 0.0, 1.0);
    float a = max(max(outc.r, outc.g), outc.b);
    outColor = vec4(outc + (hash(gl_FragCoord.xy) - 0.5) / 255.0 * a, a);
  } else {
    outc += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
    outColor = vec4(outc, 1.0);
  }
}`,ce=["uBg","uPlateCol","uLogoCol","uRimCol","uHaloCol"];function V(o,t){let e=o.getContext("webgl2",{antialias:!1,premultipliedAlpha:!0,alpha:t});if(!e)return null;let a=(u,h)=>{let b=e.createShader(u);if(e.shaderSource(b,h),e.compileShader(b),!e.getShaderParameter(b,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(b)||"shader");return b},r=e.createProgram();if(e.attachShader(r,a(e.VERTEX_SHADER,ue)),e.attachShader(r,a(e.FRAGMENT_SHADER,ie)),e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(r)||"program");e.useProgram(r),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let n=e.getAttribLocation(r,"aPos");e.enableVertexAttribArray(n),e.vertexAttribPointer(n,2,e.FLOAT,!1,0,0);let f={},i=e.getProgramParameter(r,e.ACTIVE_UNIFORMS);for(let u=0;u<i;u++){let h=e.getActiveUniform(r,u);f[h.name]=e.getUniformLocation(r,h.name)}let l=e.createTexture(),p=e.createTexture();e.uniform1i(f.uSdf,0),e.uniform1i(f.uCol,1);let s=!1,g=u=>{e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,u),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)};return{setLogo(u){e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,l),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.texImage2D(e.TEXTURE_2D,0,e.R16F,c,c,0,e.RED,e.FLOAT,u.sdf),g(e.LINEAR),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,p),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,u.canvas),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.generateMipmap(e.TEXTURE_2D),g(e.LINEAR_MIPMAP_LINEAR),s=!0},render(u,h,b,C){if(s){e.viewport(0,0,h,b),e.uniform2f(f.uCenter,h/2,b/2),e.uniform1f(f.uTile,C),e.uniform1f(f.uTexSize,c),e.uniform1f(f.uBoxFrac,j);for(let m in u){let A=u[m];typeof A=="number"&&f[m]&&e.uniform1f(f[m],A)}for(let m of ce)e.uniform3fv(f[m],u[m]);e.uniform2fv(f.uLogoOff,u.uLogoOff),e.drawArrays(e.TRIANGLES,0,3)}},dispose(){e.getExtension("WEBGL_lose_context")?.loseContext()}}}var fe=1.1,U=.5,me=o=>o.present+fe,G=o=>o<0?0:o>1?1:o,D=(o,t,e)=>o+(t-o)*e,w=(o,t,e)=>{let a=G((e-o)/(t-o));return a*a*(3-2*a)},W=(o,t,e)=>{let a=G((e-o)/(t-o));return a*a*a*(a*(a*6-15)+10)};function T(o){let t=o.replace("#","");t.length===3&&(t=t.replace(/./g,"$&$&"));let e=parseInt(t.slice(0,6),16)||0;return[(e>>16&255)/255,(e>>8&255)/255,(e&255)/255]}var Y=([o,t,e])=>.2126*o+.7152*t+.0722*e;function y(o,t,e){if(o<=0)return 0;let a=2*Math.PI/t;if(e>=1)return 1-Math.exp(-a*o)*(1+a*o);let r=a*Math.sqrt(1-e*e);return 1-Math.exp(-e*a*o)*(Math.cos(r*o)+e*a/r*Math.sin(r*o))}var $=new Map;function Z(o,t,e){let a=`${o}/${t}/${e}`,r=$.get(a);if(r===void 0){let n=0,f=3;for(let i=0;i<40;i++){let l=(n+f)/2;y(l,t,e)<o?n=l:f=l}$.set(a,r=f)}return r}function pe(o,t,e=0){let a=t.present,r=t.keepPlate?1:0,n=1-t.bounce,f=y(o+.01,t.response,n),i=Z(.85,t.response,n)-.01,l=Z(.92,t.response,n)-.01,p=y(o-l,.4,1),s=1-w(.05,1,p),g=w(0,.08,o),u=t.drift*y(o-.3,2.2,1),h=.25*y(o,.7,1)+.75*W(0,t.glide,o),b=y(o-.5,2.4,1),C=y(o-a,.95,1),m=y(o-a-.05,.65,1),A=.15*t.bulge*(1-w(.4,.95,f)),R=(1+(t.startZoom-1)*(1-h))*(1-.045*b)*D(1,t.finalScale,C)*(1-.06*e),S=D(t.bevelWidth,Math.max(t.bevelWidth,.4),s),E=D(t.startSize,1,f)*(1+u)*(1+.14*m*(1-r))*(1-r*(.03*m+.06*e)),d=T(t.background);return{uPlateScale:E,uShapeN:D(2,t.corner,p),uCornerN:t.corner,uOptics:1-w(.55,1,m),uPlateAlpha:r?g*(1-e):g*(1-w(.45,1,m)),uLogoHalf:t.logoScale*R,uLogoOff:[t.logoOffset[0]*R,t.logoOffset[1]*R],uKeep:r,uSheen:t.sheen,uSweep:D(-1.6,1.6,W(.9,a-.1,o)),uLightAng:t.lightTurn*W(.4,a+.4,o),uBold:t.swell*.03*(1-h),uBlur:t.focus*.05*(1-w(.3,.95,f))+.03*e,uFrost:t.focus*(1-w(.5,.95,f)),uPinch:.38*t.stretch*w(.1,.9,p)*w(.75,.97,h),uTilt:t.tilt,uDome:A,uDrop:s,uRim:1+.8*s,uHalo:t.halo*(.5+.5*s)*(1-r*m),uShadow:Math.max(t.shadow*w(.45,.8,f)*(1-w(0,.6,p)),.8*t.shadow*r*m),uGhost:w(0,.03,o)*(1-w(.04,.08,o)),uRipR:1+.9*Math.max(0,o-i),uRipA:t.ripple*w(i,i+.06,o)*Math.exp(-Math.max(0,o-i)/.6),uBare:(1-r)*w(a-.25,a,o)*(1-e),uReach:S*E,uCornerPull:t.cornerPull,uStreak:t.edgeSmear,uWiden:t.cornerWidth,uSlab:.3*t.opticalDepth,uEtaSpread:.06,uFocus:t.cornerFocus,uFocusK:1,uFocusSplit:.056*t.colorBleed,uRimLine:.09,uCornerOn:w(.35,1,p),uGlow:.012*t.colorBleed,uFaceDisp:.012*t.dispersion,uVivid:.85,uDissolve:m,uDisp:t.dispersion,uDouble:t.doubleBevel,uBevelW:S*(1-m),uSpec:t.specular,uIconPlate:t.iconPlate?1:0,uUseColor:t.originalColors?1:0,uLightScene:Y(d)>.5?1:0,uLightGlass:Y(t.iconPlate?T(t.plateColor):d)>.5?1:0,uTransparent:t.transparent?1:0,uBg:d,uPlateCol:T(t.plateColor),uLogoCol:T(t.logoColor),uRimCol:T(t.rimColor),uHaloCol:T(t.haloColor)}}function de(o,t={},e={}){let a=Object.fromEntries(Object.entries(t).filter(([,r])=>r!==void 0));return{...te[o],...a,...e}}function he(o,t,e){let a=document.createElement("canvas");a.setAttribute("aria-hidden","true"),a.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block",o.appendChild(a);let r=t.current.settings.transparent,n=null;try{n=V(a,r)}catch(L){console.error(L)}if(!n)return a.remove(),null;let f=window.matchMedia("(prefers-reduced-motion: reduce)").matches,i=null,l=f?1.4:0,p=!f,s=0,g=0,u=!0,h=!1,b=!1,C=!1,m=0,A=0;function R(L){m=0;let q=Math.min(.1,(L-A)/1e3);A=L;let{settings:F,loop:Q,speed:J,time:k}=t.current,M=me(F);if(k!==void 0)p=!1,l=k,g=G((k-M-Math.max(.05,F.hold))/U);else if(p&&i)if(s>0){s-=q;let O=g;g=G(1-s/U),s<=0&&(s=0,g=0,l=0),(g!==O||l===0)&&(u=!0)}else l+=q*J,l>=M&&(l=M,Q?s=Math.max(.05,F.hold)+U:p=!1),u=!0;if(u&&i&&n&&!b){let O=Math.min(window.devicePixelRatio||1,2),H=a.clientWidth,N=a.clientHeight,_=Math.max(1,Math.round(H*O)),P=Math.max(1,Math.round(N*O));(a.width!==_||a.height!==P)&&(a.width=_,a.height=P);let ee=Math.min(F.tileSize,Math.min(H,N)/1.75);n.render(pe(Math.min(l,M),F,g),_,P,ee*O),u=!1,C||(C=!0,e?.())}h&&p&&i&&!b&&(m=requestAnimationFrame(R))}function S(){m||!h||b||(A=performance.now(),m=requestAnimationFrame(R))}let E=new IntersectionObserver(([L])=>{h=L.isIntersecting&&!document.hidden,h?S():m&&(cancelAnimationFrame(m),m=0)});E.observe(o);let d=new ResizeObserver(()=>{u=!0,S()});d.observe(o);let x=L=>{L.preventDefault(),b=!0},v=()=>{b=!1;try{n=V(a,r),n&&i&&n.setLogo(i)}catch(L){console.error(L)}u=!0,S()};a.addEventListener("webglcontextlost",x),a.addEventListener("webglcontextrestored",v);let B=()=>{l=0,p=!0,s=0,g=0,u=!0,S()};return{setLogo(L){i=L,n?.setLogo(L),f?(u=!0,S()):B()},replay:B,invalidate(){u=!0,S()},dispose(){m&&cancelAnimationFrame(m),E.disconnect(),d.disconnect(),a.removeEventListener("webglcontextlost",x),a.removeEventListener("webglcontextrestored",v),n?.dispose(),a.remove()}}}export{te as a,j as b,ne as c,ge as d,de as e,he as f};
