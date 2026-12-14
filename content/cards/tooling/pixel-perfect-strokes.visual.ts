import { define, backdrop, tag, hex, css, clamp } from "../../../packages/visuals/src/kit.ts";
// A freehand pencil stroke replayed through the real window rule. Sparse mouse samples are snapped to pixels and joined with a line (Bresenham),
// then every pixel is written in order. Left: plain writes. Right: the pixel-perfect drawer keeps the last two writes and restores the middle pixel
// of every L-shaped bend. Pixels it removed are shown as hollow red squares.
type Pt = [number, number];
const N = 24;
const bres = (a: Pt, b: Pt): Pt[] => { const out: Pt[] = []; let [x, y] = a; const dx = Math.abs(b[0] - x), dy = -Math.abs(b[1] - y), sx = x < b[0] ? 1 : -1, sy = y < b[1] ? 1 : -1; let e = dx + dy; for (;;) { if (x === b[0] && y === b[1]) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x += sx; } if (e2 <= dx) { e += dx; y += sy; } out.push([x, y]); } return out; };
const stream = (): Pt[] => { const samples: Pt[] = []; for (let i = 0; i <= 26; i++) { const s = i / 26; samples.push([Math.round(1.5 + s * 21 + 0.8 * Math.sin(s * 29)), Math.round(12 + 6 * Math.sin(s * 7 + 0.4) + 1.6 * Math.sin(s * 23 + 1))]); }
  const out: Pt[] = [samples[0]]; for (let i = 1; i < samples.length; i++) { for (const p of bres(samples[i - 1], samples[i])) out.push(p); } return out.filter((p, i) => i === 0 || p[0] !== out[i - 1][0] || p[1] !== out[i - 1][1]); };
const NEIGH = [[0, 1], [1, 0], [-1, 0], [0, -1]], CORN = [[1, 1], [-1, -1], [-1, 1], [1, -1]];
const has = (set: number[][], d: number[]) => set.some((s) => s[0] === d[0] && s[1] === d[1]);
const run = (pts: Pt[], n: number, perfect: boolean) => { const img = new Map<string, number>(); const removed: Pt[] = []; let win: ({ p: Pt; old: number } | null)[] = [null, null];
  for (let i = 0; i < n; i++) { const p = pts[i]; const k = p[0] + "," + p[1]; const old = img.get(k) ?? 0; img.set(k, 1); if (!perfect) continue; win.push({ p, old }); const corner = win.shift()!; const nb = win[0]; if (!corner || !nb) continue;
    if (has(CORN, [p[0] - corner.p[0], p[1] - corner.p[1]]) && has(NEIGH, [p[0] - nb.p[0], p[1] - nb.p[1]])) { img.set(nb.p[0] + "," + nb.p[1], nb.old); removed.push(nb.p); win[0] = corner; } }
  return { img, removed }; };
export default define<any>({ domain: "tooling", seed: 12, params: { cells: N, samples: 27 }, illustrative: true, animated: true, seconds: 10, stillAt: 0.95,
  alt: "Two pixel grids show the same freehand pencil stroke being drawn. On the left every pixel is kept, so the line has many L-shaped corners where one pixel sticks out to the side. On the right the pixel-perfect rule has removed the middle pixel of each L, leaving a clean one-pixel-wide line; the removed pixels are drawn as hollow red squares. A caption counts the pixels written and removed.",
  setup() { return { pts: stream() }; },
  draw(g, S) { backdrop(g, "tooling", false); const { ctx } = g; const pts: Pt[] = S.pts; const t = g.still ? 0.95 : clamp(g.t / 0.85); const n = Math.max(1, Math.round(t * pts.length));
    const C = 11.2, W0 = 24, H0 = 26;
    const panel = (ox: number, perfect: boolean, title: string) => { const oy = 54; const r = run(pts, n, perfect);
      ctx.fillStyle = "rgba(255,255,255,0.04)"; ctx.fillRect(ox, oy, N * C, 25 * C); ctx.strokeStyle = "rgba(255,255,255,0.07)"; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i <= N; i++) { ctx.moveTo(ox + i * C + 0.5, oy); ctx.lineTo(ox + i * C + 0.5, oy + 25 * C); } for (let j = 0; j <= 25; j++) { ctx.moveTo(ox, oy + j * C + 0.5); ctx.lineTo(ox + N * C, oy + j * C + 0.5); } ctx.stroke();
      for (const [k, v] of r.img) { if (!v) continue; const [x, y] = k.split(",").map(Number); ctx.fillStyle = "#6ee7b7"; ctx.fillRect(ox + x * C + 1, oy + y * C + 1, C - 1, C - 1); }
      for (const [x, y] of r.removed) { ctx.strokeStyle = "#ff6b6b"; ctx.lineWidth = 1.4; ctx.strokeRect(ox + x * C + 2.5, oy + y * C + 2.5, C - 4, C - 4); }
      // highlight elbows on the plain stroke
      if (!perfect) { const cur = pts.slice(0, n); for (let i = 2; i < cur.length; i++) { const a = cur[i - 2], b = cur[i - 1], c = cur[i]; if (has(CORN, [c[0] - a[0], c[1] - a[1]]) && has(NEIGH, [c[0] - b[0], c[1] - b[1]])) { ctx.strokeStyle = "#ff6b6b"; ctx.lineWidth = 1.4; ctx.strokeRect(ox + b[0] * C + 1, oy + b[1] * C + 1, C - 1, C - 1); } } }
      tag(g, title, ox + N * C / 2, 30, { size: 10.5, align: "center", maxW: N * C + 10 }); return r; };
    const a = panel(36, false, "every pixel written"); const b = panel(334, true, "last two writes watched, L-corners undone");
    const lit = (m: Map<string, number>) => [...m.values()].filter((v) => v).length;
    tag(g, "elbow pixels in red", 36 + N * C / 2, 346, { size: 9.5, align: "center", maxW: 260, color: "#ffb4b4" }); tag(g, lit(a.img) + " pixels  ->  " + lit(b.img) + " pixels   (" + b.removed.length + " removed)", 334 + N * C / 2, 346, { size: 9.5, align: "center", maxW: 270 }); } });
