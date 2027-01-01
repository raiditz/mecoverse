import * as THREE from 'three';
import type { Item } from './data';
type Model = THREE.Group & { tick?: (t: number) => void };
function build(it: Item): Model {
  let s = it.id * 97 + 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const g = new THREE.Group() as Model, moves: ((t: number) => void)[] = [];
  const c = (h: number, l: number, sat = .6) => new THREE.Color().setHSL((it.id * .137 + .72 + h) % 1, sat, l);
  const add = (geo: THREE.BufferGeometry, col: THREE.Color, x = 0, y = 0, z = 0, glow = 0) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: .42, metalness: .3, flatShading: true, emissive: col, emissiveIntensity: glow }));
    m.position.set(x, y, z); g.add(m); return m; };
  const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d), cyl = (a: number, b: number, h: number, n = 10) => new THREE.CylinderGeometry(a, b, h, n),
    ball = (a: number, n = 20) => new THREE.SphereGeometry(a, n, n), ring = (a: number, b: number, arc = 6.283) => new THREE.TorusGeometry(a, b, 10, 64, arc);
  const white = new THREE.Color(0xe9e6ff), dark = new THREE.Color(0x0d0a18), pink = new THREE.Color(0xffa6f6);
  if (it.kind !== 'Model') {
    add(cyl(2.4, 2.2, .35, 11), c(.05, .3)); add(cyl(2.2, .15, 2, 9), c(0, .14), 0, -1.15);
    for (let i = 0; i < 9; i++) { const m = add(new THREE.DodecahedronGeometry(.08 + r() * .18), c(0, .35)), a = r() * 6.28, d = 2.8 + r(), y = r() * 2 - 1; moves.push(t => { m.position.set(Math.cos(a + t * .15) * d, y + Math.sin(t + i) * .15, Math.sin(a + t * .15) * d); m.rotation.x = t * .4; }); }
  }
  if (it.kind === 'World') {
    for (let i = 0; i < 44; i++) { const a = r() * 6.28, d = .8 + r() * 1.3, h = .25 + r() * .55, x = Math.cos(a) * d, z = Math.sin(a) * d; add(cyl(.03, .05, .25), dark, x, .25, z); add(new THREE.ConeGeometry(h * .35, h, 7), c(r() * .22 - .1, .42), x, .35 + h / 2, z); }
    for (let i = 0; i < 6; i++) { const a = i * 1.047; add(cyl(.09, .11, .9 + r() * .5), white, Math.cos(a) * .6, .6, Math.sin(a) * .6); }
    const h = add(ring(.7, .05), pink, 0, 1.6, 0, .9); moves.push(t => h.rotation.set(1.57 + Math.sin(t) * .25, t * .5, 0));
  } else if (it.kind === 'Space') {
    for (let i = 0; i < 5; i++) add(ring(2 - i * .22, .07, Math.PI), c(i * .05, .5), 0, .18, -1.4 + i * .65, .25);
    if (it.id === 1) for (let i = 0; i < 34; i++) { const a = i * .42; add(box(.8, .08, .28), c(i * .006, .55), Math.cos(a) * .6, .25 + i * .07, Math.sin(a) * .6, .35).rotation.y = -a; }
    else { for (const x of [-1.1, 1.1]) add(ring(.55, .2, Math.PI), pink, x, .35, .4).rotation.set(1.57, 0, x > 0 ? -1.57 : 1.57);
      const o = add(new THREE.IcosahedronGeometry(.45, 0), c(.1, .6), 0, 1.2, 0, .5); moves.push(t => { o.rotation.set(t * .4, t * .6, 0); o.position.y = 1.2 + Math.sin(t) * .12; }); }
  } else if (it.kind === 'Game') {
    add(ring(1.65, .25), dark, 0, .2).rotation.x = 1.57;
    for (let i = 0; i < 8; i++) { const a = i * .785; add(new THREE.ConeGeometry(.3, .6 + r(), 5), c(0, .38), Math.cos(a) * .7, .6, Math.sin(a) * .7); }
    for (let i = 0; i < 4; i++) { const car = new THREE.Group(), body = add(box(.55, .16, .3), c(i * .22, .6, .9), 0, 0, 0, .3), top = add(box(.25, .14, .24), white, -.04, .14); car.add(body, top);
      for (const x of [-.18, .18]) for (const z of [-.16, .16]) { const w = add(cyl(.08, .08, .06), dark, x, -.08, z); w.rotation.x = 1.57; car.add(w); }
      g.add(car); moves.push(t => { const a = i * 1.57 + t * (.8 + i * .07); car.position.set(Math.cos(a) * 1.65, .58, Math.sin(a) * 1.65); car.rotation.y = -a - 1.57; }); }
  } else if (it.id === 11) {
    add(box(2.2, 2, 1.4), white); add(box(2.24, 2.04, .3), new THREE.Color(0xff8a3c), 0, 0, -.7);
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 220; const x = cv.getContext('2d')!; x.fillStyle = '#07060d'; x.fillRect(0, 0, 256, 220); x.fillStyle = '#fff'; x.font = '700 86px monospace'; x.fillText('7:08', 24, 135);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) })); face.position.z = .71; g.add(face);
    add(cyl(.4, .4, .4, 32), white, 1.3).rotation.z = 1.57;
  } else {
    const skull = it.id === 7, head = add(ball(1, skull ? 12 : 32), skull ? white : dark); head.scale.set(.95, 1.15, 1);
    if (skull) { add(box(.9, .45, .8), white, 0, -1.15, .25); for (const x of [-.38, .38]) { add(ball(.25), dark, x, 0, .85); add(ball(.07), pink, x, 0, 1.08, 1);
        add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[x, .8, 0], [x * 3, 1.5, -.2], [x * 4, 2, .3]].map(p => new THREE.Vector3(...p))), 24, .14, 8), c(.05, .7)); }
      for (let i = -3; i < 4; i++) add(box(.09, .2, .09), white, i * .12, -.85, .68); }
    else { add(new THREE.SphereGeometry(1.03, 32, 32, .6, 1.95, .5, 1.9), white).scale.set(.95, 1.15, 1); add(ball(.09), pink, .3, .2, 1.05, 1); add(cyl(.4, .75, 1.3, 24), dark, 0, -1.5);
      for (const x of [-1, 1]) add(ring(.3, .08), c(0, .6), x * .95).rotation.y = 1.57; }
  }
  g.tick = t => moves.forEach(f => f(t)); g.tick(0); return g;
}
export class Viewer {
  cv = document.createElement('canvas'); yaw = .6; pitch = .35; zoom = 1; wire = false; drag = false;
  private R: THREE.WebGLRenderer; private S = new THREE.Scene(); private C = new THREE.PerspectiveCamera(32, 1, .1, 100); private m?: Model; private hold = new THREE.Group(); private born = 0;
  constructor(keep = false) {
    this.R = new THREE.WebGLRenderer({ canvas: this.cv, antialias: true, alpha: true, preserveDrawingBuffer: keep }); this.R.setPixelRatio(keep ? 1 : Math.min(devicePixelRatio, 2));
    this.S.add(this.hold, new THREE.HemisphereLight(0xbdb6ff, 0x100828, .8));
    for (const [col, x, y, z] of [[0xffffff, -3, 5, 6], [0xff6fe8, 6, 1, -2], [0x3348ff, -6, -1, -3]]) { const l = new THREE.DirectionalLight(col, .9); l.position.set(x, y, z); this.S.add(l); }
    let px = 0, py = 0;
    this.cv.onpointerdown = e => { this.drag = true; px = e.clientX; py = e.clientY; this.cv.setPointerCapture(e.pointerId); };
    this.cv.onpointermove = e => { if (!this.drag) return; this.yaw += (e.clientX - px) * .01; this.pitch = Math.max(-.6, Math.min(1.2, this.pitch + (e.clientY - py) * .008)); px = e.clientX; py = e.clientY; };
    this.cv.onpointerup = this.cv.onpointercancel = () => { this.drag = false; };
  }
  show(it: Item) {
    this.hold.traverse(o => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } }); this.hold.clear();
    this.m = build(it); const b = new THREE.Box3().setFromObject(this.m), size = b.getSize(new THREE.Vector3()), k = 4.6 / Math.max(size.x * .85, size.y * 1.15);
    this.m.position.copy(b.getCenter(new THREE.Vector3())).multiplyScalar(-k); this.m.scale.setScalar(k); this.hold.add(this.m); this.born = performance.now();
  }
  render(now: number, w = this.cv.clientWidth, h = this.cv.clientHeight) {
    if (!this.m || !w || !h) return;
    const size = this.R.getSize(new THREE.Vector2()); if (size.x !== w || size.y !== h) { this.R.setSize(w, h, false); this.C.aspect = w / h; this.C.updateProjectionMatrix(); }
    const enter = Math.pow(1 - Math.min(1, (now - this.born) / 1100), 3), d = (10 / this.zoom) * Math.max(1, 1.1 / this.C.aspect) * (1 + enter);
    const yaw = this.yaw - enter * 2.5;
    this.C.position.set(Math.sin(yaw) * Math.cos(this.pitch) * d, Math.sin(this.pitch) * d, Math.cos(yaw) * Math.cos(this.pitch) * d); this.C.lookAt(0, 0, 0);
    this.m.tick?.(now / 1000); this.m.traverse(o => { if (o instanceof THREE.Mesh && 'wireframe' in o.material) (o.material as THREE.MeshStandardMaterial).wireframe = this.wire; });
    this.R.render(this.S, this.C);
  }
}
const shots = new Map<number, string>(); let cam: Viewer | undefined;
export function shot(it: Item) {
  let u = shots.get(it.id);
  if (!u) { cam ??= new Viewer(true); cam.show(it); cam.render(performance.now() + 2000, 640, 480); shots.set(it.id, u = cam.cv.toDataURL()); }
  return u;
}
