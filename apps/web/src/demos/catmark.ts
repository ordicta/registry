import { run, C, text, btn, type Demo } from "./kit.ts";
// Catmull-Clark subdivision with the smooth weights OpenSubdiv's Catmark scheme uses (opensubdiv/sdc/catmarkScheme.h and
// scheme.h, Pixar's modified Apache 2.0 licence): face point = average of the face's corners; interior edge point = 1/4
// of each end plus 1/4 of each neighbouring face point; vertex of valence n = (n - 2) / n of itself plus 1 / n^2 of each
// edge neighbour and each face point. Every face becomes quads, one per corner. The animation steps a box up through
// four levels and morphs each new level out of the previous one while the view turns; levels are precomputed once.
type V3 = [number, number, number]; type Mesh = [V3[], number[][]];
export function subdivide([V, F]: Mesh): Mesh { const fp = F.map((f) => { const p: V3 = [0, 0, 0]; for (const i of f) for (let k = 0; k < 3; k++) p[k] += V[i][k] / f.length; return p; });
  const E = new Map<string, { a: number; b: number; faces: number[] }>(); const key = (a: number, b: number) => (a < b ? a + "_" + b : b + "_" + a);
  F.forEach((f, fi) => f.forEach((a, j) => { const b = f[(j + 1) % f.length], kk = key(a, b); if (!E.has(kk)) E.set(kk, { a, b, faces: [] }); E.get(kk)!.faces.push(fi); }));
  const vf: number[][] = V.map(() => []), ve: number[][] = V.map(() => []); F.forEach((f, fi) => f.forEach((i) => vf[i].push(fi))); for (const e of E.values()) { ve[e.a].push(e.b); ve[e.b].push(e.a); }
  const NV: V3[] = V.map((v, i) => { const n = vf[i].length; if (n !== ve[i].length) return [...v] as V3; const p: V3 = [v[0] * (n - 2) / n, v[1] * (n - 2) / n, v[2] * (n - 2) / n]; for (const j of ve[i]) for (let k = 0; k < 3; k++) p[k] += V[j][k] / (n * n); for (const fi of vf[i]) for (let k = 0; k < 3; k++) p[k] += fp[fi][k] / (n * n); return p; });
  const f0 = NV.length; NV.push(...fp); const idx = new Map<string, number>();
  for (const [kk, e] of E) { const p: V3 = [0, 0, 0]; for (let q = 0; q < 3; q++) p[q] = e.faces.length === 2 ? 0.25 * (V[e.a][q] + V[e.b][q]) + 0.25 * (fp[e.faces[0]][q] + fp[e.faces[1]][q]) : 0.5 * (V[e.a][q] + V[e.b][q]); idx.set(kk, NV.length); NV.push(p); }
  const NF: number[][] = []; F.forEach((f, fi) => f.forEach((a, j) => { const b = f[(j + 1) % f.length], z = f[(j + f.length - 1) % f.length]; NF.push([a, idx.get(key(a, b))!, f0 + fi, idx.get(key(z, a))!]); }));
  return [NV, NF]; }
// Where each new point sat on the coarser surface (before smoothing): old vertices stay, face points at the face average, edge points at the edge midpoint.
function linear([V, F]: Mesh, fine: Mesh): V3[] { const out: V3[] = V.map((v) => [...v] as V3); for (const f of F) { const p: V3 = [0, 0, 0]; for (const i of f) for (let k = 0; k < 3; k++) p[k] += V[i][k] / f.length; out.push(p); }
  const seen = new Set<string>(); for (const f of F) f.forEach((a, j) => { const b = f[(j + 1) % f.length], kk = a < b ? a + "_" + b : b + "_" + a; if (!seen.has(kk)) { seen.add(kk); out.push([(V[a][0] + V[b][0]) / 2, (V[a][1] + V[b][1]) / 2, (V[a][2] + V[b][2]) / 2]); } }); void fine; return out; }
const BOX: Mesh = [[[-1.3, -0.8, -0.8], [1.3, -0.8, -0.8], [1.3, 0.8, -0.8], [-1.3, 0.8, -0.8], [-1.3, -0.8, 0.8], [1.3, -0.8, 0.8], [1.3, 0.8, 0.8], [-1.3, 0.8, 0.8]], [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 4, 7, 3]]];
export default (el: HTMLElement, animated: boolean) => {
  const L: Mesh[] = [BOX]; for (let i = 0; i < 4; i++) L.push(subdivide(L[i])); const LIN = L.slice(1).map((m, i) => linear(L[i], m)); let cage = true; const N = 320, PER = 80;
  const d: Demo = { frames: N, fps: 30, aspect: 0.7, caption: "Catmull-Clark subdivision of a box. Each step splits every face into four quads and moves the points with fixed weights: face points go to the face's average, edge points blend the edge's ends with the two neighbouring face points, and old corners move towards their neighbours. The animation grows each level out of the flat split of the one before, so you can see the smoothing happen: 6 faces, then 24, 96, 384 and 1536, converging on a rounded shape. The button shows or hides the original box (the control cage).",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const lv = Math.min(3, Math.floor(k / PER)), t = Math.min(1, ((k % PER) / PER) * 1.6), e = t * t * (3 - 2 * t);
      const [FV, FF] = L[lv + 1]; const P0 = LIN[lv]; const V = FV.map((p, i) => [P0[i][0] + (p[0] - P0[i][0]) * e, P0[i][1] + (p[1] - P0[i][1]) * e, P0[i][2] + (p[2] - P0[i][2]) * e] as V3);
      const ang = 0.5 + (k / N) * Math.PI, ca = Math.cos(ang), sa = Math.sin(ang), ce = Math.cos(0.45), se = Math.sin(0.45), s = Math.min(w, h) * 0.3, ox = w / 2, oy = h * 0.54;
      const pr = (p: V3) => { const x = ca * p[0] + sa * p[2], z = -sa * p[0] + ca * p[2]; return [ox + x * s, oy - (ce * p[1] + se * z) * s, -se * p[1] + ce * z] as V3; };
      const Q = V.map(pr); const order = FF.map((f, i) => ({ i, z: f.reduce((a, j) => a + Q[j][2], 0) })).sort((a, b) => b.z - a.z);
      for (const { i } of order) { const f = FF[i]; const a = Q[f[0]], b = Q[f[1]], dd = Q[f[3]]; const nz = (b[0] - a[0]) * (dd[1] - a[1]) - (b[1] - a[1]) * (dd[0] - a[0]); if (nz < 0) continue;
        const A = V[f[0]], B = V[f[1]], D = V[f[3]]; const u: V3 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v: V3 = [D[0] - A[0], D[1] - A[1], D[2] - A[2]]; const n: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const nl = Math.hypot(...n) || 1; const l = Math.abs((0.4 * n[0] + 0.75 * n[1] + 0.5 * n[2]) / nl) * 0.7 + 0.3;
        ctx.fillStyle = "rgb(" + Math.round(90 + 150 * l) + "," + Math.round(60 + 90 * l) + "," + Math.round(110 + 110 * l) + ")"; ctx.beginPath(); f.forEach((j, m) => (m ? ctx.lineTo(Q[j][0], Q[j][1]) : ctx.moveTo(Q[j][0], Q[j][1]))); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "rgba(0,0,0," + (lv < 3 ? 0.35 : 0.15) + ")"; ctx.lineWidth = 0.7; ctx.stroke(); }
      if (cage) { const [BV, BF] = BOX; const BQ = BV.map(pr); ctx.strokeStyle = c.a1; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]); for (const f of BF) { ctx.beginPath(); f.forEach((j, m) => (m ? ctx.lineTo(BQ[j][0], BQ[j][1]) : ctx.moveTo(BQ[j][0], BQ[j][1]))); ctx.closePath(); ctx.stroke(); } ctx.setLineDash([]); }
      text(ctx, "level " + (lv + 1) + ": " + FF.length + " quads, " + FV.length + " points", 8, 16, c.ink, 12); text(ctx, e < 1 ? "smoothing the split of level " + lv : "smoothed", 8, h - 8, c.mut, 11); },
    extra(bar, refresh) { btn(bar, "Toggle cage", () => { cage = !cage; refresh(); }); } };
  return run(el, d, animated);
};
