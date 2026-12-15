import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Triangle mesh voxelisation run for real in the shape of Godot's Voxelizer::_plot_face (scene/3d/voxelizer.cpp, MIT):
// a procedural torus mesh (24 x 12 quads, 576 triangles) is pushed down a 32^3 octree; a child cell is kept only if
// Geometry3D::triangle_box_overlap (Akenine-Moller's 13-axis separating-axis test) says the triangle touches it. The kept
// leaves are drawn as shaded cubes, with the source mesh's wireframe on the left for comparison.
type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cr = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function triBox(c: V3, h: number, t: V3[]) { const v = t.map((p) => sub(p, c)); const e = [sub(v[1], v[0]), sub(v[2], v[1]), sub(v[0], v[2])];
  for (const ed of e) for (let ax = 0; ax < 3; ax++) { const a: V3 = [0, 0, 0]; a[ax] = 1; const n = cr(a, ed); const p0 = dt(v[0], n), p1 = dt(v[1], n), p2 = dt(v[2], n); const r = h * (Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2])); if (Math.min(p0, p1, p2) > r || Math.max(p0, p1, p2) < -r) return false; }
  for (let ax = 0; ax < 3; ax++) { if (Math.min(v[0][ax], v[1][ax], v[2][ax]) > h || Math.max(v[0][ax], v[1][ax], v[2][ax]) < -h) return false; }
  const n = cr(e[0], e[1]); return Math.abs(dt(n, v[0])) <= h * (Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2])); }
type S = { tris: V3[][]; vox: V3[]; h: number; visited: number };
export default define<S>({ domain: "voxels", seed: 6, params: { mesh: "torus 24 x 12", triangles: 576, depth: 5, grid: 32 }, illustrative: true, animated: false,
  alt: "On the left, the wireframe of a tilted torus made of a few hundred triangles. On the right, the same torus after voxelisation at 32 cells across: a ring of small shaded blue cubes that follows the surface, hollow inside, with stair steps where the surface curves. A label gives the number of voxels and how few of the octree's cells were ever touched compared with a full tree.",
  setup: () => { const R = 0.62, r = 0.26, NU = 24, NV = 12; const tilt = 0.55; const P = (i: number, j: number): V3 => { const u = (i / NU) * Math.PI * 2, v = (j / NV) * Math.PI * 2; const x = (R + r * Math.cos(v)) * Math.cos(u), z = (R + r * Math.cos(v)) * Math.sin(u), y = r * Math.sin(v); return [x, y * Math.cos(tilt) - z * Math.sin(tilt), y * Math.sin(tilt) + z * Math.cos(tilt)]; };
    const tris: V3[][] = []; for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); tris.push([a, b, c], [a, c, d]); }
    const keep = new Map<string, V3>(); const seen = new Set<string>(); const D = 5;
    const rec = (c: V3, h: number, lvl: number, t: V3[]) => { seen.add(lvl + ":" + c.map((x) => x.toFixed(5)).join(",")); if (lvl === D) { keep.set(c.map((x) => x.toFixed(5)).join(","), c); return; } const q = h / 2; for (let i = 0; i < 8; i++) { const cc: V3 = [c[0] + (i & 1 ? q : -q), c[1] + (i & 2 ? q : -q), c[2] + (i & 4 ? q : -q)]; if (triBox(cc, q, t)) rec(cc, q, lvl + 1, t); } };
    for (const t of tris) rec([0, 0, 0], 1, 0, t); return { tris, vox: [...keep.values()], h: 1 / 32, visited: seen.size }; },
  draw(g, s) { backdrop(g, "voxels", true); const p = pal("voxels"); const { ctx } = g; const ang = 0.5, ca = Math.cos(ang), sa = Math.sin(ang), ce = Math.cos(0.5), se = Math.sin(0.5);
    const pr = (q: V3, ox: number): [number, number, number] => { const x = ca * q[0] + sa * q[2], z = -sa * q[0] + ca * q[2]; return [ox + x * 150, 196 - (ce * q[1] + se * z) * 150, -se * q[1] + ce * z]; };
    ctx.strokeStyle = p.glow; ctx.globalAlpha = 0.55; ctx.lineWidth = 0.7; for (const t of s.tris) { const Q = t.map((q) => pr(q, 165)); ctx.beginPath(); ctx.moveTo(Q[0][0], Q[0][1]); ctx.lineTo(Q[1][0], Q[1][1]); ctx.lineTo(Q[2][0], Q[2][1]); ctx.closePath(); ctx.stroke(); } ctx.globalAlpha = 1;
    const faces: [number[], V3][] = [[[0, 2, 6, 4], [-1, 0, 0]], [[1, 3, 7, 5], [1, 0, 0]], [[0, 1, 5, 4], [0, -1, 0]], [[2, 3, 7, 6], [0, 1, 0]], [[0, 1, 3, 2], [0, 0, -1]], [[4, 5, 7, 6], [0, 0, 1]]];
    const vis = faces.filter(([, n]) => -se * n[1] + ce * (-sa * n[0] + ca * n[2]) < 0).map(([f, n]) => { const l = Math.max(0, 0.35 * n[0] + 0.8 * n[1] + 0.45 * n[2]) * 0.75 + 0.25; return { f, col: "rgb(" + Math.round(40 + 120 * l) + "," + Math.round(80 + 140 * l) + "," + Math.round(170 + 85 * l) + ")" }; });
    const h = s.h; const order = s.vox.map((c) => ({ c, z: pr(c, 0)[2] })).sort((a, b) => b.z - a.z);
    for (const { c } of order) { const Q: [number, number, number][] = []; for (let i = 0; i < 8; i++) Q.push(pr([c[0] + (i & 1 ? h : -h), c[1] + (i & 2 ? h : -h), c[2] + (i & 4 ? h : -h)], 470)); for (const { f, col } of vis) { ctx.fillStyle = col; ctx.beginPath(); f.forEach((i, j) => (j ? ctx.lineTo(Q[i][0], Q[i][1]) : ctx.moveTo(Q[i][0], Q[i][1]))); ctx.closePath(); ctx.fill(); } }
    let full = 0; for (let i = 0; i <= 5; i++) full += 8 ** i;
    vignette(g, 0.15); tag(g, "Triangle mesh to voxels: keep only octree cells a triangle overlaps", 16, 16, { maxW: 600, color: p.glow }); tag(g, s.tris.length + " triangles", 165, 344, { align: "center", size: 11 }); tag(g, s.vox.length + " voxels at 32 across; " + s.visited + " of " + full + " octree cells touched", 470, 344, { align: "center", size: 11, maxW: 330 }); } });
