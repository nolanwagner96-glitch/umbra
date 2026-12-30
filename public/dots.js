"use strict";
(()=>{
  const cv=document.createElement("canvas");cv.className="dots";cv.setAttribute("aria-hidden","true");document.body.prepend(cv);
  const gl=cv.getContext("webgl2",{alpha:true,antialias:false,powerPreference:"low-power"});
  const still=matchMedia("(prefers-reduced-motion:reduce)").matches,rings=[...document.querySelectorAll(".ring")];
  if(!gl){document.documentElement.classList.add("nodots");return}
  const VS=`#version 300 es
precision highp float;
layout(location=0) in vec4 a;layout(location=1) in vec4 b;
uniform vec2 uRes,uMouse,uC;uniform float uT,uDpr,uR,uW,uScroll,uHot;out float vA;
float h(float n){return fract(sin(n*91.7)*43758.5);}
void main(){
  float depth=.25+.75*a.z;
  vec2 dust=vec2(fract(a.x+uT*.0035*(b.x-.5)*2.+sin(uT*.11+a.y*40.)*.006),fract(a.y-uT*.0028*depth-uScroll*.32*depth));
  dust=dust*(uRes+80.)-40.;
  float th=b.y*6.2831853+uT*(.045+.05*b.x),c=cos(th),s=sin(th);
  vec2 off=vec2(-.115,.115);float cu=off.x*c+off.y*s,rho=cu+sqrt(max(0.,cu*cu-dot(off,off)+.664)),thick=(1.-rho)/.35;
  float r=mix(rho,1.,pow(b.z,.72)),al=.42+.58*smoothstep(0.,.75,thick);
  if(b.w>.70){float p=fract(b.x*7.+uT*(.035+.05*a.z)),k=.5+.5*sin(th*5.+uT*.21)*sin(th*3.-uT*.13);r=1.+(.10+1.15*k*k)*p*p*(.35+.65*a.w)+.02*b.z;al=(1.-p)*(.10+.75*k)*smoothstep(0.,.10,p+.03);}
  r+=.006*sin(uT*1.7+b.x*60.);
  vec2 ring=uC+vec2(c,s)*r*uR;
  float w=clamp(uW*1.55-.55*a.w,0.,1.);w=w*w*(3.-2.*w);
  float loose=step(.965,a.w);w*=1.-loose;
  float mid=w*(1.-w)*4.;
  vec2 p=mix(dust,ring,w);p+=vec2(cos(b.x*44.+w*3.),sin(b.z*51.+w*3.))*mid*uR*.22;
  vec2 d=p-uMouse;float q=dot(d,d);p+=normalize(d+1e-3)*exp(-q/9500.)*34.*uHot;
  float keep=step(a.w,.05)+loose;
  vA=mix(keep*(.16+.50*depth*depth),al,w)*(.78+.22*sin(uT*(.6+b.x)+a.x*60.));
  gl_Position=vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,0,1);
  gl_PointSize=(mix(1.1+1.5*depth,1.35+1.55*a.z*a.z,w)+.9*exp(-q/9500.)*uHot)*uDpr;
}`;
  const FS=`#version 300 es
precision mediump float;in float vA;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;float a=vA*smoothstep(1.,.35,r);o=vec4(a);}`;
  const P=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);gl.attachShader(P,x)}
  gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS)){cv.remove();document.documentElement.classList.add("nodots");return}
  const small=innerWidth<820,N=rings.length?(small?9000:24000):2600,v=new Float32Array(N*8);for(let i=0;i<v.length;i++)v[i]=Math.random();
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
  for(const i of[0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16)}
  gl.useProgram(P);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const U={};for(const k of["uRes","uMouse","uC","uT","uDpr","uR","uW","uScroll","uHot"])U[k]=gl.getUniformLocation(P,k);
  let W=0,H=0,D=1,m=[-999,-999],aim=[-999,-999],hot=0,want=0,w=still?1:0,c=[0,0],R=100,t0=performance.now(),last=t0,on=null;
  const size=()=>{W=document.documentElement.clientWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2);cv.width=Math.round(W*D);cv.height=Math.round(H*D);gl.viewport(0,0,cv.width,cv.height)};
  addEventListener("resize",()=>{size();if(still)draw(performance.now())});size();
  if(matchMedia("(hover:hover)").matches){addEventListener("pointermove",e=>{aim=[e.clientX,e.clientY];if(!want)m=[...aim];want=1});document.documentElement.addEventListener("pointerleave",()=>want=0)}
  function draw(n){
    const d=Math.min(.05,(n-last)/1000);last=n;let best=0,el=null,box=null;
    for(const e of rings){const r=e.getBoundingClientRect(),y=r.top+r.height/2,k=1-Math.min(1,Math.max(0,(Math.abs(y-H*.46)-H*.20)/(H*.42)));if(k>best||!el&&k>=best){best=k;el=e;box=r}}
    if(el!==on){if(w>.02&&on&&best<.01){}else on=el}
    if(on){const r=on.getBoundingClientRect();c=[r.left+r.width/2,r.top+r.height/2];R=r.width/2}
    const goal=on===el?best:0;w=still?goal:w+(goal-w)*Math.min(1,d*(goal>w?1.5:5));
    m=m.map((x,i)=>x+(aim[i]-x)*Math.min(1,d*9));hot+=((want?1:0)-hot)*Math.min(1,d*5);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uRes,W,H);gl.uniform2f(U.uMouse,m[0],m[1]);gl.uniform2f(U.uC,c[0],c[1]);gl.uniform1f(U.uT,still?20:20+(n-t0)/1000);gl.uniform1f(U.uDpr,D);gl.uniform1f(U.uR,R);gl.uniform1f(U.uW,w);gl.uniform1f(U.uScroll,scrollY/H);gl.uniform1f(U.uHot,hot);
    gl.drawArrays(gl.POINTS,0,N);
  }
  if(still){draw(t0);addEventListener("scroll",()=>requestAnimationFrame(draw),{passive:true});return}
  const go=n=>{draw(n);requestAnimationFrame(go)};requestAnimationFrame(go);
})();

for(const s of document.querySelectorAll(".swap")){
  const ims=[...s.querySelectorAll(".stack img")],bs=[...s.querySelectorAll(".tabs button")],say=s.querySelector(".swapsay");
  bs.forEach((b,i)=>b.addEventListener("click",()=>{bs.forEach((x,j)=>x.setAttribute("aria-pressed",j===i));ims.forEach((x,j)=>{x.classList.toggle("up",j===i);x.setAttribute("aria-hidden",j!==i)});if(say)say.textContent=b.dataset.say||""}));
}
for(const g of document.querySelectorAll(".rail")){
  const row=g.querySelector("ul"),[a,b]=g.querySelectorAll(".arrow");
  const by=d=>row.scrollBy({left:d*Math.max(260,row.clientWidth*.7),behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"}),st=()=>{a.disabled=row.scrollLeft<8;b.disabled=row.scrollLeft>row.scrollWidth-row.clientWidth-8};
  a.onclick=()=>by(-1);b.onclick=()=>by(1);row.addEventListener("scroll",st,{passive:true});addEventListener("resize",st);st();
}
