import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Loop subdivision after libigl (include/igl/loop.cpp, MPL-2.0) applied to a 12-triangle cube: levels 0 to 3 side by side, flat shaded.
type V = [number, number, number];
function loopStep(P: V[], F: number[][]) { const key = (a: number, b: number) => (a < b ? a + "," + b : b + "," + a); const E = new Map<string, { id: number; opp: number[]; a: number; b: number }>(); const nb: Set<number>[] = P.map(() => new Set());
  for (const f of F) for (let j = 0; j < 3; j++) { const a = f[j], b = f[(j + 1) % 3], c = f[(j + 2) % 3]; nb[a].add(b); nb[b].add(a); const k = key(a, b); let e = E.get(k); if (!e) { e = { id: P.length + E.size, opp: [], a, b }; E.set(k, e); } e.opp.push(c); }
  const NP: V[] = P.map((p, i) => { const n = nb[i].size, be = n === 3 ? 3 / 16 : 3 / (8 * n); const q = p.map((x) => x * (1 - n * be)) as V; for (const j of nb[i]) for (let t = 0; t < 3; t++) q[t] += P[j][t] * be; return q; });
  for (const e of E.values()) NP.push([0, 1, 2].map((t) => 0.375 * (P[e.a][t] + P[e.b][t]) + 0.125 * (P[e.opp[0]][t] + P[e.opp[1]][t])) as V);
  const NF: number[][] = []; for (const [a, b, c] of F) { const ab = E.get(key(a, b))!.id, bc = E.get(key(b, c))!.id, ca = E.get(key(c, a))!.id; NF.push([a, ab, ca], [b, bc, ab], [ab, bc, ca], [bc, c, ca]); } return { P: NP, F: NF }; }
type St = { L: { P: V[]; F: number[][] }[] };
export default define<St>({ domain: "geometry", seed: 1, params: { input: "cube, 12 triangles", levels: 3 }, illustrative: true, animated: false,
  alt: "Four shaded meshes in a row on a dark background, each with thin orange edges. The first is a cube made of 12 triangles. The second, after one Loop step, has 48 triangles and already looks like a faceted rounded box. The third has 192 triangles and the fourth 768, and both are smooth rounded blobs that sit well inside the faint outline of the original cube drawn around each one.",
  setup: () => { const P: V[] = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]; const F = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [3, 7, 6], [3, 6, 2], [0, 4, 7], [0, 7, 3], [1, 2, 6], [1, 6, 5]];
    const L = [{ P, F }]; for (let i = 0; i < 3; i++) L.push(loopStep(L[i].P, L[i].F)); return { L }; },
  draw(g, s) { backdrop(g, "geometry", false); const p = pal("geometry"); const { ctx } = g; const ay = 0.7, ax = 0.5; const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
    s.L.forEach((m, li) => { const ox = 85 + li * 157, oy = 190, S = 46; const tr = (q: V): V => { const x = q[0] * cy + q[2] * sy, z0 = -q[0] * sy + q[2] * cy; return [ox + x * S, oy - (q[1] * cx - z0 * sx) * S, q[1] * sx + z0 * cx]; };
      const Q = m.P.map(tr); const tris = m.F.map((f) => ({ f, z: (Q[f[0]][2] + Q[f[1]][2] + Q[f[2]][2]) / 3 })).sort((a, b) => a.z - b.z);
      for (const T of tris) { const [a, b, c] = T.f.map((i) => m.P[i]); const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const nl = Math.hypot(n[0], n[1], n[2]) || 1;
        const lam = Math.abs(n[0] * 0.35 + n[1] * 0.8 + n[2] * 0.48) / nl; const gl = 45 + lam * 160; const A = Q[T.f[0]], B = Q[T.f[1]], D = Q[T.f[2]];
        ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(D[0], D[1]); ctx.closePath(); ctx.fillStyle = "rgb(" + Math.round(gl * 0.55) + "," + Math.round(gl * 0.85) + "," + Math.round(gl) + ")"; ctx.fill(); ctx.strokeStyle = "rgba(255,180,84," + (li < 3 ? 0.6 : 0.3) + ")"; ctx.lineWidth = 0.6; ctx.stroke(); }
      if (li) { const QC = s.L[0].P.map(tr); ctx.strokeStyle = "rgba(255,255,255,0.22)"; ctx.lineWidth = 1; for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) { ctx.beginPath(); ctx.moveTo(QC[a][0], QC[a][1]); ctx.lineTo(QC[b][0], QC[b][1]); ctx.stroke(); } }
      tag(g, "level " + li + ": " + m.F.length + " triangles", ox, 312, { align: "center", size: 10, color: li ? p.glow : undefined }); });
    vignette(g, 0.1); tag(g, "Loop subdivision: each step splits every triangle in four and smooths", 16, 30, { maxW: 610, color: p.glow }); } });
