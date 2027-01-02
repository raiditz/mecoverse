import './app.css';
// id, name, description, is miniature world
const arts: [string,string,string,number][] = [
 ['ember','Ember Bloom','Folded chrome petals holding a live flame.',0],
 ['island','Millwater Keep','Timber houses, twin falls and a bridge over turquoise water.',1],
 ['knot','Gem Loop','Polished loops cradling five drops of coloured glass.',0],
 ['sky','Skyhold Village','A lantern-lit hamlet adrift on its own rock.',1],
 ['plum','Plum Fold','Blown glass in violet and amber, caught mid-turn.',0],
 ['harbor','Rain Harbour','Pagodas and moored boats on a floating half-sphere.',1],
 ['cassette','Tape City','A neon skyline grown out of a cassette.',1],
 ['tide','Silver Tide','Liquid metal curling through a burst of droplets.',0],
 ['halo','Dawn Halo','Iridescent rings resting above still water.',0]];
const url = (n: string) => `${import.meta.env.BASE_URL}art/${n}.webp`;
const $ = (s: string) => document.querySelector(s) as HTMLElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage = (i: number) => `<div class="stage ${arts[i][3] ? 'world' : 'glass'}" data-i="${i}" style="--img:url('${url(arts[i][0])}')"><canvas></canvas><i class="fog"></i></div>`;
const words = (i: number) => `<h2>${arts[i][1]}</h2><p>${arts[i][2]}</p>`;
$('#track').innerHTML = arts.map((_, i) => `<article>${stage(i)}<div class="cap">${words(i)}</div></article>`).join('');
$('#grid').innerHTML = arts.map((a, i) => `<button class="tile" data-go="${i}" aria-label="View ${a[1]}">${stage(i)}<span class="cap">${words(i)}</span></button>`).join('');
$('#dots').innerHTML = arts.map((a, i) => `<button data-go="${i}" aria-label="${a[1]}"></button>`).join('');
$('#ring').innerHTML = arts.map((a, i) => `<img src="${url(a[0])}" alt="" style="--n:${i}">`).join('');

let at = 0, last = performance.now();
const go = (i: number) => { at = (i + arts.length) % arts.length; last = performance.now(); $('#track').style.transform = `translateX(${-at * 100}%)`; document.querySelectorAll('#dots button').forEach((d, k) => d.classList.toggle('on', k === at)); };
document.querySelectorAll<HTMLElement>('[data-go]').forEach(b => b.onclick = () => { go(+b.dataset.go!); scrollTo({ top: 0, behavior: 'smooth' }); });
let x0 = 0; const hero = $('#hero');
hero.onpointerdown = e => { x0 = e.clientX; };
hero.onpointerup = e => { const d = e.clientX - x0; if (Math.abs(d) > 60) go(at - Math.sign(d)); };
addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(at + 1); if (e.key === 'ArrowLeft') go(at - 1); });
go(0);

const gc = document.createElement('canvas'), gl = gc.getContext('webgl')!;
const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
const pr = gl.createProgram()!;
gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x,-p.y)*.5+.5;gl_Position=vec4(p,0,1);}'));
gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D T;uniform vec2 S,M;uniform float t,h,W,Z;
void main(){vec2 u=(v-.5)*S/Z+.5;vec2 d=u-M;float r=length(d),near=exp(-r*r*14.)*h;
 if(W<.5){ // liquid metal: swirl, ripples, slow molten flow
  float a=near*1.8*sin(t*2.);u=M+mat2(cos(a),-sin(a),sin(a),cos(a))*d;
  u+=normalize(d+.0001)*sin(r*42.-t*9.)*.022*near;
  u+=vec2(sin(u.y*11.+t*2.4),cos(u.x*9.-t*2.))*(.002+.017*h);
 } else { u+=(M-.5)*(texture2D(T,u).a*.5-texture2D(T,u).r*.4)*.06*h; }
 float g=(1.-W)*h*step(.86,fract(sin(floor(u.y*38.)+floor(t*11.))*437.5))*.03;
 vec4 c=texture2D(T,u+vec2(g,0));
 if(W<.5){c.r=texture2D(T,u+vec2(g+.007*near+g*.4,0)).r;c.b=texture2D(T,u-vec2(.007*near-g*.6,0)).b;}
 vec3 b=vec3(0);for(int i=0;i<8;i++){float q=float(i)*.785;vec4 s=texture2D(T,u+vec2(cos(q),sin(q))*.014);b+=max(s.rgb*s.a-.68,0.);}
 c.rgb+=b*(W>.5?.34:.18)*(1.+.25*sin(t*1.7));
 vec2 e=smoothstep(vec2(0.),vec2(W>.5?.005:.09),u)*smoothstep(vec2(0.),vec2(W>.5?.005:.09),1.-u);
 float al=c.a*e.x*e.y;gl_FragColor=vec4(c.rgb*al,al);}`));
gl.linkProgram(pr); gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const U = (n: string) => gl.getUniformLocation(pr, n);
const [uS,uM,ut,uh,uW,uZ] = ['S','M','t','h','W','Z'].map(U);
const tex = arts.map(a => { const img = new Image(), o = { t: gl.createTexture()!, img, ok: false };
  img.onload = () => { gl.bindTexture(gl.TEXTURE_2D, o.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); o.ok = true; };
  img.src = url(a[0]); return o; });

const stages = [...document.querySelectorAll<HTMLElement>('.stage')].map(el => {
  const s = { el, i: +el.dataset.i!, c: el.querySelector('canvas')!, x: .5, y: .5, h: 0, on: false, see: false };
  const move = (e: PointerEvent) => { const b = el.getBoundingClientRect(); s.x = (e.clientX - b.left) / b.width; s.y = (e.clientY - b.top) / b.height; s.on = true; };
  el.onpointermove = move; el.onpointerdown = move; el.onpointerleave = el.onpointercancel = () => { s.on = false; };
  new IntersectionObserver(([e]) => { s.see = e.isIntersecting; }).observe(el);
  return s; });

function frame(now: number) {
  requestAnimationFrame(frame);
  if (!calm && now - last > 7000 && scrollY < innerHeight / 2 && !stages[at].on) go(at + 1);
  for (const s of stages) {
    const o = tex[s.i]; if (!s.see || !o.ok) continue;
    const dpr = Math.min(devicePixelRatio, 1.5), w = Math.round(s.el.clientWidth * dpr), h = Math.round(s.el.clientHeight * dpr);
    if (!w || !h) continue;
    if (s.c.width !== w || s.c.height !== h) { s.c.width = w; s.c.height = h; }
    if (gc.width !== w || gc.height !== h) { gc.width = w; gc.height = h; gl.viewport(0, 0, w, h); }
    s.h += ((s.on ? 1 : 0) - s.h) * .07;
    const ia = o.img.width / o.img.height, ca = w / h, world = arts[s.i][3];
    const sx = ca > ia ? ca / ia : 1, sy = ca > ia ? 1 : ia / ca;
    gl.bindTexture(gl.TEXTURE_2D, o.t);
    gl.uniform2f(uS, sx, sy); gl.uniform2f(uM, (s.x - .5) * sx + .5, (s.y - .5) * sy + .5);
    gl.uniform1f(ut, calm ? 0 : now / 1000); gl.uniform1f(uh, calm ? 0 : s.h); gl.uniform1f(uW, world);
    gl.uniform1f(uZ, (world ? .88 : 1) + s.h * .09 + (calm ? 0 : Math.sin(now / 4000 + s.i) * .015));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const x = s.c.getContext('2d')!; x.clearRect(0, 0, w, h); x.drawImage(gc, 0, 0);
  }
}
requestAnimationFrame(frame);
addEventListener('scroll', () => { const o = $('#orbit').getBoundingClientRect(); $('#ring').style.setProperty('--spin', `${(o.top / innerHeight) * 140}deg`); }, { passive: true });
