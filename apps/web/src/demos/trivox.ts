import { run, C, text, slider, type Demo } from "./kit.ts";
// Triangle mesh voxelisation shaped like Godot's Voxelizer::_plot_face (scene/3d/voxelizer.cpp, MIT): start at the root
// cell, try all 8 children, keep a child only if Geometry3D::triangle_box_overlap says the triangle touches it (the
// separating-axis test of Akenine-Moller: 9 edge-cross-axis tests, the triangle's bounding box, then the triangle's plane),
// and recurse to the finest level. The animation shows the kept cells level by level, then the filled voxels, while the
// view turns. The mesh is a stretched octahedron; nothing is precomputed except the voxel lists per depth.
type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cr = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export function triBox(c: V3, h: number, t: V3[]) { const v = t.map((p) => sub(p, c)); const e = [sub(v[1], v[0]), sub(v[2], v[1]), sub(v[0], v[2])];
  for (const ed of e) for (let ax = 0; ax < 3; ax++) { const a: V3 = [0, 0, 0]; a[ax] = 1; const n = cr(a, ed); const p = v.map((q) => dt(q, n)); const r = h * (Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2])); if (Math.min(...p) > r || Math.max(...p) < -r) return false; }
  for (let ax = 0; ax < 3; ax++) { const p = v.map((q) => q[ax]); if (Math.min(...p) > h || Math.max(...p) < -h) return false; }
  const n = cr(e[0], e[1]); const d = -dt(n, v[0]); const r = h * (Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2])); return Math.abs(d) <= r; }
const VT: V3[] = [[0.82, 0, 0], [-0.82, 0, 0], [0, 0.9, 0], [0, -0.7, 0], [0, 0, 0.82], [0, 0, -0.82]];
const TR = [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]].map((f) => f.map((i) => VT[i]) as V3[]);
export function voxelise(depth: number) { const levels: { c: V3; h: number }[][] = Array.from({ length: depth + 1 }, () => []); const seen = new Set<string>();
  const rec = (c: V3, h: number, lvl: number, t: V3[]) => { const key = lvl + ":" + c.map((x) => x.toFixed(4)).join(","); if (!seen.has(key)) { seen.add(key); levels[lvl].push({ c, h }); } if (lvl === depth) return; const q = h / 2;
    for (let i = 0; i < 8; i++) { const cc: V3 = [c[0] + (i & 1 ? q : -q), c[1] + (i & 2 ? q : -q), c[2] + (i & 4 ? q : -q)]; if (triBox(cc, q, t)) rec(cc, q, lvl + 1, t); } };
  for (const t of TR) rec([0, 0, 0], 1, 0, t); return levels; }
export default (el: HTMLElement, animated: boolean) => {
  let depth = 4; let L = voxelise(depth); const N = 300;
  const d: Demo = { frames: N, fps: 30, aspect: 0.72, caption: "Voxelising a small triangle mesh. Starting from one cell around the whole mesh, each cell is split into 8 children and a child is kept only if a triangle overlaps it, using the 13-axis separating-axis test. The animation shows the kept cells at each level (wire boxes), then the finest cells filled as voxels with the mesh's edges on top, while the view turns. Empty space is never split, so only a small part of the full grid is ever visited. The slider sets the depth (2 to 4, so 4 to 16 voxels across).",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const ang = 0.6 + (k / N) * Math.PI * 2 * 0.5, ca = Math.cos(ang), sa = Math.sin(ang), el2 = 0.5, ce = Math.cos(el2), se = Math.sin(el2); const s = Math.min(w, h) * 0.36, ox = w / 2, oy = h * 0.52;
      const pr = (p: V3): [number, number, number] => { const x = ca * p[0] + sa * p[2], z = -sa * p[0] + ca * p[2]; const y = ce * p[1] + se * z, zz = -se * p[1] + ce * z; return [ox + x * s, oy - y * s, zz]; };
      const per = N / (depth + 2); const stage = Math.min(depth + 1, Math.floor(k / per)); const lvl = Math.min(depth, Math.max(1, stage));
      if (stage <= depth) { ctx.strokeStyle = c.a1; ctx.lineWidth = 1; ctx.globalAlpha = 0.6; for (const { c: cc, h: hh } of L[lvl]) { const P: V3[] = []; for (let i = 0; i < 8; i++) P.push([cc[0] + (i & 1 ? hh : -hh), cc[1] + (i & 2 ? hh : -hh), cc[2] + (i & 4 ? hh : -hh)]); const Q = P.map(pr); ctx.beginPath(); for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) { ctx.moveTo(Q[a][0], Q[a][1]); ctx.lineTo(Q[b][0], Q[b][1]); } ctx.stroke(); } ctx.globalAlpha = 1; }
      else { const vox = L[depth].map((v) => ({ v, z: pr(v.c)[2] })).sort((a, b) => b.z - a.z); const faces: [number[], V3][] = [[[0, 2, 6, 4], [-1, 0, 0]], [[1, 3, 7, 5], [1, 0, 0]], [[0, 1, 5, 4], [0, -1, 0]], [[2, 3, 7, 6], [0, 1, 0]], [[0, 1, 3, 2], [0, 0, -1]], [[4, 5, 7, 6], [0, 0, 1]]];
        const vis = faces.filter(([, n]) => -se * n[1] + ce * (-sa * n[0] + ca * n[2]) < 0).map(([f, n]) => { const l = Math.max(0, 0.35 * n[0] + 0.8 * n[1] + 0.45 * n[2]) * 0.75 + 0.25; return { f, col: "rgb(" + Math.round(50 + 130 * l) + "," + Math.round(90 + 140 * l) + "," + Math.round(160 + 90 * l) + ")" }; });
        for (const { v } of vox) { const hh = v.h; const P: V3[] = []; for (let i = 0; i < 8; i++) P.push([v.c[0] + (i & 1 ? hh : -hh), v.c[1] + (i & 2 ? hh : -hh), v.c[2] + (i & 4 ? hh : -hh)]); const Q = P.map(pr);
          for (const { f, col } of vis) { ctx.fillStyle = col; ctx.beginPath(); f.forEach((i, j) => (j ? ctx.lineTo(Q[i][0], Q[i][1]) : ctx.moveTo(Q[i][0], Q[i][1]))); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,0.25)"; ctx.lineWidth = 0.6; ctx.stroke(); } } }
      ctx.strokeStyle = c.a2; ctx.lineWidth = 1.5; for (const t of TR) { const Q = t.map(pr); ctx.beginPath(); ctx.moveTo(Q[0][0], Q[0][1]); ctx.lineTo(Q[1][0], Q[1][1]); ctx.lineTo(Q[2][0], Q[2][1]); ctx.closePath(); ctx.stroke(); }
      let visited = 0; for (const l of L) visited += l.length; const full = Array.from({ length: depth + 1 }, (_, i) => 8 ** i).reduce((a, b) => a + b, 0);
      text(ctx, stage <= depth ? "level " + lvl + ": " + L[lvl].length + " cells kept of " + 8 ** lvl : L[depth].length + " voxels at " + 2 ** depth + " across", 8, 16, c.ink, 12); text(ctx, "cells visited " + visited + " of " + full + " in a full octree", 8, h - 8, c.mut, 11); },
    extra(bar, refresh) { slider(bar, "depth", 2, 4, 1, depth, (v) => { depth = v; L = voxelise(depth); refresh(); }); } };
  return run(el, d, animated);
};
