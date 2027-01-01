import * as THREE from 'three';
import type { Item } from './data';
type Model = THREE.Group & { tick?: (t: number) => void };
type V = [number, number, number];
const col = (h: string) => new THREE.Color(h).convertSRGBToLinear();
function build(it: Item): Model {
  let s = it.id * 97 + 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const g = new THREE.Group() as Model, moves: ((t: number) => void)[] = [];
  const add = (geo: THREE.BufferGeometry, c: string, p: V = [0, 0, 0], o: THREE.MeshStandardMaterialParameters = {}, parent: THREE.Object3D = g) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col(c), roughness: .7, flatShading: true, envMapIntensity: .55, ...o }));
    m.position.set(...p); parent.add(m); return m; };
  const glow = (c: string) => ({ emissive: col(c), emissiveIntensity: 1.1 });
  const box = (a: number, b: number, c: number) => new THREE.BoxGeometry(a, b, c), cyl = (a: number, b: number, h: number, n = 12) => new THREE.CylinderGeometry(a, b, h, n),
    cone = (a: number, h: number, n = 8) => new THREE.ConeGeometry(a, h, n), ball = (a: number, n = 12) => new THREE.SphereGeometry(a, n, n), rock = (a: number) => new THREE.IcosahedronGeometry(a, 0),
    ring = (a: number, b: number, arc = 6.283) => new THREE.TorusGeometry(a, b, 10, 48, arc);
  const rough = (geo: THREE.BufferGeometry, k: number) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = (a: number) => (Math.abs(Math.sin(x * 12.9 + y * 78.2 + z * 37.7 + a) * 43758) % 1 - .5) * k; p.setXYZ(i, x + n(1), y + n(2) * .4, z + n(3)); } geo.computeVertexNormals(); return geo; };
  const pick = (a: string[]) => a[Math.floor(r() * a.length)];
  const island = (R: number, top: string, p: V = [0, 0, 0]) => {
    add(rough(cyl(R, R * .93, .22, 22), .14), top, p);
    add(rough(cyl(R * .93, R * .72, .4, 18), .22), '#a8714a', [p[0], p[1] - .3, p[2]]);
    add(rough(new THREE.CylinderGeometry(R * .74, R * .08, R * .95, 14, 5), R * .2), '#6b5a55', [p[0], p[1] - .5 - R * .47, p[2]]);
    for (let i = 0; i < R * 14; i++) { const a = r() * 6.28; add(rock(.07 + r() * .14), pick(['#8c7b70', '#6f625d', '#a9967f']), [p[0] + Math.cos(a) * R * (.7 + r() * .22), p[1] - .25 - r() * .6, p[2] + Math.sin(a) * R * (.7 + r() * .22)]); } };
  const tree = (x: number, y: number, z: number, leaf: string[], pine = r() > .5) => { const h = .3 + r() * .25; add(cyl(.035, .06, h, 6), '#6e432b', [x, y + h / 2, z]); const c = pick(leaf);
    if (pine) for (let i = 0; i < 3; i++) add(cone(.23 - i * .055, .3), c, [x, y + h + i * .15, z]);
    else for (let i = 0; i < 3; i++) add(rock(.17 + r() * .07), c, [x + (r() - .5) * .22, y + h + .08 + r() * .14, z + (r() - .5) * .22]); };
  const scatter = (n: number, R: number, y: number, leaf: string[]) => { for (let i = 0; i < n; i++) { const a = r() * 6.28, d = R * (.62 + r() * .3); tree(Math.cos(a) * d, y, Math.sin(a) * d, leaf); }
    for (let i = 0; i < n * 4; i++) { const a = r() * 6.28, d = r() * R * .92; add(rock(.03 + r() * .035), pick([...leaf, '#ff7aa8', '#ffd54a', '#ffffff']), [Math.cos(a) * d, y + .03, Math.sin(a) * d]); } };
  const house = (x: number, y: number, z: number, roof: string, rot = r() * 6) => { const h = new THREE.Group(); h.position.set(x, y, z); h.rotation.y = rot; g.add(h);
    add(box(.5, .38, .4), '#f1dcb8', [0, .19, 0], {}, h); add(cone(.43, .32, 4), roof, [0, .54, 0], {}, h).rotation.y = .785; add(box(.07, .22, .07), '#8a5a44', [.15, .6, 0], {}, h);
    for (const wx of [-.13, .13]) add(box(.09, .11, .02), '#ffd27a', [wx, .22, .205], glow('#ffaa33'), h); };
  const water = (R: number, p: V) => add(cyl(R, R, .05, 28), '#27b5d8', p, { roughness: .05, metalness: .25, envMapIntensity: 1.6, transparent: true, opacity: .9 });
  const fall = (x: number, y: number, z: number, h: number) => { add(box(.34, h, .07), '#5fd3ee', [x, y - h / 2, z], { roughness: .1, transparent: true, opacity: .72 });
    for (let i = 0; i < 16; i++) { const m = add(ball(.04, 6), '#ffffff', [x, y, z]), o = r(); moves.push(t => { const f = (t * .6 + o) % 1; m.position.set(x + Math.sin(i * 7) * .16, y - f * h, z + .05); m.scale.setScalar(.5 + f); }); } };
  const stairs = (x: number, y: number, z: number, n: number, c = '#d8cbb5') => { for (let i = 0; i < n; i++) add(box(.34, .07, .15), c, [x, y + i * .07, z - i * .13]); };
  const cloud = (a: number, y: number) => { const c = new THREE.Group(); g.add(c); for (let i = 0; i < 4; i++) add(ball(.17 - Math.abs(i - 1.5) * .04), '#ffffff', [i * .18 - .27, r() * .06, 0], { roughness: 1, flatShading: false }, c);
    moves.push(t => c.position.set(Math.cos(a + t * .12) * 2.7, y, Math.sin(a + t * .12) * 2.7)); };
  const portal = (x: number, y: number, z: number) => { add(ring(.42, .09), '#c9b89a', [x, y, z]); const d = add(new THREE.CircleGeometry(.4, 7), '#54e6ff', [x, y, z], { ...glow('#19b8e8'), side: THREE.DoubleSide }); moves.push(t => { d.rotation.z = t; }); };
  const person = (c: string, parent: THREE.Object3D = g) => { const p = new THREE.Group(); parent.add(p); add(cone(.09, .22), c, [0, .11, 0], {}, p); add(ball(.065), '#f0b48a', [0, .27, 0], {}, p); return p; };
  const green = ['#3f9e4d', '#6abf45', '#2f7d5b'], autumn = ['#e8722c', '#d8452f', '#f2b23a', '#4f9b45'];

  switch (it.id) {
    case 0: island(2, '#7cb84a'); island(.6, '#8cc653', [-2.3, .5, -.6]); scatter(24, 2, .11, autumn); tree(-2.3, .61, -.6, autumn);
      portal(0, .65, -1.1); stairs(0, .15, -.4, 5); water(.55, [.7, .13, .6]); fall(.75, .14, 1.98, 1.6); add(box(.3, .02, 1.3), '#4fc9e6', [.75, .14, 1.35]);
      for (const x of [-.9, -.5]) add(cyl(.07, .09, .7, 8), '#d8cbb5', [x, .45, .5]); add(box(.62, .11, .2), '#d8cbb5', [-.7, .85, .5]); cloud(0, 1.2); cloud(3, -.4); break;
    case 4: island(2.1, '#e7c27a'); water(1.45, [.15, .14, .35]); house(-1.2, .1, -.8, '#d9483b'); house(-.4, .1, -1.35, '#2f6fb5'); house(1.3, .1, -.9, '#e8892f'); scatter(12, 2.1, .11, green); fall(0, .1, 2.08, 1.4);
      for (let i = 0; i < 6; i++) add(cyl(.22 - i * .018, .23 - i * .018, .22, 14), i % 2 ? '#d9483b' : '#fff4e6', [.9, .3 + i * .22, .2]); add(ball(.13), '#fff0a8', [.9, 1.65, .2], glow('#ffcc44')); add(cone(.2, .2), '#33475b', [.9, 1.85, .2]);
      for (let i = 0; i < 3; i++) { const b = new THREE.Group(); g.add(b); add(box(.34, .09, .15), '#9a5b34', [0, 0, 0], {}, b); add(cone(.12, .3, 3), '#ffffff', [0, .2, 0], {}, b); moves.push(t => { const a = t * .25 + i * 2.1; b.position.set(.15 + Math.cos(a) * .8, .21, .35 + Math.sin(a) * .8); b.rotation.y = -a - 1.57; }); } cloud(1, 1.5); break;
    case 8: island(2, '#4d6b57'); water(.9, [0, .13, .8]);
      for (const [x, z, n] of [[-.9, -.6, 3], [.15, -1.2, 4], [1.1, -.4, 2]]) for (let i = 0; i < n; i++) { const w = .66 - i * .11, y = .3 + i * .42; add(box(w * .7, .27, w * .7), '#efe0c4', [x, y, z]); add(cone(w * .72, .18, 4), '#2d3b4f', [x, y + .22, z]).rotation.y = .785; add(box(w * .3, .08, .02), '#ffc45e', [x, y, z + w * .36], glow('#ff9a22')); }
      house(-1.3, .1, .6, '#7a3b30'); house(1.3, .1, .7, '#2d3b4f'); scatter(16, 2, .11, ['#c93c32', '#e2632f', '#a82c3a']); add(box(.25, .04, 1.4), '#8a5a3c', [0, .2, .8]); fall(-.5, .1, 1.95, 1.3); break;
    case 1: island(1.9, '#d9c7a3'); for (let i = 0; i < 40; i++) { const a = i * .4; add(box(.7, .07, .26), i % 2 ? '#f4e6cc' : '#e3a85c', [Math.cos(a) * .62, .18 + i * .055, Math.sin(a) * .62]).rotation.y = -a; }
      add(cyl(.2, .26, 2.4, 10), '#2e8f8a', [0, 1.3, 0]); portal(0, 2.9, 0); for (let i = 0; i < 14; i++) { const a = i * .45, c = pick(['#37e0c8', '#ff8a5c', '#ffd34d']); add(new THREE.OctahedronGeometry(.1 + r() * .1), c, [Math.cos(a) * 1.5, .35, Math.sin(a) * 1.5], glow(c)).scale.y = 2.2; } scatter(8, 1.9, .11, green); break;
    case 5: island(2, '#f2eee8'); for (let i = 0; i < 14; i++) add(box(.34, .03, .24), '#2fd0d8', [Math.sin(i * .6) * .35, .13, -1.5 + i * .23], { roughness: .05, envMapIntensity: 1.6 });
      for (const x of [-1, 1]) { add(ring(.5, .17, 3.6), '#ff6f7d', [x * .95, .3, 0], { roughness: .9, flatShading: false }).rotation.set(1.57, 0, x > 0 ? -1.8 : 1.34); }
      scatter(20, 1.95, .11, ['#2f9a57', '#58b84a', '#1f7a62']); for (let i = 0; i < 8; i++) add(ring(1.85, .022, Math.PI), '#c7d0d8', [0, .11, 0], { metalness: .8, roughness: .25 }).rotation.y = i * .393;
      add(new THREE.SphereGeometry(1.84, 32, 16, 0, 6.283, 0, 1.571), '#cfefff', [0, .11, 0], { transparent: true, opacity: .16, roughness: 0, envMapIntensity: 2, depthWrite: false }); break;
    case 9: add(box(3.4, .18, 3.4), '#e8dcc8'); add(box(3.4, 2.2, .18), '#a83236', [0, 1.1, -1.7]); add(box(.18, 2.2, 3.4), '#b8403c', [-1.7, 1.1, 0]);
      for (let i = 0; i < 3; i++) { const z = -1 + i; add(ring(.38, .07, Math.PI), '#f3e7d0', [-1.57, 1.25, z]).rotation.y = 1.57; for (const dz of [-.38, .38]) add(cyl(.07, .08, 1.15), '#f3e7d0', [-1.57, .66, z + dz]); }
      for (let i = 0; i < 3; i++) { const x = -.8 + i; add(box(.7, .9, .06), '#d9a83c', [x, 1.25, -1.57], { metalness: .9, roughness: .3 }); add(box(.56, .76, .07), pick(['#2a7fb8', '#3f9e6d', '#e8892f']), [x, 1.25, -1.55]); }
      add(cyl(.3, .36, .55), '#f3e7d0', [-.4, .36, .1]); add(new THREE.TorusKnotGeometry(.25, .08, 80, 10), '#f0b43c', [-.4, 1, .1], { metalness: 1, roughness: .18, flatShading: false });
      add(cyl(.12, .28, .6), '#2f9ec4', [.9, .4, .5], { roughness: .15, flatShading: false }); for (let i = 0; i < 4; i++) add(ring(.33, .018), '#dfe4ea', [.5, 1.3, .9], { metalness: 1, roughness: .15 }).rotation.set(i, i * .7, 0); person('#3552c4').position.set(.3, .1, .2); break;
    case 2: island(2.2, '#c9885a'); add(ring(1.5, .24), '#3d4457', [0, .14, 0]).rotation.x = 1.57; for (let i = 0; i < 24; i++) add(box(.12, .01, .025), '#fff3cf', [Math.cos(i * .262) * 1.5, .39, Math.sin(i * .262) * 1.5]).rotation.y = -i * .262 - 1.57;
      for (const [x, z, h] of [[0, 0, 1.8], [-.6, .35, 1.1], [.55, -.35, 1.2]]) { add(rough(cone(h * .5, h, 9), .14), '#8a6f8f', [x, .1 + h / 2, z]); add(cone(h * .17, h * .32, 9), '#ffffff', [x, .12 + h * .86, z]); } scatter(14, 2.2, .11, ['#f2a62c', '#e87a2c', '#f6c443']);
      for (let i = 0; i < 4; i++) { const car = new THREE.Group(), c = ['#ffb21a', '#ff5a36', '#19b8c9', '#f7f2e8'][i]; g.add(car); add(box(.44, .12, .24), c, [0, 0, 0], { roughness: .2, metalness: .4 }, car); add(box(.2, .1, .2), '#203049', [-.03, .11, 0], { roughness: .05, metalness: .6 }, car);
        for (const x of [-.14, .14]) for (const z of [-.13, .13]) add(cyl(.065, .065, .05), '#16161a', [x, -.06, z], {}, car).rotation.x = 1.57;
        moves.push(t => { const a = t * (.7 + i * .06) + i * 1.57; car.position.set(Math.cos(a) * 1.5, .5, Math.sin(a) * 1.5); car.rotation.y = -a - 1.57; }); } break;
    case 6: [[0, 0, 0, 1.1], [-1.8, .6, .4, .6], [1.7, 1, -.3, .65], [.4, 1.7, -1.4, .5], [-.9, 1.5, -.9, .4]].forEach(([x, y, z, R], i) => { island(R, ['#6fc04a', '#46b8a0', '#e9b44c'][i % 3], [x, y, z]); tree(x - R * .5, y + .11, z, green);
        const p = person(['#ff4f6d', '#ffb21a', '#2f7bff'][i % 3]); moves.push(t => p.position.set(x + R * .25, y + .12 + Math.abs(Math.sin(t * 1.6 + i)) * .55, z)); }); portal(0, .8, -.4); cloud(2, .2); break;
    case 10: for (const [x, z, h] of [[-1.1, -.4, 1.7], [0, -1.1, 2.6], [1.1, .1, 1.3], [-.1, .8, .7]]) { add(box(.62, h, .62), '#f3e4c8', [x, h / 2 - .8, z]); add(box(.76, .1, .76), '#e8b59a', [x, h - .75, z]); add(new THREE.SphereGeometry(.32, 10, 6, 0, 6.283, 0, 1.571), '#4fa98a', [x, h - .7, z]); add(cone(.05, .3), '#e0a83a', [x, h - .25, z], { metalness: .8 }); add(box(.12, .24, .02), '#ffdf8a', [x, h - 1.15, z + .32], glow('#ffb030')); }
      add(box(1.3, .11, .26), '#e07a62', [-.55, .5, -.7]).rotation.y = .6; add(box(1.4, .11, .26), '#e07a62', [.5, .45, -.5]).rotation.y = -.7; stairs(-.1, -.3, 1.6, 8, '#fff2da'); water(2, [0, -.8, 0]); { const p = person('#7a3fd0'); moves.push(t => p.position.set(-.1 + Math.sin(t * .6) * .18, -.05, .95)); } break;
    case 3: { const steel = { metalness: .75, roughness: .28, flatShading: false }; add(cyl(.95, 1.05, .18, 32), '#3a4250', [0, -1.6, 0], steel);
      for (const x of [-.24, .24]) { add(cyl(.11, .07, 1), '#d5dbe3', [x, -.95, 0], steel); add(ball(.13), '#ffd27a', [x, -.75, .06], glow('#ffaa22')); add(box(.2, .12, .34), '#1c7f86', [x, -1.47, .07], steel); add(cyl(.08, .06, .85), '#d5dbe3', [x * 2.3, -.05, 0], steel).rotation.z = x; add(ball(.16), '#f07a2a', [x * 2.1, .36, 0], steel); }
      add(cyl(.42, .22, .85, 10), '#1c9aa0', [0, .05, 0], steel); add(ball(.13), '#b8fff4', [0, .17, .34], glow('#35e8d0')); add(ball(.52, 24), '#f5a05a', [0, .95, 0], { flatShading: false });
      add(new THREE.SphereGeometry(.57, 24, 16, 0, 6.283, 0, 1.25), '#4a2d28', [0, .98, -.04]).rotation.x = -.35; for (const x of [-.18, .18]) { add(ball(.11), '#ffffff', [x, .93, .45]); add(ball(.05), '#15151c', [x, .92, .55]); }
      add(box(.05, 1.6, .02), '#eef6ff', [.86, -.45, .2], { metalness: 1, roughness: .08 }).rotation.z = -.28; const h = add(ring(1.15, .035), '#5fe0a0', [0, .2, -.35], glow('#1fc070')); moves.push(t => { h.rotation.z = t * .4; }); break; }
    case 7: { add(ball(.9, 28), '#efe4cc', [0, .15, 0], { flatShading: false }).scale.set(.95, 1.05, 1); add(rough(box(.9, .42, .75), .07), '#e6d8bc', [0, -.85, .2]);
      for (const x of [-.34, .34]) { add(ball(.23), '#241712', [x, .12, .75]); add(ball(.07), '#ff7a2a', [x, .12, .96], glow('#ff5500'));
        add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[x, .8, 0], [x * 3.2, 1.35, -.1], [x * 4, 2, .25], [x * 2.8, 2.3, .5]].map(p => new THREE.Vector3(...p))), 40, .13, 10), '#9c7a58', [0, 0, 0], { flatShading: false }); }
      for (let i = -3; i < 4; i++) add(box(.085, .19, .08), '#fffaf0', [i * .11, -.6, .68]); add(ring(.72, .055), '#e0a83a', [0, .55, 0], { metalness: 1, roughness: .22 }).rotation.x = 1.4; add(new THREE.OctahedronGeometry(.17), '#e0294a', [0, .72, .82], { roughness: .05, metalness: .5 }); break; }
    default: { const o = { roughness: .35, flatShading: false }; add(box(2.2, 1.9, 1.3), '#c9ced6', [0, 0, 0], { ...o, metalness: .6 }); add(box(2.24, 1.94, .34), '#ff7f2a', [0, 0, -.62], o); add(cyl(.38, .38, .36, 32), '#e4e8ee', [1.25, -.15, 0], { metalness: .95, roughness: .2 }).rotation.z = 1.57;
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 210; const x = cv.getContext('2d')!; x.fillStyle = '#10141c'; x.fillRect(0, 0, 256, 210); x.fillStyle = '#7ff3e0'; x.font = '700 88px monospace'; x.fillText('7:08', 24, 132);
      const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; add(new THREE.PlaneGeometry(1.8, 1.5), '#000000', [0, 0, .66], { emissive: col('#ffffff'), emissiveMap: tx, roughness: .1 }); for (const a of [-.7, .7]) add(cyl(.1, .07, .18), '#3a4250', [a, -1.04, 0]); }
  }
  g.traverse(o => { if (o instanceof THREE.Mesh) { o.castShadow = o.receiveShadow = !(o.material as THREE.Material).transparent; } });
  g.tick = t => moves.forEach(f => f(t)); g.tick(0); return g;
}
export class Viewer {
  cv = document.createElement('canvas'); yaw = .6; pitch = .45; zoom = 1; wire = false; drag = false;
  private R: THREE.WebGLRenderer; private S = new THREE.Scene(); private C = new THREE.PerspectiveCamera(32, 1, .1, 100); private m?: Model; private hold = new THREE.Group(); private born = 0;
  constructor(keep = false) {
    const R = this.R = new THREE.WebGLRenderer({ canvas: this.cv, antialias: true, alpha: true, preserveDrawingBuffer: keep }); R.setPixelRatio(keep ? 1 : Math.min(devicePixelRatio, 2));
    R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    const env = new THREE.Scene(), panel = (c: string, k: number, x: number, y: number, z: number, size: number) => { const m = new THREE.Mesh(new THREE.SphereGeometry(size, 16, 16), new THREE.MeshBasicMaterial({ color: col(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); env.add(m); };
    panel('#b9c0cc', 1, 0, 0, 0, 20); panel('#ffffff', 5, -8, 10, 6, 3); panel('#ffdcb0', 3, 10, 2, -4, 2.5); panel('#bfe0ff', 3, -10, 0, -6, 2.5);
    this.S.environment = new THREE.PMREMGenerator(R).fromScene(env, .04).texture;
    const sun = new THREE.DirectionalLight(col('#fff0d8'), 2.1), fill = new THREE.DirectionalLight(col('#cfe4ff'), .6); sun.position.set(-4, 7, 5); fill.position.set(6, 1, -3);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 4; Object.assign(sun.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: .5, far: 22 });
    this.S.add(this.hold, sun, fill, new THREE.HemisphereLight(col('#eaf2ff'), col('#5a4636'), .45));
    let px = 0, py = 0;
    this.cv.onpointerdown = e => { this.drag = true; px = e.clientX; py = e.clientY; this.cv.setPointerCapture(e.pointerId); };
    this.cv.onpointermove = e => { if (!this.drag) return; this.yaw -= (e.clientX - px) * .01; this.pitch = Math.max(-.4, Math.min(1.25, this.pitch + (e.clientY - py) * .008)); px = e.clientX; py = e.clientY; };
    this.cv.onpointerup = this.cv.onpointercancel = () => { this.drag = false; };
  }
  show(it: Item) {
    this.hold.traverse(o => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } }); this.hold.clear();
    this.m = build(it); const b = new THREE.Box3().setFromObject(this.m), size = b.getSize(new THREE.Vector3()), k = 4.7 / Math.max(size.x * .85, size.y * 1.15);
    this.m.position.copy(b.getCenter(new THREE.Vector3())).multiplyScalar(-k); this.m.scale.setScalar(k); this.hold.add(this.m); this.born = performance.now();
  }
  render(now: number, w = this.cv.clientWidth, h = this.cv.clientHeight) {
    if (!this.m || !w || !h) return;
    const size = this.R.getSize(new THREE.Vector2()); if (size.x !== w || size.y !== h) { this.R.setSize(w, h, false); this.C.aspect = w / h; this.C.updateProjectionMatrix(); }
    const enter = Math.pow(1 - Math.min(1, (now - this.born) / 700), 3), d = (10 / this.zoom) * Math.max(1, 1.1 / this.C.aspect) * (1 + enter * .15);
    this.C.position.set(Math.sin(this.yaw) * Math.cos(this.pitch) * d, Math.sin(this.pitch) * d, Math.cos(this.yaw) * Math.cos(this.pitch) * d); this.C.lookAt(0, 0, 0);
    this.m.tick?.(now / 1000); this.m.traverse(o => { if (o instanceof THREE.Mesh) (o.material as THREE.MeshStandardMaterial).wireframe = this.wire; });
    this.R.render(this.S, this.C);
  }
}
const shots = new Map<number, string>(); let cam: Viewer | undefined;
export function shot(it: Item) {
  let u = shots.get(it.id);
  if (!u) { cam ??= new Viewer(true); cam.show(it); cam.render(performance.now() + 2000, 640, 480); shots.set(it.id, u = cam.cv.toDataURL()); }
  return u;
}
