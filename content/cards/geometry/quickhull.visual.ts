import { define, backdrop, tag, vignette, dot, glowLine, pal, camera, project, drawTris, v3, type V3, type Tri } from "../../../packages/visuals/src/kit.ts";
// 3D quickhull run for real on 160 random points (initial tetrahedron from extreme points, outside sets per face,
// furthest point first, visible faces, horizon, new faces from the horizon to the eye point, points reassigned).
// The picture stops part-way: the eye point (white), the faces it can see (orange, about to be deleted), the horizon
// loop (bright) and the points still outside (blue). Triangles only; coplanar faces are not merged here.
interface F { v: [number, number, number]; n: V3; d: number; out: number[]; dead?: boolean }
interface S { pts: V3[]; faces: F[]; eye: number; vis: F[]; horizon: [number, number][]; outside: number[]; iters: number }
function plane(p: V3[], a: number, b: number, c: number): [V3, number] { const n = v3.norm(v3.cross(v3.sub(p[b], p[a]), v3.sub(p[c], p[a]))); return [n, v3.dot(n, p[a])]; }
export default define<S>({ domain: "geometry", seed: 21, params: { points: 160, stopAfter: 9 }, illustrative: true, animated: false,
  alt: "A three-dimensional cloud of small pink dots around a partly built convex hull made of translucent rose-coloured triangles. One white point floats outside the hull; the triangles it can see are shaded orange, and a bright cream loop of edges marks the horizon where those faces meet the faces it cannot see. Quickhull will delete the orange faces and fan new triangles from the horizon to the white point. Dimmer dots inside the hull have already been discarded.",
  setup: (rand) => { const pts: V3[] = []; while (pts.length < 160) { const p: V3 = [rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1]; const r = Math.hypot(...p); if (r < 1) pts.push([p[0] * 1.3, p[1] * (0.8 + 0.2 * p[0]), p[2]]); }
    // initial tetrahedron from extremes (same order as quickhull3d: widest axis pair, furthest from line, furthest from plane)
    let ax = 0, best = -1, i0 = 0, i1 = 0; for (let a = 0; a < 3; a++) { let lo = 0, hi = 0; pts.forEach((p, i) => { if (p[a] < pts[lo][a]) lo = i; if (p[a] > pts[hi][a]) hi = i; }); if (pts[hi][a] - pts[lo][a] > best) { best = pts[hi][a] - pts[lo][a]; ax = a; i0 = lo; i1 = hi; } }
    const dir = v3.norm(v3.sub(pts[i1], pts[i0])); let i2 = 0, bd = -1; pts.forEach((p, i) => { const q = v3.sub(p, pts[i0]); const d = v3.len(v3.sub(q, v3.mul(dir, v3.dot(q, dir)))); if (d > bd) { bd = d; i2 = i; } });
    const [n0, d0] = plane(pts, i0, i1, i2); let i3 = 0; bd = -1; pts.forEach((p, i) => { const d = Math.abs(v3.dot(n0, p) - d0); if (d > bd) { bd = d; i3 = i; } }); void ax;
    let faces: F[] = []; const add = (a: number, b: number, c: number) => { const [n, d] = plane(pts, a, b, c); const f: F = { v: [a, b, c], n, d, out: [] }; faces.push(f); return f; };
    if (v3.dot(n0, pts[i3]) - d0 > 0) { add(i0, i2, i1); add(i0, i1, i3); add(i1, i2, i3); add(i2, i0, i3); } else { add(i0, i1, i2); add(i0, i3, i1); add(i1, i3, i2); add(i2, i3, i0); }
    const eps = 1e-9; const assign = (cands: number[], fs: F[]) => { for (const i of cands) { let bf: F | null = null, bdist = eps; for (const f of fs) { const d = v3.dot(f.n, pts[i]) - f.d; if (d > bdist) { bdist = d; bf = f; } } if (bf) bf.out.push(i); } };
    assign(pts.map((_, i) => i).filter((i) => ![i0, i1, i2, i3].includes(i)), faces);
    let iters = 0, eye = -1, vis: F[] = [], horizon: [number, number][] = [];
    for (;;) { const ef = faces.find((f) => !f.dead && f.out.length); if (!ef) break; eye = ef.out.reduce((a, i) => (v3.dot(ef.n, pts[i]) - ef.d > v3.dot(ef.n, pts[a]) - ef.d ? i : a), ef.out[0]);
      vis = faces.filter((f) => !f.dead && v3.dot(f.n, pts[eye]) - f.d > eps); const edges = new Set<string>(); for (const f of vis) for (let k = 0; k < 3; k++) edges.add(f.v[k] + "," + f.v[(k + 1) % 3]);
      horizon = []; for (const f of vis) for (let k = 0; k < 3; k++) { const a = f.v[k], b = f.v[(k + 1) % 3]; if (!edges.has(b + "," + a)) horizon.push([a, b]); }
      if (iters === 9) break; iters++;
      const orphans: number[] = []; for (const f of vis) { f.dead = true; orphans.push(...f.out.filter((i) => i !== eye)); f.out = []; }
      const nf = horizon.map(([a, b]) => add(a, b, eye)); assign(orphans, nf); faces = faces.filter((f) => !f.dead); }
    const outside = faces.flatMap((f) => f.out); return { pts, faces, eye, vis, horizon, outside, iters }; },
  draw(g, s) { backdrop(g, "geometry"); const { ctx } = g; const p = pal("geometry"); const cam = camera([2.7, 1.6, 3.1], [0, -0.05, 0], 42, 320, 196, 330);
    const out = new Set(s.outside); for (const [i, q] of s.pts.entries()) { if (out.has(i) || i === s.eye) continue; const [x, y] = project(cam, q); dot(ctx, x, y, 1.6, "rgba(160,200,230,0.35)"); }
    const vis = new Set(s.vis); const tris: Tri[] = s.faces.map((f) => ({ a: s.pts[f.v[0]], b: s.pts[f.v[1]], c: s.pts[f.v[2]], col: vis.has(f) ? [1, 0.62, 0.25] : [p.A[0] * 0.7, p.A[1] * 0.7, p.A[2] * 0.7], alpha: vis.has(f) ? 0.85 : 0.55, edge: "rgba(255,255,255,0.18)" }));
    drawTris(g, cam, tris, { light: [-0.4, 0.9, 0.5], ambient: 0.35 });
    for (const [a, b] of s.horizon) { const A = project(cam, s.pts[a]), B = project(cam, s.pts[b]); glowLine(ctx, [[A[0], A[1]], [B[0], B[1]]], "#fff3c4", 2.2, 10); }
    for (const i of s.outside) { if (i === s.eye) continue; const [x, y] = project(cam, s.pts[i]); dot(ctx, x, y, 2.4, p.a, 5); }
    const E = project(cam, s.pts[s.eye]); dot(ctx, E[0], E[1], 5, "#ffffff", 14);
    vignette(g, 0.35); tag(g, "quickhull: add the furthest point, replace the faces it sees", 16, 22, { maxW: 430 }); tag(g, "step " + (s.iters + 1), 624, 22, { align: "right", size: 10, maxW: 120 });
    tag(g, "white: eye point   orange: visible faces   bright loop: horizon   pink: still outside", 320, 344, { align: "center", size: 10, maxW: 600 }); } });
