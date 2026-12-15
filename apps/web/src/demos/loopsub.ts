import { run, C, text, btn, type Demo } from "./kit.ts";
// Loop subdivision after libigl (include/igl/loop.cpp, MPL-2.0): every triangle becomes four. A new vertex on an interior edge is
// 3/8 of each edge end plus 1/8 of each of the two opposite corners; an old vertex keeps 1 - n*beta of itself and takes beta from each
// of its n neighbours, with beta = 3/16 when n = 3 and 3/(8n) otherwise. Between levels the demo slides from plain midpoint splitting
// to the Loop positions so the smoothing step is visible. Closed meshes only here.
type V = [number, number, number];
export function loopStep(P: V[], F: number[][]) {
  const key = (a: number, b: number) => (a < b ? a + "," + b : b + "," + a); const edges = new Map<string, { id: number; opp: number[]; a: number; b: number }>();
  const nb: Set<number>[] = P.map(() => new Set());
  for (const f of F) for (let j = 0; j < 3; j++) { const a = f[j], b = f[(j + 1) % 3], c = f[(j + 2) % 3]; nb[a].add(b); nb[b].add(a); const k = key(a, b); let e = edges.get(k); if (!e) { e = { id: P.length + edges.size, opp: [], a, b }; edges.set(k, e); } e.opp.push(c); }
  const NP: V[] = [], MP: V[] = [];
  P.forEach((p, i) => { const n = nb[i].size, beta = n === 3 ? 3 / 16 : 3 / (8 * n); const q: V = [p[0] * (1 - n * beta), p[1] * (1 - n * beta), p[2] * (1 - n * beta)]; for (const j of nb[i]) for (let t = 0; t < 3; t++) q[t] += P[j][t] * beta; NP.push(q); MP.push(p); });
  for (const e of edges.values()) { const A = P[e.a], B = P[e.b]; const q: V = [0, 0, 0], m: V = [0, 0, 0]; for (let t = 0; t < 3; t++) { m[t] = (A[t] + B[t]) / 2; q[t] = e.opp.length === 2 ? 0.375 * (A[t] + B[t]) + 0.125 * (P[e.opp[0]][t] + P[e.opp[1]][t]) : m[t]; } NP.push(q); MP.push(m); }
  const NF: number[][] = []; for (const f of F) { const [a, b, c] = f; const ab = edges.get(key(a, b))!.id, bc = edges.get(key(b, c))!.id, ca = edges.get(key(c, a))!.id; NF.push([a, ab, ca], [b, bc, ab], [ab, bc, ca], [bc, c, ca]); }
  return { P: NP, M: MP, F: NF };
}
export const CUBE: { P: V[]; F: number[][] } = { P: [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], F: [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [3, 7, 6], [3, 6, 2], [0, 4, 7], [0, 7, 3], [1, 2, 6], [1, 6, 5]] };
export default (el: HTMLElement, animated: boolean) => {
  const N = 480, LV = 3; let wire = true;
  const levels = [{ P: CUBE.P, M: CUBE.P, F: CUBE.F }]; for (let i = 0; i < LV; i++) { const s = loopStep(levels[i].P, levels[i].F); levels.push(s); }
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "A cube made of 12 triangles is refined three times with Loop subdivision while it turns. Each step first splits every triangle into four at the edge midpoints (nothing moves yet), then slides every vertex to its Loop position: new edge points take 3/8 from each end and 1/8 from the two opposite corners, and old corners move towards the average of their neighbours. The cube rounds off into a smooth blob that sits inside the original corners. Corners with fewer or more than six neighbours stay slightly flatter or pointier.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h);
      const t = (k / N) * (LV + 0.6); const lv = Math.min(LV, Math.floor(t)); const frac = Math.min(1, Math.max(0, (t - lv) * 1.6 - 0.2)); const ease = frac * frac * (3 - 2 * frac);
      const cur = lv === 0 ? levels[0] : levels[lv]; const prevAt = lv === 0 ? null : levels[lv];
      const pos: V[] = cur.P.map((p, i) => lv === 0 ? p : ([0, 1, 2].map((q) => prevAt!.M[i][q] + (p[q] - prevAt!.M[i][q]) * ease) as V));
      const ay = (k / N) * Math.PI * 2, ax = 0.55; const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
      const S = Math.min(w, h) * 0.26; const tr = (p: V): V => { const x = p[0] * cy + p[2] * sy, z0 = -p[0] * sy + p[2] * cy; const y = p[1] * cx - z0 * sx, z = p[1] * sx + z0 * cx; return [w * 0.5 + x * S, h * 0.52 - y * S, z]; };
      const Q = pos.map(tr); const L = [0.4, 0.75, 0.52]; const ll = Math.hypot(...L);
      const tris = cur.F.map((f) => { const a = Q[f[0]], b = Q[f[1]], cc = Q[f[2]]; return { f, z: (a[2] + b[2] + cc[2]) / 3 }; }).sort((p, q) => p.z - q.z);
      for (const T of tris) { const [a, b, cc] = T.f.map((i) => pos[i]); const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [cc[0] - a[0], cc[1] - a[1], cc[2] - a[2]]; const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const nl = Math.hypot(n[0], n[1], n[2]) || 1;
        const rn = tr([n[0] / nl, n[1] / nl, n[2] / nl]); const nx = (rn[0] - w * 0.5) / S, ny = -(rn[1] - h * 0.52) / S, nz = rn[2];
        const lam = Math.abs(nx * L[0] + ny * L[1] - nz * L[2]) / ll; const g = 40 + lam * 150; const A = Q[T.f[0]], B = Q[T.f[1]], D = Q[T.f[2]];
        ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(D[0], D[1]); ctx.closePath(); ctx.fillStyle = "rgb(" + Math.round(g * 0.55) + "," + Math.round(g * 0.85) + "," + Math.round(g) + ")"; ctx.fill(); if (wire) { ctx.strokeStyle = "rgba(255,180,84,0.55)"; ctx.lineWidth = 0.7; ctx.stroke(); } }
      // the original cage, for scale
      ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.lineWidth = 1; const QC = CUBE.P.map(tr); for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) { ctx.beginPath(); ctx.moveTo(QC[a][0], QC[a][1]); ctx.lineTo(QC[b][0], QC[b][1]); ctx.stroke(); }
      text(ctx, "level " + lv + ": " + cur.F.length + " triangles, " + cur.P.length + " vertices", 8, 16, c.ink, 11);
      text(ctx, lv === 0 ? "the input cage" : ease < 0.02 ? "split at midpoints" : ease > 0.98 ? "Loop positions" : "sliding to Loop positions", 8, 31, c.mut, 11); },
    extra(bar, refresh) { const b = btn(bar, "Edges: on", () => { wire = !wire; b.textContent = "Edges: " + (wire ? "on" : "off"); refresh(); }); } };
  return run(el, d, animated);
};
