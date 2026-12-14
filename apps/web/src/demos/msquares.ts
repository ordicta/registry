import { run, C, text, btn, slider, type Demo } from "./kit.ts";
// Marching squares, ported from d3-contour: isorings walks the grid with a one-cell border, builds each square's
// 4-bit case from which corners are at or above the level, looks up its segments in the 16-case table and stitches
// them into closed rings; smoothLinear then slides each point along its edge by linear interpolation; rings with
// negative area are holes. The field is a handful of moving blobs sampled on a coarse grid (dots: filled when at or
// above the level). Toggle interpolation to see the raw 45 and 90 degree steps.
type P = [number, number];
const cases: P[][][] = [[], [[[1.0, 1.5], [0.5, 1.0]]], [[[1.5, 1.0], [1.0, 1.5]]], [[[1.5, 1.0], [0.5, 1.0]]], [[[1.0, 0.5], [1.5, 1.0]]], [[[1.0, 1.5], [0.5, 1.0]], [[1.0, 0.5], [1.5, 1.0]]], [[[1.0, 0.5], [1.0, 1.5]]], [[[1.0, 0.5], [0.5, 1.0]]], [[[0.5, 1.0], [1.0, 0.5]]], [[[1.0, 1.5], [1.0, 0.5]]], [[[0.5, 1.0], [1.0, 0.5]], [[1.5, 1.0], [1.0, 1.5]]], [[[1.5, 1.0], [1.0, 0.5]]], [[[0.5, 1.0], [1.5, 1.0]]], [[[1.0, 1.5], [1.5, 1.0]]], [[[0.5, 1.0], [1.0, 1.5]]], []];
export function isorings(values: ArrayLike<number>, dx: number, dy: number, value: number, cb: (ring: P[]) => void) {
  type Frag = { start: number; end: number; ring: P[] }; const fs: Record<number, Frag> = {}, fe: Record<number, Frag> = {}; let x = -1, y = -1, t0 = 0, t1 = 0, t2 = 0, t3 = 0;
  const above = (v: number) => (+v >= value ? 1 : 0); const index = (p: P) => p[0] * 2 + p[1] * (dx + 1) * 4;
  const stitch = (line: P[]) => { const start: P = [line[0][0] + x, line[0][1] + y], end: P = [line[1][0] + x, line[1][1] + y], si = index(start), ei = index(end); let f: Frag | undefined, g: Frag | undefined;
    if ((f = fe[si])) { if ((g = fs[ei])) { delete fe[f.end]; delete fs[g.start]; if (f === g) { f.ring.push(end); cb(f.ring); } else fs[f.start] = fe[g.end] = { start: f.start, end: g.end, ring: f.ring.concat(g.ring) }; } else { delete fe[f.end]; f.ring.push(end); fe[(f.end = ei)] = f; } }
    else if ((f = fs[ei])) { if ((g = fe[si])) { delete fs[f.start]; delete fe[g.end]; if (f === g) { f.ring.push(end); cb(f.ring); } else fs[g.start] = fe[f.end] = { start: g.start, end: f.end, ring: g.ring.concat(f.ring) }; } else { delete fs[f.start]; f.ring.unshift(start); fs[(f.start = si)] = f; } }
    else fs[si] = fe[ei] = { start: si, end: ei, ring: [start, end] }; };
  t1 = above(values[0]); cases[t1 << 1].forEach(stitch); while (++x < dx - 1) { t0 = t1; t1 = above(values[x + 1]); cases[t0 | (t1 << 1)].forEach(stitch); } cases[t1 << 0].forEach(stitch);
  while (++y < dy - 1) { x = -1; t1 = above(values[y * dx + dx]); t2 = above(values[y * dx]); cases[(t1 << 1) | (t2 << 2)].forEach(stitch);
    while (++x < dx - 1) { t0 = t1; t1 = above(values[y * dx + dx + x + 1]); t3 = t2; t2 = above(values[y * dx + x + 1]); cases[t0 | (t1 << 1) | (t2 << 2) | (t3 << 3)].forEach(stitch); } cases[t1 | (t2 << 3)].forEach(stitch); }
  x = -1; t2 = above(values[y * dx]); cases[t2 << 2].forEach(stitch); while (++x < dx - 1) { t3 = t2; t2 = above(values[y * dx + x + 1]); cases[(t2 << 2) | (t3 << 3)].forEach(stitch); } cases[t2 << 3].forEach(stitch);
}
const smooth1 = (x: number, v0: number, v1: number, value: number) => { const a = value - v0, b = v1 - v0; const d = isFinite(a) || isFinite(b) ? a / b : Math.sign(a) / Math.sign(b); return isNaN(d) ? x : x + d - 0.5; };
export function smoothLinear(ring: P[], values: ArrayLike<number>, dx: number, dy: number, value: number) { for (const p of ring) { const x = p[0], y = p[1], xt = x | 0, yt = y | 0, v1 = values[yt * dx + xt];
  if (x > 0 && x < dx && xt === x) p[0] = smooth1(x, values[yt * dx + xt - 1], v1, value); if (y > 0 && y < dy && yt === y) p[1] = smooth1(y, values[(yt - 1) * dx + xt], v1, value); } }
export const ringArea = (r: P[]) => { let a = r[r.length - 1][1] * r[0][0] - r[r.length - 1][0] * r[0][1]; for (let i = 1; i < r.length; i++) a += r[i - 1][1] * r[i][0] - r[i - 1][0] * r[i][1]; return a; };
export default (el: HTMLElement, animated: boolean) => {
  const GW = 30, GH = 20; const vals = new Float32Array(GW * GH); let level = 1, smooth = true, dots = true; const F = 480;
  const blobs = [[0.3, 0.4, 0.9, 1.3, 0.2], [0.7, 0.6, 1.1, 0.7, 1.4], [0.5, 0.3, 0.6, 1.9, 2.6], [0.2, 0.75, 1.4, 0.9, 3.3], [0.8, 0.25, 0.8, 1.6, 4.1]];
  const field = (k: number) => { const a = (k / F) * Math.PI * 2; for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { let v = 0; const x = (i + 0.5) / GW, y = (j + 0.5) / GH;
      for (const [bx, by, sp, fr, ph] of blobs) { const cx = bx + 0.18 * Math.cos(a * Math.round(fr) + ph) * sp, cy = by + 0.16 * Math.sin(a * Math.round(fr + 1) + ph); v += 0.012 / ((x - cx) ** 2 * 1.4 + (y - cy) ** 2 + 0.001); }
      vals[j * GW + i] = v; } };
  const d: Demo = { frames: F, fps: 30, aspect: 0.72, caption: "Moving blobs sampled on a 30 by 20 grid and outlined with d3-contour's marching squares: corner tests pick one of 16 cases per square, pieces are stitched into rings, and interpolation smooths the steps", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); field(k); const s = Math.min((w - 20) / GW, (h - 60) / GH), ox = (w - s * GW) / 2, oy = 26;
      const rings: P[][] = []; isorings(vals, GW, GH, level, (r) => { if (smooth) smoothLinear(r, vals, GW, GH, level); rings.push(r); });
      ctx.beginPath(); for (const r of rings) { r.forEach((p, i) => (i ? ctx.lineTo(ox + p[0] * s, oy + p[1] * s) : ctx.moveTo(ox + p[0] * s, oy + p[1] * s))); ctx.closePath(); }
      ctx.fillStyle = c.a1; ctx.globalAlpha = 0.2; ctx.fill("evenodd"); ctx.globalAlpha = 1; ctx.strokeStyle = c.a1; ctx.lineWidth = 2; ctx.stroke();
      if (dots) for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const up = vals[j * GW + i] >= level; ctx.fillStyle = up ? c.a2 : c.line; ctx.beginPath(); ctx.arc(ox + (i + 0.5) * s, oy + (j + 0.5) * s, up ? 2.2 : 1.4, 0, 6.283); ctx.fill(); }
      const holes = rings.filter((r) => ringArea(r) < 0).length; let segs = 0; for (const r of rings) segs += r.length - 1;
      text(ctx, rings.length - holes + " outlines, " + holes + " holes, " + segs + " segments at level " + level.toFixed(2), 10, 16, c.ink, 11);
      text(ctx, smooth ? "crossings interpolated along each edge" : "crossings at edge midpoints (no interpolation)", 10, h - 22, c.mut, 10);
      text(ctx, "orange dots: samples at or above the level", 10, h - 8, c.mut, 10); },
    extra(bar, refresh) { slider(bar, "level", 0.5, 2.5, 0.1, level, (v) => { level = v; refresh(); }); const b = btn(bar, "Raw", () => { smooth = !smooth; b.textContent = smooth ? "Raw" : "Smooth"; refresh(); }); btn(bar, "Dots", () => { dots = !dots; refresh(); }); } };
  return run(el, d, animated);
};
