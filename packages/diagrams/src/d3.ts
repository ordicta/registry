import { svg, rect, line, path, circle, text, poly, pline, box, flow, title, grid, hull, rng, f } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};

D["rendering.temporal-antialiasing"] = { alt: "Left: a 3 by 3 neighbourhood of current-frame colours. Right: those colours plotted as points with their min-max box; the reprojected history colour lies outside the box and is clipped along the line toward the box centre before blending.", svg: () => {
  let o = title("Temporal anti-aliasing with history clipping", "Reproject last frame, then clip it to the current neighbourhood's colour range");
  const X = 40, Y = 90, s = 44; const sh = [0.3, 0.35, 0.8, 0.32, 0.4, 0.85, 0.3, 0.38, 0.9]; for (let i = 0; i < 9; i++) o += rect(X + (i % 3) * s, Y + Math.floor(i / 3) * s, s - 3, s - 3, "fa1", 4) .replace("/>", ' fill-opacity="' + sh[i] + '"/>');
  o += rect(X + s, Y + s, s - 3, s - 3, "a2", 4, ' stroke-width="2.5"') + text(X, Y + 3 * s + 20, "current 3x3 (centre = pixel)", "mut s");
  o += text(X, Y + 3 * s + 40, "velocity from the closest-depth neighbour", "mut s");
  const PX = 300, PY = 80, PW = 300, PH = 220; o += rect(PX, PY, PW, PH, "fl", 10) + text(PX + 8, PY + PH - 8, "colour space (2 of 3 axes)", "mut s");
  const pts: [number, number][] = [[360, 220], [380, 205], [470, 150], [372, 230], [400, 200], [480, 140], [365, 226], [390, 210], [495, 132]]; for (const [x, y] of pts) o += circle(x, y, 4, "fa1");
  o += rect(360, 132, 135, 98, "a1", 0, ' stroke-width="1.5" stroke-dasharray="6 4"');
  const hx = 560, hy = 110, cx = 427, cy = 181; o += circle(hx, hy, 6, "fa3") + text(hx - 6, hy - 12, "history", "ink s", "middle");
  const t2 = (495 - cx) / (hx - cx); const qx = cx + (hx - cx) * t2, qy = cy + (hy - cy) * t2; o += line(hx, hy, qx + 4, qy + 2, "a3", 2, "") + circle(qx, qy, 6, "fa2") + text(qx + 8, qy + 22, "clipped", "ink s") + circle(cx, cy, 3, "fa2");
  o += text(PX, PY + PH + 26, "out = lerp(clipped, current, ~0.1)", "ink m");
  return svg("TAA clipping", "Neighbourhood box and clipped history.", o);
} };
D["rendering.upscaling-reactive-mask"] = { alt: "A coarse render grid with jittered sample positions over several frames accumulates into a finer output grid. A reactive mask marks an area, such as particles, where the current frame should dominate the history.", svg: () => {
  let o = title("Temporal upscaling inputs", "Low-res jittered frames accumulate into a full-res history");
  const X = 40, Y = 90; o += grid(X, Y, 4, 4, 48, "ln"); const jit = [[0.5, 0.33], [0.25, 0.67], [0.75, 0.11], [0.125, 0.44]];
  jit.forEach(([jx, jy], k) => { for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) o += circle(X + (a + jx) * 48, Y + (b + jy) * 48, 3, ["fa1", "fa2", "fa3", "fa1"][k], k === 3 ? ' fill-opacity=".5"' : ""); });
  o += text(X, Y + 216, "4 frames of jitter (Halton 2,3)", "mut s"); o += line(250, 186, 300, 186, "sk", 2, "ah");
  const X2 = 316; o += grid(X2, Y, 8, 8, 24, "ln"); o += rect(X2 + 5 * 24, Y + 1 * 24, 72, 72, "sl2") + text(X2 + 6.5 * 24, Y + 5 * 24 - 4, "reactive", "ink s", "middle");
  o += text(X2, Y + 216, "full-res history; reactive area trusts current frame", "mut s");
  o += text(24, 340, "inputs: colour, depth, motion vectors (current -> previous, render pixels), jitter, exposure, masks", "mut s");
  return svg("Upscaling", "Jitter accumulation and reactive mask.", o);
} };
D["rendering.clustered-light-culling"] = { alt: "A side view of the camera frustum split into depth slices that get thicker with distance, and into tiles. Two light spheres overlap a few cells; those cells store the light indices, so a pixel loops only over its cell's lights.", svg: () => {
  let o = title("Froxel light culling", "Frustum = tiles x exponential depth slices; each cell lists the lights touching it");
  const ex = 40, ey = 190; const near = 20, far = 580; const zs = [0, 0.04, 0.1, 0.2, 0.36, 0.6, 1].map((t) => near + (far - near) * t);
  const half = (z: number) => z * 0.27;
  for (const z of zs) o += line(ex + z, ey - half(z), ex + z, ey + half(z), "ln", 1);
  for (let k = -2; k <= 2; k++) o += line(ex, ey, ex + far, ey + half(far) * k / 2.5, "ln", 1);
  o += line(ex, ey, ex + far, ey - half(far), "sk", 1.5) + line(ex, ey, ex + far, ey + half(far), "sk", 1.5) + circle(ex, ey, 5, "fa2");
  o += circle(ex + 300, ey - 30, 38, "sl2") + circle(ex + 300, ey - 30, 3, "fa2") + circle(ex + 470, ey + 60, 54, "sl3") + circle(ex + 470, ey + 60, 3, "fa3");
  o += text(ex + 300, ey - 74, "light 0", "ink s", "middle") + text(ex + 470, ey + 130, "light 1", "ink s", "middle");
  o += text(24, 334, "pixel -> froxel (screen tile, depth slice) -> loop over that froxel's light list only", "mut s");
  return svg("Froxels", "Depth slices and light overlap.", o);
} };
D["rendering.pbr-brdf"] = { alt: "A rough microfacet surface with the normal n, light direction l, view direction v and the half vector h between them. Specular is D times V times F: GGX distribution D, height-correlated Smith visibility V, Schlick Fresnel F; diffuse is Lambert scaled by one minus metallic.", svg: () => {
  let o = title("Physically based BRDF (GGX)", "specular = D(h) * V(v,l) * F(v,h)");
  let s = "M40 260"; const R2 = rng(5); for (let x = 40; x <= 360; x += 16) s += " L" + (x + 8) + " " + f(252 - R2() * 18) + " L" + (x + 16) + " 260"; o += path(s, "a1", 1.5);
  const cx = 200, cy = 252; const v = (a: number, L: number, c: string, lab: string) => { const x = cx + Math.cos(a) * L, y = cy - Math.sin(a) * L; return line(cx, cy, x, y, c, 2.5, c === "a2" ? "ah2" : "ah") + text(x + (Math.cos(a) > 0 ? 6 : -6), y - 4, lab, "ink", Math.cos(a) > 0 ? "start" : "end"); };
  o += v(Math.PI / 2, 150, "sk", "n") + v(2.3, 150, "a2", "l") + v(0.75, 150, "sk", "v") + v((2.3 + 0.75) / 2, 120, "a1", "h");
  const tx = 390; o += box(tx, 80, 230, 54, "D: GGX", "sl", "a^2 / (pi((n.h)^2(a^2-1)+1)^2)") + box(tx, 146, 230, 54, "V: Smith correlated", "sl3", "includes 1/(4 n.l n.v)") + box(tx, 212, 230, 54, "F: Schlick", "sl2", "f0 + (f90-f0)(1-v.h)^5");
  o += text(24, 312, "a = perceptual roughness^2; f0 = 0.04 for dielectrics, base colour for metals", "mut s") + text(24, 332, "diffuse = Lambert x (1 - metallic)", "mut s");
  return svg("PBR BRDF", "Vectors and terms.", o);
} };
D["rendering.two-pass-occlusion-culling"] = { alt: "Early pass draws objects visible last frame; their depth is reduced into a depth pyramid; the late pass tests every remaining object's screen bounds against the pyramid level that covers it, draws the newly visible ones and stores visibility bits for the next frame.", svg: () => {
  let o = title("Two-pass GPU occlusion culling", "Reuse last frame's visibility, then catch what became visible");
  o += flow([["Early pass", "draw last-visible"], ["Depth pyramid", "max depth per mip"], ["Late pass", "test the rest"], ["Draw new", "update bits"]], 90);
  for (let i = 0; i < 5; i++) { const w = 120 / 2 ** i * 1.0 + 8; o += rect(186 + (130 - w) / 2 + 4, 200 + i * 18, w, 14, "fa1", 2, ' fill-opacity="' + (0.25 + i * 0.15) + '"'); }
  o += text(250, 310, "depth pyramid mips", "mut s", "middle");
  o += rect(400, 200, 200, 90, "fl", 8) + rect(470, 220, 60, 50, "a1", 0, ' stroke-width="2" stroke-dasharray="5 4"') + text(500, 250, "bounds", "ink s", "middle") + text(410, 306, "pick the mip whose texel covers the box", "mut s");
  o += text(24, 344, "reversed-Z flips min/max in the reduction", "mut s");
  return svg("Two-pass occlusion", "Pipeline and depth pyramid.", o);
} };
D["geometry.meshlet-building"] = { alt: "A triangle mesh coloured into clusters of nearby triangles. Each cluster grows from a seed triangle by adding the adjacent triangle that adds the fewest new vertices and keeps the normal cone tight, until the vertex or triangle limit is reached. Each cluster gets a bounding sphere and a normal cone.", svg: () => {
  let o = title("Meshlet building", "Grow clusters from a seed; stop at the vertex/triangle limit (e.g. 64 / 124)");
  const X = 40, Y = 80, s = 44, C = 8, Rr = 5; const cls = ["sl", "sl2", "sl3", "fl"];
  for (let a = 0; a < C; a++) for (let b = 0; b < Rr; b++) { const c = (Math.floor(a / 3) + Math.floor(b / 3) * 3) % 4; const x = X + a * s, y = Y + b * s; o += poly([[x, y], [x + s, y], [x, y + s]], cls[c], 0) + poly([[x + s, y], [x + s, y + s], [x, y + s]], cls[(c + (a % 3 === 2 ? 1 : 0)) % 4], 0); o += poly([[x, y], [x + s, y], [x, y + s]], "ln", 1) + poly([[x + s, y], [x + s, y + s], [x, y + s]], "ln", 1); }
  o += circle(X + 1.5 * s, Y + 1.5 * s, 3, "fa2") + circle(X + 1.5 * s, Y + 1.5 * s, 80, "a2", ' stroke-dasharray="5 4"');
  const tx = 410; o += text(tx, 100, "score a candidate triangle by:", "ink s") + text(tx, 122, "- new vertices it adds", "mut s") + text(tx, 140, "- distance to cluster centre", "mut s") + text(tx, 158, "- normal cone spread", "mut s");
  o += path("M" + (tx + 60) + " 280 L" + (tx + 20) + " 200 L" + (tx + 100) + " 200 Z", "a1", 1.5) + text(tx + 110, 236, "normal cone", "ink s") + text(tx + 110, 254, "(back-face cull", "mut s") + text(tx + 110, 270, " whole cluster)", "mut s");
  return svg("Meshlets", "Clusters and bounds.", o);
} };
D["geometry.mesh-simplification"] = { alt: "Before: a fan of triangles around edge a to b. After: vertex a is collapsed into b and the two triangles sharing the edge disappear. Each vertex carries a quadric, the sum of its planes' squared-distance matrices; the collapse with the lowest error goes first, and border vertices are locked.", svg: () => {
  let o = title("Quadric error mesh simplification", "Collapse the cheapest edge first; error = v^T Q v");
  const ring: [number, number][] = [[60, 120], [150, 80], [250, 110], [270, 210], [180, 280], [70, 240]]; const A: [number, number] = [130, 180], B: [number, number] = [200, 175];
  for (let i = 0; i < 6; i++) { const p = ring[i], q = ring[(i + 1) % 6]; const c = i < 3 ? (i === 2 ? B : (i === 1 ? B : A)) : (i === 3 ? B : A); o += poly([p, q, c], "ln", 1); }
  o += poly([A, B, ring[1]], "sl2", 0) + poly([A, B, ring[4]], "sl2", 0) + line(A[0], A[1], B[0], B[1], "a2", 3) + circle(A[0], A[1], 5, "fa2") + circle(B[0], B[1], 5, "fa1") + text(A[0] - 8, A[1] - 8, "a", "ink", "end") + text(B[0] + 8, B[1] - 8, "b", "ink");
  o += line(290, 180, 340, 180, "sk", 2, "ah");
  const off = 300; const rr = ring.map(([x, y]) => [x + off, y] as [number, number]); const Bb: [number, number] = [B[0] + off, B[1]];
  for (let i = 0; i < 6; i++) if (i !== 3) o += poly([rr[i], rr[(i + 1) % 6], Bb], "ln", 1); o += circle(Bb[0], Bb[1], 5, "fa1");
  o += text(24, 320, "quadric Q = sum of plane matrices of a vertex's triangles; reject collapses that flip triangles", "mut s") + text(24, 340, "or move border and seam vertices off their edges", "mut s");
  return svg("QEM simplification", "Edge collapse before and after.", o);
} };
D["geometry.bvh-build-traverse"] = { alt: "Left: triangles grouped into nested bounding boxes. Right: the matching binary tree. A ray tests both children of a node and visits the nearer hit child first, skipping boxes farther than the closest hit found so far. Splits are chosen by the surface area heuristic.", svg: () => {
  let o = title("BVH build and traversal", "SAH split: minimise area_L * n_L + area_R * n_R");
  o += rect(30, 70, 290, 240, "a3", 6, ' stroke-width="1.5"') + rect(40, 90, 130, 200, "a1", 6, ' stroke-width="1.5"') + rect(186, 80, 124, 140, "a2", 6, ' stroke-width="1.5"');
  for (const t of [[[60, 120], [110, 110], [80, 160]], [[90, 210], [150, 230], [100, 270]], [[200, 100], [290, 120], [230, 170]], [[220, 180], [270, 160], [280, 210]]] as [number, number][][]) o += poly(t, "sl", 1);
  o += line(20, 300, 330, 120, "a2", 2, "ah2");
  const n = (x: number, y: number, l: string, c: string) => box(x - 30, y - 16, 60, 32, l, c);
  o += n(470, 100, "root", "fl") + n(400, 180, "L", "sl") + n(540, 180, "R", "sl2") + n(370, 260, "t0", "fl") + n(430, 260, "t1", "fl") + n(510, 260, "t2", "fl") + n(570, 260, "t3", "fl");
  for (const [a, b, c, d] of [[470, 116, 400, 164], [470, 116, 540, 164], [400, 196, 370, 244], [400, 196, 430, 244], [540, 196, 510, 244], [540, 196, 570, 244]]) o += line(a, b, c, d, "sk", 1.2);
  o += text(360, 316, "visit nearer child first; cull boxes beyond current hit", "mut s");
  return svg("BVH", "Boxes and tree.", o);
} };
D["vegetation.procedural-tree"] = { alt: "A trunk walked in sections, each perturbed by gnarliness and a growth force. Child branches start along the parent at an angle and inherit a fraction of its radius; this repeats per level, and leaves go on the outer levels. Labels mark branch angle, length and taper.", svg: () => {
  let o = title("Procedural tree generation", "Per-level parameters: count, length, radius, taper, angle, gnarliness");
  const R2 = rng(11); let out = "";
  const br = (x: number, y: number, a: number, L: number, w: number, lvl: number) => { const sec = 4; let px = x, py = y, ang = a; for (let i = 0; i < sec; i++) { ang += (R2() - 0.5) * 0.25 - 0.03 * Math.cos(ang); const nx = px + Math.cos(ang) * L / sec, ny = py - Math.sin(ang) * L / sec; out += line(px, py, nx, ny, lvl === 0 ? "a2" : lvl === 1 ? "a1" : "a3", Math.max(1, w * (1 - i / sec * 0.5)), ""); if (lvl < 2 && i >= 1) { br(nx, ny, ang + (i % 2 ? 0.8 : -0.8), L * 0.55, w * 0.5, lvl + 1); } if (lvl === 2 && i === sec - 1) out += circle(nx, ny, 5, "sl", ' style="fill:var(--d-accent,#5cc8ff);fill-opacity:.35"'); px = nx; py = ny; } };
  br(220, 330, Math.PI / 2, 220, 12, 0); o += out;
  const tx = 400; o += text(tx, 100, "level 0  trunk", "ink s") + line(tx - 30, 96, tx - 6, 96, "a2", 4) + text(tx, 124, "level 1  child branches", "ink s") + line(tx - 30, 120, tx - 6, 120, "a1", 3) + text(tx, 148, "level 2  twigs + leaves", "ink s") + line(tx - 30, 144, tx - 6, 144, "a3", 2);
  o += text(tx - 30, 190, "child angle from parent, radius x fraction", "mut s") + text(tx - 30, 208, "each section: + gnarliness noise + growth force", "mut s") + text(tx - 30, 226, "seeded RNG -> same tree for the same seed", "mut s") + text(tx - 30, 244, "LODs drop levels and sections", "mut s");
  return svg("Procedural tree", "Branch levels.", o);
} };
D["procedural.noise-simplex"] = { alt: "A grid skewed into triangles (simplices in 2D). A sample point lies in one triangle; each of its three corners has a pseudo-random gradient arrow and a radially falling kernel, and the noise value is the sum of kernel times gradient dot offset from each corner.", svg: () => {
  let o = title("Simplex noise", "Sum over the simplex corners: (0.6 - r^2)^4 * dot(gradient, offset)  (3D form)");
  const s = 80, X = 60, Y = 300; const P = (i: number, j: number): [number, number] => [X + (i + j * 0.5) * s, Y - j * s * 0.866];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6 - j; i++) { const a = P(i, j), b = P(i + 1, j), c = P(i, j + 1); o += poly([a, b, c], "ln", 1); if (i < 5 - j) o += poly([b, P(i + 1, j + 1), c], "ln", 1); }
  const tri = [P(2, 1), P(3, 1), P(2, 2)]; o += poly(tri, "sl", 0); const pt: [number, number] = [(tri[0][0] + tri[1][0] + tri[2][0]) / 3 + 6, (tri[0][1] + tri[1][1] + tri[2][1]) / 3 + 4];
  const gr = [[0.9, -0.4], [-0.3, -0.95], [0.7, 0.7]]; tri.forEach((c, k) => { o += circle(c[0], c[1], 52, "sl3") + line(c[0], c[1], c[0] + gr[k][0] * 34, c[1] + gr[k][1] * 34, "a2", 2, "ah2") + line(c[0], c[1], pt[0], pt[1], "ln", 1, "", "3 3"); });
  o += circle(pt[0], pt[1], 5, "fa1");
  o += text(450, 110, "1. skew to find the cell", "ink s") + text(450, 132, "2. pick the simplex", "ink s") + text(450, 154, "3. hash corners -> gradients", "ink s") + text(450, 176, "4. sum kernels", "ink s") + text(450, 210, "permute(x) =", "mut m") + text(450, 228, "mod((34x+1)x, 289)", "mut m");
  return svg("Simplex noise", "Skewed grid and corner contributions.", o);
} };
D["procedural.fractal-noise"] = { alt: "Three octaves of noise drawn as waves, each with double the frequency and half the amplitude of the one before, and their sum below, which has broad shapes plus fine detail. The sum is divided by the total amplitude, 1.75 for three octaves with gain 0.5.", svg: () => {
  let o = title("Fractal noise (fBm)", "sum += noise(p * freq) * amp; freq *= lacunarity; amp *= gain");
  const n1 = (x: number) => Math.sin(x * 1.3) * 0.6 + Math.sin(x * 2.1 + 1.7) * 0.4; const wave = (y0: number, fq: number, amp: number, cls: string) => { let d = ""; for (let x = 0; x <= 400; x += 3) d += (x ? " L" : "M") + (200 + x) + " " + f(y0 - n1(x / 60 * fq + fq) * amp * 26); return path(d, cls, 2); };
  o += wave(90, 1, 1, "a1") + text(190, 94, "octave 1  amp 1", "ink s", "end") + wave(150, 2, 0.5, "a3") + text(190, 154, "octave 2  amp 0.5", "ink s", "end") + wave(200, 4, 0.25, "a2") + text(190, 204, "octave 3  amp 0.25", "ink s", "end");
  let d = ""; for (let x = 0; x <= 400; x += 2) { const v = n1(x / 60 + 1) + 0.5 * n1(x / 30 + 2) + 0.25 * n1(x / 15 + 4); d += (x ? " L" : "M") + (200 + x) + " " + f(285 - v / 1.75 * 40); } o += path(d, "sk", 2.5) + text(190, 290, "sum / 1.75", "ink s", "end");
  o += text(24, 344, "domain warping: evaluate at p + warp(p) for swirled, eroded-looking shapes", "mut s");
  return svg("fBm", "Octaves and sum.", o);
} };
D["procedural.wave-function-collapse"] = { alt: "A grid where each unresolved cell shows how many tiles are still possible. The cell with the fewest options is collapsed to one tile, then its neighbours drop tiles that no longer have support in that direction, and the counts shrink outward.", svg: () => {
  let o = title("Wave function collapse", "Collapse the lowest-entropy cell, then propagate what that rules out");
  const X = 40, Y = 80, s = 48; const cnt = [[5, 5, 4, 5, 5], [5, 3, 2, 3, 5], [4, 2, 1, 2, 4], [5, 3, 2, 3, 5], [5, 5, 4, 5, 5]];
  for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) { const v = cnt[b][a]; o += rect(X + a * s + 2, Y + b * s + 2, s - 4, s - 4, v === 1 ? "sl2" : v <= 2 ? "sl" : "fl", 6) + text(X + a * s + s / 2, Y + b * s + s / 2 + 5, v === 1 ? "tile" : String(v), v === 1 ? "ink s" : "mut", "middle"); }
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) o += line(X + 2.5 * s + dx * 14, Y + 2.5 * s + dy * 14, X + 2.5 * s + dx * 40, Y + 2.5 * s + dy * 40, "a2", 2, "ah2");
  const tx = 320; o += flow([["observe"], ["propagate"], ["repeat"]], 90, tx, 296, 50, 12);
  o += text(tx, 180, "numbers = tiles still possible", "mut s") + text(tx, 200, "observe: pick lowest entropy, choose by weight", "mut s") + text(tx, 220, "propagate: remove tiles with no support,", "mut s") + text(tx, 238, "using per-direction counters (O(1) per ban)", "mut s") + text(tx, 266, "a cell with 0 options = contradiction -> restart", "mut s");
  return svg("WFC", "Collapse and propagation.", o);
} };
D["procedural.transvoxel"] = { alt: "Left: a coarse chunk next to a finer chunk leaves a crack where their surfaces meet. Right: a thin transition cell samples nine points on the fine face and four on the coarse face and uses its own table to join them without cracks.", svg: () => {
  let o = title("Transvoxel", "Transition cells stitch chunks of different resolution");
  o += grid(40, 90, 2, 2, 90) + grid(220, 90, 4, 4, 45) + path("M40 200 L130 170 L220 205", "a1", 2.5) + path("M220 190 L265 180 L310 200 L355 185 L400 195", "a1", 2.5) + line(220, 190, 220, 205, "a2", 3);
  o += text(225, 228, "crack", "ink s");
  o += text(40, 300, "same surface, different sample spacing", "mut s");
  const X = 440, Y = 90; o += rect(X, Y, 40, 180, "sl3", 4); for (let i = 0; i < 9; i++) o += circle(X + 40, Y + i * 22.5, 4, "fa1"); for (let i = 0; i < 4; i++) o += circle(X, Y + i * 60, 5, "fa2");
  o += text(X + 50, Y + 8, "9 fine samples", "ink s") + text(X - 10, Y + 196, "4 coarse samples", "ink s", "middle") + text(X - 20, 310, "transition cell + its own triangulation table", "mut s");
  return svg("Transvoxel", "Crack and transition cell.", o);
} };
