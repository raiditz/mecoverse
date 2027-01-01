import { items, creators, type Item, type Kind } from './data';
import { art } from './art';
import './app.css';

const app = document.getElementById('app')!, view = document.getElementById('view') as HTMLDialogElement;
const K = (n: number) => n > 999 ? (n / 1000).toFixed(1) + 'k' : String(n);
const card = (i: Item, cls = '') => `<button class="card ${cls}" data-id="${i.id}"><img src="${art(i)}" alt="" loading="lazy"><span><b>${i.title}</b><small>${i.by}</small><em>${i.text}</em><small>♥ ${K(i.likes)} in ${i.tag}</small></span></button>`;
const of = (k: Kind) => items.filter(i => i.kind === k);
const section = (title: string, cls: string, html: string, href = '') => `<section><header><h2>${title}</h2>${href ? `<a href="${href}">See all</a>` : ''}</header><div class="${cls}">${html}</div></section>`;
const feature = (i: Item) => `<button class="stage" data-id="${i.id}"><img src="${art(i)}" alt=""><span><h1>${i.title}</h1><p>${i.text}</p><small>${i.kind} by ${i.by}</small></span></button>`;

function home() {
  const top = [...items].sort((a, b) => b.likes - a.likes), fresh = [...items].sort((a, b) => a.days - b.days);
  app.innerHTML = `<div class="hero"><div id="feat">${feature(items[0])}</div><div class="picks">${items.slice(0, 4).map((i, n) => `<button data-pick="${i.id}" aria-pressed="${!n}"><img src="${art(i)}" alt=""><span>${i.title}</span></button>`).join('')}</div></div>`
    + section('What’s new', 'rail', fresh.slice(0, 7).map(i => card(i)).join(''))
    + section('Trending now', 'chart', top.slice(0, 6).map((i, n) => `<button data-id="${i.id}"><i>${n + 1}</i><img src="${art(i)}" alt=""><b>${i.title}</b><small>${i.kind} by ${i.by}</small><small>♥ ${K(i.likes)}</small></button>`).join(''))
    + section('Worlds', 'mosaic', of('World').map(i => card(i, 'over')).join(''), '#/browse/World')
    + section('Spaces', 'wide', of('Space').map(i => card(i, 'over')).join(''), '#/browse/Space')
    + section('Popular games', 'rail big', of('Game').map(i => card(i)).join(''), '#/browse/Game')
    + section('3D models', 'shelf', of('Model').map(i => card(i)).join(''), '#/browse/Model')
    + section('Creator spotlight', 'people', creators.map(c => `<a href="#/browse/All?q=${encodeURIComponent(c.name)}"><img src="${art(items.find(i => i.by === c.name)!)}" alt=""><b>${c.name}</b><small>${c.craft}</small><p>${c.bio}</p></a>`).join(''));
}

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

function route() {
  const [path, query] = location.hash.slice(2).split('?'), [page, arg] = path.split('/');
  view.close();
  if (page === 'browse') browse(arg || 'All', new URLSearchParams(query).get('q') ?? '');
  else if (page === 'creator') app.innerHTML = '<div class="soon"><h1>Creator</h1><p>Profiles and your dashboard are the next build stage.</p><a href="#/">Back to Explore</a></div>';
  else home();
  document.querySelectorAll('aside nav a').forEach(a => a.toggleAttribute('data-on', a.getAttribute('href') === '#/' + path));
  scrollTo(0, 0);
}
document.addEventListener('click', e => {
  const el = (e.target as Element).closest<HTMLElement>('[data-id],[data-pick],[data-close]'); if (!el) return;
  if (el.dataset.pick) { document.getElementById('feat')!.innerHTML = feature(items[+el.dataset.pick]); document.querySelectorAll('[data-pick]').forEach(b => b.setAttribute('aria-pressed', String(b === el))); }
  else if (el.dataset.id) { const i = items[+el.dataset.id]; view.innerHTML = `<img src="${art(i)}" alt=""><div><h2>${i.title}</h2><p>${i.text}</p><p>${i.kind} by ${i.by}. ${i.tag}. Published ${i.days} days ago.</p><button data-close>Close</button></div>`; view.showModal(); }
  else view.close();
});
addEventListener('hashchange', route); route();
