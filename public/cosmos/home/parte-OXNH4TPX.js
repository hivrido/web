import"./parte-HZJC7ONA.js";function B(o){let e=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((o||"").trim());if(!e)return[.6,.4,1];let s=e[1];s.length===3&&(s=s.split("").map(t=>t+t).join(""));let n=parseInt(s,16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}function D(o){return"#"+o.map(e=>Math.round(Math.max(0,Math.min(1,e))*255).toString(16).padStart(2,"0")).join("")}function w(o,e,s=0){let[n,t,u]=B(o),m=Math.max(n,t,u),r=Math.min(n,t,u),i=0,f=0,p=(m+r)/2;if(m!==r){let c=m-r;f=p>.5?c/(2-m-r):c/(m+r),i=m===n?(t-u)/c+(t<u?6:0):m===t?(u-n)/c+2:(n-t)/c+4,i*=60}i=(i+e+360)%360;let h=Math.max(0,Math.min(1,p+s)),b=h<.5?h*(1+f):h+f-h*f,g=2*h-b,y=c=>(c=(c+1)%1,c<1/6?g+(b-g)*6*c:c<1/2?b:c<2/3?g+(b-g)*(2/3-c)*6:g);return D([y(i/360+1/3),y(i/360),y(i/360-1/3)])}function F(o){return o.colors&&o.colors.length>=3?[o.colors[0],o.colors[1],o.colors[2]]:[w(o.color,0,-.08),w(o.color,48,.05),w(o.color,-70,.05)]}var G={cloud:0,sprout:1,pebble:2,drop:3},H="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}",N=`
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
}`,A=class{constructor(){this.u={};this.canvas=document.createElement("canvas");let e=this.canvas.getContext("webgl",{premultipliedAlpha:!0,alpha:!0,antialias:!1,preserveDrawingBuffer:!1});if(!e)throw new Error("no webgl");this.gl=e;let s=(m,r)=>{let i=e.createShader(m);if(e.shaderSource(i,r),e.compileShader(i),!e.getShaderParameter(i,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(i)||"shader");return i},n=e.createProgram();if(e.attachShader(n,s(e.VERTEX_SHADER,H)),e.attachShader(n,s(e.FRAGMENT_SHADER,N)),e.linkProgram(n),!e.getProgramParameter(n,e.LINK_STATUS))throw new Error("link");e.useProgram(n);let t=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,t),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let u=e.getAttribLocation(n,"a");e.enableVertexAttribArray(u),e.vertexAttribPointer(u,2,e.FLOAT,!1,0,0);for(let m of["uRes","uShape","uPhase","uLook","uBlink","uSquish","uBob","uHue","uGlint","uColA","uColB","uColC"])this.u[m]=e.getUniformLocation(n,m)}draw(e,s,n){let t=this.gl;(this.canvas.width!==s||this.canvas.height!==n)&&(this.canvas.width=s,this.canvas.height=n),t.viewport(0,0,s,n),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),t.uniform2f(this.u.uRes,s,n),t.uniform1f(this.u.uShape,e.shape),t.uniform1f(this.u.uPhase,e.phase),t.uniform2f(this.u.uLook,e.look[0],e.look[1]),t.uniform1f(this.u.uBlink,e.blink),t.uniform1f(this.u.uSquish,e.squish),t.uniform1f(this.u.uBob,e.bob),t.uniform1f(this.u.uHue,e.hue),t.uniform1f(this.u.uGlint,e.glint),t.uniform3fv(this.u.uColA,e.cols[0]),t.uniform3fv(this.u.uColB,e.cols[1]),t.uniform3fv(this.u.uColC,e.cols[2]),t.drawArrays(t.TRIANGLES,0,3)}dispose(){let e=this.gl.getExtension("WEBGL_lose_context");e&&e.loseContext()}};function _(o,e,s,n,t,u){o.clearRect(0,0,e,s);let m=s/300;o.save(),o.translate(e/2,s/2-u*6*m),o.scale(1+t*.08,1-t*.1);let r=110*m,i=o.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r);i.addColorStop(0,n[1]),i.addColorStop(.55,n[0]),i.addColorStop(1,n[2]),o.fillStyle=i,o.beginPath(),o.ellipse(0,0,r,r*.86,0,0,Math.PI*2),o.fill();let f=o.createRadialGradient(-r*.4,-r*.45,0,-r*.4,-r*.45,r*.45);f.addColorStop(0,"rgba(255,255,255,0.85)"),f.addColorStop(1,"rgba(255,255,255,0)"),o.fillStyle=f,o.fill(),o.fillStyle="#0b0a12";for(let p of[-.24,.24])o.beginPath(),o.ellipse(p*r,-.02*r,.085*r,.12*r,0,0,Math.PI*2),o.fill();o.restore()}var O={puny:{id:"puny",nombre:"puny",shape:"drop",rol:`El cerebro
de la colmena`,funcion:`Coordina a los agentes,
decide y ejecuta
mientras dorm\xEDs.`,color:"#8B5CF6",colors:["#4C1D95","#8B5CF6","#E8C97A"],href:"/colmena-agentes/"},nimbo:{id:"nimbo",nombre:"nimbo",shape:"cloud",rol:`Agente de
publicidad`,funcion:`Optimiza tus campa\xF1as
en Meta y Google
en tiempo real.`,color:"#A78BFA",colors:["#7C3AED","#FF1B8D","#E8C97A"],href:"/publicidad/"},brote:{id:"brote",nombre:"brote",shape:"sprout",rol:`Agente de
branding`,funcion:`Hace crecer tu marca
con piezas que llevan
su mismo tono.`,color:"#FF1B8D",colors:["#9D174D","#FF1B8D","#A78BFA"],href:"/branding/"},pixel:{id:"pixel",nombre:"pixel",shape:"pebble",rol:`Agente de
dise\xF1o web`,funcion:`Cuida tu web y
responde a cada visita
en el primer minuto.`,color:"#E8C97A",colors:["#B07A1E","#E8C97A","#FF1B8D"],href:"/diseno-web/"}};var R=(o,e,s,n,t)=>{o.v+=((e-o.x)*s-o.v*n)*t,o.x+=o.v*t};function V(o,{quieto:e,tier:s}){let n=null;if(s>0)try{n=new A}catch{n=null}let t=[];if(o.querySelectorAll("[data-agente]").forEach((l,d)=>{let v=l.querySelector("canvas"),a=v?.getContext("2d");if(!v||!a)return;let x={cv:v,ctx:a,id:l.dataset.agente,fase:d*1.37,lx:{v:0,x:0},ly:{v:0,x:0},sq:{v:0,x:0},hov:{v:0,x:0},encima:!1},C=()=>{x.sq.v-=9,c()};l.addEventListener("pointerenter",()=>{x.encima=!0,C()}),l.addEventListener("pointerleave",()=>{x.encima=!1,c()}),l.addEventListener("pointerdown",C),t.push(x)}),!t.length)return;let u=Math.min(s===2?2:1.25,devicePixelRatio||1),m=()=>{for(let l of t){let d=l.cv.getBoundingClientRect(),v=Math.max(40,Math.round(d.width*u)),a=Math.max(32,Math.round(d.height*u));(l.cv.width!==v||l.cv.height!==a)&&(l.cv.width=v,l.cv.height=a)}c()},r={x:0,y:0,hay:!1};addEventListener("pointermove",l=>{r.x=l.clientX,r.y=l.clientY,r.hay=!0,c()},{passive:!0});let i=!1,f=0,p=-1,h=-1,b=-1,g=s===2?0:1/31,y=l=>{if(f=0,!i){h=-1;return}p<0&&(p=l);let d=(l-p)/1e3;if(e||(f=requestAnimationFrame(y)),g&&b>=0&&d-b<g)return;let v=h<0?1/60:Math.min(.05,(l-h)/1e3);h=l,b=d;for(let a of t){let x=O[a.id],C=0,M=0;if(r.hay&&!e){let S=a.cv.getBoundingClientRect();C=Math.max(-1,Math.min(1,(r.x-(S.left+S.width/2))/(innerWidth*.35))),M=Math.max(-1,Math.min(1,(S.top+S.height/2-r.y)/(innerHeight*.45)))}else e||(C=.35*Math.sin(d*.45+a.fase),M=.18*Math.sin(d*.7+a.fase*2));R(a.lx,C,60,11,v),R(a.ly,M,60,11,v),R(a.hov,a.encima?1:0,40,12,v),R(a.sq,0,260,9,v);let T=e?0:a.lx.x,I=e?0:a.ly.x,z=(d+a.fase*1.3)%4.4,k={shape:G[x.shape],phase:e?.6:d*.9+a.fase,look:[T,I],blink:e?0:Math.max(0,1-Math.abs(z-.25)/.085),squish:e?0:Math.max(-1.2,Math.min(1.2,a.sq.x*.12)),bob:e?0:Math.sin(d*1.6+a.fase),hue:(e?0:.12*Math.sin(d*.5+a.fase))+.4*T+.3*I,glint:Math.max(0,Math.min(1,a.hov.x))*.8,cols:F(x).map(B)},{width:q,height:L}=a.cv;n?(n.draw(k,q,L),a.ctx.clearRect(0,0,q,L),a.ctx.drawImage(n.canvas,0,0)):_(a.ctx,q,L,F(x),k.squish,k.bob)}};function c(){!f&&i&&(f=requestAnimationFrame(y))}let P=l=>{i=l&&!document.hidden,c()},E=!1;new IntersectionObserver(([l])=>{E=l.isIntersecting,P(E)}).observe(o),document.addEventListener("visibilitychange",()=>P(E)),new ResizeObserver(m).observe(o),m()}export{V as montarAgentes};
