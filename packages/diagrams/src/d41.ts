import { svg, rect, line, circle, text, title, pline, path } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); const dy = Math.min(19, 222 / rows.length); rows.forEach((t, i) => { o += text(410, 116 + i * dy, t, "mut s"); }); return o; };
type P = [number, number];
const arc = (x0: number, y0: number, vx: number, vy: number, g: number, x1: number, s: number) => { const pts: P[] = []; for (let i = 0; i <= 40; i++) { const t = ((x1 - x0) / vx) * (i / 40); pts.push([x0 + vx * t * s, y0 - (vy * t - 0.5 * g * t * t) * s]); } return pts; };

// Ballistic firing solutions (lib_fts, public domain).
D["ai.ballistic-firing-solution"] = { alt: "Left, a launcher on the left and a target to the right and slightly higher, with two dashed parabolas joining them: a flat low arc and a tall high arc, labelled low angle and high angle. A dotted outer curve marks the edge of reach, beyond which no arc arrives. Below, the formula for the tangent of the angle with the square root term that decides whether the target can be reached. Right, the steps for a fixed target, a moving target and the fixed-peak variant.", svg: () => {
  let o = title("Ballistic firing solutions", "Fixed speed and gravity: zero, one or two launch angles reach the target");
  o += rect(24, 70, 360, 270, "fl", 10);
  const v = 10, g = 9.81, X = 6, Y = 2, s = 26, x0 = 44, y0 = 260; const r = Math.sqrt(v ** 4 - g * (g * X * X + 2 * Y * v * v));
  for (const [ang, cls, lab] of [[Math.atan2(v * v - r, g * X), "a1", "low angle"], [Math.atan2(v * v + r, g * X), "a2", "high angle"]] as [number, string, string][]) {
    const pts = arc(0, 0, v * Math.cos(ang), v * Math.sin(ang), g, X, 1).map(([px, py]) => [x0 + px * s, y0 + py * s] as P); o += pline(pts, cls, 2, "", "5 4"); const m = pts[14]; o += text(m[0] + 6, m[1] - 4, lab, "mut s"); }
  // envelope of reach: y = v^2/(2g) - g x^2/(2 v^2)
  const env: P[] = []; for (let i = 0; i <= 30; i++) { const x = (i / 30) * 10.6; const y = (v * v) / (2 * g) - (g * x * x) / (2 * v * v); if (y < -0.8) break; env.push([x0 + x * s, y0 - y * s]); } o += pline(env, "ln", 1.2, "", "2 3");
  o += line(x0 - 10, y0, 372, y0, "ln", 1) + circle(x0, y0, 5, "fa3") + circle(x0 + X * s, y0 - Y * s, 6, "fa2");
  o += text(x0 + X * s + 10, y0 - Y * s + 4, "target", "mut s") + text(x0 + 4, y0 + 16, "launcher", "mut s") + text(300, 96, "edge of reach", "mut s", "middle");
  o += text(36, 296, "tan = (v^2 -/+ sqrt(D)) / (g x)", "ink m") + text(36, 314, "D = v^4 - g (g x^2 + 2 y v^2)", "ink m") + text(36, 332, "D < 0: out of range, no solution", "mut s");
  o += steps("lib_fts solvers", ["still target:", "  x = ground dist, y = height", "  D < 0: no solution", "  low, high = atan2(...)", "moving target:", "  quartic in flight time", "  earliest positive root first", "fixed peak height:", "  T = dist / sideways speed", "  solve for gravity, vy"]);
  return svg("Ballistic firing solutions", "Two arcs from a launcher to a target, the reach envelope, the angle formula and the three solvers.", o, 352);
} };

// Swiss table (Abseil raw_hash_set, Apache-2.0).
D["engine.swiss-table-hash-map"] = { alt: "Left, a hash value split into two parts: most of it picks the starting group, 7 bits become the tag. Below, a row of 16 control bytes for one group, some empty (marked E), one deleted (D) and several holding 7-bit tags; the tag 0x35 is broadcast into all 16 lanes, compared, and the matching positions light up as a 16-bit mask. Under that, the slot array with the candidate slots highlighted, and a dotted triangular probe path jumping to the next group by 16, 32 and 48 slots. Right, the find, insert and erase steps.", svg: () => {
  let o = title("Swiss table hash map", "One control byte per slot; 16 slots filtered at once with SIMD");
  o += rect(24, 70, 360, 270, "fl", 10);
  o += rect(36, 82, 250, 20, "sl", 3) + rect(286, 82, 52, 20, "sl2", 3) + text(160, 96, "H1: start position", "ink s", "middle") + text(312, 96, "H2: 7 bits", "ink s", "middle");
  const ctrl = ["35", "E", "07", "35", "D", "6a", "E", "11", "35", "E", "2c", "E", "E", "40", "E", "E"]; const cw = 20, cx = 36;
  o += text(36, 124, "control bytes (one group)", "mut s");
  ctrl.forEach((c, i) => { const hit = c === "35"; o += rect(cx + i * cw, 130, cw - 2, 20, hit ? "sl2" : c === "E" ? "ln" : c === "D" ? "sl3" : "sl", 2) + text(cx + i * cw + 9, 144, c, "ink s", "middle"); });
  o += text(36, 168, "broadcast 35 x16, compare, movemask:", "mut s");
  ctrl.forEach((c, i) => { o += text(cx + i * cw + 9, 184, c === "35" ? "1" : "0", c === "35" ? "ink s" : "mut s", "middle"); });
  o += text(36, 206, "slots", "mut s"); ctrl.forEach((c, i) => { o += rect(cx + i * cw, 212, cw - 2, 16, c === "35" ? "sl2" : "fl", 2) + rect(cx + i * cw, 212, cw - 2, 16, "ln", 2); });
  o += text(36, 246, "compare keys only in the 3 lit slots", "mut s");
  // probe path
  const gx = 36, gy = 262, gw = 320; for (let i = 0; i < 4; i++) o += rect(gx + i * (gw / 4), gy, gw / 4 - 4, 14, "ln", 2) + text(gx + i * (gw / 4) + gw / 8, gy + 11, "group " + i, "mut s", "middle");
  o += path("M 76 262 Q 116 244 156 262", "a1", 1.4) + path("M 156 262 Q 236 236 316 262", "a1", 1.4) + path("M 316 276 Q 276 300 236 276", "a1", 1.4);
  o += text(36, 304, "probe: +16, +32, +48 slots (wraps)", "ink m") + text(36, 322, "E empty, D deleted, hex = 7-bit tag", "mut s") + text(36, 336, "stop at a group with any E", "mut s");
  o += steps("Abseil raw_hash_set", ["find: start group from H1", "  match H2 in 16 bytes", "  compare keys on hits", "  any empty: not found", "  else next group", "insert: first empty or", "  deleted slot, write H2", "  grow past 7/8 full", "erase: deleted marker,", "  or empty if group has E"]);
  return svg("Swiss table hash map", "The hash split, one group of control bytes matched with SIMD, the slot array and the probe path.", o, 352);
} };

// Reoriented normal mapping (Unity Graphics BlendNormalRNM; Self Shadow).
D["rendering.reoriented-normal-blending"] = { alt: "Left, three panels side by side. The first shows a tilted base normal arrow on a slope and a detail normal arrow tilted the other way on flat ground. The second, labelled average, shows their normalised average: a shorter tilt that loses most of both. The third, labelled reoriented, shows the detail arrow rotated so its vertical axis follows the base arrow, giving a combined tilt. Below, the three lines of the formula: t is the base plus (0, 0, 1), u is the detail with x and y negated, r is t over t.z times dot(t, u) minus u. Right, the steps.", svg: () => {
  let o = title("Reoriented normal mapping", "Rotate the detail normal onto the base normal instead of averaging");
  o += rect(24, 70, 360, 270, "fl", 10);
  const arrow = (x: number, y: number, a: number, len: number, cls: string) => line(x, y, x + Math.sin(a) * len, y - Math.cos(a) * len, cls, 2.2, "ah");
  const base = 0.64, det = -0.64; const panels: [string, number, number][] = [["inputs", 0, 0], ["average", 1, 0], ["reoriented", 2, 0]];
  panels.forEach(([lab, i]) => { const x = 40 + i * 116, y = 90; o += rect(x, y, 106, 150, "ln", 6) + text(x + 53, y + 16, lab, "mut s", "middle"); const gx = x + 53, gy = y + 120; o += line(x + 8, gy, x + 98, gy, "ln", 1);
    if (i === 0) { o += arrow(gx - 18, gy, base, 70, "a1") + arrow(gx + 22, gy, det, 70, "a3") + text(gx - 30, gy + 18, "base", "mut s", "middle") + text(gx + 30, gy + 18, "detail", "mut s", "middle"); }
    if (i === 1) { o += arrow(gx, gy, 0, 62, "a2") + text(gx, gy + 18, "tilts cancel", "mut s", "middle"); }
    if (i === 2) { o += arrow(gx, gy, base, 70, "ln") + arrow(gx, gy, base + det, 70, "a2") + text(gx, gy + 18, "detail on base", "mut s", "middle"); } });
  o += text(36, 262, "t = base + (0, 0, 1)", "ink m") + text(36, 280, "u = detail * (-1, -1, 1)", "ink m") + text(36, 298, "r = t * dot(t, u) / t.z - u", "ink m");
  o += text(36, 320, "(0.6,0,0.8) + (0,0.6,0.8) -> (0.48,0.6,0.64)", "mut s") + text(36, 334, "unit in, unit out: no normalise", "mut s");
  o += steps("Per pixel", ["sample base and detail", "unpack to -1..1, unit length", "t = base + (0,0,1)", "u = detail, negate x and y", "r = t*dot(t,u)/t.z - u", "to world: tangent frame", "flat base: r = detail", "flat detail: r = base", "cheaper: add scaled slopes", "average: flattens both"]);
  return svg("Reoriented normal mapping", "Base and detail normals, their flattened average and the reoriented result, with the formula.", o, 352);
} };

// Cave culling (Checchi 2014; Sodium OcclusionCuller).
D["voxels.chunk-visibility-cave-culling"] = { alt: "Left top, one chunk drawn as a square with a cave of open cells inside: a flood fill from the open cells touches the left and top faces, so those two faces are linked; a sealed pocket touches nothing. Next to it, the 6 by 6 face table with the linked pairs filled in. Left bottom, a grid of chunks with the camera in one; arrows spread outward chunk by chunk, entering only where the entry and exit faces are linked, and greyed chunks behind solid rock are never reached. Right, the steps to build the table and to walk the grid.", svg: () => {
  let o = title("Cave culling by face connectivity", "Per chunk: which faces open space links. Per frame: walk outward");
  o += rect(24, 70, 360, 270, "fl", 10);
  const n = 8, cs = 11, x0 = 36, y0 = 84; const open = new Set(["0,2", "1,2", "2,2", "2,1", "2,0", "3,2", "3,3", "4,3", "5,5", "5,6", "6,5"]);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = i + "," + j; const pocket = i >= 5 && j >= 5; o += rect(x0 + i * cs, y0 + j * cs, cs - 1, cs - 1, open.has(k) ? (pocket ? "sl3" : "sl") : "fl"); }
  o += rect(x0, y0, n * cs, n * cs, "ln") + line(x0 - 3, y0 + 2 * cs, x0 - 3, y0 + 3 * cs, "a2", 3) + line(x0 + 2 * cs, y0 - 3, x0 + 3 * cs, y0 - 3, "a2", 3);
  o += text(x0, y0 + n * cs + 14, "cave touches W and N: linked", "mut s") + text(x0, y0 + n * cs + 27, "purple pocket touches nothing", "mut s");
  const F = ["W", "E", "D", "U", "N", "S"], tx = 150, ty = 96, ts = 13; F.forEach((f, i) => { o += text(tx + i * ts + 6, ty - 3, f, "mut s", "middle") + text(tx - 4, ty + i * ts + 10, f, "mut s", "end"); });
  for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) { const lit = (a === 0 && b === 4) || (a === 4 && b === 0); o += rect(tx + b * ts, ty + a * ts, ts - 1, ts - 1, lit ? "sl2" : a === b ? "ln" : "fl"); }
  o += text(tx, ty + 6 * ts + 14, "15 pairs; bit = from*8 + to", "mut s");
  // walk grid
  const gx = 250, gy = 84, gs = 22, G = 5; const solid = new Set(["3,1", "3,2", "1,3", "2,3", "3,3", "4,3"]); const cam = [1, 1];
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const k = i + "," + j; const culled = (j === 4) || (i === 4 && j >= 2); o += rect(gx + i * gs, gy + j * gs, gs - 2, gs - 2, solid.has(k) ? "sl3" : culled ? "ln" : "sl", 2); }
  o += circle(gx + cam[0] * gs + 10, gy + cam[1] * gs + 10, 4, "fa2");
  o += line(gx + 1 * gs + 10, gy + 1 * gs + 10, gx + 2 * gs + 10, gy + 1 * gs + 10, "a1", 1.4, "ah") + line(gx + 1 * gs + 10, gy + 1 * gs + 10, gx + 1 * gs + 10, gy + 2 * gs + 10, "a1", 1.4, "ah") + line(gx + 2 * gs + 10, gy + 1 * gs + 10, gx + 2 * gs + 10, gy + 2 * gs + 10, "a1", 1.4, "ah") + line(gx + 1 * gs + 10, gy + 1 * gs + 10, gx + 1 * gs + 10, gy + 10, "a1", 1.4, "ah");
  o += text(gx, gy + G * gs + 12, "dot: camera; purple: solid", "mut s") + text(gx, gy + G * gs + 25, "outline: never reached", "mut s");
  o += text(36, 300, "visit C from B entered via face A", "ink m") + text(36, 318, "only if B links A to the face to C", "ink m") + text(36, 334, "and the step leads away from the camera", "mut s");
  o += steps("Build and walk", ["build, per 16^3 chunk:", "  flood fill open blocks", "  note faces each fill hits", "  link all pairs of them", "walk, per frame:", "  BFS from camera chunk", "  exits linked to entry", "  never step back", "  frustum test last", "  front-to-back order"]);
  return svg("Cave culling by face connectivity", "A chunk's flood fill and face table, and the outward breadth-first walk over chunks.", o, 352);
} };

// glTF cubic spline keyframes (Khronos spec; three.js GLTFLoader).
D["animation.gltf-cubic-spline-keyframes"] = { alt: "Left top, a curve through three keyframes on a time axis. At the middle key the incoming tangent and outgoing tangent are drawn as two handles with different slopes, so the curve has a corner in slope there. Left bottom, the output array layout for one channel: in, value, out for key 0, then key 1, then key 2, with the unused first in-tangent and last out-tangent greyed. Below that the four Hermite weights as small curves from 0 to 1. Right, the evaluation steps.", svg: () => {
  let o = title("Cubic spline keyframes (glTF)", "Each key: in-tangent, value, out-tangent; Hermite between keys");
  o += rect(24, 70, 360, 270, "fl", 10);
  const K: [number, number, number, number][] = [[0, 0, 0, 1.2], [1, 1, 0.2, -1.6], [2, 0.3, 0.4, 0]]; const X = (t: number) => 50 + t * 150, Y = (v: number) => 200 - v * 90;
  const pts: P[] = []; for (let s = 0; s < 2; s++) { const [t0, v0, , b0] = K[s], [t1, v1, a1] = K[s + 1]; const td = t1 - t0; for (let i = 0; i <= 30; i++) { const t = i / 30, t2 = t * t, t3 = t2 * t; const v = (2 * t3 - 3 * t2 + 1) * v0 + (t3 - 2 * t2 + t) * b0 * td + (-2 * t3 + 3 * t2) * v1 + (t3 - t2) * a1 * td; pts.push([X(t0 + t * td), Y(v)]); } }
  o += line(40, 200, 372, 200, "ln", 1) + pline(pts, "a1", 2);
  K.forEach(([t, v, a, b], i) => { const x = X(t), y = Y(v); if (i > 0) o += line(x, y, x - 30, y + a * 30 * 0.9, "a3", 1.5) + circle(x - 30, y + a * 30 * 0.9, 3, "fa3"); if (i < 2) o += line(x, y, x + 30, y - b * 30 * 0.9, "a2", 1.5) + circle(x + 30, y - b * 30 * 0.9, 3, "fa2"); o += circle(x, y, 4.5, "fa1") + text(x, 216, "key " + i, "mut s", "middle"); });
  o += text(X(1) + 8, Y(1) - 10, "in and out differ", "mut s");
  const lab = ["in", "val", "out"]; for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) { const unused = (k === 0 && j === 0) || (k === 2 && j === 2); const x = 36 + (k * 3 + j) * 38; o += rect(x, 232, 36, 18, unused ? "ln" : j === 1 ? "sl" : "sl2", 3) + text(x + 18, 245, lab[j] + k, unused ? "mut s" : "ink s", "middle"); }
  o += text(36, 268, "index: in k*3n, value k*3n+n, out k*3n+2n", "mut s");
  o += text(36, 292, "v = h00 v_k + h10 b_k td + h01 v_k+1 + h11 a_k+1 td", "ink m");
  o += text(36, 310, "h00 = 2t^3-3t^2+1   h10 = t^3-2t^2+t", "mut s") + text(36, 326, "h01 = -2t^3+3t^2   h11 = t^3-t^2", "mut s");
  o += steps("Sample a CUBICSPLINE track", ["find keys k, k+1 around time", "td = t_k+1 - t_k", "t = (time - t_k) / td", "four Hermite weights", "value k, value k+1", "out-tangent k * td", "in-tangent k+1 * td", "sum per component", "rotation: normalise", "first in / last out unused"]);
  return svg("Cubic spline keyframes (glTF)", "A curve through three keys with separate in and out tangents, the array layout and the Hermite weights.", o, 352);
} };
