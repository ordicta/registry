import { define, backdrop, tag, vignette, pal, camera, drawTris, hex, lerpc, type Tri, type V3 } from "../../../packages/visuals/src/kit.ts";
// Naive surface nets as in the isosurface library's surfaceNets: sample a density on a grid, give every cell whose 8
// corners disagree in sign one vertex at the average of its edge crossings (linear interpolation of the two corner
// values), and for each crossed edge along x, y or z join the four cells around it into a quad, wound by the low
// corner's sign. The field is a few summed metaballs minus a threshold. The mesh is drawn flat-shaded with its edges.
type Field = (x: number, y: number, z: number) => number;
export function surfaceNets(n: number, f: Field) {
  const idx = new Int32Array(n * n * n).fill(-1); const pos: V3[] = []; const quads: number[][] = [];
  const E: [number, number][] = []; for (let i = 0; i < 8; i++) for (let j = 1; j <= 4; j <<= 1) { const p = i ^ j; if (i <= p) E.push([i, p]); }
  const at = (x: number, y: number, z: number) => (z * n + y) * n + x; const s = new Float32Array(n * n * n);
  for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) s[at(x, y, z)] = f(x, y, z);
  for (let z = 0; z < n - 1; z++) for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) {
    const g: number[] = []; let mask = 0; for (let k = 0; k < 8; k++) { const v = s[at(x + (k & 1), y + ((k >> 1) & 1), z + ((k >> 2) & 1))]; g.push(v); if (v < 0) mask |= 1 << k; }
    if (mask === 0 || mask === 255) continue; const v: V3 = [0, 0, 0]; let c = 0;
    for (const [a, b] of E) { if (((mask >> a) & 1) === ((mask >> b) & 1)) continue; c++; const t = g[a] / (g[a] - g[b]); for (let d = 0; d < 3; d++) { const ba = (a >> d) & 1, bb = (b >> d) & 1; v[d] += ba !== bb ? (ba ? 1 - t : t) : ba; } }
    idx[at(x, y, z)] = pos.length; pos.push([x + v[0] / c, y + v[1] / c, z + v[2] / c]);
  }
  for (let z = 1; z < n - 1; z++) for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
    const i0 = idx[at(x, y, z)]; if (i0 < 0) continue; const inside = s[at(x, y, z)] < 0;
    const axes: [number[], number[], number[]][] = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]];
    for (const [e, u, w] of axes) { if ((s[at(x + e[0], y + e[1], z + e[2])] < 0) === inside) continue;
      const q = [idx[at(x, y, z)], idx[at(x - u[0], y - u[1], z - u[2])], idx[at(x - u[0] - w[0], y - u[1] - w[1], z - u[2] - w[2])], idx[at(x - w[0], y - w[1], z - w[2])]];
      if (q.some((k) => k < 0)) continue; quads.push(inside ? q : [q[0], q[3], q[2], q[1]]); }
  }
  return { pos, quads };
}
export default define<{ tris: Tri[]; nv: number; nq: number }>({ domain: "voxels", seed: 11, params: { grid: 26, balls: 5, threshold: 1 }, illustrative: true, animated: false,
  alt: "A smooth, lumpy blob made of five merged spheres, rendered as a faceted triangle mesh with its edges drawn in thin lines on a dark background. The mesh was extracted from a 26 by 26 by 26 grid of density samples with surface nets: one vertex per grid cell the surface passes through and one four-sided face for each grid edge it crosses, so the facets form a fairly regular quad pattern over the curved surface.",
  setup: (rand) => { const n = 26; const balls = Array.from({ length: 5 }, () => [6 + rand() * 14, 7 + rand() * 12, 6 + rand() * 14, 2.4 + rand() * 1.6]);
    const f: Field = (x, y, z) => { let s = 0; for (const [bx, by, bz, r] of balls) s += (r * r) / ((x - bx) ** 2 + (y - by) ** 2 + (z - bz) ** 2 + 1e-3); return 1 - s; };
    const { pos, quads } = surfaceNets(n, f); const p = pal("voxels"); const A = hex(p.a), B = hex(p.b); const tris: Tri[] = [];
    const W = (v: V3): V3 => [v[0] - n / 2, v[1] - n / 2, v[2] - n / 2];
    for (const q of quads) { const a = W(pos[q[0]]), b = W(pos[q[1]]), c = W(pos[q[2]]), d = W(pos[q[3]]); const col = lerpc(A, B, (a[1] + n / 2) / n); tris.push({ a, b, c, col, edge: "rgba(255,255,255,0.10)" }, { a, b: c, c: d, col, edge: "rgba(255,255,255,0.10)" }); }
    return { tris, nv: pos.length, nq: quads.length }; },
  draw(g, s) { backdrop(g, "voxels"); const p = pal("voxels"); const cam = camera([24, 18, 30], [0, 0, 0], 40); drawTris(g, cam, s.tris, { light: [-0.4, 0.9, 0.5], ambient: 0.3 });
    vignette(g, 0.3); tag(g, "Surface nets: one vertex per surface cell, one quad per crossed edge", 16, 16, { maxW: 600, color: p.glow }); tag(g, s.nv + " vertices, " + s.nq + " quads from a 26 x 26 x 26 grid", 16, 340, { size: 10 }); } });
