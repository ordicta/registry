import { run, C, text, slider, type Demo } from "./kit.ts";
// Naive surface nets in 2D, following the scheme of mikolalysenko/isosurface's surfacenets.js (MIT): sample the field at
// grid corners, give every cell whose corners disagree in sign one vertex at the average of its edge crossings, then
// join the vertices of the two cells either side of each crossed grid edge. In 2D the "quad" per crossed edge becomes a
// segment. The field is three moving metaballs; the slider sets the grid resolution.
type B = [number, number, number];
export function field(balls: B[], x: number, y: number) { let s = 0; for (const [bx, by, r] of balls) s += (r * r) / ((x - bx) ** 2 + (y - by) ** 2 + 1e-6); return 1 - s; }
export function nets2d(f: (x: number, y: number) => number, nx: number, ny: number) {
  const v = new Float32Array((nx + 1) * (ny + 1)); for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v[j * (nx + 1) + i] = f(i, j);
  const vid = new Int32Array(nx * ny).fill(-1), verts: [number, number][] = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c = [v[j * (nx + 1) + i], v[j * (nx + 1) + i + 1], v[(j + 1) * (nx + 1) + i], v[(j + 1) * (nx + 1) + i + 1]]; const P = [[0, 0], [1, 0], [0, 1], [1, 1]]; let mask = 0; c.forEach((q, k) => { if (q < 0) mask |= 1 << k; }); if (mask === 0 || mask === 15) continue;
    let sx = 0, sy = 0, n = 0; for (const [a, b] of [[0, 1], [2, 3], [0, 2], [1, 3]]) { if ((c[a] < 0) === (c[b] < 0)) continue; const t = c[a] / (c[a] - c[b]); sx += P[a][0] + t * (P[b][0] - P[a][0]); sy += P[a][1] + t * (P[b][1] - P[a][1]); n++; }
    vid[j * nx + i] = verts.length; verts.push([i + sx / n, j + sy / n]); }
  const segs: [number, number][] = [];
  for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) { const a = v[j * (nx + 1) + i], b = v[j * (nx + 1) + i + 1]; if ((a < 0) !== (b < 0)) segs.push([vid[(j - 1) * nx + i], vid[j * nx + i]]); } // horizontal edges: cells above and below
  for (let j = 0; j < ny; j++) for (let i = 1; i < nx; i++) { const a = v[j * (nx + 1) + i], b = v[(j + 1) * (nx + 1) + i]; if ((a < 0) !== (b < 0)) segs.push([vid[j * nx + i - 1], vid[j * nx + i]]); } // vertical edges: cells left and right
  return { v, verts, segs };
}
export default (el: HTMLElement, animated: boolean) => {
  let res = 16;
  const d: Demo = { frames: 360, fps: 30, aspect: 0.62, caption: "Surface nets in 2D: one vertex per cell the surface passes through, one segment per crossed grid edge, on three moving blobs",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const nx = res, ny = Math.max(4, Math.round(res * h / w)); const s = Math.min((w - 16) / nx, (h - 40) / ny), ox = (w - nx * s) / 2, oy = 24 + (h - 40 - ny * s) / 2;
      const t = (k / 360) * Math.PI * 2; const balls: B[] = [[nx * (0.35 + 0.12 * Math.cos(t)), ny * (0.5 + 0.18 * Math.sin(2 * t)), nx * 0.13], [nx * (0.62 + 0.1 * Math.sin(t)), ny * (0.45 + 0.15 * Math.cos(t)), nx * 0.11], [nx * (0.5 + 0.25 * Math.cos(t + 2)), ny * (0.55 + 0.2 * Math.sin(t + 1)), nx * 0.07]];
      const { v, verts, segs } = nets2d((x, y) => field(balls, x, y), nx, ny);
      ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i <= nx; i++) { ctx.moveTo(ox + i * s, oy); ctx.lineTo(ox + i * s, oy + ny * s); } for (let j = 0; j <= ny; j++) { ctx.moveTo(ox, oy + j * s); ctx.lineTo(ox + nx * s, oy + j * s); } ctx.stroke();
      if (s > 9) { ctx.fillStyle = c.mut; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) if (v[j * (nx + 1) + i] < 0) ctx.fillRect(ox + i * s - 1.5, oy + j * s - 1.5, 3, 3); }
      ctx.strokeStyle = c.a1; ctx.lineWidth = 2.5; ctx.lineJoin = "round"; ctx.beginPath(); for (const [a, b] of segs) { ctx.moveTo(ox + verts[a][0] * s, oy + verts[a][1] * s); ctx.lineTo(ox + verts[b][0] * s, oy + verts[b][1] * s); } ctx.stroke();
      ctx.fillStyle = c.a2; const r = Math.max(1.5, Math.min(3.5, s * 0.15)); for (const [x, y] of verts) { ctx.beginPath(); ctx.arc(ox + x * s, oy + y * s, r, 0, 7); ctx.fill(); }
      text(ctx, verts.length + " vertices, " + segs.length + " segments, " + nx + " x " + ny + " cells" + (w > 520 ? " (dots: corners inside)" : ""), 8, 16, c.ink, 11); },
    extra(bar, refresh) { slider(bar, "cells across", 6, 40, 1, res, (x) => { res = x; refresh(); }); } };
  return run(el, d, animated);
};
