"use strict";
const POINT_VS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform sampler2D uDesk; uniform sampler2D uForm;
uniform vec2 uRes; uniform vec2 uGrid; uniform vec2 uMouse; uniform vec3 uAccent; uniform vec2 uSpot;
uniform float uT, uA, uS, uB, uF, uH, uX, uMono, uFormR;
out vec4 vCol; out float vSq; out vec2 vDir; out float vLong;
float h1(float n){ return fract(sin(n*12.9898)*43758.5453); }
float ease(float x){ x=clamp(x,0.,1.); return x*x*x*(x*(x*6.-15.)+10.); }
float outc(float x){ x=1.-clamp(x,0.,1.); return 1.-x*x*x*x; }
void main(){
  float asp=uRes.x/uRes.y; int cols=int(uGrid.x); int id=gl_VertexID;
  vec2 c=vec2(id%cols,id/cols); vec2 uv=(c+.5)/uGrid;
  vec2 home=vec2((uv.x*2.-1.)*asp,1.-uv.y*2.);
  float fid=mod(float(id),7919.)+float(id)*.00137;
  vec3 r=vec3(h1(fid),h1(fid+3.1),h1(fid+7.7));
  float R=length(home); float tile=uRes.x/uGrid.x+1.5;
  vec3 desk=textureLod(uDesk,uv,0.).rgb; float lum=dot(desk,vec3(.3,.59,.11));
  float k=ease(uA*1.75-R*.36-r.x*.12);
  float wave=sin(R*5.5-uT*1.1)*.5+.5;
  vec3 f=vec3(home*1.75,-1.35+.42*R*R+.13*sin(R*5.5-uT*1.1)+.06*sin(home.x*3.1+uT*.6)+.05*sin(home.y*4.3-uT*.45));
  float an=.05*sin(uT*.17); f.xy=mat2(cos(an),-sin(an),sin(an),cos(an))*f.xy;
  f.xy+=uMouse*(.10+.05*f.z);
  float lag=sin(3.14159*k);
  vec3 p=mix(vec3(home,0.),f,k)+vec3(r.x-.5,r.y-.5,r.z*1.2)*lag*.55;
  float size=mix(tile,tile*(.30+.24*wave+.30*lum),k);
  vec3 col=mix(desk,vec3(lum)*mix(uAccent,vec3(1.),.6),uMono*k);
  float hole=smoothstep(.28,1.05,length(home-uSpot*.6));
  col=mix(col,col*.62*(.35+.65*hole)+uAccent*(.075+.30*wave*wave*(.25+.75*r.y))*(.22+.78*hole),k);
  float sq=1.-smoothstep(.0,.35,k);
  vec2 dir=vec2(0.); float lng=0.;
  if(uS>0.){
    float q=clamp(uS*1.35-r.y*.22-R*.06,0.,1.); q=q*q*(3.-2.*q);
    vec2 o=p.xy-uSpot; float a=atan(o.y,o.x)+q*q*(2.4+2.2*r.x)/(.32+length(o)*.55); float rad=length(o)*pow(1.-q,1.35);
    vec2 np=vec2(cos(a),sin(a))*rad; dir=normalize(np-o+1e-5); lng=min(1.,q*1.6)*(1.-q);
    p.xy=np+uSpot; p.z=mix(p.z,0.,q); col=mix(col,uAccent*(.35+.9*r.z),q*.85); size=mix(size,tile*.30,q); sq*=1.-q; col*=mix(1.,smoothstep(.0,.34,rad)*.9+.012,q);
  }
  if(uB>0.){
    float a=r.x*6.28318; float v=.25+2.9*r.y*r.y+.5*r.z;
    vec2 d=vec2(cos(a),sin(a)); float e=outc(uB);
    p=vec3(uSpot+d*v*e,r.z*1.1*e); dir=d; lng=(1.-e)*smoothstep(.1,.55,e); size=tile*(.22+.32*r.z);
    col=uAccent*(.30+.8*r.y)*(.35+.65*(1.-e*.6))*(.03+.97*smoothstep(.1,.7,e)); sq=0.;
  }
  int M=int(uFormR*uFormR); int m=(id*7)%M; vec4 g=texelFetch(uForm,ivec2(m%int(uFormR),m/int(uFormR)),0)*255.;
  vec2 tp=(vec2(g.r*256.+g.g,g.b*256.+g.a)/65535.*2.-1.)*.42; tp.y=-tp.y;
  bool dust=r.z>.72;
  if(uF>0.){
    float e=outc(uF*1.35-r.x*.35);
    vec2 j=vec2(sin(uT*1.3+r.x*40.),cos(uT*1.1+r.y*40.))*.0022;
    vec3 want=dust?vec3(p.xy*1.05+vec2(0.,.02*sin(uT*.5+r.x*9.)),p.z):vec3(uSpot+tp*(1.+.012*sin(uT*1.6))+j,.02*r.x);
    p=mix(p,want,e); lng*=1.-e; float tw=.7+.3*sin(uT*2.+r.y*30.);
    size=mix(size,max(1.5,uRes.y/1080.*(dust?1.8:2.2)),e);
    col=mix(col,uAccent*(dust?.22*tw:.16+.62*tw*r.x*r.x),e); sq=0.;
  }
  if(uH>0.){
    float e=ease(uH*1.7-R*.30-r.x*.10); float l=sin(3.14159*e);
    p=mix(p,vec3(home,0.),e)+vec3(0.,0.,l*.5*r.y); size=mix(size,tile,smoothstep(.45,1.,e)); col=mix(col,desk,smoothstep(.25,.9,e)); sq=smoothstep(.80,.98,e);
  }
  float per=2.2/(2.2-min(p.z,1.7));
  gl_Position=vec4(p.xy*per/vec2(asp,1.),0.,1.);
  if(lng>.02&&sq<.01){ size=size*(1.+lng*9.); }
  gl_PointSize=min(size*mix(per,1.,sq),64.); vCol=vec4(col*uX,1.); vSq=sq; vDir=dir; vLong=(sq<.01)?lng:0.;
}`, POINT_FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
in vec4 vCol; in float vSq; in vec2 vDir; in float vLong; out vec4 o;
void main(){
  vec2 q=gl_PointCoord*2.-1.; float a;
  if(vLong>.02){ vec2 d=vec2(vDir.x,-vDir.y); float w=1./(1.+vLong*9.); float al=dot(q,d), ac=dot(q,vec2(-d.y,d.x)); a=smoothstep(w,w*.2,abs(ac))*smoothstep(1.,.1,abs(al)); }
  else a=smoothstep(1.,.45,length(q));
  a=mix(a,1.,vSq); o=vec4(vCol.rgb*a,a*vSq);
}`, QUAD_VS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
out vec2 uv; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); uv=p; gl_Position=vec4(p*2.-1.,0.,1.); }`, POST_FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
in vec2 uv; out vec4 o;
uniform sampler2D uScene; uniform sampler2D uDesk; uniform vec2 uRes; uniform vec3 uAccent; uniform vec2 uSpot;
uniform float uT, uP, uCore, uShock, uBloom, uVig, uRaw, uSeed; uniform int uStyle;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }
float ez(float a,float b,float x){ x=clamp((x-a)/(b-a),0.,1.); return x*x*x*(x*(x*6.-15.)+10.); }
vec3 src(vec2 u){ return uRaw>.5?texture(uDesk,vec2(u.x,1.-u.y)).rgb:texture(uScene,u).rgb; }
vec3 soft(vec2 u,float l){ vec2 e=exp2(l)/uRes; vec3 s=vec3(0.); float w=0.; for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ float k=exp(-float(x*x+y*y)*.42); s+=k*textureLod(uScene,u+vec2(x,y)*e*.75,l).rgb; w+=k; } return s/w; }
vec3 bloom(vec2 u){ return soft(u,2.)*.55+soft(u,4.)*.65+soft(u,5.5)*.6; }
void main(){
  float asp=uRes.x/uRes.y; vec2 q=(uv*2.-1.)*vec2(asp,1.); vec2 d=q-uSpot; float r=length(d); vec3 c=vec3(0.);
  if(uStyle==1){
    float close=ez(0.,.46,uP); float R=mix(length(vec2(asp,1.))+.35,.40,close);
    float in_=1.-smoothstep(R-.004,R+.002,r); c=src(uv)*in_*(1.-ez(.16,.46,uP));
    float die=ez(.68,1.,uP); float on=ez(.10,.5,uP);
    float a=atan(d.y,d.x); float home=.80; float da=abs(mod(a-home+3.14159,6.28318)-3.14159);
    float arc=1.-smoothstep(3.75*(1.-die)-.45,3.75*(1.-die)+.02,da);
    float px=1.6/uRes.y; float lop=.55+.45*cos(a-home);
    float line=smoothstep(px*2.+.0045*lop,0.,abs(r-R))*arc;
    float out_=max(r-R,0.); vec2 dn=d/max(r,.001);
    float ray=fbm(dn*3.2+vec2(uT*.05,uSeed))*.6+fbm(dn*9.+vec2(-uT*.04,uSeed+3.))*.55;
    float cor=max(0.,exp(-out_*(4.6-1.5*lop))*pow(ray,2.6)*2.1-.012)*smoothstep(1.7,.2,out_)+exp(-out_*30.)*.8; cor*=step(R,r)*arc*(.45+.75*lop);
    float inner=exp(-max(R-r,0.)*42.)*.18*arc*step(r,R);
    c+=uAccent*on*(line*1.7+cor*.60+inner);
    vec2 fp=uSpot+vec2(cos(home),sin(home))*R; vec2 fd=q-fp; float fl=length(fd);
    float gem=ez(.36,.55,uP)*(1.-ez(.90,1.,uP)); float pulse=1.+.8*exp(-pow((uP-.80)*9.,2.));
    c+=(uAccent*.6+.4)*gem*pulse*(.0016/(fl*fl+.0010)+.010*exp(-abs(fd.y)*150.)*exp(-abs(fd.x)*3.2)*8.);
  } else if(uStyle==2){
    float N=floor(18.*asp/1.78); float x=uv.x*N; float i=floor(x); float s=mod(i,2.)*2.-1.; float w=abs(i/N-.5)*.8+h(vec2(i,uSeed))*.18;
    float e=ez(0.,1.,uP*1.95-w); float y=uv.y+s*e*1.12; float in_=step(0.,y)*step(y,1.);
    float gap=1.-smoothstep(.0,.03,.5-abs(fract(x)-.5))*1.; c=src(vec2(uv.x,y))*in_*(1.-e*.35)*(1.-gap*step(.001,e)*.9);
    float ed=min(abs(y),abs(y-1.)); c+=uAccent*exp(-ed*uRes.y*.10)*step(.002,e)*(1.-step(.999,e))*.9*in_;
    c+=uAccent*gap*.35*e*(1.-e)*2.;
  } else if(uStyle==3){
    float v=ez(0.,.40,uP), z=ez(.40,.80,uP), dd=ez(.80,1.,uP); float H=mix(1.,.0016,v), W=mix(1.,.0016,z);
    vec2 u=vec2(d.x/asp/W,d.y/H); vec2 su=(vec2(u.x*asp,u.y)+uSpot)/vec2(asp,1.)*.5+.5;
    float in_=step(0.,su.x)*step(su.x,1.)*step(0.,su.y)*step(su.y,1.);
    c=mix(src(clamp(su,0.,1.))*(1.+v*3.),uAccent*1.6,ez(.22,.4,uP))*in_*(1.-dd);
    float ex=max(abs(d.x)-asp*W,0.); float g=exp(-abs(d.y)*mix(26.,70.,z))*exp(-ex*18.); c+=uAccent*g*v*1.1*(1.-dd);
    c+=uAccent*z*(1.-dd)*(.0028/(r*r+.002)+exp(-abs(d.y)*220.)*exp(-abs(d.x)*4.)*.9);
  } else if(uStyle==4){
    float e=ez(0.,1.,uP); float y=1.-uv.y; float w=e*1.15; c=src(uv)*step(w,y+.0001)*(1.-e*.2); c+=uAccent*exp(-abs(y-w)*170.)*step(.001,e)*(1.-step(.999,e))*.9;
  } else c=src(uv);
  if(uStyle==0){
    float ab=uShock*.012+uCore*.004; if(ab>.0002){ vec2 s=(uv-.5)*ab; c.r=texture(uScene,uv+s).r; c.b=texture(uScene,uv-s).b; }
    float cr=uCore; c+=(uAccent*.55+.45)*cr*(.022/(r*r+.010)+exp(-r*4.2)*.75);
    c+=uAccent*exp(-abs(r-uShock*2.6)*26.)*uShock*(1.-uShock)*2.6;
  }
  if(uRaw<.5) c+=bloom(uv)*uBloom*(uStyle==0?1.:max(0.,1.-uP*3.));
  float vg=smoothstep(2.1,.5,length(q*vec2(.8,1.))); c*=mix(1.,vg,uVig);
  c=mix(c,1.-exp(-c*1.35),step(.5,uBloom*4.)*.75);
  o=vec4(c+(h(uv*uRes+fract(uT))-.5)/255.*step(.002,max(c.r,max(c.g,c.b))),1.);
}`;
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches, $=i=>document.getElementById(i);
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*x*(x*(x*6-15)+10)}, line=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
const ramp=(t,...k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return k[i-1][1]+(k[i][1]-k[i-1][1])*ease((t-k[i-1][0])/(k[i][0]-k[i-1][0]));return k[k.length-1][1]};

class Reel{
  constructor(cv,points){
    const gl=this.gl=cv.getContext("webgl2",{alpha:false,antialias:false,powerPreference:"high-performance"});
    if(!gl)throw Error("no webgl2");
    this.cv=cv;this.f16=!!gl.getExtension("EXT_color_buffer_float")||!!gl.getExtension("EXT_color_buffer_half_float");
    this.post=this.prog(QUAD_VS,POST_FS);this.pts=points?this.prog(POINT_VS,POINT_FS):null;
    gl.bindVertexArray(gl.createVertexArray());
    this.desk=this.tex(new Uint8Array([0,0,0,255]),1,1,gl.LINEAR);
    if(points)this.form=this.star();
  }
  prog(v,f){const gl=this.gl,p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};return{p,u:n=>n in u?u[n]:u[n]=gl.getUniformLocation(p,n)}}
  tex(src,w,h,fl){const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);w?gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,src):gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,src);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,fl);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);return t}
  star(){
    const S=220,c=document.createElement("canvas");c.width=c.height=S;const x=c.getContext("2d");x.translate(S/2,S/2);x.scale(S/100,S/100);x.fillStyle="#fff";
    const path=r=>{for(let i=0;i<10;i++){const a=(-90+i*36)*Math.PI/180,q=i%2?r*.42:r;x[i?"lineTo":"moveTo"](q*Math.cos(a),q*Math.sin(a))}x.closePath()};
    x.beginPath();path(46);path(33);x.fill("evenodd");x.beginPath();path(19);x.fill();
    const d=x.getImageData(0,0,S,S).data,s=[];for(let i=0;i<S*S;i++)if(d[i*4+3]>60)s.push(i);
    const o=new Uint8Array(128*128*4);for(let i=0;i<128*128;i++){const k=s[Math.random()*s.length|0];[k%S+Math.random(),(k/S|0)+Math.random()].forEach((v,j)=>{const q=Math.min(65535,v/S*65535|0);o[i*4+j*2]=q>>8;o[i*4+j*2+1]=q&255})}
    return this.tex(o,128,128,this.gl.NEAREST)}
  setDesk(im){this.gl.deleteTexture(this.desk);this.desk=this.tex(im,0,0,this.gl.LINEAR)}
  size(cap){const r=this.cv.getBoundingClientRect(),k=Math.min(devicePixelRatio||1,cap/Math.max(1,r.width),1.75),w=Math.max(2,Math.round(r.width*k)),h=Math.max(2,Math.round(r.height*k));if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h}}
  draw(s,cols=320){
    const gl=this.gl,w=this.cv.width,h=this.cv.height,set=(p,o)=>{for(const k in o){const v=o[k],l=p.u(k);Array.isArray(v)?gl["uniform"+v.length+"fv"](l,v):gl.uniform1f(l,v)}};
    s={T:0,A:0,S:0,B:0,F:0,H:0,X:1,P:0,core:0,shock:0,bloom:0,vig:0,raw:0,style:0,mouse:[0,0],spot:[0,.2],...s};
    gl.disable(gl.DEPTH_TEST);
    if(!s.raw){
      if(!this.fb||this.fw!==w||this.fh!==h){this.fb&&(gl.deleteFramebuffer(this.fb),gl.deleteTexture(this.scene));this.scene=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.scene);gl.texImage2D(gl.TEXTURE_2D,0,this.f16?gl.RGBA16F:gl.RGBA8,w,h,0,gl.RGBA,this.f16?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);this.fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.scene,0);this.fw=w;this.fh=h}
      gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      const p=this.pts,rows=Math.round(cols*h/w);gl.useProgram(p.p);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.form);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.desk);gl.uniform1i(p.u("uDesk"),0);gl.uniform1i(p.u("uForm"),1);
      set(p,{uRes:[w,h],uGrid:[cols,rows],uMouse:s.mouse,uAccent:[1,1,1],uSpot:s.spot,uT:s.T,uA:s.A,uS:s.S,uB:s.B,uF:s.F,uH:s.H,uX:s.X,uMono:1,uFormR:128});
      gl.drawArrays(gl.POINTS,0,cols*rows);gl.disable(gl.BLEND)}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);const p=this.post;gl.useProgram(p.p);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.desk);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,s.raw?this.desk:this.scene);if(!s.raw)gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1i(p.u("uScene"),0);gl.uniform1i(p.u("uDesk"),1);gl.uniform1i(p.u("uStyle"),s.style);
    set(p,{uRes:[w,h],uAccent:[1,1,1],uSpot:s.spot,uT:s.T,uP:s.P,uCore:s.core,uShock:s.shock,uBloom:s.bloom,uVig:s.vig,uRaw:s.raw?1:0,uSeed:4});gl.drawArrays(gl.TRIANGLES,0,3)}
}

const ORDER=["singularity","eclipse","blades","beam","console"];
const BOOT={singularity:4.9,eclipse:4.7,blades:3.4,beam:3.6,console:4.4},EXIT={singularity:5,eclipse:3.9,blades:3.4,beam:3.2,console:3.8};
function bootState(s,k,t,e){
  s.style=ORDER.indexOf(k);
  if(k==="singularity"){Object.assign(s,{B:1,F:line(t,.05,1.75),X:line(t,0,.5),H:line(t,e-1.55,e-.15),bloom:.55*(1-line(t,e-1.3,e-.5))});return line(t,.9,1.5)*(1-line(t,e-1.7,e-1.35))}
  s.raw=1;const hold={eclipse:.6,blades:1,beam:.72,console:1}[k],[a,b]={eclipse:[1.5,1.2],blades:[.5,1.1],beam:[.8,1],console:[.1,.7]}[k];
  s.P=ramp(t,[.05,1],[a,hold],[e-b,hold],[e-.1,0]);return line(t,a*.75,a*.75+.5)*(1-line(t,e-b,e-b+.22))}
function exitState(s,k,t,e){
  s.A=1;s.style=ORDER.indexOf(k);
  if(k==="singularity"){s.S=line(t,0,1.45);s.bloom=.5;s.core=ramp(t,[.35,0],[1.42,.55],[1.62,1.3],[2.25,0]);s.shock=t<2.3?line(t,1.5,2.3):0;if(t>1.5){s.S=0;s.B=line(t,1.5,2.7);s.F=line(t,1.95,3.35)}s.X=1-ease(line(t,e-.85,e-.1));s.vig=1-line(t,.5,1.4);return line(t,2.9,3.4)*(1-line(t,e-.85,e-.2))}
  s.vig=1;s.bloom=.35;const go={eclipse:2.9,blades:1.5,beam:1.5,console:.8}[k];s.P=line(t,0,go);
  if(k==="eclipse"){s.P=ramp(t,[0,0],[1.35,.56],[2.3,.66],[e-.1,1]);return line(t,1.1,1.6)*(1-line(t,e-.8,e-.2))}
  return line(t,go-.1,go+.4)*(1-line(t,e-.6,e-.1))}

(()=>{let r;try{r=new Reel($("hero"))}catch(e){$("hero").style.background="#000 url(img/share.jpg) center 20%/cover";return}
  let seen=true,t0=performance.now();
  new IntersectionObserver(e=>{const was=seen;seen=e[0].isIntersecting;if(seen&&!was)requestAnimationFrame(f)}).observe($("hero"));
  const f=n=>{const t=calm?9:(n-t0)/1000;r.size(1700);r.draw({raw:1,style:1,T:t,P:ramp(t,[.2,1],[2.2,.58])});if(seen&&!calm)requestAnimationFrame(f)};
  requestAnimationFrame(f);if(calm)addEventListener("resize",()=>requestAnimationFrame(f));
})();

(()=>{
  const names={singularity:"Singularity",eclipse:"Eclipse",blades:"Blades",beam:"Beam",console:"Console"};
  const ui=$("ui"),word=$("word"),con=$("con"),live=$("live"),scr=$("screen");let style="singularity",mode="idle",t=0,a=0,want=0,last=0,clk=0,running=false,seen=true,reel=null,aim=[0,0],m=[0,0];
  for(const k in names){const b=document.createElement("button");b.textContent=names[k];b.setAttribute("aria-pressed",k===style);b.onclick=()=>{style=k;[...$("picks").children].forEach(x=>x.setAttribute("aria-pressed",x===b));if(mode==="idle"||mode==="ask")ask()};$("picks").append(b)}
  const rows=[["Processor","Yours goes here"],["Graphics","Yours goes here"],["Memory","Yours goes here"],["System","Windows 11"]];
  con.innerHTML="<b>YOUR-PC</b>"+rows.map(r=>`<div><span>${r[0]}</span>${r[1]}</div>`).join("");
  try{reel=new Reel($("stage"),true)}catch(e){
    $("start").innerHTML="";const v=document.createElement("p");v.textContent="This part needs WebGL 2, and your browser doesn't have it. The latest Chrome, Edge, Firefox or Safari will work.";$("start").append(v);$("picks").hidden=true;return}
  const im=new Image();im.onload=()=>{reel.setDesk(shape(im));if(mode==="idle")frame0()};im.src="img/desk.webp";
  function shape(im){const r=scr.getBoundingClientRect(),k=r.width/r.height,c=document.createElement("canvas"),h=im.height,w=Math.min(im.width,h*k);c.width=w;c.height=h;c.getContext("2d").drawImage(im,(im.width-w)/2,0,w,h,0,0,w,h);return c}
  function frame0(){reel.size(1600);reel.draw({raw:1,style:2,P:0})}
  addEventListener("resize",()=>{if(im.complete&&im.width)reel.setDesk(shape(im));if(mode==="idle")frame0()});
  new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)kick()}).observe(scr);
  const night=()=>{const h=new Date().getHours();return h>=21||h<5};
  function ask(){$("start").style.opacity=0;$("start").style.pointerEvents="none";$("start").inert=true;$("q").textContent=night()?"Heading to bed?":"Turning off your PC?";if(mode!=="ask")a=0;mode="ask";want=1;ui.inert=false;live.textContent="";kick()}
  function stay(){want=0;ui.inert=true}
  function off(){if(mode!=="ask"||!want)return;mode="exit";t=0;ui.inert=true;kick()}
  function boot(){mode="boot";t=0}
  $("go").onclick=$("barpower").onclick=ask;$("yes").onclick=off;$("no").onclick=stay;
  scr.addEventListener("keydown",e=>{if(e.key==="Escape"&&mode==="ask")stay()});
  scr.addEventListener("pointermove",e=>{const r=scr.getBoundingClientRect();aim=[(e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2]});
  function say(s,v,k){word.textContent=s;word.style.opacity=v;const inside=k==="eclipse",low={singularity:26.5,beam:9}[k]||0;word.style.top=inside?"40%":40+low+"%";word.style.transform="translateY(-50%)";word.style.fontSize=inside?"3.3cqh":"";word.style.maxWidth=inside?"30cqh":"";word.style.marginInline=inside?"auto":""}
  function kick(){if(!running&&mode!=="idle"&&seen){running=true;last=performance.now();requestAnimationFrame(tick)}}
  function tick(n){
    const d=Math.min(.1,(n-last)/1000);last=n;clk+=d;t+=calm?d*3:d;m=m.map((v,i)=>v+(aim[i]-v)*Math.min(1,d*5));
    const s={T:clk,mouse:m};let w=0,c=0;
    if(mode==="ask"){a=Math.max(0,Math.min(1,a+(want?1:-1.6)*d/1.5));Object.assign(s,{A:a,bloom:.35*ease(a),vig:ease(a)});clock();ui.style.opacity=ease((a-.5)/.5);if(!a&&!want){mode="idle";$("start").style.opacity=1;$("start").style.pointerEvents="";$("start").inert=false}}
    else if(mode==="exit"){const e=EXIT[style];w=ease(exitState(s,style,t,e));ui.style.opacity=1-line(t,0,.28);say(night()?"Good night":"See you later",w,style);if(t>e){mode="dark";t=0;live.textContent="On a real PC this is where Windows shuts down. Here it just starts back up."}}
    else if(mode==="dark"){Object.assign(s,{raw:1,style:2,P:1});if(t>1)boot()}
    else if(mode==="boot"){const e=BOOT[style];w=ease(bootState(s,style,t,e));if(style==="console"){c=1-line(t,e-.85,e-.65);[...con.querySelectorAll("div")].forEach((x,i)=>x.style.opacity=line(t,.3+i*.6,.6+i*.6));w=0}say("Welcome back",w,style);if(t>e){mode="idle";$("start").style.opacity=1;$("start").style.pointerEvents="";$("start").inert=false;$("go").textContent="Again";live.textContent="That's it. Try a different one."}}
    con.style.opacity=c;ui.classList.toggle("on",mode==="ask"&&want===1&&a>.4);reel.size(1600);
    if(mode==="idle")frame0();else reel.draw(s,innerWidth<820?200:320);
    if(mode!=="idle"&&seen)requestAnimationFrame(tick);else running=false}
  function clock(){const n=new Date(),p=n.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});$("time").textContent=p.replace(/\s?[AP]M/i,"");$("day").textContent=n.toLocaleDateString([],{weekday:"long",month:"long",day:"numeric"});$("sec").setAttribute("stroke-dasharray",(n.getSeconds()+n.getMilliseconds()/1000).toFixed(2)+" 60")}
})();
