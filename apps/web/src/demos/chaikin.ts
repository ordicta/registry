import { run, C, text, btn, type Demo } from "./kit.ts";
// Chaikin corner cutting as Turf's polygonSmooth does it (packages/turf-polygon-smooth/index.ts, MIT): every edge a-b becomes
// two points, 0.75a + 0.25b and 0.25a + 0.75b, on a closed ring; repeat for more rounds. The demo shows the original star in
// grey and steps through 0 to 5 rounds; the button switches between the star and a jagged blob.
type P = [number, number];
export function chaikin(ring: P[]): P[] { const o: P[] = []; for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length]; o.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]], [0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]); } return o; }
const STAR: P[] = [...Array(10).keys()].map((i) => { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 0.42 : 1; return [Math.cos(a) * r, Math.sin(a) * r] as P; });
const BLOB: P[] = [[-1, -0.6], [-0.2, -0.9], [0.1, -0.3], [0.9, -0.8], [1, 0.2], [0.4, 0.3], [0.6, 0.9], [-0.3, 0.7], [-0.5, 0.1], [-1, 0.3]];
export default (el: HTMLElement, animated: boolean) => {
  let shape = 0; const PER = 40, N = PER * 6;
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "Chaikin corner cutting, as in Turf's polygon smoothing. The grey outline is the starting shape. Each round replaces every edge with two points, a quarter and three quarters of the way along it, which cuts every corner off. The bright outline steps from 0 to 5 rounds; the point count doubles each time. The curve rounds the corners but also pulls inward, so thin spikes get noticeably shorter. Switch shapes with the button.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const n = Math.min(5, Math.floor(k / PER)); const base = shape ? BLOB : STAR; let r = base; for (let i = 0; i < n; i++) r = chaikin(r);
      const s = Math.min(w, h - 30) * 0.42, cx = w / 2, cy = 26 + (h - 26) / 2; const X = (p: P) => cx + p[0] * s, Y = (p: P) => cy + p[1] * s;
      const draw = (pts: P[], col: string, lw: number) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)))); ctx.closePath(); ctx.stroke(); };
      draw(base, c.mut, 1.2); draw(r, c.a1, 2.2); if (r.length <= 80) { ctx.fillStyle = c.a2; for (const p of r) { ctx.beginPath(); ctx.arc(X(p), Y(p), 2.4, 0, Math.PI * 2); ctx.fill(); } }
      text(ctx, "rounds " + n + "   points " + r.length, 8, 16, c.ink, 11); },
    extra(bar, refresh) { const b = btn(bar, "Shape: star", () => { shape = 1 - shape; b.textContent = "Shape: " + (shape ? "blob" : "star"); refresh(); }); } };
  return run(el, d, animated);
};
