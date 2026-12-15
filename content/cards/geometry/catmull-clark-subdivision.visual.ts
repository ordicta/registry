import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Catmull-Clark subdivision run for real with the smooth weights of OpenSubdiv's Catmark scheme (catmarkScheme.h and
// scheme.h, Pixar's modified Apache 2.0 licence) on a closed L-shaped block: face points at the face average, edge points
// from the two ends and two face points (1/4 each), vertices of valence n moved to (n - 2) / n of themselves plus 1 / n^2
// of each edge neighbour and face point. Levels 0 to 3 are drawn side by side, flat shaded, with the control cage dashed.
type V3 = [number, number, number]; type Mesh = [V3[], number[][]];
function subdivide([V, F]: Mesh): Mesh { const fp = F.map((f) => { const p: V3 = [0, 0, 0]; for (const i of f) for (let k = 0; k < 3; k++) p[k] += V[i][k] / f.length; return p; }); const E = new Map<string, { a: number; b: number; faces: number[] }>(); const key = (a: number, b: number) => (a < b ? a + "_" + b : b + "_" + a);
  F.forEach((f, fi) => f.forEach((a, j) => { const b = f[(j + 1) % f.length], kk = key(a, b); if (!E.has(kk)) E.set(kk, { a, b, faces: [] }); E.get(kk)!.faces.push(fi); }));
  const vf: number[][] = V.map(() => []), ve: number[][] = V.map(() => []); F.forEach((f, fi) => f.forEach((i) => vf[i].push(fi))); for (const e of E.values()) { ve[e.a].push(e.b); ve[e.b].push(e.a); }
  const NV: V3[] = V.map((v, i) => { const n = vf[i].length; const p: V3 = [v[0] * (n - 2) / n, v[1] * (n - 2) / n, v[2] * (n - 2) / n]; for (const j of ve[i]) for (let k = 0; k < 3; k++) p[k] += V[j][k] / (n * n); for (const fi of vf[i]) for (let k = 0; k < 3; k++) p[k] += fp[fi][k] / (n * n); return p; });
  const f0 = NV.length; NV.push(...fp); const idx = new Map<string, number>(); for (const [kk, e] of E) { const p: V3 = [0, 0, 0]; for (let q = 0; q < 3; q++) p[q] = 0.25 * (V[e.a][q] + V[e.b][q]) + 0.25 * (fp[e.faces[0]][q] + fp[e.faces[1]][q]); idx.set(kk, NV.length); NV.push(p); }
  const NF: number[][] = []; F.forEach((f, fi) => f.forEach((a, j) => { const b = f[(j + 1) % f.length], z = f[(j + f.length - 1) % f.length]; NF.push([a, idx.get(key(a, b))!, f0 + fi, idx.get(key(z, a))!]); })); return [NV, NF]; }
// An L-shaped block built from three unit cubes (closed quad mesh, 14 faces).
function lBlock(): Mesh { const V: V3[] = []; const id = new Map<string, number>(); const vtx = (x: number, y: number, z: number) => { const k = x + "," + y + "," + z; if (!id.has(k)) { id.set(k, V.length); V.push([x - 1, y - 1, z - 0.5]); } return id.get(k)!; };
  const solid = new Set(["0,0,0", "1,0,0", "0,1,0"]); const F: number[][] = []; const dirs: [number, number, number][] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (const s of solid) { const [x, y, z] = s.split(",").map(Number); for (const [dx, dy, dz] of dirs) { if (solid.has(x + dx + "," + (y + dy) + "," + (z + dz))) continue; const ax = dx !== 0 ? 0 : dy !== 0 ? 1 : 2; const o = [x, y, z]; if ((dx || dy || dz) > 0) o[ax] += 1; const u = (ax + 1) % 3, w = (ax + 2) % 3; const c = (a: number, b: number) => { const q = [...o]; q[u] += a; q[w] += b; return vtx(q[0], q[1], q[2]); };
    F.push((dx || dy || dz) > 0 ? [c(0, 0), c(1, 0), c(1, 1), c(0, 1)] : [c(0, 0), c(0, 1), c(1, 1), c(1, 0)]); } }
  return [V, F]; }
type S = { levels: Mesh[] };
export default define<S>({ domain: "geometry", seed: 3, params: { shape: "L-block of 3 cubes", levels: 4, scheme: "Catmark smooth" }, illustrative: true, animated: false,
  alt: "Four copies of the same pink L-shaped block from left to right. The first is the blocky control cage of 14 square faces. Each next copy has been subdivided once more: 56, then 224, then 896 quads, and the shape grows rounder each time, its corners and edges pulling inwards until the last looks like a smooth, soft L. The original cage is drawn dashed over the subdivided ones so the shrinkage is visible.",
  setup: () => { const L: Mesh[] = [lBlock()]; for (let i = 0; i < 3; i++) L.push(subdivide(L[i])); return { levels: L }; },
  draw(g, s) { backdrop(g, "geometry", true); const p = pal("geometry"); const { ctx } = g; const ang = 0.7, ca = Math.cos(ang), sa = Math.sin(ang), ce = Math.cos(0.5), se = Math.sin(0.5);
    s.levels.forEach(([V, F], li) => { const ox = 86 + li * 156, oy = 196; const pr = (q: V3) => { const x = ca * q[0] + sa * q[2], z = -sa * q[0] + ca * q[2]; return [ox + x * 52, oy - (ce * q[1] + se * z) * 52, -se * q[1] + ce * z]; };
      const Q = V.map(pr); const order = F.map((f, i) => ({ i, z: f.reduce((a, j) => a + Q[j][2], 0) })).sort((a, b) => b.z - a.z);
      for (const { i } of order) { const f = F[i]; const a = Q[f[0]], b = Q[f[1]], d = Q[f[3]]; const nz = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]); if (nz < 0) continue;
        const A = V[f[0]], B = V[f[1]], D = V[f[3]]; const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [D[0] - A[0], D[1] - A[1], D[2] - A[2]]; const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const nl = Math.hypot(n[0], n[1], n[2]) || 1; const l = Math.max(0, (0.35 * n[0] + 0.8 * n[1] + 0.48 * n[2]) / nl) * 0.7 + 0.3;
        ctx.fillStyle = "rgb(" + Math.round(110 + 140 * l) + "," + Math.round(50 + 120 * l) + "," + Math.round(90 + 110 * l) + ")"; ctx.beginPath(); f.forEach((j, m) => (m ? ctx.lineTo(Q[j][0], Q[j][1]) : ctx.moveTo(Q[j][0], Q[j][1]))); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "rgba(0,0,0," + (li < 2 ? 0.35 : 0.12) + ")"; ctx.lineWidth = 0.6; ctx.stroke(); }
      if (li > 0) { const [BV, BF] = s.levels[0]; const BQ = BV.map(pr); ctx.strokeStyle = p.glow; ctx.globalAlpha = 0.6; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); for (const f of BF) { ctx.beginPath(); f.forEach((j, m) => (m ? ctx.lineTo(BQ[j][0], BQ[j][1]) : ctx.moveTo(BQ[j][0], BQ[j][1]))); ctx.closePath(); ctx.stroke(); } ctx.setLineDash([]); ctx.globalAlpha = 1; }
      tag(g, (li === 0 ? "cage: " : "level " + li + ": ") + F.length + " quads", ox, 330, { align: "center", size: 11, maxW: 150 }); });
    vignette(g, 0.15); tag(g, "Catmull-Clark: every face to quads, points moved by fixed weights", 16, 16, { maxW: 600, color: p.glow }); } });
