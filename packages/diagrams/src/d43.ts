import { svg, rect, line, circle, text, title, pline, poly } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); const dy = Math.min(19, 222 / rows.length); rows.forEach((t, i) => { o += text(410, 116 + i * dy, t, "mut s"); }); return o; };
type P = [number, number];

// Minkowski portal refinement (libccd, BSD-3-Clause).
D["physics.minkowski-portal-refinement"] = { alt: "Left, a large convex outline standing for the Minkowski difference of two shapes, with the origin marked as a cross inside it near the right edge. An inside point v0 sits left of centre, and a dashed ray runs from v0 through the origin. A first portal segment v1-v2 lies short of the origin; a support point v3 found along the portal's outward normal replaces v1, giving a second portal beyond the origin, so the origin is enclosed: the shapes overlap. The depth is the gap from the origin to the final portal along its normal. Right, the steps.", svg: () => {
  let o = title("Minkowski portal refinement", "Grow a portal from an inside point towards the origin of the Minkowski difference");
  o += rect(24, 70, 360, 270, "fl", 10);
  const hull: P[] = [[70, 220], [110, 120], [220, 92], [330, 130], [356, 220], [300, 300], [160, 316]];
  o += poly(hull, "sl", 1.5) + poly(hull, "ln", 1.5);
  const v0: P = [150, 215], or: P = [300, 175];
  o += line(v0[0], v0[1], 352, 160, "sk", 1, "", "4 3");
  o += circle(v0[0], v0[1], 4, "fa1") + text(v0[0] - 22, v0[1] + 18, "v0 = cA - cB", "mut s");
  o += line(or[0] - 6, or[1], or[0] + 6, or[1], "sk", 2) + line(or[0], or[1] - 6, or[0], or[1] + 6, "sk", 2) + text(or[0] - 12, or[1] + 20, "origin", "ink s");
  const v1: P = [262, 103], v2: P = [282, 286], v3: P = [345, 175];
  o += line(v1[0], v1[1], v2[0], v2[1], "a2", 2, "", "5 3") + circle(v1[0], v1[1], 3.5, "fa2") + circle(v2[0], v2[1], 3.5, "fa2") + text(v1[0] - 18, v1[1] - 6, "v1", "mut s") + text(v2[0] - 22, v2[1] + 4, "v2", "mut s");
  o += line(272, 195, 318, 190, "a3", 1.4, "ah") + text(258, 214, "normal", "mut s");
  o += circle(v3[0], v3[1], 4, "fa3") + text(v3[0] + 6, v3[1] - 6, "v3", "ink s");
  o += line(v3[0], v3[1], v2[0], v2[1], "a1", 2.4) + line(v0[0], v0[1], v3[0], v3[1], "ln", 1) + line(v0[0], v0[1], v2[0], v2[1], "ln", 1);
  o += text(40, 92, "1 portal v1-v2 short of origin: refine", "mut s") + text(40, 108, "2 swap v1 for v3: origin inside -> overlap", "mut s");
  o += steps("libccd ccdMPR*", ["v0: centre of A - centre B", "v1: support towards origin", "v2, v3: support across the", "  plane through v0, v1, origin", "loop: portal normal n", "  origin inside? -> hit", "  v4 = support(n)", "  no progress -> miss", "  replace one corner by v4", "depth: keep expanding", "  until v4 adds < tolerance", "  = distance origin-portal"]);
  return svg("Minkowski portal refinement", "An inside point, a portal crossed by the ray to the origin, and one refinement step that encloses the origin.", o, 352);
} };

// Loop subdivision (libigl, MPL-2.0).
D["geometry.loop-subdivision"] = { alt: "Left, top: one triangle with corners a, b, c is split into four by new points on each edge midpoint, forming a central upside-down triangle. Middle: the weights for a new edge point, 3/8 from each end of the edge and 1/8 from each of the two corners opposite it, shown on two triangles sharing the edge. Bottom: an old vertex with n neighbours keeps 1 - n times beta of itself and takes beta from each neighbour, with beta 3/16 for three neighbours and 3/(8n) otherwise, and boundary rules 1/2-1/2 and 1/8-3/4-1/8. Right, the steps.", svg: () => {
  let o = title("Loop subdivision", "Split every triangle into four, then move old and new points by fixed weights");
  o += rect(24, 70, 360, 270, "fl", 10);
  const A: P = [44, 170], B: P = [124, 170], Cc: P = [84, 100];
  o += poly([A, B, Cc], "a1", 1.6); const m = (p: P, q: P): P => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  o += poly([m(A, B), m(B, Cc), m(Cc, A)], "a2", 1.4) + text(70, 188, "1 tri -> 4", "mut s");
  // edge rule
  const e0: P = [170, 150], e1: P = [250, 150], top: P = [210, 96], bot: P = [210, 204];
  o += poly([e0, e1, top], "ln", 1.2) + poly([e0, bot, e1], "ln", 1.2) + line(e0[0], e0[1], e1[0], e1[1], "a1", 2.2);
  o += circle(210, 150, 4, "fa2") + text(e0[0] - 26, e0[1] + 4, "3/8", "ink s") + text(e1[0] + 6, e1[1] + 4, "3/8", "ink s") + text(top[0] - 9, top[1] - 6, "1/8", "ink s") + text(bot[0] - 9, bot[1] + 14, "1/8", "ink s");
  o += text(270, 110, "new edge point", "mut s") + text(270, 126, "boundary edge:", "mut s") + text(270, 142, "1/2 and 1/2", "mut s");
  // vertex rule
  const cx = 110, cy = 270; const ring: P[] = Array.from({ length: 6 }, (_, i) => [cx + Math.cos((i * Math.PI) / 3) * 44, cy + Math.sin((i * Math.PI) / 3) * 38] as P);
  o += poly(ring, "ln", 1.2); ring.forEach((q) => { o += line(cx, cy, q[0], q[1], "ln", 1) + circle(q[0], q[1], 3, "fa3"); });
  o += circle(cx, cy, 4.5, "fa2") + text(cx + 54, cy - 30, "old vertex, n neighbours:", "mut s") + text(cx + 54, cy - 12, "1 - n*beta (self) + beta each", "ink s") + text(cx + 54, cy + 6, "beta = 3/16 if n = 3", "mut s") + text(cx + 54, cy + 22, "else 3/(8n)", "mut s") + text(cx + 54, cy + 40, "boundary: 1/8, 3/4, 1/8", "mut s");
  o += steps("libigl loop()", ["edge-face adjacency", "number each edge once", "mark boundary vertices", "sparse matrix S rows:", "  old vertices (ring rule)", "  edge points (3/8, 1/8)", "new faces: 4 per old one", "V' = S * V", "repeat for more levels", "x4 triangles per level"]);
  return svg("Loop subdivision", "The one-to-four split, the edge point weights and the old vertex weights, and the steps.", o, 352);
} };

// Alpha-test coverage preserving mipmaps (NVIDIA Texture Tools, MIT).
D["rendering.alpha-coverage-mipmaps"] = { alt: "Left, three rows of small cut-out textures. Top row, ordinary mipmaps: a leaf shape is full at the top level, thinner at half size because averaged alpha falls below the test value, and gone at quarter size. Middle row, coverage kept: each level's alpha is multiplied by a scale found by search, so the same share of the leaf passes at every level. Bottom, the search: try scales between 0 and 4 by halving the interval ten times, keep the one whose coverage is closest. Right, the steps.", svg: () => {
  let o = title("Alpha-test coverage preserving mipmaps", "Scale each mip level's alpha so the same share of texels passes the alpha test");
  o += rect(24, 70, 360, 270, "fl", 10);
  const leaf = (x: number, y: number, s: number, k: number, cls: string) => { let q = ""; const n = 6; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const dx = (i + 0.5) / n - 0.5, dy = (j + 0.5) / n - 0.5; const e = (dx * dx) / 0.16 + (dy * dy) / 0.05; if (e < k) q += rect(x + i * s, y + j * s, s - 0.6, s - 0.6, cls); } return q + rect(x, y, n * s, n * s, "ln", 0, ' fill="none"'); };
  o += text(40, 92, "ordinary mipmaps (box filter), test alpha > 0.5", "mut s");
  o += leaf(40, 100, 10, 1, "sl2") + leaf(130, 115, 5, 0.55, "sl2") + leaf(180, 122, 2.5, 0.25, "sl2") + text(70, 170, "full", "ink s", "middle") + text(145, 170, "thinner", "ink s", "middle") + text(188, 170, "gone", "ink s", "middle") + text(240, 130, "thins, then vanishes", "mut s");
  o += text(40, 196, "coverage kept: alpha *= scale per level", "mut s");
  o += leaf(40, 204, 10, 1, "sl") + leaf(130, 219, 5, 1, "sl") + leaf(180, 226, 2.5, 1, "sl") + text(70, 274, "same", "ink s", "middle") + text(145, 274, "same", "ink s", "middle") + text(188, 274, "same", "ink s", "middle") + text(240, 234, "keeps its density", "mut s");
  o += text(40, 296, "search: scale in [0, 4], 10 halvings, keep best", "ink s");
  o += line(40, 316, 360, 316, "ln", 1.2); [40, 120, 200, 280, 360].forEach((x, i) => { o += line(x, 311, x, 321, "sk", 1) + text(x, 333, String(i), "mut s", "middle"); }); o += pline([[120, 306], [160, 306], [140, 306]], "a1", 2) + circle(146, 316, 4, "fa1");
  o += steps("NVTT", ["coverage(level 0, ref)", "  bilinear, 4x4 per texel", "next level from the", "  previous (scaled) one", "binary search scale:", "  coverage < target: up", "  coverage > target: down", "  keep best of 10 tries", "alpha *= best, clamp 0..1", "same ref in the shader"]);
  return svg("Alpha-test coverage preserving mipmaps", "Ordinary mip levels lose cut-out coverage; scaled levels keep it; the scale comes from a short search.", o, 352);
} };

// Mesh surface sampling (three.js MeshSurfaceSampler, MIT).
D["procedural.mesh-surface-sampling"] = { alt: "Left, top: four triangles of different sizes with their areas 1, 3, 0.5 and 2.5, and below them a bar split into four lengths, the running totals 1, 4, 4.5 and 7. A random number 0.62 times the total 7, which is 4.34, lands in the third span, so the third triangle is picked, found by a binary search over the totals. Bottom: inside the chosen triangle two random numbers u and v give a point; if u plus v is above 1 the point is folded back across the diagonal, so points cover the triangle evenly. Right, the steps.", svg: () => {
  let o = title("Random points on a mesh surface", "Pick a triangle by area with a running total, then a point inside it");
  o += rect(24, 70, 360, 270, "fl", 10);
  const tris: [P, P, P, string][] = [[[44, 140], [74, 140], [44, 110], "1"], [[90, 150], [160, 150], [110, 96], "3"], [[180, 140], [200, 140], [184, 120], "0.5"], [[220, 150], [290, 150], [250, 100], "2.5"]];
  tris.forEach(([a, b, c, lab], i) => { o += poly([a, b, c], i === 2 ? "a2" : "a1", i === 2 ? 2.2 : 1.4) + text((a[0] + b[0]) / 2, 166, "area " + lab, "mut s", "middle"); });
  const tot = 7, X = (v: number) => 44 + (v / tot) * 300; let prev = 0; [1, 4, 4.5, 7].forEach((v, i) => { o += rect(X(prev), 182, X(v) - X(prev) - 1, 14, i === 2 ? "sl2" : "sl"); o += text(X(v), 210, String(v), "mut s", "middle"); prev = v; });
  o += line(X(4.3), 176, X(4.3), 200, "sk", 2) + text(X(4.3) + 4, 228, "0.62 x 7 = 4.34 -> triangle 3", "ink s", "middle");
  const a: P = [60, 320], b: P = [160, 320], c: P = [60, 250];
  o += poly([a, b, c], "a1", 1.4) + line(160, 320, 160, 250, "ln", 1, "", "3 3") + line(60, 250, 160, 250, "ln", 1, "", "3 3");
  o += circle(130, 270, 3.5, "fa3") + circle(90, 300, 4, "fa2") + line(127, 273, 94, 297, "a3", 1.2, "ah") + text(170, 266, "u + v > 1: fold back", "mut s") + text(170, 282, "u = 1 - u, v = 1 - v", "mut s") + text(170, 298, "p = u a + v b + (1-u-v) c", "ink s");
  o += steps("MeshSurfaceSampler", ["build once, O(n):", "  weight = area", "  (x summed vertex weight)", "  running totals", "sample, O(log n):", "  x = random * total", "  binary search for face", "  u, v random, fold", "  blend position, normal,", "  colour, uv the same way"]);
  return svg("Random points on a mesh surface", "Area-weighted triangle choice through a running total, and a folded barycentric point inside the triangle.", o, 352);
} };

// Shadow index buffer (meshoptimizer, MIT).
D["geometry.shadow-index-buffer"] = { alt: "Left, top: two quads that share an edge, each with its own four vertices because their normals differ, so the two shared corners are stored twice: vertices 0 to 7. The original index buffer is 0 1 2 0 2 3 4 5 6 4 6 7. Middle: a hash table keyed on the position bytes maps vertex 4 to 1 and vertex 7 to 2, the first vertex seen at each position. Bottom: the shadow index buffer 0 1 2 0 2 3 1 5 6 1 6 2 uses six distinct vertices instead of eight and is used only for depth and shadow passes, with the same vertex data. Right, the steps.", svg: () => {
  let o = title("Shadow index buffer", "A second index buffer that merges vertices with the same position for depth-only passes");
  o += rect(24, 70, 360, 270, "fl", 10);
  const q = (x: number, y: number, ids: number[], cls: string) => { let s = rect(x, y, 70, 70, cls, 0) + rect(x, y, 70, 70, "ln", 0, ' fill="none"'); const c: P[] = [[x, y + 70], [x + 70, y + 70], [x + 70, y], [x, y]]; ids.forEach((id, i) => { s += circle(c[i][0], c[i][1], 3.5, "fa2") + text(c[i][0] + (i === 1 || i === 2 ? 5 : -14), c[i][1] + (i < 2 ? 14 : -5), String(id), "ink s"); }); return s; };
  o += q(48, 92, [0, 1, 2, 3], "sl") + q(128, 92, [4, 5, 6, 7], "sl3") + text(226, 104, "normals differ, so", "mut s") + text(226, 120, "corners 1=4, 2=7 are", "mut s") + text(226, 136, "stored twice", "mut s");
  o += text(40, 196, "indices:  0 1 2  0 2 3  4 5 6  4 6 7", "m");
  o += text(40, 222, "hash(position bytes) -> first vertex seen", "mut s") + text(40, 240, "4 -> 1    7 -> 2    others keep their own", "ink s");
  o += text(40, 270, "shadow:   0 1 2  0 2 3  1 5 6  1 6 2", "m") + text(40, 292, "8 distinct vertices -> 6, same triangles, same order", "mut s") + text(40, 310, "only for depth or shadow passes (positions only)", "mut s");
  o += steps("meshoptimizer", ["key: first vertex_size", "  bytes (usually xyz)", "walk indices in order", "first visit: hash lookup", "  empty slot -> itself", "  match -> earlier vertex", "write remapped index", "same length as input", "optional: re-optimise it", "  for the vertex cache", "Multi: key over streams"]);
  return svg("Shadow index buffer", "Two quads with split corners, the position hash remap, and the merged index buffer.", o, 352);
} };
