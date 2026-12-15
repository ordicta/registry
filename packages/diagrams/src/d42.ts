import { svg, rect, line, circle, text, title, pline, poly, path } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); const dy = Math.min(19, 222 / rows.length); rows.forEach((t, i) => { o += text(410, 116 + i * dy, t, "mut s"); }); return o; };
type P = [number, number];

// SMAA (iryoku/smaa, MIT).
D["rendering.smaa-morphological-antialiasing"] = { alt: "Left, a pixel grid with a jagged dark-to-light staircase edge. Pass 1 marks the edge pixels along the step boundaries in blue. Pass 2 shows one horizontal edge run with arrows searching left and right to its two ends, the crossing edges at each end marked, and the smooth line the staircase stands for drawn across it, with the shaded area under that line giving the blend weight. Pass 3 shows the same pixels after blending, with soft in-between shades along the edge. Right, the three passes and the quality presets.", svg: () => {
  let o = title("SMAA morphological anti-aliasing", "Find edges, measure each edge's length and end shapes, blend with one neighbour");
  o += rect(24, 70, 360, 270, "fl", 10);
  const s = 14, x0 = 40, y0 = 96, cols = 23, rows = 9;
  const edgeY = (c: number) => 3 + Math.floor(c / 8);   // staircase: row where light starts
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const lit = r >= edgeY(c); o += rect(x0 + c * s, y0 + r * s, s - 1, s - 1, lit ? "sl2" : "fl"); }
  for (let c = 0; c < cols; c++) o += line(x0 + c * s, y0 + edgeY(c) * s, x0 + (c + 1) * s - 1, y0 + edgeY(c) * s, "a1", 2.2);
  for (const c of [8, 16]) o += line(x0 + c * s, y0 + (edgeY(c) - 1) * s, x0 + c * s, y0 + edgeY(c) * s, "a1", 2.2);
  // middle run: columns 8..15 at row 4; ideal line from mid of step to mid of step
  o += line(x0 + 4 * s, y0 + 3.5 * s, x0 + 20 * s, y0 + 5.5 * s, "a2", 1.6, "", "4 3");
  o += line(x0 + 11.5 * s, y0 + 6.6 * s, x0 + 8.2 * s, y0 + 6.6 * s, "a3", 1.4, "ah") + line(x0 + 12.5 * s, y0 + 6.6 * s, x0 + 15.8 * s, y0 + 6.6 * s, "a3", 1.4, "ah");
  o += text(x0, y0 + rows * s + 16, "pass 1: luma steps over 0.1 mark edges (blue)", "mut s");
  o += text(x0, y0 + rows * s + 32, "pass 2: walk to both ends, read crossing edges,", "mut s") + text(x0, y0 + rows * s + 46, "  area under the dashed line = blend weight", "mut s");
  o += text(x0, y0 + rows * s + 62, "pass 3: mix each pixel with the one neighbour", "mut s");
  o += text(x0 + 12 * s, y0 + 6.6 * s + 14, "search", "mut s", "middle");
  o += steps("Three passes", ["1 edges: luma vs left, top", "  keep if >= half the max", "  nearby step (contrast)", "2 weights, edge pixels only:", "  search 2 px per fetch", "  end shapes + distances", "  -> area texture lookup", "3 blend: pick the larger", "  direction, bilinear mix", "presets 4 to 32 steps"]);
  return svg("SMAA morphological anti-aliasing", "A staircase edge with its detected edges, the search along one run and the reconstructed line, and the three passes.", o, 352);
} };

// Approximate convex decomposition (V-HACD, BSD-3-Clause).
D["geometry.approximate-convex-decomposition"] = { alt: "Left, top row: a U-shaped solid drawn as voxels with one dashed convex hull around all of it; the hull spans the empty gap, labelled error 60 percent, split. Middle row: the same shape cut across its longest axis into blocks, each with its own tight hull, labelled errors under 1 percent, stop. Bottom row: the small hulls merged pairwise into three hulls, the cheapest merges first, labelled merge cost equals added empty volume over total. Right, the steps.", svg: () => {
  let o = title("Approximate convex decomposition", "Split voxel blocks whose hull is too loose, then merge hulls cheapest first");
  o += rect(24, 70, 360, 270, "fl", 10);
  const U = (ox: number, oy: number, s: number) => { let q = ""; for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) { const solid = y >= 3 || x < 2 || x > 4; if (solid) q += rect(ox + x * s, oy + y * s, s - 1, s - 1, "sl"); } return q; };
  const s = 10;
  o += U(40, 86, s) + rect(38, 84, 7 * s + 3, 5 * s + 3, "a2", 3, ' stroke-dasharray="4 3" stroke-width="1.5"') + text(122, 100, "one hull covers the gap", "mut s") + text(122, 116, "error = |hull - voxels| / voxels", "mut s") + text(122, 132, "> 1 percent: split longest axis", "ink s");
  o += U(40, 170, s);
  for (const [x, w, y, h] of [[0, 2, 0, 3], [5, 2, 0, 3], [0, 3, 3, 2], [3, 1, 3, 2], [4, 3, 3, 2]] as number[][]) o += rect(40 + x * s - 1, 170 + y * s - 1, w * s + 1, h * s + 1, "a1", 2, ' stroke-width="1.3"');
  o += text(122, 186, "each block: own hull, small error", "mut s") + text(122, 202, "stop: error < 1 percent, depth", "mut s") + text(122, 218, "limit or block 2 voxels wide", "mut s");
  o += U(40, 254, s);
  o += rect(39, 253, 2 * s + 1, 5 * s + 1, "a3", 2, ' stroke-width="1.6"') + rect(39 + 5 * s, 253, 2 * s + 1, 5 * s + 1, "a3", 2, ' stroke-width="1.6"') + rect(39 + 2 * s, 253 + 3 * s, 3 * s + 1, 2 * s + 1, "a3", 2, ' stroke-width="1.6"');
  o += text(122, 270, "merge pairs until <= budget:", "mut s") + text(122, 286, "cost = (V(A+B) - VA - VB) / Vmesh", "ink m") + text(122, 302, "cheapest pair first (priority queue)", "mut s") + text(122, 318, "far apart: box estimate only", "mut s");
  o += steps("V-HACD v4", ["voxelise, flood fill inside", "hull per voxel block", "volume error vs voxels", "split at longest axis", "  middle (or best plane)", "collect finished hulls", "cost all pairs, queue", "merge cheapest, re-cost", "until hull budget met", "shrink-wrap onto mesh"]);
  return svg("Approximate convex decomposition", "A U shape: one loose hull, voxel blocks with tight hulls after splitting, and three hulls after merging.", o, 352);
} };

// UV atlas generation (xatlas, MIT).
D["tooling.uv-atlas-generation"] = { alt: "Left, top: a small mesh of an L-shaped block whose faces are coloured by chart, three charts grown from seeds marked with dots. Below: the three charts laid flat as 2D outlines, one labelled planar projection and one labelled LSCM. Bottom: a square atlas with the charts packed largest first, each surrounded by a thin padding border, and the placement score formula. Right, the steps.", svg: () => {
  let o = title("UV atlas generation", "Grow charts by cost, flatten each one, pack largest first with padding");
  o += rect(24, 70, 360, 270, "fl", 10);
  // simple isometric L block: three visible face groups
  const iso = (x: number, y: number, z: number): P => [96 + (x - y) * 22, 150 + (x + y) * 11 - z * 24];
  const quad = (a: P, b: P, c: P, d: P, cls: string) => poly([a, b, c, d], cls, 1.2);
  o += quad(iso(0, 0, 2), iso(2, 0, 2), iso(2, 1, 2), iso(0, 1, 2), "sl") + quad(iso(0, 1, 2), iso(2, 1, 2), iso(2, 1, 0), iso(0, 1, 0), "sl2") + quad(iso(2, 0, 2), iso(2, 1, 2), iso(2, 1, 0), iso(2, 0, 0), "sl3");
  o += circle(...iso(1, 0.5, 2), 3, "fa1") + circle(...iso(1, 1, 1), 3, "fa2") + circle(...iso(2, 0.5, 1), 3, "fa3");
  o += text(40, 190, "grow charts from seeds", "mut s");
  // flattened charts
  o += rect(212, 92, 60, 30, "sl", 2) + rect(212, 130, 60, 40, "sl2", 2) + rect(282, 92, 30, 40, "sl3", 2);
  o += text(212, 184, "flatten: planar or LSCM", "mut s");
  // atlas
  const ax = 40, ay = 200, A = 120; o += rect(ax, ay, A, A, "ln", 2, ' stroke-width="1.2"');
  o += rect(ax + 3, ay + 3, 60, 40, "sl2", 1) + rect(ax + 67, ay + 3, 60 - 13, 30, "sl", 1) + rect(ax + 3, ay + 47, 30, 40, "sl3", 1);
  o += rect(ax + 1, ay + 1, 64, 44, "a2", 1, ' stroke-width="0.8" stroke-dasharray="2 2"') + rect(ax + 65, ay + 1, 51, 34, "a1", 1, ' stroke-width="0.8" stroke-dasharray="2 2"');
  o += text(176, 218, "sorted by width + height,", "mut s") + text(176, 234, "largest first; padding ring", "mut s") + text(176, 250, "brute force score:", "mut s") + text(176, 268, "max(w,h)^2 + w*h", "ink m") + text(176, 288, "smallest wins; inside the", "mut s") + text(176, 304, "current atlas: stop early", "mut s");
  o += steps("xatlas", ["cost = 2 x normal dev.", "  + 4 x normal seam", "  + roundness, straightness", "  + 0.5 x texture seam", "refuse 1 - dot >= 0.707", "grow while cost <= 2", "planar, else LSCM", "invalid: rebuild in pieces", "pack: rasterise, dilate", "  pad, place, rotate"]);
  return svg("UV atlas generation", "Charts grown on a block, the flattened charts, and a packed atlas with padding and the placement score.", o, 352);
} };

// FLIP fluid (Ten Minute Physics 18, MIT).
D["physics.flip-fluid"] = { alt: "Left, a grid of square cells. Particles shown as small dots fill the lower left cells. Each cell has a short horizontal arrow on its left face and a vertical arrow on its bottom face, the staggered velocities. Cells are tinted: grey solid walls, blue fluid cells containing particles, dark air cells. One particle has four thin lines to the four nearest faces, labelled bilinear splat. Below, the blend formula: new velocity equals 0.1 times PIC plus 0.9 times FLIP, where FLIP is the old velocity plus the grid change. Right, the seven stages of a step.", svg: () => {
  let o = title("FLIP fluid", "Particles carry velocity; a grid makes it incompressible; particles take back the change");
  o += rect(24, 70, 360, 270, "fl", 10);
  const s = 26, gx = 44, gy = 84, n = 8, m = 7;
  const solid = (i: number, j: number) => i === 0 || i === n - 1 || j === m - 1; const fluid = (i: number, j: number) => !solid(i, j) && i <= 4 && j >= 3;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) o += rect(gx + i * s, gy + j * s, s - 1, s - 1, solid(i, j) ? "ln" : fluid(i, j) ? "sl" : "fl") + (solid(i, j) ? rect(gx + i * s + 3, gy + j * s + 3, s - 7, s - 7, "sl3") : "");
  let seed = 3; const r = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  for (let k = 0; k < 44; k++) { const x = gx + s + r() * 4 * s, y = gy + 3 * s + r() * 3 * s; o += circle(x, y, 2.2, "fa1"); }
  for (const [i, j] of [[2, 4], [3, 4], [5, 2]] as number[][]) { o += line(gx + i * s - 6, gy + j * s + s / 2, gx + i * s + 7, gy + j * s + s / 2, "a2", 1.6, "ah2") + line(gx + i * s + s / 2, gy + (j + 1) * s + 6, gx + i * s + s / 2, gy + (j + 1) * s - 7, "a2", 1.6, "ah2"); }
  const px = gx + 3.4 * s, py = gy + 3.7 * s; o += circle(px, py, 4, "fa2");
  for (const [qx, qy] of [[3, 3.5], [4, 3.5], [3.5, 3], [3.5, 4]] as number[][]) o += line(px, py, gx + qx * s, gy + qy * s, "a3", 1);
  o += text(gx + 5.6 * s, gy + 4.4 * s, "splat to", "mut s") + text(gx + 5.6 * s, gy + 4.4 * s + 13, "4 faces", "mut s");
  o += text(36, 280, "u on left faces, v on bottom faces", "mut s") + text(36, 300, "v_new = 0.1 PIC + 0.9 FLIP", "ink m") + text(36, 318, "FLIP = v_old + (grid after - before)", "ink m") + text(36, 334, "PIC = grid velocity at the particle", "mut s");
  o += steps("One step", ["1 gravity, move particles", "2 push overlaps apart", "3 collide walls, obstacle", "4 splat to staggered grid", "5 density per cell", "6 Gauss-Seidel pressure,", "  over-relax 1.9, minus", "  excess density (drift)", "7 back to particles:", "  mix PIC and FLIP"]);
  return svg("FLIP fluid", "Particles on a staggered grid with solid, fluid and air cells, a bilinear splat, and the PIC and FLIP mix.", o, 352);
} };

// Generalised winding numbers (libigl, MPL-2.0).
D["geometry.generalised-winding-numbers"] = { alt: "Left, a square drawn anticlockwise with its top edge missing. A query point in the middle has lines to each corner, and the angle each remaining edge covers is shaded as a wedge: three wedges that together cover three quarters of a full turn, labelled w = 0.75. A second query point outside to the right has thin wedges that cancel, labelled w = 0. Below, the 2D term, atan2 of cross and dot over two pi, and the threshold w > 0.5 means inside. Right, the steps, including the tree with caps.", svg: () => {
  let o = title("Generalised winding numbers", "Sum the signed angle each edge covers; 1 inside, 0 outside, smooth near holes");
  o += rect(24, 70, 360, 270, "fl", 10);
  const S = 120, x0 = 60, y0 = 100; const c: P[] = [[x0, y0 + S], [x0 + S, y0 + S], [x0 + S, y0], [x0, y0]];
  o += pline([c[3], c[0], c[1], c[2]], "sk", 2.2) + line(c[2][0], c[2][1], c[3][0], c[3][1], "ln", 1.2, "", "4 4") + text(x0 + S / 2, y0 - 6, "gap (edge missing)", "mut s", "middle");
  const q: P = [x0 + S / 2, y0 + S / 2];
  const wedge = (a: P, b: P, cls: string) => path("M " + q[0] + " " + q[1] + " L " + a[0] + " " + a[1] + " L " + b[0] + " " + b[1] + " Z", cls, 0.6);
  o += wedge(c[3], c[0], "sl") + wedge(c[0], c[1], "sl2") + wedge(c[1], c[2], "sl3") + circle(q[0], q[1], 4, "fa2") + text(q[0], q[1] + 18, "w = 0.75", "ink s", "middle");
  for (let i = 0; i < 3; i++) { const a = c[(i + 3) % 4], b = c[i]; o += line(a[0], a[1], b[0], b[1], "a1", 2.2, "ah1"); }
  const q2: P = [x0 + S + 60, y0 + S / 2]; o += circle(q2[0], q2[1], 4, "fa1") + line(q2[0], q2[1], c[1][0], c[1][1], "ln", 1) + line(q2[0], q2[1], c[2][0], c[2][1], "ln", 1) + text(q2[0], q2[1] + 18, "w = 0", "ink s", "middle") + text(q2[0], q2[1] - 12, "angles cancel", "mut s", "middle");
  o += text(36, 262, "edge term = -atan2(cross, dot) / 2 pi", "ink m") + text(36, 280, "triangle term = solid angle / 4 pi", "ink m") + text(36, 300, "closed: 1 inside, 0 outside", "mut s") + text(36, 316, "holes, overlaps: smooth value", "mut s") + text(36, 332, "inside test: w > 0.5", "mut s");
  o += steps("libigl", ["orient faces if possible", "few queries: sum all", "  edge or triangle terms", "many: tree over triangles", "  inside box: recurse", "  outside: use the cap", "  (fan over boundary)", "  if it is smaller", "pad boxes vs rounding", "threshold at 0.5"]);
  return svg("Generalised winding numbers", "An open square with the angles its edges cover from an inside and an outside point, and the formulas.", o, 352);
} };
