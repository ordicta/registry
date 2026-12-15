import { svg, rect, line, circle, text, title, pline, poly } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); const dy = Math.min(19, 222 / rows.length); rows.forEach((t, i) => { o += text(410, 116 + i * dy, t, "mut s"); }); return o; };
type P = [number, number];

// VDB hierarchical sparse grid (OpenVDB, Apache-2.0).
D["voxels.vdb-hierarchical-grid"] = { alt: "Left, the four levels of a standard VDB tree: a root table of keys, an upper internal node (4096 voxels per side, 32 by 32 slots), a lower internal node (128 per side, 16 by 16 slots) and an 8 by 8 leaf. Some slots hold child pointers, shown with arrows to the next level, others hold one tile value, shown as filled squares. Below, the bits of one x coordinate split into the parts each level uses. Right, the lookup steps: root key by masking, slot index by shifting at each level, and a tile ends the walk early.", svg: () => {
  let o = title("VDB hierarchical sparse voxel grid", "Root map, two dense child tables, 8x8x8 leaves; any slot can be one tile value");
  o += rect(24, 70, 360, 270, "fl", 10);
  // root table
  o += text(36, 90, "root map (key = xyz & ~4095)", "mut s");
  for (let i = 0; i < 4; i++) { o += rect(36 + i * 34, 96, 30, 20, i === 1 ? "sl2" : "sl", 3); }
  o += text(36 + 15, 110, "k0", "ink s", "middle") + text(70 + 15, 110, "tile", "ink s", "middle") + text(104 + 15, 110, "k2", "ink s", "middle") + text(138 + 15, 110, "k3", "ink s", "middle");
  // levels as grids
  const lv = (x: number, y: number, s: number, n: number, lab: string, kids: number[], tiles: number[]) => { const c = s / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i; o += rect(x + i * c, y + j * c, c - 1, c - 1, kids.includes(k) ? "sl3" : tiles.includes(k) ? "sl2" : "ln"); } o += text(x, y + s + 13, lab, "mut s"); };
  lv(36, 136, 84, 8, "upper: 32^3 slots", [19, 42], [5, 6, 13, 14]);
  lv(150, 136, 84, 8, "lower: 16^3 slots", [27], [40, 41, 48, 49, 56, 57]);
  lv(264, 136, 84, 8, "leaf: 8^3 voxels", [], [10, 11, 12, 18, 19, 20, 21, 27, 28, 29, 36]);
  o += line(51, 116, 70, 134, "sk", 1.2, "ah") + line(120, 170, 148, 170, "sk", 1.2, "ah") + line(234, 170, 262, 170, "sk", 1.2, "ah");
  o += rect(36, 254, 10, 10, "sl3") + text(50, 263, "child pointer", "mut s") + rect(140, 254, 10, 10, "sl2") + text(154, 263, "tile / voxel value", "mut s");
  // bits of x
  const bx = 36, by = 280, bw = 14; const seg: [number, string, string][] = [[5, "sl", "upper 5"], [4, "sl3", "lower 4"], [3, "sl2", "leaf 3"]];
  let cx = bx; o += rect(cx, by, 3 * bw, 20, "ln", 3) + text(cx + 1.5 * bw, by + 14, "root", "mut s", "middle"); cx += 3 * bw + 2;
  for (const [n, cls, lab] of seg) { o += rect(cx, by, n * bw, 20, cls, 3) + text(cx + (n * bw) / 2, by + 14, lab, "ink s", "middle"); cx += n * bw + 2; }
  o += text(36, 318, "slot = (x' << 2n) + (y' << n) + z'", "ink m") + text(36, 334, "(1003,2005,3007): leaf 239, lower 3495", "mut s");
  o += steps("OpenVDB Tree4<T,5,4,3>", ["root: ordered map of keys", "  each covers 4096^3", "internal: slot table +", "  child mask + active mask", "slot = mask, shift, pack", "child bit off: tile value,", "  stop early", "write into a tile: make a", "  child filled with it", "accessor caches the path"]);
  return svg("VDB hierarchical sparse voxel grid", "The four VDB levels with child and tile slots, the coordinate bit split and the OpenVDB steps.", o, 352);
} };

// Skeleton retargeting (three.js SkeletonUtils, MIT).
D["animation.skeleton-retargeting"] = { alt: "Left, a short source stick figure and a taller target with longer legs and arms, matching bones joined by dashed lines (hip, upper arm). Both raise one arm at the same world angle, so the longer arm points the same way. A note shows the hip translation multiplied by a scale. Right, the three.js steps: reset to bind pose, map names, take the source bone's world rotation without scale, rebuild the local matrix from the parent's inverse, restore bone offsets except the hip.", svg: () => {
  let o = title("Skeleton retargeting", "Copy world rotations bone by bone; keep the target's own bone lengths");
  o += rect(24, 70, 360, 270, "fl", 10);
  const rig = (ox: number, oy: number, s: number, arm: number, cls: string) => { const hip: P = [ox, oy], sp: P = [ox, oy - 40 * s], nk: P = [ox, oy - 70 * s], hd: P = [ox, oy - 84 * s];
    const sh: P = [ox + 12 * s, oy - 66 * s]; const el: P = [sh[0] + Math.cos(arm) * 30 * s, sh[1] - Math.sin(arm) * 30 * s]; const wr: P = [el[0] + Math.cos(arm) * 26 * s, el[1] - Math.sin(arm) * 26 * s];
    const sh2: P = [ox - 12 * s, oy - 66 * s], el2: P = [ox - 18 * s, oy - 38 * s], wr2: P = [ox - 20 * s, oy - 14 * s];
    const kn: P = [ox + 8 * s, oy + 36 * s * 1.0], ft: P = [ox + 10 * s, oy + 72 * s], kn2: P = [ox - 8 * s, oy + 36 * s], ft2: P = [ox - 10 * s, oy + 72 * s];
    o += pline([hip, sp, nk], cls, 2.5) + pline([nk, sh, el, wr], cls, 2.5) + pline([nk, sh2, el2, wr2], cls, 2.5) + pline([hip, kn, ft], cls, 2.5) + pline([hip, kn2, ft2], cls, 2.5) + circle(hd[0], hd[1], 7 * s, "fa1");
    for (const p of [hip, sp, nk, sh, el, wr, kn, kn2]) o += circle(p[0], p[1], 2.5, "fa2"); return { hip, sp, sh, el }; };
  const a = rig(110, 216, 0.85, 0.9, "a3"), b = rig(270, 210, 1.15, 0.9, "a1");
  o += line(a.hip[0], a.hip[1], b.hip[0], b.hip[1], "ln", 1, "", "3 3") + line(a.sh[0], a.sh[1], b.sh[0], b.sh[1], "ln", 1, "", "3 3") + line(a.el[0], a.el[1], b.el[0], b.el[1], "ln", 1, "", "3 3");
  o += text(110, 92, "source (short)", "mut s", "middle") + text(270, 92, "target (tall)", "mut s", "middle");
  o += text(190, 230, "hip", "mut s", "middle") + text(190, 150, "upper arm", "mut s", "middle");
  o += text(36, 318, "local = inv(parent world) x world", "ink m") + text(36, 334, "hip pos x scale x influence", "mut s");
  o += steps("three.js retarget", ["reset target to bind pose", "save local positions", "for each bone, parent first:", "  partner by name map", "  its world matrix, no scale", "  keep rotation only", "  hip: scale translation", "  local from parent inverse", "restore positions (not hip)", "clip: sample at fixed fps"]);
  return svg("Skeleton retargeting", "A short source rig and a tall target rig with matching bones, the local-matrix formula and the three.js steps.", o, 352);
} };

// Lens flare with occlusion probe (three.js Lensflare, MIT).
D["rendering.lens-flare-occlusion"] = { alt: "Left, a screen with the sun near the top right and flare sprites of different sizes on a dashed line through the centre to the mirrored point, each marked with its distance from 0 to 1. Below, an enlarged 16 by 16 pixel probe: a branch covers part of it, the rest is magenta, with nine sample dots. Right, the three.js steps: project the light, save the pixels, draw a depth-tested magenta quad, copy it as the occlusion map, restore the pixels, draw each flare with visibility from the samples.", svg: () => {
  let o = title("Lens flare with an occlusion probe", "Sprites on the line through the centre, faded by a 16-pixel visibility probe");
  o += rect(24, 70, 360, 270, "fl", 10);
  const sx = 36, sy = 80, sw = 220, sh = 140; o += rect(sx, sy, sw, sh, "ln", 6);
  const cx = sx + sw / 2, cy = sy + sh / 2; const L: P = [sx + sw * 0.82, sy + sh * 0.2]; const M: P = [2 * cx - L[0], 2 * cy - L[1]];
  o += line(L[0], L[1], M[0], M[1], "a1", 1, "", "4 3") + circle(L[0], L[1], 9, "fa2") + circle(cx, cy, 2, "fa1");
  const els: [number, number][] = [[0.25, 5], [0.5, 9], [0.7, 4], [1, 12]];
  for (const [d, r] of els) { const p: P = [L[0] + (M[0] - L[0]) * d, L[1] + (M[1] - L[1]) * d]; o += circle(p[0], p[1], r, "sl3") + text(p[0] + r + 3, p[1] + 4, String(d), "mut s"); }
  o += text(L[0] - 12, L[1] + 4, "0", "mut s", "end") + text(cx + 6, cy - 6, "centre", "mut s");
  // zoomed probe
  const px = 270, py = 84, ps = 104, c = ps / 8; o += text(px, py - 2, "16x16 probe", "mut s");
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const cov = i + j * 0.6 < 5; o += rect(px + i * c, py + 4 + j * c, c - 1, c - 1, cov ? "ln" : "sl3"); }
  o += line(px, py + 4 + ps * 0.9, px + ps * 0.55, py + 4, "sk", 3);
  for (const u of [0.1, 0.5, 0.9]) for (const v of [0.1, 0.5, 0.9]) o += circle(px + u * ps, py + 4 + v * ps, 3, "fa2");
  o += text(36, 240, "1. copy pixels  2. magenta quad, depth test", "ink s") + text(36, 258, "3. copy = occlusion map  4. restore pixels", "ink s");
  o += text(36, 276, "pos = light + (-2 x light) x distance", "ink s");
  o += text(36, 318, "vis = r x (1 - g) x b  (9-sample means)", "ink m") + text(36, 334, "3 of 9 under black: 0.444, not 0.667", "mut s");
  o += steps("three.js Lensflare", ["light to view space;", "  behind camera: skip", "16x16 square around it,", "  must be fully on screen", "save pixels, draw magenta", "  quad (depth test, no write)", "copy to occlusion texture", "restore saved pixels", "per element: 9 samples,", "  alpha = visibility, add"]);
  return svg("Lens flare with an occlusion probe", "Flare sprites along the line through the screen centre, the 16-pixel occlusion probe with nine samples and the three.js steps.", o, 352);
} };

// Overdraw optimisation (meshoptimizer, MIT).
D["geometry.overdraw-optimization"] = { alt: "Left, a strip of triangles in cache order split into coloured clusters: thick bars mark hard boundaries (all three vertices miss the cache), thin bars mark soft ones (running miss ratio reaches the target). Middle, a ring-shaped mesh section with its centre and an arrow for each cluster's average normal, beside the sort value formula. Right, the meshoptimizer steps: hard splits, soft splits at threshold 1.05, a sort value per cluster, an 11-bit counting sort with high values first.", svg: () => {
  let o = title("Triangle order for less overdraw", "Split the cache-ordered stream into clusters, draw outward-facing clusters first");
  o += rect(24, 70, 360, 270, "fl", 10);
  o += text(36, 90, "triangles in vertex-cache order", "mut s");
  const cls = ["sl", "sl2", "sl3", "sl", "sl2", "sl3", "sl"]; const cuts = [0, 5, 9, 14, 17, 22, 26, 30]; const hard = [0, 14, 26];
  for (let i = 0; i < 30; i++) { const ci = cuts.findIndex((c, k) => i >= c && i < cuts[k + 1]); const x = 36 + i * 11; o += poly(i % 2 ? [[x, 118], [x + 11, 98], [x + 22, 118]] : [[x, 98], [x + 22, 98], [x + 11, 118]], cls[ci], 1); }
  for (const c of cuts.slice(0, -1)) o += line(36 + c * 11, 92, 36 + c * 11, 124, hard.includes(c) ? "sk" : "a2", hard.includes(c) ? 3 : 1.2);
  o += text(36, 138, "thick: 3 misses (hard)  thin: ratio <= target (soft)", "mut s");
  // ring section
  const ox = 140, oy = 230, R = 64, r = 30; o += circle(ox, oy, 3, "fa1") + text(ox + 6, oy + 4, "mesh centre", "mut s");
  for (let k = 0; k < 8; k++) { const a0 = (k / 8) * Math.PI * 2, a1 = ((k + 1) / 8) * Math.PI * 2; o += poly([[ox + Math.cos(a0) * R, oy + Math.sin(a0) * R * 0.7], [ox + Math.cos(a1) * R, oy + Math.sin(a1) * R * 0.7], [ox + Math.cos(a1) * r, oy + Math.sin(a1) * r * 0.7], [ox + Math.cos(a0) * r, oy + Math.sin(a0) * r * 0.7]], k % 2 ? "sl" : "sl3", 1); const am = (a0 + a1) / 2; const p: P = [ox + Math.cos(am) * R, oy + Math.sin(am) * R * 0.7]; o += line(p[0], p[1], p[0] + Math.cos(am) * 16, p[1] + Math.sin(am) * 11, "a2", 1.4, "ah2"); }
  o += text(220, 200, "sort value =", "ink s") + text(220, 216, "dot(centroid - centre,", "ink s") + text(220, 232, "    cluster normal)", "ink s") + text(220, 254, "high first", "mut s");
  o += text(36, 318, "threshold 1.05: cache up to 5% worse", "ink m") + text(36, 334, "11-bit counting sort, stable", "mut s");
  o += steps("meshoptimizer overdraw", ["input: cache-optimised", "simulate 16-entry cache", "hard split: 3-vertex miss", "soft split: running misses", "  per tri <= cluster x 1.05", "merge the last short piece", "per cluster: area-weighted", "  centroid, mean normal", "key flipped: high first", "copy clusters in order"]);
  return svg("Triangle order for less overdraw", "Hard and soft cluster splits in a triangle stream, cluster sort values on a ring mesh and the meshoptimizer steps.", o, 352);
} };

// Navmesh path corridor (Recast/Detour, Zlib).
D["ai.navmesh-path-corridor"] = { alt: "Left, a navmesh of polygons with a highlighted corridor from the agent to the goal. The agent has been pushed into a polygon just off the corridor, and that polygon is added to the front of the list. A dashed ray towards a point further ahead crosses only walkable polygons, so the start of the corridor is replaced by that run. Orange dots mark the next corners. Right, the Detour steps: move along the surface, merge visited polygons, raycast shortcut, small re-plan, find corners, stop at an off-mesh link.", svg: () => {
  let o = title("Navmesh path corridor", "Keep a polygon list per agent; merge, shortcut and string-pull every frame");
  o += rect(24, 70, 360, 270, "fl", 10);
  const polys: [P[], string][] = [
    [[[40, 250], [100, 230], [110, 290], [44, 300]], "sl2"], [[[100, 230], [160, 210], [170, 280], [110, 290]], "sl"], [[[160, 210], [220, 170], [240, 250], [170, 280]], "sl"],
    [[[220, 170], [290, 150], [300, 220], [240, 250]], "sl"], [[[290, 150], [360, 110], [370, 190], [300, 220]], "sl"], [[[100, 230], [120, 160], [160, 210]], "fl"],
    [[[120, 160], [220, 170], [160, 210]], "fl"], [[[44, 300], [110, 290], [100, 330], [50, 330]], "sl3"]];
  for (const [p, c] of polys) o += poly(p, c, 1) + poly(p, "ln", 1);
  o += circle(70, 310, 6, "fa1") + text(80, 326, "agent pushed off route", "mut s");
  o += circle(340, 160, 6, "fa2") + text(330, 140, "goal", "mut s", "end");
  o += line(70, 310, 230, 205, "a1", 1.4, "", "4 3") + text(150, 268, "ray: shortcut", "ink s");
  for (const p of [[105, 262], [168, 238], [238, 196]] as P[]) o += circle(p[0], p[1], 4, "fa2");
  o += text(36, 92, "corridor [X, A, B, C, D]", "ink m") + text(36, 110, "X = visited, merged at front", "mut s");
  o += text(36, 334, "[A,B,C,D] + visited [A,B] -> [B,C,D]", "mut s");
  o += steps("Detour dtPathCorridor", ["slide along surface,", "  record visited polys", "merge at furthest common", "snap height to first poly", "visibility: navmesh ray,", "  splice if t > 0.99", "topology: 32-step A*", "corners: string pulling", "  stop at off-mesh link", "re-plan only if broken"]);
  return svg("Navmesh path corridor", "A navmesh with an agent's polygon corridor, a merged off-route polygon, a raycast shortcut and the Detour steps.", o, 352);
} };
