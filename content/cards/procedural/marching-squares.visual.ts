import { define, backdrop, tag, vignette, noise2, fbm, ramp, css } from "../../../packages/visuals/src/kit.ts";
// A contour map traced for real with the same port of d3-contour's marching squares as the demo (16-case table,
// stitching into rings, linear interpolation along edges, area sign for holes). The field is fractal simplex noise
// with a ridge, sampled on a 96 x 54 grid. Twelve levels are traced; each level's rings are filled (holes cut out by
// the even-odd rule) in a colour ramp from low to high, then every ring is stroked, with every fourth level heavier.
type P = [number, number];
const cases: P[][][] = [[], [[[1.0, 1.5], [0.5, 1.0]]], [[[1.5, 1.0], [1.0, 1.5]]], [[[1.5, 1.0], [0.5, 1.0]]], [[[1.0, 0.5], [1.5, 1.0]]], [[[1.0, 1.5], [0.5, 1.0]], [[1.0, 0.5], [1.5, 1.0]]], [[[1.0, 0.5], [1.0, 1.5]]], [[[1.0, 0.5], [0.5, 1.0]]], [[[0.5, 1.0], [1.0, 0.5]]], [[[1.0, 1.5], [1.0, 0.5]]], [[[0.5, 1.0], [1.0, 0.5]], [[1.5, 1.0], [1.0, 1.5]]], [[[1.5, 1.0], [1.0, 0.5]]], [[[0.5, 1.0], [1.5, 1.0]]], [[[1.0, 1.5], [1.5, 1.0]]], [[[0.5, 1.0], [1.0, 1.5]]], []];
function isorings(values: Float32Array, dx: number, dy: number, value: number, cb: (r: P[]) => void) {
  type F = { start: number; end: number; ring: P[] }; const fs: Record<number, F> = {}, fe: Record<number, F> = {}; let x = -1, y = -1, t0 = 0, t1 = 0, t2 = 0, t3 = 0; const above = (v: number) => (v >= value ? 1 : 0); const index = (p: P) => p[0] * 2 + p[1] * (dx + 1) * 4;
  const stitch = (line: P[]) => { const start: P = [line[0][0] + x, line[0][1] + y], end: P = [line[1][0] + x, line[1][1] + y], si = index(start), ei = index(end); let f: F | undefined, g: F | undefined;
    if ((f = fe[si])) { if ((g = fs[ei])) { delete fe[f.end]; delete fs[g.start]; if (f === g) { f.ring.push(end); cb(f.ring); } else fs[f.start] = fe[g.end] = { start: f.start, end: g.end, ring: f.ring.concat(g.ring) }; } else { delete fe[f.end]; f.ring.push(end); fe[(f.end = ei)] = f; } }
    else if ((f = fs[ei])) { if ((g = fe[si])) { delete fs[f.start]; delete fe[g.end]; if (f === g) { f.ring.push(end); cb(f.ring); } else fs[g.start] = fe[f.end] = { start: g.start, end: f.end, ring: g.ring.concat(f.ring) }; } else { delete fs[f.start]; f.ring.unshift(start); fs[(f.start = si)] = f; } }
    else fs[si] = fe[ei] = { start: si, end: ei, ring: [start, end] }; };
  t1 = above(values[0]); cases[t1 << 1].forEach(stitch); while (++x < dx - 1) { t0 = t1; t1 = above(values[x + 1]); cases[t0 | (t1 << 1)].forEach(stitch); } cases[t1].forEach(stitch);
  while (++y < dy - 1) { x = -1; t1 = above(values[y * dx + dx]); t2 = above(values[y * dx]); cases[(t1 << 1) | (t2 << 2)].forEach(stitch); while (++x < dx - 1) { t0 = t1; t1 = above(values[y * dx + dx + x + 1]); t3 = t2; t2 = above(values[y * dx + x + 1]); cases[t0 | (t1 << 1) | (t2 << 2) | (t3 << 3)].forEach(stitch); } cases[t1 | (t2 << 3)].forEach(stitch); }
  x = -1; t2 = above(values[y * dx]); cases[t2 << 2].forEach(stitch); while (++x < dx - 1) { t3 = t2; t2 = above(values[y * dx + x + 1]); cases[(t2 << 2) | (t3 << 3)].forEach(stitch); } cases[t2 << 3].forEach(stitch);
}
const smooth1 = (x: number, v0: number, v1: number, value: number) => { const d = (value - v0) / (v1 - v0); return isNaN(d) ? x : x + d - 0.5; };
function smoothLinear(ring: P[], v: Float32Array, dx: number, dy: number, value: number) { for (const p of ring) { const x = p[0], y = p[1], xt = x | 0, yt = y | 0, v1 = v[yt * dx + xt]; if (x > 0 && x < dx && xt === x) p[0] = smooth1(x, v[yt * dx + xt - 1], v1, value); if (y > 0 && y < dy && yt === y) p[1] = smooth1(y, v[(yt - 1) * dx + xt], v1, value); } }
const area = (r: P[]) => { let a = r[r.length - 1][1] * r[0][0] - r[r.length - 1][0] * r[0][1]; for (let i = 1; i < r.length; i++) a += r[i - 1][1] * r[i][0] - r[i - 1][0] * r[i][1]; return a; };
interface S { levels: { v: number; rings: P[][] }[]; holes: number; rings: number }
const DX = 96, DY = 54;
export default define<S>({ domain: "procedural", seed: 11, params: { grid: "96x54", levels: 12, octaves: 5 }, illustrative: false, animated: false,
  alt: "A topographic map of rolling hills drawn as nested contour lines over colour bands, deep violet in the valleys through teal and green to pale tops. Every outline is a smooth closed ring traced from a coarse grid of heights, with heavier lines every fourth level. Several hilltops show as small closed rings, and some bands have holes where a dip sits inside a rise. Labels give the grid size and how many rings and holes were traced.",
  setup: () => { const n = fbm(noise2(11), 5); const v = new Float32Array(DX * DY); for (let j = 0; j < DY; j++) for (let i = 0; i < DX; i++) { const x = i / DX, y = j / DY; v[j * DX + i] = n(x * 3.2, y * 1.8) + 0.35 * Math.exp(-(((x - 0.62) * 3) ** 2) - ((y - 0.45) * 4) ** 2); }
    let lo = Infinity, hi = -Infinity; for (const a of v) { lo = Math.min(lo, a); hi = Math.max(hi, a); } const levels: S["levels"] = []; let holes = 0, rings = 0;
    for (let k = 1; k <= 12; k++) { const lv = lo + ((hi - lo) * k) / 13; const rs: P[][] = []; isorings(v, DX, DY, lv, (r) => { smoothLinear(r, v, DX, DY, lv); rs.push(r); if (area(r) < 0) holes++; rings++; }); levels.push({ v: lv, rings: rs }); }
    return { levels, holes, rings }; },
  draw(g, s) { backdrop(g, "procedural", false); const { ctx } = g; const col = ramp([[0, "#1a1236"], [0.35, "#3b2f7a"], [0.55, "#1f7a77"], [0.75, "#34d399"], [1, "#e9fbe0"]]);
    const sx = 640 / DX, sy = 360 / DY; ctx.fillStyle = css(col(0)); ctx.fillRect(0, 0, 640, 360);
    s.levels.forEach((L, k) => { ctx.beginPath(); for (const r of L.rings) { r.forEach((p, i) => (i ? ctx.lineTo(p[0] * sx, p[1] * sy) : ctx.moveTo(p[0] * sx, p[1] * sy))); ctx.closePath(); } ctx.fillStyle = css(col((k + 1) / 12), 0.9); ctx.fill("evenodd"); });
    s.levels.forEach((L, k) => { ctx.beginPath(); for (const r of L.rings) { r.forEach((p, i) => (i ? ctx.lineTo(p[0] * sx, p[1] * sy) : ctx.moveTo(p[0] * sx, p[1] * sy))); ctx.closePath(); } ctx.strokeStyle = k % 4 === 3 ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.32)"; ctx.lineWidth = k % 4 === 3 ? 1.6 : 0.8; ctx.stroke(); });
    vignette(g, 0.35); tag(g, "marching squares: 12 contour levels", 16, 22, { maxW: 320 }); tag(g, "from a " + DX + " x " + DY + " grid: " + s.rings + " rings, " + s.holes + " holes", 624, 338, { align: "right", size: 10, maxW: 320 }); } });
