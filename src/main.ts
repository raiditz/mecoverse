import * as THREE from 'three';
import { GLYPHS, type Glyph } from './glyphs';
import './style.css';

(()=>{
const cv=document.getElementById('c') as HTMLCanvasElement;let R: THREE.WebGLRenderer;
try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){cv.outerHTML='<div class="fallback">Mecoverse</div>';document.body.classList.add('on');return}
R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(22,1,.1,100),W=new THREE.Group();S.add(W);
const L=new THREE.DirectionalLight(0xffffff,1);L.position.set(-4,5,9);L.castShadow=true;L.shadow.mapSize.set(2048,2048);
Object.assign(L.shadow.camera,{left:-6,right:6,top:5,bottom:-5,near:1,far:30});L.shadow.bias=-.002;L.shadow.radius=4;S.add(L);
const D=1.55;
const mat=new THREE.ShaderMaterial({lights:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.lights,{uD:{value:D},uF:{value:0},uS:{value:-9}}]),
vertexShader:`#include <common>
#include <shadowmap_pars_vertex>
varying vec3 vO,vON,vN,vW;
void main(){vO=position;vON=normal;vN=normalize(mat3(modelMatrix)*normal);
#include <beginnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <project_vertex>
#include <worldpos_vertex>
vW=(modelMatrix*vec4(position,1.)).xyz;
#include <shadowmap_vertex>
}`,
fragmentShader:`#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
uniform float uD,uF,uS;varying vec3 vO,vON,vN,vW;
void main(){
vec3 n=normalize(vN),pink=vec3(1.,.65,.965),lilac=vec3(.63,.52,.96),peri=vec3(.33,.31,.83),blue=vec3(.15,.2,.79),deep=vec3(.06,.05,.42),ink=vec3(.006,.003,.05);
float t=clamp(vO.z/uD+.5,0.,1.);
float g=clamp(.42+vO.x*.34+vO.y*.42+vW.x*.07+vW.y*.09,0.,1.);
vec3 face=mix(pink,lilac,smoothstep(0.,.5,g));face=mix(face,peri,smoothstep(.45,1.,g));
vec3 side=mix(ink,deep,smoothstep(0.,.5,t));side=mix(side,blue,smoothstep(.4,.97,t));
float a=max(dot(n,normalize(vec3(-.8,-.55,.2))),0.),b=max(dot(n,normalize(vec3(.65,.75,.1))),0.);
side=mix(side,pink,clamp(pow(a,2.2)*t*t+pow(b,4.)*t*t*.85,0.,1.));
float f=smoothstep(.35,.98,vON.z);
vec3 col=mix(side,face,f);
col+=pink*.3*f*(1.-f)*4.;
col*=mix(mix(.34,.62,f),1.,getShadowMask());
col+=pink*.3*exp(-pow((vW.x+vW.y*.6-uS)*1.5,2.))*(.3+f*.7);
col*=mix(.28,1.,smoothstep(-4.5,.3,vW.z));
gl_FragColor=vec4(col*uF,1.);}`});
function geo(d: Glyph){
const p=new THREE.ShapePath(),k=d.p.split(' ');let i=0;const n=()=>+k[i++];
while(i<k.length){const c=k[i++];
if(c=='M')p.moveTo(n(),n());else if(c=='L')p.lineTo(n(),n());else if(c=='Q')p.quadraticCurveTo(n(),n(),n(),n());else if(c=='C')p.bezierCurveTo(n(),n(),n(),n(),n(),n());}
const g=new THREE.ExtrudeGeometry(p.toShapes(false),{depth:D,curveSegments:20,bevelThickness:.06,bevelSize:.036,bevelOffset:-.012,bevelSegments:6});
g.computeBoundingBox();const b=g.boundingBox!,cx=(b.min.x+b.max.x)/2,cy=(b.min.y+b.max.y)/2;
g.translate(-cx,-cy,-D/2);return{g,cx,cy,w:d.a}}
/* rotX, rotY, rotZ, depth offset, lift */
const P: number[][]=[[-.34,.48,.13,.25,.02],[.3,.42,-.11,-.2,0],[-.28,-.36,.14,.3,.03],[.34,-.5,-.1,-.15,-.02],
[.36,.5,.1,0,.02],[-.3,.38,-.13,.35,-.03],[.26,-.3,.15,-.25,.04],[-.36,-.4,-.09,.2,-.02],[.3,-.52,.1,-.05,.02]];
const items=[...'Mecoverse'].map((c,n)=>{const q=geo(GLYPHS[c]),m=new THREE.Mesh(q.g,mat.clone());m.castShadow=m.receiveShadow=true;W.add(m);
return{m,q,r:P[n].slice(0,3).map(v=>v*.9),z:P[n][3],l:P[n][4],dim:1,end:new THREE.Vector3(),a:n*2.4+.6,delay:.3+[4,0,5,1,6,2,7,3,8][n]*.36}});
let hh=2,hw=3,cur=0,dist=16,px=0,py=0,mx=0,my=0,t0=performance.now();
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fly=items.map(()=>({x:0,y:0,sx:1,sy:1,sz:1}));
let landed=false;
function shuffle(){const order=items.map((_,i)=>i).sort(()=>Math.random()-.5),turn=Math.random()*6.283;
order.forEach((i,n)=>{const a=turn+n*2.4+(Math.random()-.5)*.7,f=fly[i];f.x=Math.cos(a);f.y=Math.sin(a);
f.sx=Math.random()<.5?-1:1;f.sy=Math.random()<.5?-1:1;f.sz=Math.random()-.5;items[i].delay=.2+n*.4});landed=false}
shuffle();
/* depth field: dust that stretches into light streaks with speed */
const N=520,seed=Array.from({length:N},()=>[(Math.random()-.5)*16,(Math.random()-.5)*10,Math.random()*30]);
const pos=new Float32Array(N*6),col=new Float32Array(N*6),sg=new THREE.BufferGeometry();
for(let i=0;i<N;i++){const c=new THREE.Color([0xffa6f6,0x8d86ff,0x4350e8,0xffffff][i%4]);col.set([c.r,c.g,c.b,0,0,0],i*6)}
sg.setAttribute('position',new THREE.BufferAttribute(pos,3));sg.setAttribute('color',new THREE.BufferAttribute(col,3));
const dust=new THREE.LineSegments(sg,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false}));
dust.frustumCulled=false;S.add(dust);let travel=0,speed=0,prev=0;
function size(){const w=innerWidth,h=cv.clientHeight||innerHeight;R.setSize(w,h,false);C.aspect=w/h;
const rows=C.aspect<.8?['Me','co','ver','se']:['Meco','verse'],tn=Math.tan(11*Math.PI/180);let n=0,maxW=0;
rows.forEach((word,i)=>{const set=items.slice(n,n+word.length);n+=word.length;const tot=set.reduce((s,o)=>s+o.q.w+.2,-.2);maxW=Math.max(maxW,tot);
let x=-tot/2+(i%2?.14:-.14);const base=((rows.length-1)/2-i)*1.12-.5,turn=new THREE.Euler(.18,i%2?-.27:.27,0);
set.forEach((o,j)=>{const back=j%2;o.dim=back?.78:1;o.r=[.18+(back?-.04:.03),turn.y+(back?-.05:.05),back?-.065:.065];o.end.set(x+o.q.cx,o.q.cy-.4,back?-.14:.12).applyEuler(new THREE.Euler(.18,turn.y*.25,0));o.end.y+=base+.4;x+=o.q.w+.2})});
dist=Math.max((rows.length*1.12+1)/(2*tn),(maxW+.6)/(2*tn*C.aspect));C.updateProjectionMatrix();hh=dist*tn;hw=hh*C.aspect}
addEventListener('resize',size);size();
addEventListener('pointermove',e=>{px=e.clientX/innerWidth*2-1;py=e.clientY/innerHeight*2-1;
const nv=document.querySelector('nav')!,b=nv.getBoundingClientRect();nv.style.setProperty('--x',e.clientX-b.left+'px')});
document.getElementById('re')!.onclick=()=>{t0=performance.now();cur=0;shuffle();document.body.classList.remove('hit');scrollTo({top:0,behavior:'instant'});lock(!still);document.body.classList.remove('on')};
const SL=[[[.2,.6],[.5,.72],[.84,.52],[.37,.2],[.72,.14],[.2,-.26],[.55,-.34],[.86,-.3],[.45,-.7]],
[[-.2,.6],[-.5,.72],[-.84,.52],[-.37,.2],[-.72,.14],[-.2,-.26],[-.55,-.34],[-.86,-.3],[-.45,-.7]],
[[-.8,.55],[-.36,.68],[.36,.68],[.8,.55],[-.84,-.04],[.84,-.04],[-.62,-.68],[0,-.74],[.62,-.68]]];
const PM=[[0,1,2,3,4,5,6,7,8],[7,3,5,0,8,2,4,1,6],[0,1,2,3,4,6,7,8,5]];
function pose(k: number,i: number): number[]{const o=items[i],r=o.r,e=o.end;
if(k==0)return[e.x*.78,e.y*.78,e.z*.78,...r,.78,o.dim];
if(k==4)return[e.x*.78,e.y*.78+hh*.14,e.z*.78,...r,.78,o.dim];
const j=PM[k-1][i],tall=C.aspect<.8,p=tall?[(j%3-1)*.62,.66-Math.floor(j/3)*.27]:SL[k-1][j];
const z=[-2.8,.9,-1.3,1.5,-.4,-3.2,.5,-2,1.1][(i+k*4)%9],m=(dist-z)/dist;
return[p[0]*hw*m,p[1]*hh*m,z,Math.cos(i*1.3+k*1.7)*.5,Math.sin(i*1.9+k*2.3)*.7,Math.sin(i*2.7+k)*.35,Math.min(hh*.3,hw*(tall?.22:.19))*(1+z*.12),Math.min(1,Math.max(.38,1+z*.2))]}
const panels=[...document.querySelectorAll<HTMLElement>('.p')].map(el=>({el,kids:[...el.querySelectorAll<HTMLElement>('.k')]}));
function words(){panels.forEach((Q,n)=>{const d=cur-n-1,ad=Math.abs(d),v=1-sm((ad-.18)/.5);Q.el.style.opacity=String(v);Q.el.style.visibility=v>.01?'visible':'hidden';
if(v>.01)Q.kids.forEach((k,j)=>{const x=d*(1+j*.18);k.style.transform=`translate3d(0,${-x*44}vh,0) perspective(900px) rotateX(${-x*50}deg) scale(${Math.max(.4,1+x*.4)})`;k.style.filter=ad>.05?`blur(${ad*13}px)`:'none'})})}
let locked=false,last=performance.now();
const stop=(v: Event)=>{if(locked)v.preventDefault()};
['wheel','touchmove'].forEach(n=>addEventListener(n,stop,{passive:false}));
addEventListener('keydown',v=>{if([' ','ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(v.key))stop(v)});
function lock(v: boolean){locked=v;document.documentElement.style.overflow=v?'hidden':''}
history.scrollRestoration='manual';scrollTo({top:0,behavior:'instant'});lock(!still);
const sm=(x: number)=>{x=Math.min(Math.max(x,0),1);return x*x*x*(x*(x*6-15)+10)};
R.setAnimationLoop((now: number)=>{
const dt=Math.min((now-last)/1000,.05);last=now;
const t=still?30:Math.max(0,(now-t0)/800),idle=still?0:1,s=sm((t-7.5)/4)*idle;
const max=document.documentElement.scrollHeight-innerHeight;
if(locked&&t>8.8)lock(false);
const gap=(locked||max<=0?0:scrollY/max*4)-cur,step=gap*(1-Math.exp(-dt*7));
cur+=still?gap:Math.sign(step)*Math.min(Math.abs(step),dt*2.6);
document.body.classList.toggle('end',cur>3.6);words();
document.body.classList.toggle('moved',cur>.12);
const K=Math.max(0,Math.min(Math.floor(cur),3)),fr=cur-K;
items.forEach((o,i)=>{const u=(t-o.delay)/5.6,c=Math.min(1,Math.max(0,u)),q=Math.pow(1-c,2.4),h=fly[i],U=o.m.material.uniforms;
const g=Math.min(1,Math.max(0,(fr-(i*5%9)*.018)/.856)),f=g*.3+sm(g)*.7,A=pose(K,i),B=pose(K+1,i),V=A.map((v,n)=>v+(B[n]-v)*f),arc=Math.sin(Math.PI*f);
o.m.visible=u>0;U.uF.value=sm(u*7)*(q>.02?1:V[7]);U.uS.value=cur>3?-7+14*sm((cur-3.35)/.65):-7+14*sm((t-8.4)/3.4);
const w=Math.pow(q,1.3),sweep=Math.pow(q,.8),swirl=q*1.1*h.sx;
/* start behind the camera, off to one side, then rush past it into the scene */
const ox=h.x*Math.cos(swirl)-h.y*Math.sin(swirl),oy=h.x*Math.sin(swirl)+h.y*Math.cos(swirl);
o.m.position.set(V[0]+ox*hw*1.7*sweep,V[1]+oy*hh*1.9*sweep+Math.sin(t*.45+i)*.03*s,V[2]+arc*((i*4)%9-4)*.95+dist*(1.38+h.sz*.3)*q);
o.m.rotation.set(V[3]+arc*.8+w*h.sx*2.6+Math.sin(t*.5+i*1.7)*.03*s,V[4]+arc*(i%2?.9:-.9)+w*h.sy*3.4+Math.cos(t*.4+i)*.06*s,V[5]+w*h.sz*3);
/* giant in flight, settling to original size */
const sc=V[6]*(1+2.6*Math.pow(q,.65));o.m.scale.set(sc,sc,sc*(1-.45*q))});
if(!landed&&!still&&t>Math.max(...items.map(o=>o.delay))+4.3){landed=true;document.body.classList.add('hit')}
mx+=(px-mx)*.025;my+=(py-my)*.025;
const k=sm(t/10);
W.rotation.set(my*.09*idle+(1-k)*.14,mx*.14*idle-(1-k)*.75,(1-k)*-.12);
W.position.y=-.04;
W.rotation.y+=Math.sin(cur*Math.PI)*.17*idle;W.rotation.x+=Math.sin(cur*Math.PI*.5)**2*.05*idle;
const hit=t-(Math.max(...items.map(o=>o.delay))+4.3),shake=hit>0&&idle?Math.exp(-hit*2.2)*Math.sin(hit*22)*.035:0;
C.position.set(mx*.25*idle+shake,-my*.18*idle+shake*.6,dist*(1.14-.14*sm(t/11)));C.lookAt(0,0,0);
const v=Math.abs(cur-prev)/Math.max(dt,.001);prev=cur;
speed+=((still?0:(1-sm(t/8))*9+v*5+.25)-speed)*.08;travel+=speed*dt*idle;
for(let i=0;i<N;i++){const [x,y,z]=seed[i],Z=(z+travel)%30+dist-29,len=.015+speed*.13;pos.set([x,y,Z,x,y,Z-len],i*6)}
sg.attributes.position.needsUpdate=true;
L.position.set(-6+k*2+mx*3,5-my*2,9);
if(t>8.5)document.body.classList.add('on');
R.render(S,C)});
const mag=document.querySelector<HTMLElement>('.mag')!,eb=mag.firstElementChild as HTMLButtonElement;
mag.addEventListener('pointermove',v=>{const r=mag.getBoundingClientRect(),x=(v.clientX-r.left)/r.width-.5,y=(v.clientY-r.top)/r.height-.5,b=eb.style;
if(!still){b.setProperty('--tx',x*22+'px');b.setProperty('--ty',y*16+'px');b.setProperty('--ry',x*24+'deg');b.setProperty('--rx',-y*24+'deg')}
b.setProperty('--x',(x+.5)*100+'%');b.setProperty('--y',(y+.5)*100+'%')});
mag.addEventListener('pointerleave',()=>eb.removeAttribute('style'));

const leave=(h: string)=>{document.body.classList.add('warp');setTimeout(()=>location.href='explore.html'+h,still?0:650)};
addEventListener('pageshow',()=>document.body.classList.remove('warp'));
eb.onclick=()=>leave('');
document.querySelector('nav a[href="explore.html"]')!.addEventListener('click',v=>{v.preventDefault();leave('')});
const to: Record<string,string>={'Discover spaces':'s/spaces','Featured stories':'s/featured','What’s new':'s/new','Browse worlds':'s/worlds','Collections':'browse/All','Create a world':'creator','The team':'s/creators'};

const toast=document.getElementById('toast')!;let tm=0;
document.querySelectorAll<HTMLAnchorElement>('.links a').forEach(a=>a.addEventListener('click',v=>{v.preventDefault();
const h=to[a.textContent!];if(h){leave('#/'+h);return}
toast.textContent=a.textContent+' is not connected yet.';toast.classList.add('show');clearTimeout(tm);tm=window.setTimeout(()=>toast.classList.remove('show'),2200)}));
})();
