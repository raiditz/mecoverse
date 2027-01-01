import * as THREE from 'three';
import { items, creators, type Item, type Kind } from './data';
import { model, mount, draw, still } from './view3d';
import './app.css';
const $=<T extends HTMLElement=HTMLElement>(s:string)=>document.querySelector<T>(s)!;
const app=$('#app'),view=$<HTMLDialogElement>('#view'),HUE=[22,265,220,300,205,170,190,320,245,345,35,255];
const cv=(i:Item,drag='')=>`<canvas data-m="${i.id}" ${drag?`data-drag="${drag}"`:''} role="img" aria-label="3D model of ${i.title}"></canvas>`;
const card=(i:Item,cls='')=>`<button class="card ${cls}" data-id="${i.id}" style="--h:${HUE[i.id]}">${cv(i)}<span><b>${i.title}</b><small>${i.kind} by ${i.by}</small><em>${i.text}</em></span></button>`;
const sec=(id:string,title:string,cls:string,html:string,more='')=>`<section id="${id}"><header><h2>${title}</h2>${more?`<a href="#/browse/${more}">See all</a>`:''}</header><div class="${cls}">${html}</div></section>`;
const of=(k:Kind)=>items.filter(i=>i.kind===k).map(i=>card(i)).join('');
let feat=0,next=0;
function feature(n:number){feat=n;next=performance.now()+8000;const i=items[n];
 $('#stage').style.setProperty('--h',String(HUE[n]));
 $('#stage').innerHTML=`${cv(i,'turn')}<div><h3>${i.title}</h3><p>${i.text}</p><small>${i.kind} by ${i.by}. Drag to turn it.</small><button class="cta" data-id="${n}">Step inside</button></div>`;
 document.querySelectorAll('[data-pick]').forEach(b=>b.setAttribute('aria-pressed',String(b.getAttribute('data-pick')===String(n))));mount()}
function home(){
 const fresh=[...items].sort((a,b)=>a.days-b.days).slice(0,5);
 app.innerHTML=sec('new','What’s new','bento',fresh.map(i=>card(i)).join(''))
 +sec('featured','Featured','hero',`<div id="stage"></div><div class="picks">${items.slice(0,6).map(i=>`<button data-pick="${i.id}">${i.title}<small>${i.kind}</small></button>`).join('')}</div>`)
 +sec('worlds','Explore worlds','trio',of('World'),'World')+sec('spaces','Spaces','trio',of('Space'),'Space')+sec('games','Games','trio',of('Game'),'Game')+sec('models','3D models','trio',of('Model'),'Model')
 +sec('creators','Creators','people',creators.map(c=>`<a href="#/browse/All?q=${encodeURIComponent(c.name)}"><b>${c.name}</b><small>${c.craft}</small><p>${c.bio}</p></a>`).join(''));
 feature(0);
}
function browse(kind:string,q:string){
 app.innerHTML=`<section><header><h2>${kind==='All'?'Everything':kind==='Model'?'3D models':kind+'s'}</h2><input id="q" type="search" placeholder="Search titles or creators" aria-label="Search"></header><div class="trio" id="res"></div></section>`;
 const input=$<HTMLInputElement>('#q');input.value=q;
 const run=()=>{const s=input.value.toLowerCase();$('#res').innerHTML=items.filter(i=>(kind==='All'||i.kind===kind)&&`${i.title} ${i.by}`.toLowerCase().includes(s)).map(i=>card(i)).join('')||'<p>No matches. Try another word.</p>';mount()};
 input.oninput=run;run();
}
let shown='',boost=0,wait=0;
function render(){
 const [path,query]=location.hash.slice(2).split('?'),[page,arg]=path.split('/'),key=page==='browse'||page==='creator'?location.hash:'home';
 const go=()=>{if(page==='s'||key==='home'){const el=arg&&document.getElementById(arg);el?el.scrollIntoView({behavior:still?'auto':'smooth'}):scrollTo(0,0)}else scrollTo(0,0)};
 if(view.open)view.close();clearTimeout(wait);
 if(key===shown){app.classList.remove('out');return go()}
 const swap=()=>{shown=key;if(page==='browse')browse(arg||'All',new URLSearchParams(query).get('q')??'');else if(page==='creator')app.innerHTML='<section class="soon"><h2>Create a world</h2><p>The creator studio is not built yet.</p><a class="cta" href="#/">Back to Explore</a></section>';else home();mount();app.classList.remove('out');go()};
 if(still||!shown){boost=1;return swap()}
 boost=1;app.classList.add('out');wait=window.setTimeout(swap,380);
}
function open(n:number){const i=items[n];
 view.innerHTML=`<div style="--h:${HUE[n]}">${cv(i,'zoom')}</div><footer><span><h2>${i.title}</h2><p>${i.text} Drag to orbit, scroll to zoom.</p></span><button id="wire" aria-pressed="false">Wireframe</button><button class="cta" data-close>Close</button></footer>`;
 view.showModal();mount();
}
const wire=(on:boolean)=>items.forEach(i=>model(i.id).g.traverse(o=>{if(o instanceof THREE.Mesh)(o.material as THREE.MeshStandardMaterial).wireframe=on}));
view.addEventListener('close',()=>{wire(false);view.innerHTML='';mount()});
document.addEventListener('click',e=>{const el=(e.target as Element).closest<HTMLElement>('[data-id],[data-pick],[data-close],#wire');if(!el)return;
 if(el.id==='wire'){const on=el.getAttribute('aria-pressed')!=='true';el.setAttribute('aria-pressed',String(on));wire(on)}
 else if(el.dataset.pick)feature(+el.dataset.pick);else if(el.dataset.id)open(+el.dataset.id);else view.close()});
const fx=$<HTMLCanvasElement>('#fx'),x=fx.getContext('2d')!,stars=Array.from({length:240},(_,i)=>[Math.random()*6.283,Math.random(),i%4]);
let sy=scrollY;
function loop(now:number){
 const w=innerWidth,h=innerHeight;if(fx.width!==w||fx.height!==h){fx.width=w;fx.height=h}
 const v=Math.abs(scrollY-sy);sy=scrollY;boost*=.94;
 const speed=still?0:.0006+Math.min(v,80)*.00012+boost*.035;
 x.clearRect(0,0,w,h);x.lineWidth=1.4;
 stars.forEach(s=>{s[1]+=speed*(.2+s[1]);if(s[1]>1)s[1]=.03;const r=s[1]*Math.hypot(w,h)*.55,len=1+speed*r*5,c=Math.cos(s[0]),n=Math.sin(s[0]);x.globalAlpha=Math.min(1,s[1]*1.4);x.strokeStyle=['#ffa6f6','#8d86ff','#4350e8','#fff'][s[2]];x.beginPath();x.moveTo(w/2+c*r,h/2+n*r);x.lineTo(w/2+c*(r+len),h/2+n*(r+len));x.stroke()});
 let active='';
 app.querySelectorAll<HTMLElement>('section').forEach(s=>{const top=s.getBoundingClientRect().top,d=still?0:Math.max(0,Math.min(1,(top-h*.6)/(h*.4)));
  s.style.transform=d?`perspective(1200px) translateZ(${-d*220}px) rotateX(${d*16}deg)`:'';s.style.opacity=String(1-d*.7);if(top<h*.4)active=s.id});
 document.querySelectorAll('nav a').forEach(a=>a.toggleAttribute('data-on',!!active&&a.getAttribute('href')==='#/s/'+active));
 const s=document.getElementById('stage');if(s&&!still&&!view.open){if(s.matches(':hover,:focus-within'))next=now+8000;else if(now>next)feature((feat+1)%6)}
 draw(now/1000);requestAnimationFrame(loop);
}
addEventListener('hashchange',render);render();requestAnimationFrame(loop);
document.querySelector('nav')!.addEventListener('click',e=>{if((e.target as Element).getAttribute('href')===location.hash)render()});
