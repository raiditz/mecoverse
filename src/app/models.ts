import * as THREE from 'three';
const P=0xffa6f6,L=0xa186f5,B=0x5450d4,K=0x2633c9,D=0x1d1660,O=0xff9a62,W=0xf2eeff,T=0x45e0d0,R=0xb8325c,PI=Math.PI;
const box=(x:number,y:number,z:number)=>new THREE.BoxGeometry(x,y,z),cyl=(a:number,b:number,h:number,n=24)=>new THREE.CylinderGeometry(a,b,h,n),cone=(r:number,h:number,n=7)=>new THREE.ConeGeometry(r,h,n),ball=(r:number,n=1)=>new THREE.IcosahedronGeometry(r,n),ring=(r:number,t:number,a=PI*2)=>new THREE.TorusGeometry(r,t,10,64,a);
export function build(id:number){
 const g=new THREE.Group(),anim:((t:number)=>void)[]=[];
 const put=(geo:THREE.BufferGeometry,c:number,x=0,y=0,z=0,glow=0,to:THREE.Object3D=g)=>{const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:glow,flatShading:true,roughness:.55,metalness:.15}));m.position.set(x,y,z);to.add(m);return m};
 const many=(n:number,f:(i:number,a:number)=>void)=>{for(let i=0;i<n;i++)f(i,i/n*PI*2)};
 const float=(o:THREE.Object3D,amp=.15,s=1,p=0)=>{const y=o.position.y;anim.push(t=>o.position.y=y+Math.sin(t*s+p)*amp)};
 const island=(c:number)=>{put(cyl(2.8,2.5,.4,9),c,0,-1);put(cone(2.5,2,9),D,0,-2.2).rotation.x=PI};
 [()=>{island(O);[-.8,.8].forEach(x=>put(box(.35,2,.35),L,x,.2));put(box(2.4,.35,.5),P,0,1.35);put(ring(.62,.07),P,0,.25,0,1);
   many(9,(i,a)=>{const x=Math.cos(a)*2.1,z=Math.sin(a)*2.1;put(cyl(.06,.09,.6),D,x,-.5,z);put(ball(.38,0),i%2?O:P,x,0,z)});
   many(5,(i,a)=>float(put(ball(.45),W,Math.cos(a)*3.3,-1+i*.5,Math.sin(a)*3.3),.25,.7,i))},
 ()=>{put(cyl(.25,.25,5),D);many(34,i=>{const a=i*.38,s=put(box(1.5,.13,.5),i%2?L:B,Math.cos(a)*1.1,-2.3+i*.135,Math.sin(a)*1.1,.2);s.rotation.y=-a});
   many(3,i=>put(ring(2+i*.45,.03),P,0,-2.4,0,1).rotation.x=PI/2);many(7,(i,a)=>float(put(ball(.13),P,Math.cos(a)*2.4,i*.55-1.5,Math.sin(a)*2.4,1),.4,1,i))},
 ()=>{island(B);many(6,(i,a)=>{const x=Math.cos(a)*1.1,z=Math.sin(a)*1.1,h=1.2+(i%3)*.6;put(cone(.8,h,5),L,x,h/2-.8,z);put(cone(.3,h*.38,5),W,x,h*.81-.8,z)});
   put(ring(2.25,.18),D,0,-.75).rotation.x=PI/2;const car=put(box(.55,.22,.3),P,0,-.48,0,.7);anim.push(t=>{const a=t*1.8;car.position.set(Math.cos(a)*2.25,-.48,Math.sin(a)*2.25);car.rotation.y=-a-PI/2})},
 ()=>{put(cyl(.75,.45,1.6,8),L);put(ball(.55,1),W,0,1.4);put(box(.7,.16,.2),P,0,1.45,.47,1.2);[-1,1].forEach(s=>{put(ball(.38,0),B,s,.65);put(box(.28,1.4,.3),D,s*1.1,-.25);put(box(.35,1.3,.4),B,s*.35,-1.5)});
   const h=new THREE.Group();g.add(h);many(40,i=>[0,PI].forEach(o=>{const a=i*.33+o;put(ball(.08),o?P:T,Math.cos(a)*1.8,-2+i*.1,Math.sin(a)*1.8,1,h)}));anim.push(t=>h.rotation.y=t*.8)},
 ()=>{const w=new THREE.PlaneGeometry(6,6,24,24);put(w,K,0,-1).rotation.x=-PI/2;const p=w.attributes.position;anim.push(t=>{for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*2+t*2)*.08+Math.cos(p.getY(i)*2.5+t)*.08);p.needsUpdate=true});
   put(cone(1.1,1,7),D,0,-.7);many(5,i=>put(cyl(.5-i*.05,.55-i*.05,.5),i%2?R:W,0,i*.5));put(ball(.28),P,0,2.65,0,1.5);
   const beam=new THREE.Group();beam.position.y=2.65;g.add(beam);const c=put(cone(.5,3,16),P,1.6,0,0,1,beam);c.rotation.z=PI/2;Object.assign(c.material,{transparent:true,opacity:.3});anim.push(t=>beam.rotation.y=t)},
 ()=>{island(W);const d=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.SphereGeometry(2.7,16,8,0,PI*2,0,PI/2)),new THREE.LineBasicMaterial({color:L}));d.position.y=-.8;g.add(d);
   [0,PI].forEach(a=>{const s=put(ring(1.1,.28,PI*.8),P,0,-.55);s.rotation.set(PI/2,0,a+.3)});put(box(.5,.05,4),T,0,-.77,0,.6).rotation.y=.4;many(8,(i,a)=>float(put(ball(.28,0),T,Math.cos(a)*2,(i%2)*.8,Math.sin(a)*2),.1,1,i))},
 ()=>{put(cyl(2.6,2.6,.2,6),D,0,-1.8);put(ring(2.6,.08),T,0,-1.65,0,1).rotation.x=PI/2;many(3,i=>put(ring(1+i*.3,.07),[P,L,T][i],i*1.2-1.2,i*.6,-1,.8));
   many(6,(i,a)=>{const m=put(ball(.35,1),[P,L,T][i%3],Math.cos(a)*1.6,0,Math.sin(a)*1.6,.35);anim.push(t=>m.position.y=-1.3+Math.abs(Math.sin(t*(1+i*.13)+i))*2.8)})},
 ()=>{put(ball(1.3,1),W,0,.4).scale.set(1,1.05,.95);put(box(1.1,.8,.9),W,0,-.9,.3);[-.48,.48].forEach(x=>{put(ball(.33,0),D,x,.35,1.05);put(ball(.11),P,x,.35,1.38,2)});put(cone(.18,.35,3),D,0,-.2,1.3);
   many(6,i=>put(box(.11,.3,.1),D,i*.17-.43,-1.05,.76));[-1,1].forEach(s=>many(12,i=>{const a=i*.17;put(ball(.34-i*.025,0),i%2?L:B,s*(1+Math.sin(a)*1.5),1+(1-Math.cos(a))*1.4,-i*.04)}))},
 ()=>{put(cyl(3,3,.2,12),D,0,-2);many(10,(_,a)=>{const s=new THREE.Group();s.position.set(Math.cos(a)*2.6,0,Math.sin(a)*2.6);s.rotation.y=-a+PI/2;g.add(s);many(4,r=>{put(box(1.4,.1,.5),B,0,r-1.8,0,0,s);many(7,k=>put(box(.13,.45+((k*r)%3)*.12,.35),[L,P,O,K][(k+r)%4],k*.18-.54,r-1.45,0,.15,s))})});
   const c=put(ball(.7,0),T,0,0,0,1);anim.push(t=>c.rotation.set(t*.5,t*.7,0));many(3,i=>{const o=put(ring(1+i*.25,.025),P,0,0,0,1);anim.push(t=>o.rotation.set(t*(.4+i*.2),i+t*.3,0))})},
 ()=>{put(box(4,.15,6),W,0,-1.8);many(4,i=>{const z=i*1.6-2.4;put(ring(1.7,.14,PI),L,0,.4,z);[-1.7,1.7].forEach(x=>{put(cyl(.18,.18,2.2),R,x,-.7,z);put(box(.08,.9,.7),P,x*1.05,-.4,z+.8,.25)})});float(put(new THREE.TorusKnotGeometry(.4,.13,80,8),O,0,-.3,0,.4),.2)},
 ()=>{many(25,i=>{const x=i%5-2,z=Math.floor(i/5)-2;put(box(.98,.15,.98),(x+z)%2?W:L,x,-1.3+((x*x+z*z)%3)*.08,z)});[[0,0,2],[-1,.5,1.2],[1,-.5,1.5]].forEach(([x,z,h])=>{put(cyl(.35,.35,h,6),W,x,h/2-1.2,z);put(cone(.55,.9,6),P,x,h-.75,z)});
   const j=put(cone(.25,.9,3),O,0,1.5,0,.5);anim.push(t=>{j.position.set(Math.cos(t)*2.4,1.5+Math.sin(t*2)*.3,Math.sin(t)*2.4);j.rotation.set(PI/2,0,t)})},
 ()=>{put(cyl(2,2,.6,48),W).rotation.x=PI/2;put(ring(2.05,.22),L);many(12,(i,a)=>put(ball(i%3?.06:.12),D,Math.sin(a)*1.6,Math.cos(a)*1.6,.34));[-1,1].forEach(s=>put(box(.35,.7,.5),B,s*1.2,-2.1));
   const hand=(len:number,w:number,c:number,z:number,turn:()=>number)=>{const h=new THREE.Group();h.position.z=z;g.add(h);put(box(w,len,.06),c,0,len/2-.15,0,.4,h);anim.push(()=>h.rotation.z=-turn()*PI*2)};const n=()=>new Date();
   hand(1,.17,D,.38,()=>(n().getHours()%12+n().getMinutes()/60)/12);hand(1.5,.11,B,.44,()=>n().getMinutes()/60);hand(1.6,.045,R,.5,()=>(n().getSeconds()+n().getMilliseconds()/1000)/60)}
 ][id%12]();
 const s=new THREE.Scene(),l=new THREE.DirectionalLight(0xffffff,.9),r=new THREE.DirectionalLight(P,.7);l.position.set(3,5,6);r.position.set(-6,1,-3);s.add(g,l,r,new THREE.HemisphereLight(0xbdb4ff,0x14082e,.65));
 return{s,g,tick:(t:number)=>anim.forEach(f=>f(t))};
}
