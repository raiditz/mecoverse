import type { Item } from './data';
const cache = new Map<number, string>();
/** Generated placeholder artwork; set Item.img to use a real render. */
export function art(it: Item): string {
  if (it.img) return it.img;
  const hit = cache.get(it.id); if (hit) return hit;
  let s = it.id * 97 + 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const c = document.createElement('canvas'), W = c.width = 800, H = c.height = 560, x = c.getContext('2d')!;
  const hue = [22, 265, 200, 320, 190, 150, 285, 35, 250, 350, 45, 220][it.id % 12];
  const hsl = (h: number, l: number, a = 1) => `hsla(${h},62%,${l}%,${a})`;
  const fill = (a: string, b: string) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  const poly = (p: number[][], f: string | CanvasGradient) => { x.beginPath(); p.forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); x.fillStyle = f; x.fill(); };
  const glow = (a: number, b: number, R: number, col: string) => { const g = x.createRadialGradient(a, b, 0, a, b, R); g.addColorStop(0, col); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0, 0, W, H); };
  x.fillStyle = it.kind === 'Model' ? fill('#201c2e', '#07060c') : fill(hsl(hue + 40, 14), hsl(hue, 62)); x.fillRect(0, 0, W, H);
  glow(W * (.25 + r() * .5), H * .36, 340, hsl(hue + 20, 78, .8));
  if (it.kind === 'Model') {
    const cx = 400, cy = 270, n = 11, p = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, d = 130 + r() * 80; return [cx + Math.cos(a) * d * .85, cy + Math.sin(a) * d]; });
    p.forEach((a, i) => { const b = p[(i + 1) % n], m = [cx + (a[0] + b[0] - 800) * .18 - 30, cy + (a[1] + b[1] - 540) * .18 - 35];
      poly([a, b, m], hsl(hue + i * 4, 18 + r() * 48)); poly([m, b, [cx - 20, cy - 30]], hsl(hue, 25 + r() * 40)); poly([m, a, [cx - 20, cy - 30]], hsl(hue + 30, 20 + r() * 40)); });
  } else if (it.kind === 'Space') {
    for (let i = 0; i < 7; i++) { const w = 760 - i * 92; x.lineWidth = 34 - i * 3; x.strokeStyle = hsl(hue + i * 7, 9 + i * 9); x.beginPath(); x.ellipse(400 + i * 9, 390, w / 2, w * .46, 0, Math.PI, 6.283); x.stroke(); }
    poly([[0, 390], [W, 390], [W, H], [0, H]], fill(hsl(hue, 38), '#06050d'));
    for (let i = -6; i < 7; i++) poly([[430 + i * 8, 390], [431 + i * 8, 390], [400 + i * 150, H]], hsl(hue, 70, .22));
  } else {
    for (let l = 0; l < 4; l++) { const y = 240 + l * 80, p = [[0, H]]; for (let i = 0; i <= 12; i++) p.push([i * 67, y - r() * (150 - l * 25)]); p.push([W, H]); poly(p, fill(hsl(hue + l * 9, 46 - l * 11), hsl(hue + 30, 16 - l * 3)));
      for (let i = 0; i < 24; i++) { const a = r() * W, b = y + r() * 45, h = 14 + r() * 30 + l * 6; poly([[a - h / 4, b], [a, b - h], [a + h / 4, b]], hsl(hue + r() * 40, 26 - l * 6)); } }
    if (it.kind === 'Game') { poly([[370, 330], [405, 330], [690, H], [170, H]], '#171426ee'); poly([[386, 340], [390, 340], [440, H], [405, H]], '#ffd0fa'); }
  }
  for (let i = 0; i < 90; i++) { x.fillStyle = hsl(hue + 60, 90, r() * .6); x.fillRect(r() * W, r() * H * .7, 2, 2); }
  glow(400, 280, 620, 'transparent'); const url = c.toDataURL('image/jpeg', .86); cache.set(it.id, url); return url;
}
