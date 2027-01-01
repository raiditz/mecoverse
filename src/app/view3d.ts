import * as THREE from 'three';
import { build } from './models';
export const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setSize(1280,800,false);
const cam=new THREE.PerspectiveCamera(32,1,.1,60),cache=new Map<number,ReturnType<typeof build>>();
export const model=(id:number)=>cache.get(id)??cache.set(id,build(id)).get(id)!;
type V={yaw:number;pitch:number;zoom:number;x:number;y:number;down?:[number,number];seen:boolean;drawn:boolean};
const views=new Map<HTMLCanvasElement,V>();
const io=new IntersectionObserver(es=>es.forEach(e=>{const v=views.get(e.target as HTMLCanvasElement);if(v)v.seen=e.isIntersecting}));
export function mount(){
 views.forEach((_,c)=>{if(!c.isConnected){io.unobserve(c);views.delete(c)}});
 document.querySelectorAll<HTMLCanvasElement>('canvas[data-m]').forEach(c=>{if(views.has(c))return;
  const v:V={yaw:.5,pitch:.3,zoom:1,x:0,y:0,seen:false,drawn:false};views.set(c,v);io.observe(c);
  const host=c.closest<HTMLElement>('.card')??c;
  host.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();v.x=(e.clientX-r.left)/r.width-.5;v.y=(e.clientY-r.top)/r.height-.5;
   if(v.down){v.yaw+=(e.clientX-v.down[0])*.01;v.pitch=Math.max(-.4,Math.min(1.3,v.pitch+(e.clientY-v.down[1])*.008));v.down=[e.clientX,e.clientY]}
   host.style.setProperty('--ry',v.x*12+'deg');host.style.setProperty('--rx',-v.y*12+'deg')});
  host.addEventListener('pointerleave',()=>{v.x=v.y=0;v.down=undefined;host.style.removeProperty('--rx');host.style.removeProperty('--ry')});
  if('drag' in c.dataset){c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);v.down=[e.clientX,e.clientY]};c.onpointerup=c.onpointercancel=()=>v.down=undefined;
   if(c.dataset.drag==='zoom')c.onwheel=e=>{e.preventDefault();v.zoom=Math.max(.55,Math.min(1.8,v.zoom+e.deltaY*.001))}}
 });
}
let frame=0;
export function draw(t:number){
 frame++;let n=0;
 views.forEach((v,c)=>{n++;if(!v.seen||!c.clientWidth)return;const hot=v.x||v.y||v.down||'drag' in c.dataset;if(!hot&&v.drawn&&(still||(frame+n)%3))return;
  const k=Math.min(devicePixelRatio,1.5,1280/c.clientWidth,800/c.clientHeight),w=Math.round(c.clientWidth*k),h=Math.round(c.clientHeight*k);
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  const m=model(+c.dataset.m!);m.tick(still?1:t);
  if(!still&&!v.down)v.yaw+=hot?.002:.012;
  m.g.rotation.y=v.yaw+v.x*.9;const p=v.pitch+v.y*.4,d=(c.dataset.drag?12.5:13.5)*v.zoom*Math.max(1,h/w);
  cam.aspect=w/h;cam.position.set(0,Math.sin(p)*d,Math.cos(p)*d);cam.lookAt(0,0,0);cam.updateProjectionMatrix();
  R.setViewport(0,0,w,h);R.setScissor(0,0,w,h);R.setScissorTest(true);R.render(m.s,cam);
  const x=c.getContext('2d')!;x.clearRect(0,0,w,h);x.drawImage(R.domElement,0,800-h,w,h,0,0,w,h);v.drawn=true});
}
