import { items, creators, type Item, type Kind } from './data';
import { Viewer, shot as art } from './world';
import './app.css';

const app = document.getElementById('app')!, view = document.getElementById('view') as HTMLDialogElement;
const K = (n: number) => n > 999 ? (n / 1000).toFixed(1) + 'k' : String(n);
const card = (i: Item, cls = '') => `<button class="card ${cls}" data-id="${i.id}"><span class="art"><img src="${art(i)}" alt=""></span><span><b>${i.title}</b><small>${i.by}</small><em>${i.text}</em><small>♥ ${K(i.likes)} in ${i.tag}</small></span></button>`;
const of = (k: Kind) => items.filter(i => i.kind === k);
const section = (id: string, title: string, note: string, cls: string, html: string, href = '') => `<section id="${id}"><header><div><h2>${title}</h2><small>${note}</small></div>${href ? `<a href="${href}">See all</a>` : ''}</header><div class="${cls}">${html}</div></section>`;
const feature = (i: Item) => `<div class="stage"><div class="live"></div><span><h1>${i.title}</h1><p>${i.text}</p><small>${i.kind} by ${i.by}. Drag to turn it.</small><button class="open" data-id="${i.id}">Open in 3D</button></span></div>`;

const big = new Viewer(), mini = new Viewer(), full = new Viewer();
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let cur = 0;
const stage = (i: Item) => { document.getElementById('feat')!.innerHTML = feature(i); big.show(i); document.querySelector('.live')!.append(big.cv); };
function open(id: number) {
  cur = (id + items.length) % items.length; const i = items[cur];
  view.innerHTML = `<div class="live"></div><div class="info"><h2>${i.title}</h2><p>${i.text}</p><p>${i.kind} by ${i.by}. ${i.tag}. ♥ ${K(i.likes)}</p><small>Drag to rotate, scroll to zoom.</small><div><button data-step="-1">Previous</button><button data-step="1">Next</button><button data-wire>Wireframe</button><button data-close>Close</button></div></div>`;
  full.zoom = 1; full.show(i); view.querySelector('.live')!.append(full.cv); if (!view.open) view.showModal();
}
view.addEventListener('wheel', e => { e.preventDefault(); full.zoom = Math.max(.5, Math.min(2.5, full.zoom - e.deltaY * .001)); }, { passive: false });

const tile = (i: Item) => `<button class="tile" data-id="${i.id}"><img src="${art(i)}" alt=""><span>${i.title}</span></button>`;
function home() {
  const top = [...items].sort((a, b) => b.likes - a.likes), fresh = [...items].sort((a, b) => a.days - b.days);
  const grid = (k: Kind, cls = '') => of(k).map(i => card(i, cls)).join('');
  const wall = (l: Item[]) => `<div class="run">${[...l, ...l].map(tile).join('')}</div>`;
  app.innerHTML = `<div class="hero" id="top"><div id="feat"></div><div class="picks">${items.slice(0, 4).map((i, n) => `<button data-pick="${i.id}" aria-pressed="${!n}"><img src="${art(i)}" alt=""><span>${i.title}</span></button>`).join('')}</div></div>`
    + `<section id="s-about" class="about"><h2>A digital universe you can enter, shape and share.</h2><p>Mecoverse is a home for 3D work: discover worlds, spaces, games and models, turn them in your browser, and follow the people who make them.</p>
      <div class="pillars"><button data-jump="s-worlds"><b>Explore</b><span>Browse live 3D scenes by type, category and popularity.</span><small>Open now with sample creations</small></button><button data-jump="s-templates"><b>Create</b><span>Start from a template and build in Mecoverse Studio.</span><small>Studio is in development</small></button><button data-jump="s-creators"><b>Connect</b><span>Portfolios, messages, lobbies and meeting spaces.</span><small>Planned</small></button></div>
      <dl>${(['World', 'Space', 'Game', 'Model'] as Kind[]).map(k => `<div><dt>${of(k).length}</dt><dd>${k}s to explore</dd></div>`).join('')}</dl></section>`
    + section('s-new', 'What’s new', 'Fresh from creators', 'rail', fresh.slice(0, 7).map(i => card(i)).join(''))
    + section('s-trending', 'Trending now', 'Most liked across Mecoverse', 'chart', top.slice(0, 6).map((i, n) => `<button data-id="${i.id}"><i>${n + 1}</i><img src="${art(i)}" alt=""><b>${i.title}</b><small>${i.kind} by ${i.by}</small><small>♥ ${K(i.likes)}</small></button>`).join(''))
    + section('s-worlds', 'Worlds', 'Places to wander', 'mosaic', grid('World', 'over'), '#/browse/World')
    + section('s-spaces', 'Spaces', 'Rooms made for gathering', 'wide', grid('Space', 'over'), '#/browse/Space')
    + section('s-games', 'Popular games', 'Previews of community games', 'rail big', grid('Game'), '#/browse/Game')
    + section('s-models', '3D models', 'Hover to turn, open to inspect', 'shelf', grid('Model'), '#/browse/Model')
    + section('s-creators', 'Creator spotlight', 'The people behind the work', 'people', creators.map(c => `<a href="#/browse/All?q=${encodeURIComponent(c.name)}"><img src="${art(items.find(i => i.by === c.name)!)}" alt=""><b>${c.name}</b><small>${c.craft}</small><p>${c.bio}</p></a>`).join(''))
    + section('s-community', 'Community creations', 'A living wall of recent work', 'wall', wall(items.slice(0, 6)) + wall(items.slice(6)))
    + section('s-updated', 'Recently updated', 'Projects still evolving', 'log', fresh.slice(0, 5).map((i, n) => `<button data-id="${i.id}"><img src="${art(i)}" alt=""><b>${i.title}</b><span>${['New lighting pass', 'Added a second area', 'Performance tuning', 'Reworked materials', 'Fresh camera angles'][n]}</span><small>${i.days} days ago</small></button>`).join(''))
    + section('s-templates', 'Popular templates', 'Starting points for your own scene', 'wide', [['Floating island', 0], ['Gallery hall', 9], ['Race circuit', 2], ['Character study', 3], ['Dome lounge', 5], ['Arena', 6]].map(([t, n]) => `<button class="tile big" data-id="${n}"><img src="${art(items[+n])}" alt=""><span>${t}<small>Preview in 3D</small></span></button>`).join(''))
    + `<footer><b>Mecoverse</b><p>Enter. Create. Belong.</p><button data-jump="top">Back to top</button></footer>`;
  stage(items[0]);
}

const find = document.getElementById('find') as HTMLDialogElement, term = find.querySelector('input')!, hits = find.querySelector('div')!;
const search = () => { const q = term.value.toLowerCase(); hits.innerHTML = items.filter(i => `${i.title} ${i.by} ${i.kind} ${i.tag}`.toLowerCase().includes(q)).slice(0, 6).map(i => `<button data-id="${i.id}"><img src="${art(i)}" alt=""><b>${i.title}</b><small>${i.kind} by ${i.by}</small></button>`).join('') || '<p>No matches. Try another word.</p>'; };
const openFind = () => { if (find.open || view.open) return; term.value = ''; search(); find.showModal(); };
term.oninput = search;
find.onclick = e => { if (e.target === find) find.close(); };
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openFind(); } });
let pending = '';
const jump = (id: string) => { const el = document.getElementById(id); if (el) scrollTo({ top: id === 'top' ? 0 : el.offsetTop - 84, behavior: still ? 'auto' : 'smooth' }); };
const mark = (id: string) => document.querySelectorAll<HTMLElement>('.top nav button').forEach(b => { const on = b.dataset.jump === id; b.toggleAttribute('data-on', on); if (on) b.parentElement!.scrollTo({ left: b.offsetLeft - b.parentElement!.clientWidth / 2, behavior: 'smooth' }); });
const spy = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) mark(e.target.id); }), { rootMargin: '-40% 0px -55% 0px' });

function browse(kind: string, q: string) {
  app.innerHTML = `<div class="tools"><h1>${kind === 'All' ? 'Everything' : kind === 'Model' ? '3D models' : kind + 's'}</h1><input id="q" type="search" placeholder="Search titles or creators" aria-label="Search"><select id="tag" aria-label="Category">${['All categories', ...new Set(items.map(i => i.tag))].map(t => `<option>${t}</option>`).join('')}</select><select id="sort" aria-label="Sort"><option value="likes">Most liked</option><option value="days">Newest</option><option value="title">A to Z</option></select></div><div class="grid" id="res"></div>`;
  const $ = (id: string) => document.getElementById(id) as HTMLInputElement;
  $('q').value = q;
  const run = () => {
    const s = $('q').value.toLowerCase(), t = $('tag').value, by = $('sort').value;
    const list = items.filter(i => (kind === 'All' || i.kind === kind) && (t === 'All categories' || i.tag === t) && `${i.title} ${i.by}`.toLowerCase().includes(s))
      .sort((a, b) => by === 'title' ? a.title.localeCompare(b.title) : by === 'days' ? a.days - b.days : b.likes - a.likes);
    $('res').innerHTML = list.map(i => card(i)).join('') || '<p>No matches. Try another word or category.</p>';
  };
  app.querySelector('.tools')!.addEventListener('input', run); run();
}

const seen = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .08 });
function render() {
  const [path, query] = location.hash.slice(2).split('?'), [page, arg] = path.split('/');
  if (page === 'browse') browse(arg || 'All', new URLSearchParams(query).get('q') ?? '');
  else if (page === 'creator') app.innerHTML = '<div class="soon"><h1>Creator</h1><p>Profiles and your dashboard are the next build stage.</p><a href="#/">Back to Explore</a></div>';
  else home();
  spy.disconnect(); mark(''); app.querySelectorAll('.hero,section[id]').forEach(x => spy.observe(x));
  app.querySelectorAll('section,.grid').forEach(x => seen.observe(x));
  scrollTo(0, 0);
  if (page === 'new') pending = 's-new';
  if (pending) { jump(pending); pending = ''; }
}
let warp = 40, timer = 0;
function route() {
  view.close(); warp = 45;
  const [page, arg] = location.hash.slice(2).split('?')[0].split('/');
  document.getElementById('title')!.textContent = page === 'browse' ? (arg === 'All' ? 'Everything' : arg + 's') : page === 'creator' ? 'Creator' : 'Explore';
  document.body.classList.remove('warp'); void document.body.offsetWidth; document.body.classList.add('warp');
  clearTimeout(timer); timer = window.setTimeout(render, still || !app.innerHTML ? 0 : 420);
}
document.addEventListener('click', e => {
  const el = (e.target as Element).closest<HTMLElement>('[data-id],[data-pick],[data-close],[data-step],[data-wire],[data-jump],[data-find]'); if (!el) return;
  const d = el.dataset;
  if (d.pick) { stage(items[+d.pick]); document.querySelectorAll('[data-pick]').forEach(b => b.setAttribute('aria-pressed', String(b === el))); }
  else if (d.id) { find.close(); open(+d.id); }
  else if (d.find !== undefined) openFind();
  else if (d.step) open(cur + +d.step);
  else if (d.wire !== undefined) full.wire = !full.wire;
  else if (d.jump) { if (document.getElementById(d.jump)) jump(d.jump); else { pending = d.jump; location.hash = '#/'; } }
  else view.close();
});
let hot: HTMLElement | null = null;
const calm = (c: HTMLElement) => { c.removeAttribute('style'); mini.cv.remove(); };
document.addEventListener('pointermove', e => {
  document.body.style.setProperty('--mx', e.clientX + 'px'); document.body.style.setProperty('--my', e.clientY + 'px');
  const c = (e.target as Element).closest<HTMLElement>('.card');
  if (c !== hot) { if (hot) calm(hot); hot = c; if (c) { mini.show(items[+c.dataset.id!]); c.querySelector('.art')!.append(mini.cv); } }
  if (c && !still) { const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
    c.style.transform = `perspective(800px) rotateX(${-y * 12}deg) rotateY(${x * 14}deg) translateZ(20px)`; mini.yaw = .6 + x * 3; mini.pitch = .35 + y; }
});
const sky = document.getElementById('sky') as HTMLCanvasElement, x = sky.getContext('2d')!;
const stars = Array.from({ length: 420 }, () => [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random()]);
let sy = 0;
function loop(now: number) {
  const w = sky.width = innerWidth, h = sky.height = innerHeight, v = still ? 0 : warp + Math.min(20, Math.abs(scrollY - sy) * .4) + .5;
  sy = scrollY; warp *= .95;
  stars.forEach((s, i) => { s[2] -= v * .0006; if (s[2] <= .02) s[2] = 1;
    const at = (z: number) => [w / 2 + s[0] / z * w * .28, h / 2 + s[1] / z * h * .28], a = at(s[2]), b = at(s[2] + v * .004 + .003);
    x.strokeStyle = ['#ffa6f6', '#8d86ff', '#4350e8', '#fff'][i % 4]; x.globalAlpha = 1 - s[2]; x.lineWidth = (1 - s[2]) * 2.2; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); });
  for (const p of [big, mini, full]) { if (!p.cv.isConnected || (p !== full && view.open)) continue;
    const r = p.cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > h) continue;
    if (!p.drag && !still && p !== mini) p.yaw += .004; p.render(now); }
  requestAnimationFrame(loop);
}
addEventListener('hashchange', route); route(); requestAnimationFrame(loop);
