var Q={tileSize:256,logoScale:.7,finalScale:.69,logoOffset:[0,0],iconPlate:!1,keepPlate:!1,originalColors:!1,transparent:!1,opticalDepth:1.1,dispersion:1.7,colorBleed:1.25,doubleBevel:1,bevelWidth:.14,corner:4.8,cornerPull:2.1,cornerWidth:2.2,cornerFocus:.58,edgeSmear:2.85,stretch:0,tilt:.35,bulge:1,specular:1,halo:0,shadow:1,ripple:1,bounce:0,response:.42,startSize:.2,startZoom:2.6,glide:2.3,present:2.4,drift:.12,swell:.5,focus:1,sheen:1,lightTurn:.9,hold:1,background:"#e9e9eb",plateColor:"#ffffff",logoColor:"#0e1428",rimColor:"#ccdef8",haloColor:"#9eb0cc"},se={light:Q,dark:{...Q,logoScale:.72,finalScale:1,iconPlate:!0,halo:1,shadow:0,ripple:.5,startZoom:1.6,drift:.05,opticalDepth:.75,bevelWidth:.22,dispersion:.9,colorBleed:.45,corner:5,cornerPull:1.4,edgeSmear:1.2,tilt:0,cornerWidth:1.2,cornerFocus:.4,background:"#000000",plateColor:"#05070b",logoColor:"#ffffff"}},s=1024,ne=.75;function ue(o){return new Promise((t,e)=>{let a=new Image;o.startsWith("data:")||(a.crossOrigin="anonymous"),a.onload=()=>t(a),a.onerror=()=>e(new Error("GlassReveal: no se pudo cargar el logo")),a.src=o})}var ie=o=>o.trimStart().startsWith("<");function ce(o){let t=new DOMParser().parseFromString(o,"image/svg+xml").documentElement;if(!t||t.nodeName.toLowerCase()!=="svg")throw new Error("GlassReveal: no se pudo leer el SVG");let e=parseFloat(t.getAttribute("width")||""),a=parseFloat(t.getAttribute("height")||""),r=(t.getAttribute("viewBox")||"").split(/[\s,]+/).map(Number);r.length===4&&r[2]>0&&r[3]>0&&([e,a]=[r[2],r[3]]),e>0&&a>0||(e=a=100);let n=s/Math.max(e,a);t.setAttribute("width",String(Math.round(e*n))),t.setAttribute("height",String(Math.round(a*n)));let u=new XMLSerializer().serializeToString(t).replace(/currentColor/g,"#ffffff");return"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(u)}var fe=o=>ie(o)?ce(o):o;function me(o,t,e){let a=document.createElement("canvas");a.width=a.height=s;let r=a.getContext("2d",{willReadFrequently:!0}),n=Math.min(s/t,s/e),u=(s-t*n)/2,l=(s-e*n)/2;r.drawImage(o,u,l,t*n,e*n);let i=r.getImageData(0,0,s,s).data,d=!0;for(let p=3;p<i.length;p+=388)if(i[p]<250){d=!1;break}let f=[i[0],i[1],i[2]],m=(p,x,w)=>Math.min(1,Math.max(0,(Math.hypot(p-f[0],x-f[1],w-f[2])/441-.08)/.2)),c=s,h=s,b=-1,L=-1;for(let p=0;p<s;p++)for(let x=0;x<s;x++){let w=(p*s+x)*4;(d?m(i[w],i[w+1],i[w+2])*255:i[w+3])>8&&(x<c&&(c=x),x>b&&(b=x),p<h&&(h=p),p>L&&(L=p))}if(b<0)throw new Error("GlassReveal: el logo est\xE1 vac\xEDo");let g=b-c+1,v=L-h+1,A=s*ne/Math.max(g,v),R=document.createElement("canvas");R.width=R.height=s;let E=R.getContext("2d",{willReadFrequently:!0});if(E.imageSmoothingQuality="high",E.drawImage(o,s/2-(c+g/2-u)*A,s/2-(h+v/2-l)*A,t*n*A,e*n*A),d){let p=E.getImageData(0,0,s,s),x=p.data;for(let w=0;w<x.length;w+=4)x[w+3]=Math.round(x[w+3]*m(x[w],x[w+1],x[w+2]));E.putImageData(p,0,0)}return R}function pe(o){let t=s*s,e=o.getContext("2d",{willReadFrequently:!0}).getImageData(0,0,s,s).data,a=1e20,r=new Float64Array(t),n=new Float64Array(t);for(let f=0;f<t;f++){let m=e[f*4+3]/255;if(m>=1)r[f]=0,n[f]=a;else if(m<=0)r[f]=a,n[f]=0;else{let c=.5-m;r[f]=c>0?c*c:0,n[f]=c<0?c*c:0}}let u=new Float64Array(s),l=new Float64Array(s+1),i=new Uint16Array(s);J(r,u,i,l,a),J(n,u,i,l,a);let d=new Float32Array(t);for(let f=0;f<t;f++)d[f]=(Math.sqrt(r[f])-Math.sqrt(n[f]))/s;return d}function J(o,t,e,a,r){for(let n=0;n<s;n++)ee(o,n,s,t,e,a,r);for(let n=0;n<s;n++)ee(o,n*s,1,t,e,a,r)}function ee(o,t,e,a,r,n,u){r[0]=0,n[0]=-u,n[1]=u,a[0]=o[t];for(let l=1,i=0,d=0;l<s;l++){a[l]=o[t+l*e];let f=l*l;do{let m=r[i];d=(a[l]-a[m]+f-m*m)/(l-m)/2}while(d<=n[i]&&--i>-1);i++,r[i]=l,n[i]=d,n[i+1]=u}for(let l=0,i=0;l<s;l++){for(;n[i+1]<l;)i++;let d=r[i],f=l-d;o[t+l*e]=a[d]+f*f}}var U=new Map;function ve(o){let t=U.get(o);return t||(t=ue(fe(o)).then(e=>{let a=me(e,e.naturalWidth||s,e.naturalHeight||s);return{canvas:a,sdf:pe(a)}}),U.set(o,t),t.catch(()=>U.delete(o))),t}var ge=`#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`,de=`#version 300 es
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
}`,he=["uBg","uPlateCol","uLogoCol","uRimCol","uHaloCol"];function te(o,t){let e=o.getContext("webgl2",{antialias:!1,premultipliedAlpha:!0,alpha:t});if(!e)return null;let a=(c,h)=>{let b=e.createShader(c);if(e.shaderSource(b,h),e.compileShader(b),!e.getShaderParameter(b,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(b)||"shader");return b},r=e.createProgram();if(e.attachShader(r,a(e.VERTEX_SHADER,ge)),e.attachShader(r,a(e.FRAGMENT_SHADER,de)),e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(r)||"program");e.useProgram(r),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let n=e.getAttribLocation(r,"aPos");e.enableVertexAttribArray(n),e.vertexAttribPointer(n,2,e.FLOAT,!1,0,0);let u={},l=e.getProgramParameter(r,e.ACTIVE_UNIFORMS);for(let c=0;c<l;c++){let h=e.getActiveUniform(r,c);u[h.name]=e.getUniformLocation(r,h.name)}let i=e.createTexture(),d=e.createTexture();e.uniform1i(u.uSdf,0),e.uniform1i(u.uCol,1);let f=!1,m=c=>{e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,c),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)};return{setLogo(c){e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,i),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.texImage2D(e.TEXTURE_2D,0,e.R16F,s,s,0,e.RED,e.FLOAT,c.sdf),m(e.LINEAR),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,d),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,c.canvas),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.generateMipmap(e.TEXTURE_2D),m(e.LINEAR_MIPMAP_LINEAR),f=!0},render(c,h,b,L){if(f){e.viewport(0,0,h,b),e.uniform2f(u.uCenter,h/2,b/2),e.uniform1f(u.uTile,L),e.uniform1f(u.uTexSize,s),e.uniform1f(u.uBoxFrac,ne);for(let g in c){let v=c[g];typeof v=="number"&&u[g]&&e.uniform1f(u[g],v)}for(let g of he)e.uniform3fv(u[g],c[g]);e.uniform2fv(u.uLogoOff,c.uLogoOff),e.drawArrays(e.TRIANGLES,0,3)}},dispose(){e.getExtension("WEBGL_lose_context")?.loseContext()}}}var be=1.1,W=.5,q=o=>o.present+be,k=o=>o<0?0:o>1?1:o,G=(o,t,e)=>o+(t-o)*e,S=(o,t,e)=>{let a=k((e-o)/(t-o));return a*a*(3-2*a)},H=(o,t,e)=>{let a=k((e-o)/(t-o));return a*a*a*(a*(a*6-15)+10)};function D(o){let t=o.replace("#","");t.length===3&&(t=t.replace(/./g,"$&$&"));let e=parseInt(t.slice(0,6),16)||0;return[(e>>16&255)/255,(e>>8&255)/255,(e&255)/255]}var oe=([o,t,e])=>.2126*o+.7152*t+.0722*e;function y(o,t,e){if(o<=0)return 0;let a=2*Math.PI/t;if(e>=1)return 1-Math.exp(-a*o)*(1+a*o);let r=a*Math.sqrt(1-e*e);return 1-Math.exp(-e*a*o)*(Math.cos(r*o)+e*a/r*Math.sin(r*o))}var ae=new Map;function re(o,t,e){let a=`${o}/${t}/${e}`,r=ae.get(a);if(r===void 0){let n=0,u=3;for(let l=0;l<40;l++){let i=(n+u)/2;y(i,t,e)<o?n=i:u=i}ae.set(a,r=u)}return r}function xe(o,t,e=0){let a=t.present,r=t.keepPlate?1:0,n=1-t.bounce,u=y(o+.01,t.response,n),l=re(.85,t.response,n)-.01,i=re(.92,t.response,n)-.01,d=y(o-i,.4,1),f=1-S(.05,1,d),m=S(0,.08,o),c=t.drift*y(o-.3,2.2,1),h=.25*y(o,.7,1)+.75*H(0,t.glide,o),b=y(o-.5,2.4,1),L=y(o-a,.95,1),g=y(o-a-.05,.65,1),v=.15*t.bulge*(1-S(.4,.95,u)),A=(1+(t.startZoom-1)*(1-h))*(1-.045*b)*G(1,t.finalScale,L)*(1-.06*e),R=G(t.bevelWidth,Math.max(t.bevelWidth,.4),f),E=G(t.startSize,1,u)*(1+c)*(1+.14*g*(1-r))*(1-r*(.03*g+.06*e)),p=D(t.background);return{uPlateScale:E,uShapeN:G(2,t.corner,d),uCornerN:t.corner,uOptics:1-S(.55,1,g),uPlateAlpha:r?m*(1-e):m*(1-S(.45,1,g)),uLogoHalf:t.logoScale*A,uLogoOff:[t.logoOffset[0]*A,t.logoOffset[1]*A],uKeep:r,uSheen:t.sheen,uSweep:G(-1.6,1.6,H(.9,a-.1,o)),uLightAng:t.lightTurn*H(.4,a+.4,o),uBold:t.swell*.03*(1-h),uBlur:t.focus*.05*(1-S(.3,.95,u))+.03*e,uFrost:t.focus*(1-S(.5,.95,u)),uPinch:.38*t.stretch*S(.1,.9,d)*S(.75,.97,h),uTilt:t.tilt,uDome:v,uDrop:f,uRim:1+.8*f,uHalo:t.halo*(.5+.5*f)*(1-r*g),uShadow:Math.max(t.shadow*S(.45,.8,u)*(1-S(0,.6,d)),.8*t.shadow*r*g),uGhost:S(0,.03,o)*(1-S(.04,.08,o)),uRipR:1+.9*Math.max(0,o-l),uRipA:t.ripple*S(l,l+.06,o)*Math.exp(-Math.max(0,o-l)/.6),uBare:(1-r)*S(a-.25,a,o)*(1-e),uReach:R*E,uCornerPull:t.cornerPull,uStreak:t.edgeSmear,uWiden:t.cornerWidth,uSlab:.3*t.opticalDepth,uEtaSpread:.06,uFocus:t.cornerFocus,uFocusK:1,uFocusSplit:.056*t.colorBleed,uRimLine:.09,uCornerOn:S(.35,1,d),uGlow:.012*t.colorBleed,uFaceDisp:.012*t.dispersion,uVivid:.85,uDissolve:g,uDisp:t.dispersion,uDouble:t.doubleBevel,uBevelW:R*(1-g),uSpec:t.specular,uIconPlate:t.iconPlate?1:0,uUseColor:t.originalColors?1:0,uLightScene:oe(p)>.5?1:0,uLightGlass:oe(t.iconPlate?D(t.plateColor):p)>.5?1:0,uTransparent:t.transparent?1:0,uBg:p,uPlateCol:D(t.plateColor),uLogoCol:D(t.logoColor),uRimCol:D(t.rimColor),uHaloCol:D(t.haloColor)}}function we(o,t={},e={}){let a=Object.fromEntries(Object.entries(t).filter(([,r])=>r!==void 0));return{...se[o],...a,...e}}function Se(o,t,e){let a=document.createElement("canvas");a.setAttribute("aria-hidden","true"),a.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block",o.appendChild(a);let r=t.current.settings.transparent,n=null;try{n=te(a,r)}catch(C){console.error(C)}if(!n)return a.remove(),null;let u=window.matchMedia("(prefers-reduced-motion: reduce)").matches,l=null,i=()=>t.current.mode==="form",d=()=>t.current.glassAt??1.3,f=.9,m=u?i()?d():1.4:i()?q(t.current.settings):0,c=!u,h=0,b=-1,L=f,g=0,v=!0,A=!1,R=!1,E=!1,p=0,x=0;function w(C){p=0;let B=Math.min(.1,(C-x)/1e3);x=C;let{settings:F,loop:Y,speed:$,time:_}=t.current,O=q(F);if(_!==void 0)c=!1,m=_,g=k((_-O-Math.max(.05,F.hold))/W);else if(c&&l&&i())L>0?L-=B:(m+=b*B*$,b<0&&m<=d()?(m=d(),Y?(b=1,L=F.hold):c=!1):b>0&&m>=O&&(m=O,b=-1,L=F.hold),v=!0);else if(c&&l)if(h>0){h-=B;let M=g;g=k(1-h/W),h<=0&&(h=0,g=0,m=0),(g!==M||m===0)&&(v=!0)}else m+=B*$,m>=O&&(m=O,Y?h=Math.max(.05,F.hold)+W:c=!1),v=!0;if(v&&l&&n&&!R){let M=Math.min(window.devicePixelRatio||1,2),Z=a.clientWidth,j=a.clientHeight,P=Math.max(1,Math.round(Z*M)),I=Math.max(1,Math.round(j*M));(a.width!==P||a.height!==I)&&(a.width=P,a.height=I);let le=Math.min(F.tileSize,Math.min(Z,j)/1.75);n.render(xe(Math.min(m,O),F,g),P,I,le*M),v=!1,E||(E=!0,e?.())}A&&c&&l&&!R&&(p=requestAnimationFrame(w))}function T(){p||!A||R||(x=performance.now(),p=requestAnimationFrame(w))}let N=new IntersectionObserver(([C])=>{A=C.isIntersecting&&!document.hidden,A?T():p&&(cancelAnimationFrame(p),p=0)});N.observe(o);let z=new ResizeObserver(()=>{v=!0,T()});z.observe(o);let X=C=>{C.preventDefault(),R=!0},K=()=>{R=!1;try{n=te(a,r),n&&l&&n.setLogo(l)}catch(C){console.error(C)}v=!0,T()};a.addEventListener("webglcontextlost",X),a.addEventListener("webglcontextrestored",K);let V=()=>{m=i()?q(t.current.settings):0,b=-1,L=f,c=!0,h=0,g=0,v=!0,T()};return{setLogo(C){l=C,n?.setLogo(C),u?(v=!0,T()):V()},replay:V,invalidate(){v=!0,T()},dispose(){p&&cancelAnimationFrame(p),N.disconnect(),z.disconnect(),a.removeEventListener("webglcontextlost",X),a.removeEventListener("webglcontextrestored",K),n?.dispose(),a.remove()}}}export{se as a,ne as b,fe as c,ve as d,we as e,Se as f};
