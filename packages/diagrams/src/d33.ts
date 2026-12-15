import { svg, rect, line, circle, text, title, pline, poly } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
type P = [number, number];
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); const dy = Math.min(19, 222 / rows.length); rows.forEach((t, i) => { o += text(410, 116 + i * dy, t, "mut s"); }); return o; };

// Froxel volumetric fog (Godot volumetric_fog_process.glsl, MIT): a frustum-shaped 3D grid whose depth slices grow with distance.
D["rendering.froxel-volumetric-fog"] = { alt: "Left, a top-down view of the camera's view frustum cut into a grid of froxels: columns follow the screen across, and depth slices get longer with distance because the slice depth is the fog length times a power of the slice coordinate. Sunlight comes in at an angle and a long wall casts a shadow band across the frustum, so the froxels inside the band get no light. One column is marked with the front-to-back walk that adds each slice's light, dimmed by the transmittance so far. Right, the passes Godot runs each frame.", svg: () => {
  let o = title("Froxel volumetric fog", "Light a 3D grid shaped like the view frustum, then sum it front to back");
  o += rect(24, 70, 360, 270, "fl", 10);
  const cam: P = [44, 205], far = 360, half = 0.42; const N = 8, cols = 6, spread = 2;
  const zAt = (u: number) => Math.pow(u, spread) * (far - cam[0]);
  const at = (u: number, s: number): P => { const z = zAt(u); return [cam[0] + z, cam[1] + s * z * half]; };
  // shadow wedge from a wall
  const wall: P[] = [[115, 130], [305, 130]]; o += poly([[115, 130], [305, 130], [359.6, 312], [169.6, 312]], "sl3", 0);
  for (let i = 0; i <= N; i++) { const u = i / N; o += line(...at(u, -1), ...at(u, 1), "ln", 1); }
  for (let j = 0; j <= cols; j++) { const s = -1 + (2 * j) / cols; o += line(...cam, ...at(1, s), "ln", 1); }
  o += line(...wall[0], ...wall[1], "sk", 4) + text(80, 134, "wall", "mut s");
  o += line(318, 80, 330, 118, "a2", 2, "ah2") + text(338, 96, "sun", "a2 s");
  o += circle(cam[0], cam[1], 5, "fa1") + text(30, 238, "camera", "mut s");
  const s0 = -1 + 2 * (3.5 / cols); const pts: P[] = []; for (let i = 0; i < N; i++) pts.push(at((i + 0.5) / N, s0 - 1 / cols));
  pts.forEach((p, i) => { o += circle(p[0], p[1], 3.5, i < 4 ? "fa2" : "fa3"); });
  o += pline(pts, "a1", 1.5, "ah1") + text(232, 330, "slices grow with distance", "mut s") + text(40, 330, "walk: add light x transmittance", "a1 s");
  o += text(36, 92, "orange: lit froxels; purple: in shadow", "mut s");
  o += steps("Godot, each frame", ["1 grid W x H x depth slices,", "   depth = length x u^spread", "2 fill density, colour from", "   fog volumes (atomics)", "3 per froxel: light from sun,", "   omni, spot via the cluster", "   list, shadow maps, and a", "   phase function (g)", "4 jitter + blend with last", "   frame (reprojection)", "5 walk each column front to", "   back: Beer-Lambert", "6 shader: one 3D texture", "   lookup per pixel"]);
  return svg("Froxel volumetric fog", "A top-down frustum split into froxels whose depth slices grow with distance, a wall's shadow band through the fog, one column walked front to back, and Godot's passes.", o, 352);
} };

// Height-field water ripples (three.js webgl_gpgpu_water.html, MIT): new = (N + S + E + W) / 2 - previous, times damping.
D["water.heightfield-water-ripples"] = { alt: "Left top, a side view of a row of water columns. One column is highlighted with its current height, its height one step earlier drawn dashed, and its two neighbours. Left bottom, the five-point stencil on the grid: the new height of the centre cell is half the sum of its four neighbours minus its own previous height, then multiplied by a damping factor just under 1. A ring of raised and lowered cells spreads out from a drop. Right, the steps three.js runs each frame on the GPU, ping-ponging two textures.", svg: () => {
  let o = title("Height-field water ripples", "Each cell's next height comes from its neighbours now and itself one step ago");
  o += rect(24, 70, 360, 270, "fl", 10);
  const base = 180, xs = 40, cw = 22; const h = [0, 2, 5, 9, 4, -6, -14, -6, 4, 9, 5, 2, 0, 0, 0];
  h.forEach((v, i) => { const x = xs + i * cw; o += rect(x, base - 40 - v, cw - 3, 40 + v + 10, i === 7 ? "sl" : "sl3"); });
  o += line(xs + 7 * cw - 2, base - 40 - 2, xs + 8 * cw - 1, base - 40 - 2, "a2", 2, "", "4 3") + text(xs + 8 * cw + 4, base - 44, "same cell, one step ago", "a2 s");
  o += text(xs, 92, "side view: columns of water (height u)", "mut s") + line(xs, base + 10, xs + h.length * cw, base + 10, "ln", 1);
  // stencil
  const gx = 80, gy = 270, s = 22; const cells: [number, number, string][] = [[0, -1, "N"], [0, 1, "S"], [1, 0, "E"], [-1, 0, "W"], [0, 0, "C"]];
  for (const [dx, dy, l] of cells) { o += rect(gx + dx * s - s / 2, gy + dy * s - s / 2, s - 2, s - 2, l === "C" ? "sl" : "sl2", 3) + text(gx + dx * s - 1, gy + dy * s + 4, l, "ink s", "middle"); }
  o += text(140, 252, "new C = (N + S + E + W) / 2", "ink s") + text(140, 270, "        - C one step ago", "ink s") + text(140, 288, "then x damping (0.93 to 0.999)", "a2 s") + text(140, 314, "2D wave equation at the", "mut s") + text(140, 330, "largest stable step", "mut s");
  o += steps("three.js GPGPU water", ["1 texture: x = height now,", "   y = height one step ago", "2 fragment shader per cell:", "   read 4 neighbours", "3 new = (sum / 2 - y) x", "   viscosity (damping)", "4 a drop: subtract a cosine", "   bump under the pointer", "5 write x = new, y = old x", "6 swap the two textures", "7 vertex shader: height from", "   x, normal from neighbour", "   differences"]);
  return svg("Height-field water ripples", "A side view of water columns with one cell's previous height dashed, the five-point stencil and the update rule, beside the steps three.js runs per frame.", o, 352);
} };

// Polygon mass properties (Box2D geometry.c, MIT): fan triangles from the first vertex, sum area, centroid and second moment, then shift to the centroid.
D["physics.polygon-mass-properties"] = { alt: "Left, a convex hexagon split into a fan of four triangles from its first vertex. Each triangle shows its own centroid as a small dot, sized by its signed area; the overall centre of mass is the area-weighted average of those dots, drawn as a larger ring. A dashed arrow from the first vertex to the centre of mass shows the parallel-axis shift used to move the rotational inertia from the reference point to the centre of mass. Right, the steps Box2D follows.", svg: () => {
  let o = title("Polygon mass properties", "Mass, centre of mass and rotational inertia from a fan of triangles");
  o += rect(24, 70, 360, 270, "fl", 10);
  const V: P[] = [[90, 290], [250, 300], [330, 220], [290, 120], [150, 100], [70, 180]];
  const cls = ["sl", "sl2", "sl3", "sl"];
  let A = 0, cx = 0, cy = 0;
  for (let i = 1; i < V.length - 1; i++) { const a = V[0], b = V[i], c = V[i + 1]; o += poly([a, b, c], cls[i - 1], 0) + poly([a, b, c], "ln", 1);
    const ar = 0.5 * Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])); const g: P = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]; A += ar; cx += ar * g[0]; cy += ar * g[1];
    o += circle(g[0], g[1], 2 + Math.sqrt(ar) / 22, "fa2"); }
  cx /= A; cy /= A; o += poly(V, "sk", 2) + circle(V[0][0], V[0][1], 5, "fa1") + text(V[0][0] - 46, V[0][1] + 20, "reference r", "a1 s");
  o += circle(cx, cy, 9, "a1", ' stroke-width="2.5"') + text(cx + 12, cy - 8, "centre of mass", "ink s");
  o += line(V[0][0], V[0][1], cx, cy, "a1", 1.5, "ah1", "4 3") + text(36, 92, "orange dots: triangle centroids, by area", "mut s");
  o += text(36, 330, "I(centre) = I(r) - m |c - r|^2", "a1 s");
  o += steps("Box2D b2ComputePolygonMass", ["1 rounded? push vertices out", "   along the corner normals", "2 r = first vertex; for each", "   fan triangle (r, v_i, v_i+1):", "   D = cross(e1, e2)", "3 area += D / 2; centroid +=", "   area x (e1 + e2) / 3", "4 inertia += D / 12 x", "   (ex1^2+ex1 ex2+ex2^2 + y..)", "5 mass = density x area", "6 c = sum / area + r", "7 shift inertia to c", "8 body: add shapes, shift", "   each by m d^2"]);
  return svg("Polygon mass properties", "A hexagon split into a fan of triangles with their centroids, the area-weighted centre of mass and the parallel-axis shift, beside Box2D's steps.", o, 352);
} };

// Triangle mesh voxelisation (Godot voxelizer.cpp and Geometry3D::triangle_box_overlap, MIT): descend an octree, keep children the triangle overlaps.
D["voxels.triangle-mesh-voxelisation"] = { alt: "Left, a 2D slice of the idea: a triangle drawn over a square region that is split recursively like an octree (a quadtree in this slice). Only the cells the triangle overlaps are split again; empty cells stay large and are skipped. The finest overlapping cells are filled as voxels. An inset lists the 13 separating axes of the triangle-box test: 3 box axes, the triangle's normal, and 9 cross products of the triangle's edges with the box axes. Right, the steps Godot follows when baking a VoxelGI volume.", svg: () => {
  let o = title("Triangle mesh voxelisation", "Find every grid cell a triangle touches by walking down an octree");
  o += rect(24, 70, 360, 270, "fl", 10);
  const X0 = 40, Y0 = 84, S = 240; const T: P[] = [[60, 300], [250, 150], [140, 104]];
  const inTri = (p: P) => { const s = (a: P, b: P, c: P) => (a[0] - c[0]) * (b[1] - c[1]) - (b[0] - c[0]) * (a[1] - c[1]); const d1 = s(p, T[0], T[1]), d2 = s(p, T[1], T[2]), d3 = s(p, T[2], T[0]); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); };
  const segBox = (x: number, y: number, w: number) => { for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) if (inTri([x + (w * i) / 12, y + (w * j) / 12])) return true; for (let k = 0; k < 3; k++) { const a = T[k], b = T[(k + 1) % 3]; for (let t = 0; t <= 40; t++) { const p: P = [a[0] + ((b[0] - a[0]) * t) / 40, a[1] + ((b[1] - a[1]) * t) / 40]; if (p[0] >= x && p[0] <= x + w && p[1] >= y && p[1] <= y + w) return true; } } return false; };
  const rec = (x: number, y: number, w: number, lvl: number) => { if (!segBox(x, y, w)) { o += rect(x, y, w, w, "ln", 0, ' stroke-width="1" fill="none"'); return; } if (lvl === 4) { o += rect(x + 0.5, y + 0.5, w - 1, w - 1, "sl"); return; } const hw = w / 2; rec(x, y, hw, lvl + 1); rec(x + hw, y, hw, lvl + 1); rec(x, y + hw, hw, lvl + 1); rec(x + hw, y + hw, hw, lvl + 1); };
  rec(X0, Y0, S, 0); o += poly(T, "a2", 2);
  o += text(292, 104, "split only", "mut s") + text(292, 120, "cells the", "mut s") + text(292, 136, "triangle", "mut s") + text(292, 152, "overlaps", "mut s");
  o += text(292, 214, "13 axes:", "ink s") + text(292, 232, "3 box axes", "mut s") + text(292, 248, "1 tri normal", "mut s") + text(292, 264, "9 edge x axis", "mut s") + text(292, 296, "any gap on", "a2 s") + text(292, 312, "one axis =", "a2 s") + text(292, 328, "no overlap", "a2 s");
  o += steps("Godot VoxelGI bake", ["1 transform each triangle to", "   world; skip if it misses", "   the bake bounds", "2 from the root cell, try all", "   8 children: keep a child", "   if triangle_box_overlap", "3 create child cells lazily", "4 at the finest level: scan a", "   small grid along the main", "   axis, average albedo,", "   emission and normal", "5 later passes sort cells", "   and fill the 3D textures"]);
  return svg("Triangle mesh voxelisation", "A triangle over a recursively split grid where only overlapping cells are split and the finest ones are filled, the 13 test axes, and Godot's bake steps.", o, 352);
} };

// Catmull-Clark subdivision (OpenSubdiv catmarkScheme.h, Pixar's licence): face points, edge points, then moved vertex points.
D["geometry.catmull-clark-subdivision"] = { alt: "Left, a patch of a quad mesh seen from above with one interior vertex of valence 4. Its four faces each get a face point at their average (squares). Each edge gets an edge point: a quarter of each end vertex plus a quarter of each neighbouring face point (diamonds). The old vertex moves to (n - 2) / n of itself plus 1 / n squared of each edge neighbour and each face point (ring). Lines join the new points into four smaller quads per old quad. Right, the weights OpenSubdiv uses and the sharp crease case.", svg: () => {
  let o = title("Catmull-Clark subdivision", "Split every face into quads and smooth with fixed weights");
  o += rect(24, 70, 360, 270, "fl", 10);
  const g: P[][] = []; for (let j = 0; j < 3; j++) { g.push([]); for (let i = 0; i < 3; i++) g[j].push([80 + i * 110 + (j === 1 && i === 1 ? 14 : 0) + (i === 1 ? 0 : (j - 1) * 6), 110 + j * 100 + (j === 1 && i === 1 ? -18 : 0)]); }
  for (let j = 0; j < 3; j++) o += pline(g[j], "sk", 1.5); for (let i = 0; i < 3; i++) o += pline([g[0][i], g[1][i], g[2][i]], "sk", 1.5);
  const avg = (ps: P[]): P => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
  const F: P[] = []; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const f = avg([g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]]); F.push(f); o += rect(f[0] - 5, f[1] - 5, 10, 10, "fa2"); }
  const c = g[1][1]; const nb = [g[0][1], g[1][2], g[2][1], g[1][0]]; const fa = [[0, 1], [1, 3], [3, 2], [2, 0]];
  const E: P[] = nb.map((n, k) => { const fp = [F[fa[k][0]], F[fa[k][1]]]; return [0.25 * (c[0] + n[0]) + 0.25 * (fp[0][0] + fp[1][0]), 0.25 * (c[1] + n[1]) + 0.25 * (fp[0][1] + fp[1][1])]; });
  E.forEach((e) => { o += poly([[e[0], e[1] - 6], [e[0] + 6, e[1]], [e[0], e[1] + 6], [e[0] - 6, e[1]]], "fa1", 0); });
  const n = 4; const v: P = [c[0] * (n - 2) / n, c[1] * (n - 2) / n]; for (const p of [...nb, ...F]) { v[0] += p[0] / (n * n); v[1] += p[1] / (n * n); }
  o += circle(c[0], c[1], 4, "mut") + circle(v[0], v[1], 7, "a3", ' stroke-width="2.5"') + line(c[0], c[1], v[0], v[1], "a3", 1.5, "", "3 2");
  for (let k = 0; k < 4; k++) o += line(E[k][0], E[k][1], F[fa[k][0]][0], F[fa[k][0]][1], "a1", 1, "", "4 3") + line(E[k][0], E[k][1], F[fa[k][1]][0], F[fa[k][1]][1], "a1", 1, "", "4 3") + line(v[0], v[1], E[k][0], E[k][1], "a1", 1, "", "4 3");
  o += text(36, 92, "squares: face points; diamonds: edge points", "mut s") + text(36, 330, "ring: the moved vertex (valence 4)", "a3 s");
  o += steps("OpenSubdiv Catmark weights", ["face point: average of the", "   face's vertices", "edge point: 1/4 each end +", "   1/4 each face point", "vertex, valence n:", "   (n-2)/n of itself", "   + 1/n^2 per edge neighbour", "   + 1/n^2 per face point", "crease vertex: 3/4 itself +", "   1/8 each crease neighbour", "crease edge: the midpoint", "every face -> quads, so", "   faces x 4 each level"]);
  return svg("Catmull-Clark subdivision", "A quad mesh patch with face points, edge points and the moved centre vertex joined into smaller quads, beside OpenSubdiv's weights.", o, 352);
} };
