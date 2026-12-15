import { svg, rect, line, circle, text, title, pline, poly } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); const dy = Math.min(19, 222 / rows.length); rows.forEach((t, i) => { o += text(410, 116 + i * dy, t, "mut s"); }); return o; };
type P = [number, number];

// Sutherland-Hodgman polygon clipping (Jolt, MIT).
D["geometry.sutherland-hodgman-clipping"] = { alt: "Left, a purple square overlapping a blue triangle. The square is clipped against the triangle's three edges in turn: each edge is drawn as a dashed line, a corner that falls outside is crossed out, and orange dots mark the corners of the result, including the new ones added where the square's sides cross the edges. The final clipped shape is filled orange. Right, the steps Jolt follows: start from the last corner, test each corner against the plane, add the crossing point when the side changes, keep inside corners, and swap between two buffers per clipping edge.", svg: () => {
  let o = title("Sutherland-Hodgman polygon clipping", "Clip against one edge at a time: keep inside corners, add a corner at each crossing");
  o += rect(24, 70, 360, 270, "fl", 10);
  const tri: P[] = [[70, 290], [330, 290], [200, 96]]; const sq: P[] = [[150, 150], [290, 150], [290, 270], [150, 270]];
  o += poly(tri, "sl", 1.5) + poly(sq, "sl3", 1.5);
  // result of clipping the square by the triangle
  const clip = (pg: P[], a: P, b: P) => { const out: P[] = []; const side = (p: P) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); let e1 = pg[pg.length - 1], s1 = side(e1);
    for (const e2 of pg) { const s2 = side(e2); if ((s1 < 0) !== (s2 < 0)) { const t = s1 / (s1 - s2); out.push([e1[0] + t * (e2[0] - e1[0]), e1[1] + t * (e2[1] - e1[1])]); } if (s2 < 0) out.push(e2); e1 = e2; s1 = s2; } return out; };
  let res = sq; for (let i = 0; i < 3; i++) res = clip(res, tri[i], tri[(i + 1) % 3]);
  o += poly(res, "sl2", 2);
  for (let i = 0; i < 3; i++) { const a = tri[i], b = tri[(i + 1) % 3]; const dx = b[0] - a[0], dy = b[1] - a[1]; o += line(a[0] - dx * 0.08, a[1] - dy * 0.08, b[0] + dx * 0.08, b[1] + dy * 0.08, "a1", 1, "", "4 3"); }
  for (const p of res) o += circle(p[0], p[1], 4, "fa2");
  o += line(282, 158, 298, 142, "a2", 1.5) + line(282, 142, 298, 158, "a2", 1.5) + text(278, 140, "outside: dropped", "mut s", "end");
  o += text(36, 318, "inside: (origin - p) . n < 0", "ink m") + text(36, 334, "crossing: e1 + (d1 / (edge . n)) x edge", "mut s");
  o += steps("Jolt ClipPoly", ["start with the last corner", "for each corner: which side?", "side changed: add crossing", "  (parallel edge: no point)", "inside: keep the corner", "per clipping edge:", "  normal = dir x edge (inward)", "  ping-pong two buffers", "fewer than 3 left: empty", "used for contact faces"]);
  return svg("Sutherland-Hodgman polygon clipping", "A square clipped by a triangle's three edges, the crossing points, the result and the Jolt steps.", o, 352);
} };

// AgX tone mapping (three.js, MIT).
D["rendering.agx-tone-mapping"] = { alt: "Left, a chain of boxes from linear scene colour to display colour: exposure, sRGB to Rec. 2020, inset matrix, log2 encode between -12.47 and +4.03 stops, sixth-order contrast curve, outset matrix, power 2.2, Rec. 2020 to sRGB, clamp. Below, a small plot of the S-shaped contrast curve over the 0 to 1 log range, with middle grey marked. Right, notes on what three.js does: constants from Filament and Blender, the polynomial fit, and the clamp used as gamut mapping.", svg: () => {
  let o = title("AgX tone mapping", "Mix primaries, log-encode, S-curve, unmix: bright colours roll off to white");
  o += rect(24, 70, 360, 270, "fl", 10);
  const ch = ["exposure", "sRGB to 2020", "inset matrix", "log2 range", "contrast", "outset matrix", "pow 2.2", "2020 to sRGB", "clamp 0..1"];
  ch.forEach((t, i) => { const x = 36 + (i % 3) * 116, y = 84 + Math.floor(i / 3) * 40; o += rect(x, y, 104, 28, i === 3 || i === 4 ? "sl2" : "sl", 5) + text(x + 52, y + 18, t, "ink s", "middle"); if (i % 3 < 2) o += line(x + 104, y + 14, x + 114, y + 14, "sk", 1.2, "ah"); });
  o += line(330, 112, 330, 122, "sk", 1.2, "ah") + line(330, 152, 330, 162, "sk", 1.2, "ah");
  const gx = 60, gy = 210, gw = 200, gh = 90; o += rect(gx, gy, gw, gh, "ln");
  const c = (x: number) => { const x2 = x * x, x4 = x2 * x2; return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232; };
  const pts: P[] = []; for (let i = 0; i <= 40; i++) { const x = i / 40; pts.push([gx + x * gw, gy + gh - Math.max(0, Math.min(1, c(x))) * gh]); } o += pline(pts, "a2", 2.2);
  const mg = (Math.log2(0.18) + 12.47393) / (4.026069 + 12.47393); o += line(gx + mg * gw, gy, gx + mg * gw, gy + gh, "a1", 1, "", "3 3") + text(gx + mg * gw - 4, gy + 12, "middle grey", "mut s", "end");
  o += text(gx + gw + 8, gy + 10, "1", "mut s") + text(gx + gw + 8, gy + gh, "0", "mut s") + text(gx, gy + gh + 14, "log range: -12.47 to +4.03", "mut s");
  o += text(36, 334, "bright red 10 -> (1.0, 0.61, 0.49)", "ink m");
  o += steps("three.js AgX", ["after Filament and Blender", "exposure, then Rec. 2020", "inset: pull primaries in", "log2, floored at 1e-10", "  10 stops below grey to", "  6.5 above, mapped to 0..1", "6th-order polynomial curve", "outset, then power 2.2", "back to sRGB, clamp", "output linear: sRGB later"]);
  return svg("AgX tone mapping", "The AgX chain of steps, the contrast curve with middle grey, and the three.js notes.", o, 352);
} };

// Gray-Scott reaction-diffusion (jsexp, BSD-3-Clause).
D["procedural.gray-scott-reaction-diffusion"] = { alt: "Left, a five-cell plus-shaped stencil: a centre cell holding two amounts, u and v, and its four neighbours. Arrows show diffusion from the neighbours into the centre. Beside it, the two update equations (u spreads at 0.2097, v at 0.105) and notes: u plus two v becomes three v, F feeds u, F plus k removes v. Below, a strip of small pattern swatches labelled with feed and kill pairs. Right, the steps the jsexp shader follows: 5-point Laplacian, update u and v, write to the other texture, eight steps per frame.", svg: () => {
  let o = title("Gray-Scott reaction-diffusion", "Two chemicals spread, react and are fed and removed; feed and kill choose the pattern");
  o += rect(24, 70, 360, 270, "fl", 10); const s = 34, cx = 110, cy = 150;
  for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) { o += rect(cx + dx * s - 15, cy + dy * s - 15, 30, 30, "sl", 4); o += line(cx + dx * s * 0.62, cy + dy * s * 0.62, cx + dx * 18, cy + dy * 18, "a1", 1.2, "ah1"); }
  o += rect(cx - 15, cy - 15, 30, 30, "sl2", 4) + text(cx, cy + 5, "u,v", "ink s", "middle");
  o += text(cx - 60, cy + 76, "Laplacian = 4 neighbours - 4 x cell", "mut s");
  o += text(176, 108, "du = 0.21 Lu - uvv + F(1-u)", "ink m") + text(176, 130, "dv = 0.105 Lv + uvv - (F+k)v", "ink m");
  o += text(176, 156, "u + 2v -> 3v (reaction)", "mut s") + text(176, 172, "F feeds u, F + k removes v", "mut s");
  const sw: [number, number][] = [[0.037, 0.06], [0.03, 0.062], [0.025, 0.06], [0.078, 0.061]];
  sw.forEach(([F, k], i) => { const x = 44 + i * 84; o += rect(x, 252, 70, 44, i % 2 ? "sl3" : "sl", 4); for (let j = 0; j < 6; j++) o += circle(x + 10 + (j % 3) * 24 + (i % 2) * 6, 262 + Math.floor(j / 3) * 20, 3 + i, "fa1"); o += text(x + 35, 312, F + " / " + k, "mut s", "middle"); });
  o += text(36, 334, "feed / kill presets from jsexp", "mut s");
  o += steps("jsexp shader", ["u, v in red and green", "float textures, wrap edges", "read cell + 4 neighbours", "5-point Laplacian", "u: diffuse, react, feed", "v: diffuse, react, kill", "add delta x change", "write the other texture", "8 passes per frame", "delta = ms / 20, max 0.8"]);
  return svg("Gray-Scott reaction-diffusion", "The five-cell stencil, the two update equations, preset swatches and the jsexp steps.", o, 352);
} };

// Minimax with alpha-beta pruning (Stockfish, GPL-3.0, idea only).
D["ai.alpha-beta-minimax"] = { alt: "Left, a small game tree three levels deep: a max node at the top, two min nodes, and leaf scores along the bottom. The left subtree gives 3, so alpha at the root becomes 3. In the right subtree the first leaf gives 2, below alpha, so the remaining leaf is greyed out and marked pruned, and that node is labelled at most 2. Right, the negamax steps: negate and swap the window for the child, raise alpha on improvement, stop when a score reaches beta, and give later moves a null window first.", svg: () => {
  let o = title("Minimax with alpha-beta pruning", "Carry a window [alpha, beta] down the tree and stop a node once a reply reaches beta");
  o += rect(24, 70, 360, 270, "fl", 10);
  const root: P = [204, 100], mins: P[] = [[114, 170], [294, 170]], leaves: [number, number, number][] = [[74, 250, 3], [154, 250, 5], [254, 250, 2], [334, 250, 9]];
  o += line(root[0], root[1] + 14, mins[0][0], mins[0][1] - 14, "a1", 2) + line(root[0], root[1] + 14, mins[1][0], mins[1][1] - 14, "ln", 1.5);
  leaves.forEach(([x, y, v], i) => { const m = mins[i >> 1]; const pruned = i === 3; o += line(m[0], m[1] + 14, x, y - 14, pruned ? "ln" : i === 0 ? "a1" : "sk", pruned ? 1 : 1.5, "", pruned ? "4 3" : ""); o += rect(x - 16, y - 14, 32, 28, pruned ? "fl" : "sl", 4) + text(x, y + 5, String(v), pruned ? "mut" : "ink", "middle"); });
  o += poly([[root[0], root[1] - 16], [root[0] + 18, root[1] + 12], [root[0] - 18, root[1] + 12]], "sl2", 1.5) + text(root[0], root[1] + 8, "3", "ink", "middle");
  for (const [i, m] of mins.entries()) o += poly([[m[0] - 18, m[1] - 12], [m[0] + 18, m[1] - 12], [m[0], m[1] + 16]], "sl3", 1.5) + text(m[0], m[1] + 2, i ? "<=2" : "3", "ink s", "middle");
  o += text(root[0] + 26, root[1] + 4, "max: alpha = 3", "mut s") + text(312, 170, "min", "mut s") + text(334, 282, "pruned", "mut s", "middle") + line(320, 236, 348, 264, "a2", 1.5) + line(348, 236, 320, 264, "a2", 1.5);
  o += text(36, 318, "child window = (-beta, -alpha)", "ink m") + text(36, 334, "score >= beta: stop (fail high)", "mut s");
  o += steps("negamax loop", ["depth 0: evaluate", "order moves, best first", "make move, search child", "  with (-beta, -alpha),", "  negate result, undo", "better: remember best", "reaches beta: stop", "beats alpha: raise alpha", "PVS: later moves first get", "  a null window, re-search"]);
  return svg("Minimax with alpha-beta pruning", "A small max-min tree with one pruned leaf, the windows and the negamax steps.", o, 352);
} };

// Half-precision float packing (meshoptimizer, MIT).
D["engine.half-float-packing"] = { alt: "Left, a 32-bit float drawn as a row of bits split into sign (1), exponent (8) and mantissa (23), and below it a 16-bit half split into sign (1), exponent (5) and mantissa (10). Arrows show the sign bit moving across, the exponent losing a bias of 112, and the mantissa losing its low 13 bits after adding half of the last kept bit for rounding. Small notes mark the special cases: too small becomes zero, too big becomes infinity, NaN stays NaN. Right, the steps meshoptimizer follows.", svg: () => {
  let o = title("Half-precision float packing", "Keep the sign, re-bias the exponent, round the mantissa to 10 bits");
  o += rect(24, 70, 360, 270, "fl", 10);
  const bits = (x: number, y: number, parts: [number, string, string][], bw: number) => { let cx = x; for (const [n, cls, lab] of parts) { o += rect(cx, y, n * bw, 24, cls, 3) + text(cx + (n * bw) / 2, y + 16, lab, "ink s", "middle"); cx += n * bw; } };
  bits(36, 100, [[1, "sl2", "s"], [8, "sl", "exp 8 (bias 127)"], [23, "sl3", "mantissa 23"]], 10.5);
  bits(36, 200, [[1, "sl2", "s"], [5, "sl", "exp 5"], [10, "sl3", "mant 10"]], 14);
  o += text(36, 94, "float32", "mut s") + text(272, 216, "half (fp16)", "mut s");
  o += line(41, 126, 41, 198, "a2", 1.5, "ah2") + line(90, 126, 70, 198, "a1", 1.5, "ah1") + line(220, 126, 160, 198, "a1", 1.5, "ah1");
  o += text(236, 150, "exp: subtract 112", "ink s") + text(236, 168, "mant: + (1 << 12), >> 13", "ink s");
  o += text(36, 252, "too small (< 2^-14): zero", "mut s") + text(36, 268, "exp >= 16: infinity 0x7c00", "mut s") + text(36, 284, "NaN: 0x7e00", "mut s");
  o += text(36, 318, "0.1 -> 0x2e66 -> 0.09998", "ink m") + text(36, 334, "max 65504, rel. error ~5e-4", "mut s");
  o += steps("meshoptimizer", ["read float bits as uint", "sign: bits >> 16 & 0x8000", "rest: 31 bits together", "subtract 112 << 23", "add 1 << 12, shift >> 13", "  (round, carry ok)", "flush tiny to zero", "big to inf, NaN to qNaN", "back: + 112, << 13", "inf/NaN: bias added twice"]);
  return svg("Half-precision float packing", "Float32 and half bit layouts with the arrows of the conversion, special cases and the meshoptimizer steps.", o, 352);
} };
