import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Chaikin corner cutting as in Turf's polygonSmooth (packages/turf-polygon-smooth/index.ts, MIT): each edge a-b becomes the points
// 0.75a + 0.25b and 0.25a + 0.75b on a closed ring. A five-pointed star is shown after 0, 1, 2 and 5 rounds, side by side.
type P = [number, number];
type S = Record<string, never>;
const ch = (r: P[]) => { const o: P[] = []; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; o.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]], [0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]); } return o; };
const STAR: P[] = [...Array(10).keys()].map((i) => { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 0.42 : 1; return [Math.cos(a) * r, Math.sin(a) * r] as P; });
export default define<S>({ domain: "geometry", seed: 1, params: { rounds: "0, 1, 2, 5" }, illustrative: false, animated: false,
  alt: "Four panels show a five-pointed star smoothed by Chaikin corner cutting. The first is the plain star with ten points. The second, after one round, has its tips and inner corners cut flat. The third, after two rounds, looks softly rounded. The fourth, after five rounds, is a smooth flower-like shape whose tips have pulled noticeably inward from the faint original star drawn behind it. Each panel is labelled with its round count and number of points.",
  setup: () => ({}),
  draw(g) { backdrop(g, "geometry", true); const p = pal("geometry"); const { ctx } = g;
    [0, 1, 2, 5].forEach((n, i) => { let r = STAR; for (let j = 0; j < n; j++) r = ch(r); const cx = 88 + i * 155, cy = 190, s = 62; const X = (q: P) => cx + q[0] * s, Y = (q: P) => cy + q[1] * s;
      const path = (pts: P[], col: string, lw: number, fill = "") => { ctx.beginPath(); pts.forEach((q, j) => (j ? ctx.lineTo(X(q), Y(q)) : ctx.moveTo(X(q), Y(q)))); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); };
      if (n) path(STAR, "rgba(234,241,248,0.3)", 1); path(r, p.glow, 2, "rgba(92,200,255,0.12)"); if (r.length <= 40) { ctx.fillStyle = "#ffb454"; for (const q of r) { ctx.beginPath(); ctx.arc(X(q), Y(q), 2.6, 0, Math.PI * 2); ctx.fill(); } }
      tag(g, n + (n === 1 ? " round" : " rounds") + ", " + r.length + " points", cx, 300, { align: "center", size: 11 }); });
    vignette(g, 0.2); tag(g, "Chaikin corner cutting: cut every corner, repeat", 16, 18, { maxW: 440, color: p.glow }); } });
