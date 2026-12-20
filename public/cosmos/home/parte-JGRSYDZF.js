var te={tileSize:256,logoScale:.7,finalScale:.69,logoOffset:[0,0],iconPlate:!1,keepPlate:!1,originalColors:!1,transparent:!1,opticalDepth:1.1,dispersion:1.7,colorBleed:1.25,doubleBevel:1,bevelWidth:.14,corner:4.8,cornerPull:2.1,cornerWidth:2.2,cornerFocus:.58,edgeSmear:2.85,stretch:0,tilt:.35,bulge:1,specular:1,halo:0,shadow:1,ripple:1,bounce:0,response:.42,startSize:.2,startZoom:2.6,glide:2.3,present:2.4,drift:.12,swell:.5,focus:1,sheen:1,lightTurn:.9,hold:1,background:"#e9e9eb",plateColor:"#ffffff",logoColor:"#0e1428",rimColor:"#ccdef8",haloColor:"#9eb0cc"},ie={light:te,dark:{...te,logoScale:.72,finalScale:1,iconPlate:!0,halo:1,shadow:0,ripple:.5,startZoom:1.6,drift:.05,opticalDepth:.75,bevelWidth:.22,dispersion:.9,colorBleed:.45,corner:5,cornerPull:1.4,edgeSmear:1.2,tilt:0,cornerWidth:1.2,cornerFocus:.4,background:"#000000",plateColor:"#05070b",logoColor:"#ffffff"}},s=512,se=.75;function ce(e){return new Promise((t,r)=>{let o=new Image;e.startsWith("data:")||(o.crossOrigin="anonymous"),o.onload=()=>t(o),o.onerror=()=>r(new Error("GlassReveal: no se pudo cargar el logo")),o.src=e})}var fe=e=>e.trimStart().startsWith("<");function me(e){let t=new DOMParser().parseFromString(e,"image/svg+xml").documentElement;if(!t||t.nodeName.toLowerCase()!=="svg")throw new Error("GlassReveal: no se pudo leer el SVG");let r=parseFloat(t.getAttribute("width")||""),o=parseFloat(t.getAttribute("height")||""),a=(t.getAttribute("viewBox")||"").split(/[\s,]+/).map(Number);a.length===4&&a[2]>0&&a[3]>0&&([r,o]=[a[2],a[3]]),r>0&&o>0||(r=o=100);let n=s/Math.max(r,o);t.setAttribute("width",String(Math.round(r*n))),t.setAttribute("height",String(Math.round(o*n)));let f=new XMLSerializer().serializeToString(t).replace(/currentColor/g,"#ffffff");return"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(f)}var pe=e=>fe(e)?me(e):e;function de(e,t,r){let o=document.createElement("canvas");o.width=o.height=s;let a=o.getContext("2d",{willReadFrequently:!0}),n=Math.min(s/t,s/r),f=(s-t*n)/2,u=(s-r*n)/2;a.drawImage(e,f,u,t*n,r*n);let l=a.getImageData(0,0,s,s).data,m=!0;for(let p=3;p<l.length;p+=388)if(l[p]<250){m=!1;break}let i=[l[0],l[1],l[2]],w=(p,L,g)=>Math.min(1,Math.max(0,(Math.hypot(p-i[0],L-i[1],g-i[2])/441-.08)/.2)),S=s,d=s,c=-1,b=-1;for(let p=0;p<s;p++)for(let L=0;L<s;L++){let g=(p*s+L)*4;(m?w(l[g],l[g+1],l[g+2])*255:l[g+3])>8&&(L<S&&(S=L),L>c&&(c=L),p<d&&(d=p),p>b&&(b=p))}if(c<0)throw new Error("GlassReveal: el logo est\xE1 vac\xEDo");let h=c-S+1,E=b-d+1,x=s*se/Math.max(h,E),v=document.createElement("canvas");v.width=v.height=s;let C=v.getContext("2d",{willReadFrequently:!0});if(C.imageSmoothingQuality="high",C.drawImage(e,s/2-(S+h/2-f)*x,s/2-(d+E/2-u)*x,t*n*x,r*n*x),m){let p=C.getImageData(0,0,s,s),L=p.data;for(let g=0;g<L.length;g+=4)L[g+3]=Math.round(L[g+3]*w(L[g],L[g+1],L[g+2]));C.putImageData(p,0,0)}return v}function he(e){let t=s*s,r=e.getContext("2d",{willReadFrequently:!0}).getImageData(0,0,s,s).data,o=1e20,a=new Float64Array(t),n=new Float64Array(t);for(let i=0;i<t;i++){let w=r[i*4+3]/255;if(w>=1)a[i]=0,n[i]=o;else if(w<=0)a[i]=o,n[i]=0;else{let S=.5-w;a[i]=S>0?S*S:0,n[i]=S<0?S*S:0}}let f=new Float64Array(s),u=new Float64Array(s+1),l=new Uint16Array(s);oe(a,f,l,u,o),oe(n,f,l,u,o);let m=new Float32Array(t);for(let i=0;i<t;i++)m[i]=(Math.sqrt(a[i])-Math.sqrt(n[i]))/s;return m}function oe(e,t,r,o,a){for(let n=0;n<s;n++)ae(e,n,s,t,r,o,a);for(let n=0;n<s;n++)ae(e,n*s,1,t,r,o,a)}function ae(e,t,r,o,a,n,f){a[0]=0,n[0]=-f,n[1]=f,o[0]=e[t];for(let u=1,l=0,m=0;u<s;u++){o[u]=e[t+u*r];let i=u*u;do{let w=a[l];m=(o[u]-o[w]+i-w*w)/(u-w)/2}while(m<=n[l]&&--l>-1);l++,a[l]=u,n[l]=m,n[l+1]=f}for(let u=0,l=0;u<s;u++){for(;n[l+1]<u;)l++;let m=a[l],i=u-m;e[t+u*r]=o[m]+i*i}}var q=new Map;function Ae(e){let t=q.get(e);return t||(t=ce(pe(e)).then(r=>{let o=de(r,r.naturalWidth||s,r.naturalHeight||s);return{canvas:o,sdf:he(o)}}),q.set(e,t),t.catch(()=>q.delete(e))),t}var ge=`#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`,xe=`#version 300 es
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
    for (int i = 0; i < SAMPLES; i++) {
      float lam = (float(i) + 0.5) / float(SAMPLES);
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
}`,be=["uBg","uPlateCol","uLogoCol","uRimCol","uHaloCol"];async function ve(e,t){let r=(c,b)=>{let h=e.createShader(c);return e.shaderSource(h,b),e.compileShader(h),h},o=r(e.VERTEX_SHADER,ge),a=r(e.FRAGMENT_SHADER,xe.replace("precision highp float;",`precision highp float;
#define SAMPLES ${t}`)),n=e.createProgram();e.attachShader(n,o),e.attachShader(n,a),e.linkProgram(n);let f=e.getExtension("KHR_parallel_shader_compile");if(f)for(;!e.getProgramParameter(n,f.COMPLETION_STATUS_KHR);){if(e.isContextLost())throw new Error("GlassReveal: contexto perdido al compilar");await new Promise(c=>setTimeout(c,32))}if(!e.getProgramParameter(n,e.LINK_STATUS)){let c=e.getShaderInfoLog(a)||e.getShaderInfoLog(o)||e.getProgramInfoLog(n);throw new Error(`GlassReveal: ${c||"el sombreador no compil\xF3"}`)}e.useProgram(n),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let u=e.getAttribLocation(n,"aPos");e.enableVertexAttribArray(u),e.vertexAttribPointer(u,2,e.FLOAT,!1,0,0);let l={},m=e.getProgramParameter(n,e.ACTIVE_UNIFORMS);for(let c=0;c<m;c++){let b=e.getActiveUniform(n,c);l[b.name]=e.getUniformLocation(n,b.name)}let i=e.createTexture(),w=e.createTexture();e.uniform1i(l.uSdf,0),e.uniform1i(l.uCol,1);let S=!1,d=c=>{e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,c),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)};return{setLogo(c){e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,i),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.texImage2D(e.TEXTURE_2D,0,e.R16F,s,s,0,e.RED,e.FLOAT,c.sdf),d(e.LINEAR),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,w),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,c.canvas),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.generateMipmap(e.TEXTURE_2D),d(e.LINEAR_MIPMAP_LINEAR),S=!0},render(c,b,h,E){if(S){e.viewport(0,0,b,h),e.uniform2f(l.uCenter,b/2,h/2),e.uniform1f(l.uTile,E),e.uniform1f(l.uTexSize,s),e.uniform1f(l.uBoxFrac,se);for(let x in c){let v=c[x];typeof v=="number"&&l[x]&&e.uniform1f(l[x],v)}for(let x of be)e.uniform3fv(l[x],c[x]);e.uniform2fv(l.uLogoOff,c.uLogoOff),e.drawArrays(e.TRIANGLES,0,3)}}}}var we=1.1,H=.5,N=e=>e.present+we,k=e=>e<0?0:e>1?1:e,B=(e,t,r)=>e+(t-e)*r,A=(e,t,r)=>{let o=k((r-e)/(t-e));return o*o*(3-2*o)},z=(e,t,r)=>{let o=k((r-e)/(t-e));return o*o*o*(o*(o*6-15)+10)};function O(e){let t=e.replace("#","");t.length===3&&(t=t.replace(/./g,"$&$&"));let r=parseInt(t.slice(0,6),16)||0;return[(r>>16&255)/255,(r>>8&255)/255,(r&255)/255]}var re=([e,t,r])=>.2126*e+.7152*t+.0722*r;function T(e,t,r){if(e<=0)return 0;let o=2*Math.PI/t;if(r>=1)return 1-Math.exp(-o*e)*(1+o*e);let a=o*Math.sqrt(1-r*r);return 1-Math.exp(-r*o*e)*(Math.cos(a*e)+r*o/a*Math.sin(a*e))}var ne=new Map;function le(e,t,r){let o=`${e}/${t}/${r}`,a=ne.get(o);if(a===void 0){let n=0,f=3;for(let u=0;u<40;u++){let l=(n+f)/2;T(l,t,r)<e?n=l:f=l}ne.set(o,a=f)}return a}function Se(e,t,r=0){let o=t.present,a=t.keepPlate?1:0,n=1-t.bounce,f=T(e+.01,t.response,n),u=le(.85,t.response,n)-.01,l=le(.92,t.response,n)-.01,m=T(e-l,.4,1),i=1-A(.05,1,m),w=A(0,.08,e),S=t.drift*T(e-.3,2.2,1),d=.25*T(e,.7,1)+.75*z(0,t.glide,e),c=T(e-.5,2.4,1),b=T(e-o,.95,1),h=T(e-o-.05,.65,1),E=.15*t.bulge*(1-A(.4,.95,f)),x=(1+(t.startZoom-1)*(1-d))*(1-.045*c)*B(1,t.finalScale,b)*(1-.06*r),v=B(t.bevelWidth,Math.max(t.bevelWidth,.4),i),C=B(t.startSize,1,f)*(1+S)*(1+.14*h*(1-a))*(1-a*(.03*h+.06*r)),p=O(t.background);return{uPlateScale:C,uShapeN:B(2,t.corner,m),uCornerN:t.corner,uOptics:1-A(.55,1,h),uPlateAlpha:a?w*(1-r):w*(1-A(.45,1,h)),uLogoHalf:t.logoScale*x,uLogoOff:[t.logoOffset[0]*x,t.logoOffset[1]*x],uKeep:a,uSheen:t.sheen,uSweep:B(-1.6,1.6,z(.9,o-.1,e)),uLightAng:t.lightTurn*z(.4,o+.4,e),uBold:t.swell*.03*(1-d),uBlur:t.focus*.05*(1-A(.3,.95,f))+.03*r,uFrost:t.focus*(1-A(.5,.95,f)),uPinch:.38*t.stretch*A(.1,.9,m)*A(.75,.97,d),uTilt:t.tilt,uDome:E,uDrop:i,uRim:1+.8*i,uHalo:t.halo*(.5+.5*i)*(1-a*h),uShadow:Math.max(t.shadow*A(.45,.8,f)*(1-A(0,.6,m)),.8*t.shadow*a*h),uGhost:A(0,.03,e)*(1-A(.04,.08,e)),uRipR:1+.9*Math.max(0,e-u),uRipA:t.ripple*A(u,u+.06,e)*Math.exp(-Math.max(0,e-u)/.6),uBare:(1-a)*A(o-.25,o,e)*(1-r),uReach:v*C,uCornerPull:t.cornerPull,uStreak:t.edgeSmear,uWiden:t.cornerWidth,uSlab:.3*t.opticalDepth,uEtaSpread:.06,uFocus:t.cornerFocus,uFocusK:1,uFocusSplit:.056*t.colorBleed,uRimLine:.09,uCornerOn:A(.35,1,m),uGlow:.012*t.colorBleed,uFaceDisp:.012*t.dispersion,uVivid:.85,uDissolve:h,uDisp:t.dispersion,uDouble:t.doubleBevel,uBevelW:v*(1-h),uSpec:t.specular,uIconPlate:t.iconPlate?1:0,uUseColor:t.originalColors?1:0,uLightScene:re(p)>.5?1:0,uLightGlass:re(t.iconPlate?O(t.plateColor):p)>.5?1:0,uTransparent:t.transparent?1:0,uBg:p,uPlateCol:O(t.plateColor),uLogoCol:O(t.logoColor),uRimCol:O(t.rimColor),uHaloCol:O(t.haloColor)}}function Re(e,t={},r={}){let o=Object.fromEntries(Object.entries(t).filter(([,a])=>a!==void 0));return{...ie[e],...o,...r}}var Le={1:{samples:8,maxDpr:1,fps:30},2:{samples:14,maxDpr:1.5,fps:60}};function Ee(e,t,r,o=Le[2]){let a=document.createElement("canvas");a.setAttribute("aria-hidden","true"),a.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block",e.appendChild(a);let n=a.getContext("webgl2",{antialias:!1,premultipliedAlpha:!0,alpha:t.current.settings.transparent});if(!n)return a.remove(),null;let f=null,u=!1,l=window.matchMedia("(prefers-reduced-motion: reduce)").matches,m=null,i=()=>t.current.mode==="form",w=()=>t.current.glassAt??1.3,S=.9,d=l?i()?w():1.4:i()?N(t.current.settings):0,c=!l,b=0,h=-1,E=S,x=0,v=!0,C=!1,p=!1,L=!1,g=0,M=0;function P(R){if(g=0,R-M<1e3/o.fps-2){g=requestAnimationFrame(P);return}let _=Math.min(.1,(R-M)/1e3);M=R;let{settings:y,loop:j,speed:Q,time:I}=t.current,D=N(y);if(I!==void 0)c=!1,d=I,x=k((I-D-Math.max(.05,y.hold))/H);else if(c&&m&&i())E>0?E-=_:(d+=h*_*Q,h<0&&d<=w()?(d=w(),j?(h=1,E=y.hold):c=!1):h>0&&d>=D&&(d=D,h=-1,E=y.hold),v=!0);else if(c&&m)if(b>0){b-=_;let G=x;x=k(1-b/H),b<=0&&(b=0,x=0,d=0),(x!==G||d===0)&&(v=!0)}else d+=_*Q,d>=D&&(d=D,j?b=Math.max(.05,y.hold)+H:c=!1),v=!0;if(v&&m&&f&&!p){let G=Math.min(window.devicePixelRatio||1,o.maxDpr),J=a.clientWidth,ee=a.clientHeight,U=Math.max(1,Math.round(J*G)),W=Math.max(1,Math.round(ee*G));(a.width!==U||a.height!==W)&&(a.width=U,a.height=W);let ue=Math.min(y.tileSize,Math.min(J,ee)/1.75);f.render(Se(Math.min(d,D),y,x),U,W,ue*G),v=!1,L||(L=!0,r?.())}C&&c&&m&&!p&&(g=requestAnimationFrame(P))}function F(){g||!C||p||(M=performance.now(),g=requestAnimationFrame(P))}let X=new IntersectionObserver(([R])=>{C=R.isIntersecting&&!document.hidden,C?F():g&&(cancelAnimationFrame(g),g=0)});X.observe(e);let K=new ResizeObserver(()=>{v=!0,F()});K.observe(e);let V=R=>{R.preventDefault(),p=!0},$=()=>{ve(n,o.samples).then(R=>{u||(f=R,m&&R.setLogo(m),v=!0,F())},R=>{!u&&!n.isContextLost()&&console.error(R)})},Y=()=>{p=!1,f=null,$()};a.addEventListener("webglcontextlost",V),a.addEventListener("webglcontextrestored",Y),$();let Z=()=>{d=i()?N(t.current.settings):0,h=-1,E=S,c=!0,b=0,x=0,v=!0,F()};return{setLogo(R){m=R,f?.setLogo(R),l?(v=!0,F()):Z()},replay:Z,invalidate(){v=!0,F()},dispose(){g&&cancelAnimationFrame(g),X.disconnect(),K.disconnect(),a.removeEventListener("webglcontextlost",V),a.removeEventListener("webglcontextrestored",Y),u=!0,n.getExtension("WEBGL_lose_context")?.loseContext(),a.remove()}}}export{ie as a,se as b,pe as c,Ae as d,Re as e,Le as f,Ee as g};
