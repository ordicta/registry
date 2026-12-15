import { svg, rect, line, circle, text, title, path, pline, poly } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
type P = [number, number];
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); rows.forEach((t, i) => { o += text(410, 116 + i * 19, t, "mut s"); }); return o; };

// hierarchical_pathfinding (src/path_cache/chunk.rs, MIT): border nodes at both ends of each open run, at cheaper tiles, and mid-run when longer than 6.
export function hpaSideNodes(costs: [number, number][]) { const cand = new Set<number>(); const solid = (i: number) => costs[i][0] < 0 || costs[i][1] < 0; const tc = (i: number) => costs[i][0] + costs[i][1];
  let has = false, gs = 0; const n = costs.length;
  for (let i = 0; i < n; i++) { const last = i === n - 1, s = solid(i); if (!s && !has) { has = true; gs = i; }
    if ((s || last) && has) { has = false; const ge = s ? i - 1 : i; const len = ge - gs + 1; cand.add(gs); cand.add(ge);
      if (len > 2) { let min = Math.min(tc(gs), tc(ge)); for (let g = gs + 1; g < ge; g++) { const c = tc(g); if (c < min) { cand.add(g); min = c; } } }
      if (len > 6) cand.add(Math.floor((gs + ge) / 2)); } }
  return [...cand].sort((a, b) => a - b); }

D["ai.hpa-hierarchical-pathfinding"] = { alt: "Left, a 16 by 12 tile grid split into four chunks of 8 by 6 by thicker lines, with some wall tiles. Along each chunk border the open runs carry small node dots on both sides of the border, at the ends of each run and in the middle of a long run. Thin lines inside each chunk join its nodes, standing for the cached paths. A start tile in the top-left chunk and a goal tile in the bottom-right chunk are joined by a thick path that goes start to node, across borders along the node graph, then node to goal. Right, the steps of the hierarchical_pathfinding crate.", svg: () => {
  let o = title("Hierarchical pathfinding (HPA*)", "Search a small graph of chunk entrances instead of every tile");
  o += rect(24, 70, 360, 270, "fl", 10);
  const gx = 40, gy = 84, s = 20, CW = 16, CH = 12; const wall = (x: number, y: number) => (x === 8 && (y === 1 || y === 2 || y === 9)) || (y === 6 && (x === 3 || x === 4 || x === 12)) || (x === 5 && y === 3) || (x === 11 && y === 9) || (x === 13 && y === 3);
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (wall(x, y)) o += rect(gx + x * s, gy + y * s, s, s, "sl2", 0);
  for (let i = 0; i <= CW; i++) o += line(gx + i * s, gy, gx + i * s, gy + CH * s, "ln", i % 8 === 0 ? 2 : 0.6);
  for (let j = 0; j <= CH; j++) o += line(gx, gy + j * s, gx + CW * s, gy + j * s, "ln", j % 6 === 0 ? 2 : 0.6);
  const C = (x: number, y: number): P => [gx + (x + 0.5) * s, gy + (y + 0.5) * s]; const nodes: P[] = [];
  // vertical border between x=7 and x=8, for rows 0..5 and 6..11
  for (const r0 of [0, 6]) { const costs: [number, number][] = []; for (let y = r0; y < r0 + 6; y++) costs.push([wall(7, y) ? -1 : 1, wall(8, y) ? -1 : 1]); for (const i of hpaSideNodes(costs)) { nodes.push([7, r0 + i], [8, r0 + i]); } }
  for (const c0 of [0, 8]) { const costs: [number, number][] = []; for (let x = c0; x < c0 + 8; x++) costs.push([wall(x, 5) ? -1 : 1, wall(x, 6) ? -1 : 1]); for (const i of hpaSideNodes(costs)) { nodes.push([c0 + i, 5], [c0 + i, 6]); } }
  const chunkOf = (p: P) => (p[0] >= 8 ? 1 : 0) + (p[1] >= 6 ? 2 : 0);
  for (let a = 0; a < nodes.length; a++) for (let b = a + 1; b < nodes.length; b++) if (chunkOf(nodes[a]) === chunkOf(nodes[b])) { const A = C(...nodes[a]), B = C(...nodes[b]); o += line(A[0], A[1], B[0], B[1], "a3", 0.6); }
  for (const n of nodes) { const p = C(...n); o += circle(p[0], p[1], 3.2, "fa1"); }
  const st = C(1, 1), gl = C(14, 10); const route: P[] = [st, C(7, 3), C(8, 3), C(11, 5), C(11, 6), gl].map((p) => p as P);
  o += pline(route, "a2", 2.4) + circle(st[0], st[1], 5, "fa2") + circle(gl[0], gl[1], 5, "fa2") + text(st[0] + 8, st[1] - 7, "start", "ink s") + text(gl[0] - 8, gl[1] - 8, "goal", "ink s", "end");
  o += text(40, 336, "blue: border nodes; violet: cached in-chunk paths; orange: route", "mut s");
  o += steps("hierarchical_pathfinding", ["1 split grid into chunks", "2 each shared side: open runs", "   (blocked if either tile wall)", "3 nodes at run ends, cheaper", "   tiles, mid if run > 6", "4 in chunk: Dijkstra node ->", "   all nodes, cache paths", "5 link node pairs across border", "6 query: start/goal -> nearest", "   node, A* on node graph", "7 edit: rebuild touched sides"]);
  return svg("Hierarchical pathfinding (HPA*)", "A grid in four chunks with border nodes, cached paths inside each chunk and a route from start to goal through the node graph, beside the steps of the hierarchical_pathfinding crate.", o, 352);
} };

// FidelityFX CACAO bilateral upsample (MIT): weight = exp(-d^2 / 5) x exp(-dz^2 / 0.01).
export const bilWeight = (d2: number, dz: number, s2 = 5, sz = 0.01) => Math.exp(-d2 / s2) * Math.exp(-(dz * dz) / sz);

D["rendering.depth-aware-bilateral-upsampling"] = { alt: "Left top, depth along one row of pixels: a near box on the left and a far wall on the right, drawn as two dashed levels. Below it, half-resolution AO samples as dots and two upsampled curves: plain bilinear as a dashed line that sags and ramps across the edge, and depth-aware as a solid line that steps sharply at the edge. Left bottom, the weight formula exp(-d^2 / 5.0) x exp(-dz^2 / 0.01) with sample values. Right, the steps of the CACAO upsample.", svg: () => {
  let o = title("Depth-aware bilateral upsampling", "Average the low-resolution samples that sit at the same depth as the pixel");
  o += rect(24, 70, 360, 270, "fl", 10);
  const x0 = 44, w = 320, N = 32; const X = (i: number) => x0 + (i + 0.5) * (w / N); const depth = (i: number) => (i < 15 ? 1.0 : 3.0); const aoTrue = (i: number) => (i < 15 ? (i > 11 ? 0.35 : 0.8) : 0.95);
  // depth profile
  const dy = (z: number) => 100 + (z - 1) * 14; o += text(36, 92, "depth along one row (near box, far wall)", "mut s");
  for (let i = 0; i < N; i++) o += rect(X(i) - w / N / 2, dy(depth(i)), w / N - 1, 4, depth(i) < 2 ? "fa1" : "fa3");
  // low-res samples (every 2 pixels)
  const lo: { ao: number; z: number }[] = []; for (let j = 0; j < N / 2; j++) lo.push({ ao: (aoTrue(2 * j) + aoTrue(2 * j + 1)) / 2, z: depth(2 * j) });
  const AY = (a: number) => 230 - a * 90; o += text(36, 148, "AO (up = brighter)", "mut s");
  for (let j = 0; j < N / 2; j++) o += circle(X(2 * j + 0.5), AY(lo[j].ao), 3.5, "fa2");
  const bil: P[] = [], bl: P[] = [];
  for (let i = 0; i < N; i++) { const u = (i - 0.5) / 2; const j0 = Math.max(0, Math.min(N / 2 - 2, Math.floor(u))); const t = Math.max(0, Math.min(1, u - j0)); bl.push([X(i), AY(lo[j0].ao * (1 - t) + lo[j0 + 1].ao * t)]);
    let sw = 0, sa = 0; for (let k = -2; k <= 2; k++) { const j = Math.round(u) + k; if (j < 0 || j >= N / 2) continue; const d = u - j; const wt = bilWeight(d * d, depth(i) - lo[j].z); sw += wt; sa += wt * lo[j].ao; } bil.push([X(i), AY(sa / sw)]); }
  o += pline(bl, "sk", 1.3, "", "4 3") + pline(bil, "a1", 2.2);
  o += text(X(17), AY(0.5) + 12, "dashed: bilinear leaks across", "mut s") + text(X(17), AY(0.5) + 26, "blue: depth-aware stays sharp", "a1 s");
  // weight formula
  o += text(36, 268, "weight = exp(-d^2 / 5.0) x exp(-dz^2 / 0.01)", "ink s");
  o += text(36, 286, "d: distance in low-res pixels; dz: view-depth gap", "mut s");
  o += text(36, 304, "1 px, same depth 0.82; dz 0.05 -> 0.64; dz 0.5 -> 0", "mut s");
  o += text(36, 322, "out = sum(w x AO) / sum(w), 5 x 5 or 7 x 7 window", "mut s");
  o += steps("CACAO bilateral upsample", ["1 AO at half resolution", "2 group loads AO + low depth", "   tile into shared memory", "   (smart: edge-aware blend)", "3 thread: 2 x 2 output pixels", "4 full-res depth -> view space", "5 for each window sample:", "   w = spatial x depth bell", "6 seed sums with 0.001 x", "   nearest sample", "7 out = sum(wAO) / sum(w)"]);
  return svg("Depth-aware bilateral upsampling", "A row of pixels across a depth edge with half-resolution AO samples, comparing bilinear and depth-aware upsampling, the weight formula, and the steps of the CACAO upsampler.", o, 352);
} };

// three.js Ray.intersectBox (MIT): slab intervals per axis, entry = max of entries, exit = min of exits.
export function slabT(o: number[], d: number[], mn: number[], mx: number[]) { let tmin = -Infinity, tmax = Infinity; const per: [number, number][] = [];
  for (let a = 0; a < o.length; a++) { const inv = 1 / d[a]; let t0 = (mn[a] - o[a]) * inv, t1 = (mx[a] - o[a]) * inv; if (inv < 0) [t0, t1] = [t1, t0]; per.push([t0, t1]); if (t0 > tmin || isNaN(tmin)) tmin = t0; if (t1 < tmax || isNaN(tmax)) tmax = t1; }
  return { tmin, tmax, per, hit: tmin <= tmax && tmax >= 0 }; }

D["geometry.ray-box-slab-test"] = { alt: "Left, a 2D box with its x slab (vertical strip) and y slab (horizontal strip) shaded across the panel. Ray 1 from the lower left passes through the box; ray 2 from the upper left passes above it. Below, interval bars for each ray: the x interval, the y interval and, for ray 1, their overlap from the later entry to the earlier exit, the part inside the box. Ray 2's intervals do not overlap, so it misses. Right, the steps of three.js Ray.intersectBox.", svg: () => {
  let o = title("Ray against box: the slab test", "Entry = latest slab entry, exit = earliest slab exit; hit if entry <= exit");
  o += rect(24, 70, 360, 270, "fl", 10);
  const ox = 40, oy = 80, W = 330, H = 170; const S = 40; const PX = (x: number) => ox + x * S, PY = (y: number) => oy + H - y * S;
  const mn = [3.2, 1.2], mx = [5.8, 2.8];
  o += rect(PX(mn[0]), oy, (mx[0] - mn[0]) * S, H, "sl", 0) + rect(ox, PY(mx[1]), W, (mx[1] - mn[1]) * S, "sl3", 0);
  o += rect(PX(mn[0]), PY(mx[1]), (mx[0] - mn[0]) * S, (mx[1] - mn[1]) * S, "sk", 0) + text(PX(mn[0]) + 4, oy + 12, "x slab", "a1 s") + text(ox + 4, PY(mx[1]) - 4, "y slab", "ink s");
  const r1 = { o: [0.4, 0.2], d: [1, 0.42] }, r2 = { o: [0.4, 4.0], d: [1, -0.18] };
  const draw = (r: { o: number[]; d: number[] }, cls: string, ah: string, lab: string, ty: number) => { const q = slabT(r.o, r.d, mn, mx); const tEnd = 7.6; let s = line(PX(r.o[0]), PY(r.o[1]), PX(r.o[0] + r.d[0] * tEnd), PY(r.o[1] + r.d[1] * tEnd), cls, 1.8, ah) + circle(PX(r.o[0]), PY(r.o[1]), 3.5, cls === "a2" ? "fa2" : "fa1");
    if (q.hit) { s += line(PX(r.o[0] + r.d[0] * q.tmin), PY(r.o[1] + r.d[1] * q.tmin), PX(r.o[0] + r.d[0] * q.tmax), PY(r.o[1] + r.d[1] * q.tmax), "a2", 4.5); }
    // interval bars
    const TX = (t: number) => 92 + t * 34; s += text(36, ty + 4, lab, "ink s");
    q.per.forEach((iv, a) => { const y = ty + 10 + a * 9; s += line(TX(Math.max(0, iv[0])), y, TX(Math.min(8, iv[1])), y, a ? "a3" : "a1", 4); });
    if (q.hit) s += line(TX(q.tmin), ty + 30, TX(q.tmax), ty + 30, "a2", 4) + text(TX(q.tmax) + 6, ty + 33, "inside: t " + q.tmin.toFixed(1) + " to " + q.tmax.toFixed(1), "ink s"); else s += text(TX(4.5), ty + 33, "no overlap: miss", "mut s");
    return s; };
  o += draw(r1, "a2", "ah2", "ray 1", 262) + draw(r2, "sk", "ah", "ray 2", 302);
  o += steps("three.js intersectBox", ["1 inv = 1 / d per axis", "2 inv >= 0: near = min plane", "   else near = max plane", "3 t = (plane - o) x inv", "4 tmin = max entries,", "   tmax = min exits", "5 early out: tmin > tmax", "6 NaN (0 x inf) ignored", "7 miss if tmax < 0", "8 t = tmin >= 0 ? tmin : tmax", "   (origin inside -> exit)"]);
  return svg("Ray against box: the slab test", "Two rays against a box drawn as the overlap of an x slab and a y slab, with each ray's slab intervals on a t axis, beside the steps of three.js Ray.intersectBox.", o, 352);
} };

D["geometry.half-edge-mesh"] = { alt: "Left top, two triangles sharing an edge, vertices v0 to v3. Each edge has two arrows pointing opposite ways: blue ones run round each triangle, violet ones round the outer boundary. Half-edges are numbered 0, 2, 4 in the first triangle, 3, 6, 8 in the second and 1, 5, 7, 9 on the boundary. The shared edge's half-edges 2 and 3 are orange, noted as twins with 3 = 2 XOR 1. Left bottom, the next, vertex and face arrays. Right, the steps of geometry-central's mesh builder.", svg: () => {
  let o = title("Half-edge mesh", "Two half-edges per edge; twin is index XOR 1; next goes round the face");
  o += rect(24, 70, 360, 270, "fl", 10);
  const V: P[] = [[90, 222], [210, 96], [210, 222], [330, 96]]; // 0 bottom-left, 1 top-mid, 2 bottom-mid, 3 top-right
  const vert = [0, 1, 1, 2, 2, 0, 1, 3, 3, 2]; // tail of each half-edge (from the cited construction)
  const tri = (a: P, b: P, c: P, cls: string) => poly([a, b, c], cls, 0);
  o += tri(V[0], V[1], V[2], "sl") + tri(V[2], V[1], V[3], "sl3");
  const cen0: P = [(V[0][0] + V[1][0] + V[2][0]) / 3, (V[0][1] + V[1][1] + V[2][1]) / 3], cen1: P = [(V[2][0] + V[1][0] + V[3][0]) / 3, (V[2][1] + V[1][1] + V[3][1]) / 3];
  const faceOf = [0, -1, 0, 1, 0, -1, 1, -1, 1, -1];
  for (let h = 0; h < 10; h++) { const a = V[vert[h]], b = V[vert[h ^ 1]]; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny); nx /= l; ny /= l;
    const f = faceOf[h]; const toward = f === 0 ? cen0 : f === 1 ? cen1 : null; let side = 1; if (toward) { side = (toward[0] - mx) * nx + (toward[1] - my) * ny > 0 ? 1 : -1; } else { const c: P = [210, 160]; side = (c[0] - mx) * nx + (c[1] - my) * ny > 0 ? -1 : 1; }
    const off = 7 * side; const ax = a[0] + (b[0] - a[0]) * 0.2 + nx * off, ay = a[1] + (b[1] - a[1]) * 0.2 + ny * off, bx = a[0] + (b[0] - a[0]) * 0.8 + nx * off, by = a[1] + (b[1] - a[1]) * 0.8 + ny * off;
    const hl = h === 2 || h === 3; o += line(ax, ay, bx, by, hl ? "a2" : f < 0 ? "a3" : "a1", hl ? 2 : 1.3, hl ? "ah2" : "ah1"); o += text(mx + nx * off * 2.3, my + ny * off * 2.3 + 4, String(h), hl ? "ink s" : "mut s", "middle"); }
  V.forEach((p, i) => { o += circle(p[0], p[1], 4.5, "fa2") + text(p[0] + (i === 0 ? -10 : 10), p[1] + (i === 0 || i === 2 ? 16 : -8), "v" + i, "ink s", "middle"); });
  o += text(36, 92, "orange: 2 and 3 are twins", "ink s") + text(36, 106, "3 = 2 XOR 1", "mut s");
  o += text(36, 262, "next   [2, 5, 4, 6, 0, 9, 8, 1, 3, 7]", "ink s");
  o += text(36, 280, "vertex [0, 1, 1, 2, 2, 0, 1, 3, 3, 2] (tail)", "ink s");
  o += text(36, 298, "face   [0, 2, 0, 1, 0, 2, 1, 2, 1, 2] (2 = boundary)", "ink s");
  o += text(36, 320, "violet arrows: the boundary loop, stored as face 2", "mut s");
  o += steps("geometry-central build", ["1 for each face corner:", "   directed edge tail -> tip", "2 reverse already made?", "   yes: use its twin (i ^ 1)", "   no: allocate a new pair", "3 set face, tail, v anchor", "4 link next from last corner;", "   close the face loop", "5 half-edges with no face:", "   walk into boundary loops", "6 edits rewrite a few entries"]);
  return svg("Half-edge mesh", "Two triangles with their ten half-edges, the shared edge's twins highlighted, the boundary loop, and the next, vertex and face arrays, beside the steps of geometry-central's builder.", o, 352);
} };

// PositionBasedDynamics shape matching (MIT), 2D: goals = c + R (x0 - c0), R from the polar decomposition of A.
export function shapeMatch2(x0: P[], x: P[]) { const n = x0.length; let c0: P = [0, 0], c: P = [0, 0]; for (let i = 0; i < n; i++) { c0 = [c0[0] + x0[i][0] / n, c0[1] + x0[i][1] / n]; c = [c[0] + x[i][0] / n, c[1] + x[i][1] / n]; }
  let a = 0, b = 0, cc = 0, d = 0; for (let i = 0; i < n; i++) { const p = [x[i][0] - c[0], x[i][1] - c[1]], q = [x0[i][0] - c0[0], x0[i][1] - c0[1]]; a += p[0] * q[0]; b += p[0] * q[1]; cc += p[1] * q[0]; d += p[1] * q[1]; }
  const th = Math.atan2(cc - b, a + d); const cs = Math.cos(th), sn = Math.sin(th);
  return { c, th, goals: x0.map((p) => { const q = [p[0] - c0[0], p[1] - c0[1]]; return [c[0] + cs * q[0] - sn * q[1], c[1] + sn * q[0] + cs * q[1]] as P; }) }; }

D["physics.shape-matching-soft-bodies"] = { alt: "Left, three groups of nine particles in a row: the rest shape as a 3 by 3 grid, the particles after a hit, scattered and skewed, and the goals, the rest shape rotated by the best-fit rotation and placed on the current centre, drawn as hollow circles with arrows from each particle to its goal. Below, the formulas for the centre, the matrix A, the rotation R, the goals and the correction. Right, the steps of the PositionBasedDynamics shape matching solve.", svg: () => {
  let o = title("Shape matching", "Fit the rest shape to the particles with the best rotation, then pull them towards it");
  o += rect(24, 70, 360, 270, "fl", 10);
  const rest: P[] = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) rest.push([i - 1, j - 1]);
  const cur: P[] = rest.map(([x, y]) => { const sx = x * 1.25 + y * 0.45, sy = y * 0.62; const th = 0.35; return [Math.cos(th) * sx - Math.sin(th) * sy + 0.1, Math.sin(th) * sx + Math.cos(th) * sy - 0.1] as P; });
  const sm = shapeMatch2(rest, cur); const S = 26;
  const panel = (cx: number, cy: number, label: string) => text(cx, 196, label, "mut s", "middle") + circle(cx, cy, 2, "fa2");
  const T = (cx: number, cy: number, p: P): P => [cx + p[0] * S, cy - p[1] * S];
  const c1: P = [84, 140], c2: P = [204, 140], c3: P = [324, 140];
  rest.forEach((p) => { const q = T(c1[0], c1[1], p); o += circle(q[0], q[1], 4, "fa1"); }); o += panel(c1[0], c1[1], "rest shape");
  cur.forEach((p) => { const q = T(c2[0], c2[1], [p[0] - sm.c[0], p[1] - sm.c[1]]); o += circle(q[0], q[1], 4, "fa3"); }); o += panel(c2[0], c2[1], "after a hit");
  cur.forEach((p, i) => { const q = T(c3[0], c3[1], [p[0] - sm.c[0], p[1] - sm.c[1]]); const g = T(c3[0], c3[1], [sm.goals[i][0] - sm.c[0], sm.goals[i][1] - sm.c[1]]); o += circle(q[0], q[1], 4, "fa3") + circle(g[0], g[1], 5, "sk") + line(q[0], q[1], q[0] + (g[0] - q[0]) * 0.8, q[1] + (g[1] - q[1]) * 0.8, "a2", 1.3, "ah2"); });
  o += panel(c3[0], c3[1], "goals: rest shape, rotated");
  o += line(118, 140, 160, 140, "sk", 1.2, "ah") + line(240, 140, 280, 140, "sk", 1.2, "ah");
  o += text(36, 226, "c = weighted centre now, c0 = at rest", "mut s");
  o += text(36, 246, "A = sum w (x - c)(x0 - c0)^T", "ink s");
  o += text(36, 266, "R = rotation part of A (polar decomposition)", "ink s");
  o += text(36, 286, "goal = c + R (x0 - c0)", "ink s");
  o += text(36, 306, "x += (goal - x) x stiffness / clusters", "ink s");
  o += text(36, 326, "fitted turn here: " + ((sm.th * 180) / Math.PI).toFixed(0) + " degrees", "mut s");
  o += steps("PBD shape matching", ["1 w = 1 / (invMass + 1e-6)", "2 rest centre c0 (once)", "3 current centre c", "4 A = sum w p q^T", "   p = x - c, q = x0 - c0", "5 R = polar(A), iterate", "   (or R = A to allow stretch)", "6 goal = c + R q", "7 corr = (goal - x) x k", "8 apply corr / cluster count", "   skip pinned particles"]);
  return svg("Shape matching", "A 3 by 3 particle square at rest, squashed after a hit, and the best-fit rotated rest shape drawn as goals with arrows pulling the particles back, beside the steps of PositionBasedDynamics shape matching.", o, 352);
} };
