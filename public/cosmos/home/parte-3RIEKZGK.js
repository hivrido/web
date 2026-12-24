import"./parte-HZJC7ONA.js";function F(t){let n=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((t||"").trim());if(!n)return[.6,.4,1];let e=n[1];e.length===3&&(e=e.split("").map(o=>o+o).join(""));let r=parseInt(e,16);return[(r>>16&255)/255,(r>>8&255)/255,(r&255)/255]}function D(t){return"#"+t.map(n=>Math.round(Math.max(0,Math.min(1,n))*255).toString(16).padStart(2,"0")).join("")}function B(t,n,e=0){let[r,o,c]=F(t),u=Math.max(r,o,c),s=Math.min(r,o,c),i=0,m=0,p=(u+s)/2;if(u!==s){let d=u-s;m=p>.5?d/(2-u-s):d/(u+s),i=u===r?(o-c)/d+(o<c?6:0):u===o?(c-r)/d+2:(r-o)/d+4,i*=60}i=(i+n+360)%360;let h=Math.max(0,Math.min(1,p+e)),b=h<.5?h*(1+m):h+m-h*m,x=2*h-b,A=d=>(d=(d+1)%1,d<1/6?x+(b-x)*6*d:d<1/2?b:d<2/3?x+(b-x)*(2/3-d)*6:x);return D([A(i/360+1/3),A(i/360),A(i/360-1/3)])}function T(t){return t.colors&&t.colors.length>=3?[t.colors[0],t.colors[1],t.colors[2]]:[B(t.color,0,-.08),B(t.color,48,.05),B(t.color,-70,.05)]}var I={cloud:0,sprout:1,pebble:2,drop:3},U="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}",Y=`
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
}`,S=class t{constructor(n,e,r){this.u={};this.alPerder=null;this.canvas=n,this.gl=e,n.addEventListener("webglcontextlost",()=>this.alPerder?.()),e.useProgram(r);let o=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,o),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let c=e.getAttribLocation(r,"a");e.enableVertexAttribArray(c),e.vertexAttribPointer(c,2,e.FLOAT,!1,0,0);for(let u of["uRes","uShape","uPhase","uLook","uBlink","uSquish","uBob","uHue","uGlint","uColA","uColB","uColC"])this.u[u]=e.getUniformLocation(r,u)}static async crear(){let n=document.createElement("canvas"),e=n.getContext("webgl",{premultipliedAlpha:!0,alpha:!0,antialias:!1,preserveDrawingBuffer:!1,powerPreference:"low-power"});if(!e)return null;let r=(s,i)=>{let m=e.createShader(s);return e.shaderSource(m,i),e.compileShader(m),m},o=e.createProgram();e.attachShader(o,r(e.VERTEX_SHADER,U)),e.attachShader(o,r(e.FRAGMENT_SHADER,Y)),e.linkProgram(o);let c=e.getExtension("KHR_parallel_shader_compile"),u=()=>new Promise(s=>requestAnimationFrame(()=>s()));if(c)for(;!e.isContextLost()&&!e.getProgramParameter(o,c.COMPLETION_STATUS_KHR);)await u();else await u();return e.getProgramParameter(o,e.LINK_STATUS)?new t(n,e,o):null}draw(n,e,r){let o=this.gl;(this.canvas.width!==e||this.canvas.height!==r)&&(this.canvas.width=e,this.canvas.height=r),o.viewport(0,0,e,r),o.clearColor(0,0,0,0),o.clear(o.COLOR_BUFFER_BIT),o.uniform2f(this.u.uRes,e,r),o.uniform1f(this.u.uShape,n.shape),o.uniform1f(this.u.uPhase,n.phase),o.uniform2f(this.u.uLook,n.look[0],n.look[1]),o.uniform1f(this.u.uBlink,n.blink),o.uniform1f(this.u.uSquish,n.squish),o.uniform1f(this.u.uBob,n.bob),o.uniform1f(this.u.uHue,n.hue),o.uniform1f(this.u.uGlint,n.glint),o.uniform3fv(this.u.uColA,n.cols[0]),o.uniform3fv(this.u.uColB,n.cols[1]),o.uniform3fv(this.u.uColC,n.cols[2]),o.drawArrays(o.TRIANGLES,0,3)}dispose(){this.alPerder=null;let n=this.gl.getExtension("WEBGL_lose_context");n&&n.loseContext()}};function O(t,n,e,r,o,c){t.clearRect(0,0,n,e);let u=e/300;t.save(),t.translate(n/2,e/2-c*6*u),t.scale(1+o*.08,1-o*.1);let s=110*u,i=t.createRadialGradient(-s*.35,-s*.4,s*.1,0,0,s);i.addColorStop(0,r[1]),i.addColorStop(.55,r[0]),i.addColorStop(1,r[2]),t.fillStyle=i,t.beginPath(),t.ellipse(0,0,s,s*.86,0,0,Math.PI*2),t.fill();let m=t.createRadialGradient(-s*.4,-s*.45,0,-s*.4,-s*.45,s*.45);m.addColorStop(0,"rgba(255,255,255,0.85)"),m.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=m,t.fill(),t.fillStyle="#0b0a12";for(let p of[-.24,.24])t.beginPath(),t.ellipse(p*s,-.02*s,.085*s,.12*s,0,0,Math.PI*2),t.fill();t.restore()}var N={puny:{id:"puny",nombre:"puny",shape:"drop",rol:`El cerebro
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
en el primer minuto.`,color:"#E8C97A",colors:["#B07A1E","#E8C97A","#FF1B8D"],href:"/diseno-web/"}};var E=(t,n,e,r,o)=>{t.v+=((n-t.x)*e-t.v*r)*o,t.x+=t.v*o};function X(t,{quieto:n,tier:e}){let r=null,o=e===0;e>0&&S.crear().then(a=>{r=a,a&&(a.alPerder=()=>{r=null,y()}),o=!0,y()});let c=[];if(t.querySelectorAll("[data-agente]").forEach((a,f)=>{let g=a.querySelector("canvas"),v=g?.getContext("2d");if(!g||!v)return;let l={cv:g,ctx:v,id:a.dataset.agente,fase:f*1.37,lx:{v:0,x:0},ly:{v:0,x:0},sq:{v:0,x:0},hov:{v:0,x:0},encima:!1},C=()=>{l.sq.v-=9,y()};a.addEventListener("pointerenter",()=>{l.encima=!0,C()}),a.addEventListener("pointerleave",()=>{l.encima=!1,y()}),a.addEventListener("pointerdown",C),c.push(l)}),!c.length)return;let u=Math.min(e===2?1.5:1,devicePixelRatio||1),s=()=>{for(let a of c){let f=a.cv.getBoundingClientRect(),g=Math.max(40,Math.round(f.width*u)),v=Math.max(32,Math.round(f.height*u));(a.cv.width!==g||a.cv.height!==v)&&(a.cv.width=g,a.cv.height=v)}y()},i={x:0,y:0,hay:!1,cuando:-1};addEventListener("pointermove",a=>{i.x=a.clientX,i.y=a.clientY,i.hay=!0,i.cuando=performance.now(),m&&y()},{passive:!0});let m=!1,p=0,h=-1,b=-1,x=-1,A=a=>e===2&&a-i.cuando<1500||c.some(f=>f.encima)?0:1/31,d=a=>{if(p=0,!m){b=-1;return}h<0&&(h=a);let f=(a-h)/1e3;if(n||(p=requestAnimationFrame(d)),!o)return;let g=A(a);if(g&&x>=0&&f-x<g)return;let v=b<0?1/60:Math.min(.05,(a-b)/1e3);b=a,x=f;for(let l of c){let C=N[l.id],k=0,L=0;if(i.hay&&!n){let R=l.cv.getBoundingClientRect();k=Math.max(-1,Math.min(1,(i.x-(R.left+R.width/2))/(innerWidth*.35))),L=Math.max(-1,Math.min(1,(R.top+R.height/2-i.y)/(innerHeight*.45)))}else n||(k=.35*Math.sin(f*.45+l.fase),L=.18*Math.sin(f*.7+l.fase*2));E(l.lx,k,60,11,v),E(l.ly,L,60,11,v),E(l.hov,l.encima?1:0,40,12,v),E(l.sq,0,260,9,v);let _=n?0:l.lx.x,H=n?0:l.ly.x,z=(f+l.fase*1.3)%4.4,P={shape:I[C.shape],phase:n?.6:f*.9+l.fase,look:[_,H],blink:n?0:Math.max(0,1-Math.abs(z-.25)/.085),squish:n?0:Math.max(-1.2,Math.min(1.2,l.sq.x*.12)),bob:n?0:Math.sin(f*1.6+l.fase),hue:(n?0:.12*Math.sin(f*.5+l.fase))+.4*_+.3*H,glint:Math.max(0,Math.min(1,l.hov.x))*.8,cols:T(C).map(F)},{width:q,height:w}=l.cv;r?(r.draw(P,q,w),l.ctx.clearRect(0,0,q,w),l.ctx.drawImage(r.canvas,0,0)):O(l.ctx,q,w,T(C),P.squish,P.bob)}};function y(){!p&&m&&(p=requestAnimationFrame(d))}let G=a=>{m=a&&!document.hidden,y()},M=!1;new IntersectionObserver(([a])=>{M=a.isIntersecting,G(M)}).observe(t),document.addEventListener("visibilitychange",()=>G(M)),new ResizeObserver(s).observe(t),s()}export{X as montarAgentes};
