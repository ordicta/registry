import { svg, rect, line, circle, text, title, pline, poly } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); const dy = Math.min(19, 222 / rows.length); rows.forEach((t, i) => { o += text(410, 116 + i * dy, t, "mut s"); }); return o; };
type P = [number, number];

// Ramer-Douglas-Peucker simplification (simplify-js, BSD-2-Clause).
D["geometry.ramer-douglas-peucker"] = { alt: "Left, a wobbly ten-point line drawn in grey. A straight orange chord joins its first and last points. A dashed drop line marks the point farthest from that chord; because that distance is more than the tolerance, the point is kept and the line is split there into two halves, each checked the same way. Below, the simplified line keeps five of the ten points. Right, the steps simplify-js follows: an optional radial-distance pass, then the recursive split with squared distances.", svg: () => {
  let o = title("Ramer-Douglas-Peucker line simplification", "Keep the point farthest from the chord if it is outside the tolerance, then split and repeat");
  o += rect(24, 70, 360, 270, "fl", 10);
  const L: P[] = [[0, 0], [1, 0.1], [2, -0.1], [3, 5], [4, 6], [5, 7], [6, 8.1], [7, 9], [8, 9], [9, 9]];
  const X = (p: P, oy: number): P => [44 + p[0] * 34, oy - p[1] * 9];
  o += pline(L.map((p) => X(p, 190)), "ln", 2);
  L.forEach((p) => { const q = X(p, 190); o += circle(q[0], q[1], 3, "fa3"); });
  o += line(X(L[0], 190)[0], X(L[0], 190)[1], X(L[9], 190)[0], X(L[9], 190)[1], "a2", 1.5);
  const fp = X(L[3], 190); const a = X(L[0], 190), b = X(L[9], 190); const dx = b[0] - a[0], dy = b[1] - a[1]; const t = ((fp[0] - a[0]) * dx + (fp[1] - a[1]) * dy) / (dx * dx + dy * dy);
  o += line(fp[0], fp[1], a[0] + dx * t, a[1] + dy * t, "a1", 1.5, "", "4 3") + circle(fp[0], fp[1], 5, "fa1");
  o += text(36, 92, "1. farthest point from the chord", "mut s") + text(36, 106, "is beyond the tolerance: keep it", "mut s");
  const keep = [0, 2, 3, 7, 9]; o += pline(keep.map((i) => X(L[i], 320)), "a1", 2); keep.forEach((i) => { const q = X(L[i], 320); o += circle(q[0], q[1], 3.5, "fa1"); });
  o += text(36, 222, "2. split there and repeat on each half", "mut s") + text(36, 236, "tolerance 1: 5 of 10 points remain", "mut s");
  o += steps("simplify-js", ["tolerance t, compare t squared", "optional: drop points within t", "  of the last kept point", "find farthest point from chord", "  (point-to-segment, clamped)", "farther than t: keep it", "  recurse on both halves", "else drop everything between", "always keep first and last", "output stays in input order"]);
  return svg("Ramer-Douglas-Peucker line simplification", "A wobbly line, its end-to-end chord, the farthest point kept, the simplified result and the simplify-js steps.", o, 352);
} };

// Chaikin corner cutting (Turf polygonSmooth, MIT).
const chaikin = (r: P[]) => { const o: P[] = []; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; o.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]], [0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]); } return o; };
D["geometry.chaikin-corner-cutting"] = { alt: "Left, three copies of a square outline side by side. The first is the plain square. In the second, every edge has two new points at one quarter and three quarters of the way along it, and the corners are cut off, giving an octagon. The third shows two more rounds, which look close to a rounded square. Below, a single edge from a to b with the two new points marked at 3/4 a + 1/4 b and 1/4 a + 3/4 b. Right, the steps Turf's polygonSmooth follows.", svg: () => {
  let o = title("Chaikin corner cutting", "Replace every edge with points at 1/4 and 3/4 of its length; repeat to round the corners");
  o += rect(24, 70, 360, 270, "fl", 10);
  const sq: P[] = [[0, 0], [4, 0], [4, 4], [0, 4]]; const rounds = [sq, chaikin(sq), chaikin(chaikin(chaikin(sq)))]; const lab = ["start", "1 round", "3 rounds"];
  rounds.forEach((r, i) => { const ox = 44 + i * 115, oy = 190; const T = (p: P): P => [ox + p[0] * 20, oy - p[1] * 20]; if (i) o += poly(sq.map(T), "ln", 1); o += poly(r.map(T), "a1", 2); if (i === 1) r.forEach((p) => { const q = T(p); o += circle(q[0], q[1], 3, "fa2"); }); o += text(ox + 40, 208, lab[i], "mut s", "middle"); });
  o += line(60, 290, 340, 290, "sk", 1.5) + circle(60, 290, 4, "fa3") + circle(340, 290, 4, "fa3") + circle(130, 290, 4, "fa2") + circle(270, 290, 4, "fa2");
  o += text(60, 276, "a", "ink", "middle") + text(340, 276, "b", "ink", "middle") + text(130, 314, "3/4 a + 1/4 b", "mut s", "middle") + text(270, 314, "1/4 a + 3/4 b", "mut s", "middle");
  o += steps("Turf polygonSmooth", ["for each ring of the polygon:", "  for each edge a to b:", "    add 0.75a + 0.25b", "    add 0.25a + 0.75b", "  close the ring again", "repeat for N iterations", "points double each round", "result stays inside the hull", "of the old points; corners", "shrink inwards"]);
  return svg("Chaikin corner cutting", "A square cut once into an octagon and three times into a rounded square, one edge with its two new points, and Turf's steps.", o, 352);
} };

// De Casteljau evaluation and splitting (paper.js subdivideCurve, MIT).
D["geometry.de-casteljau-bezier"] = { alt: "Left, a cubic Bezier curve with four control points P0 to P3 joined by a grey control polygon. At t = 0.5, the midpoints of the three control edges are marked and joined, then the midpoints of those two segments, and finally the single midpoint between them, which lies on the curve. The left half of the curve uses P0, the first midpoint, the first second-level point and the curve point as its control points; the right half uses the rest. Right, the steps of paper.js's subdivideCurve.", svg: () => {
  let o = title("De Casteljau's algorithm", "Blend neighbouring control points again and again; the last point is on the curve, the rest split it");
  o += rect(24, 70, 360, 270, "fl", 10);
  const C: P[] = [[60, 310], [90, 110], [300, 100], [350, 300]]; const t = 0.5; const lp = (a: P, b: P): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const curve: P[] = []; for (let i = 0; i <= 40; i++) { const s = i / 40, u = 1 - s; curve.push([u * u * u * C[0][0] + 3 * u * u * s * C[1][0] + 3 * u * s * s * C[2][0] + s * s * s * C[3][0], u * u * u * C[0][1] + 3 * u * u * s * C[1][1] + 3 * u * s * s * C[2][1] + s * s * s * C[3][1]]); }
  o += pline(C, "ln", 1.5) + pline(curve, "a1", 2.4);
  const l1 = [lp(C[0], C[1]), lp(C[1], C[2]), lp(C[2], C[3])]; const l2 = [lp(l1[0], l1[1]), lp(l1[1], l1[2])]; const p = lp(l2[0], l2[1]);
  o += pline(l1, "a2", 1.4) + pline(l2, "a3", 1.4); l1.forEach((q) => { o += circle(q[0], q[1], 3.5, "fa2"); }); l2.forEach((q) => { o += circle(q[0], q[1], 3.5, "fa3"); }); o += circle(p[0], p[1], 5.5, "fa1");
  C.forEach((q, i) => { o += circle(q[0], q[1], 4, "fa3") + text(q[0] + (i < 2 ? -24 : 8), q[1] + (i === 0 || i === 3 ? -6 : -8), "P" + i, "ink"); });
  o += text(p[0] + 8, p[1] + 18, "point at t = 0.5", "mut s") + text(36, 92, "orange: level 1   purple: level 2   large dot: on curve", "mut s");
  o += steps("paper.js subdivideCurve", ["input: 4 control points, t", "u = 1 - t", "level 1: 3 blends u*a + t*b", "level 2: 2 blends of those", "level 3: 1 blend = curve point", "left half: P0, L1[0], L2[0], p", "right half: p, L2[1], L1[2], P3", "both halves trace exactly", "  the original curve", "used for clipping and hit tests"]);
  return svg("De Casteljau's algorithm", "A cubic curve with its control polygon, the three levels of blending at t = 0.5, and paper.js's subdivision steps.", o, 352);
} };

// Classic Kuwahara filter (Blender compositor, GPL-2.0-or-later; described, not copied).
D["rendering.kuwahara-filter"] = { alt: "Left, a 7 by 7 grid of pixels split by a sharp boundary: dark on the left, light on the right, with some noise. The centre pixel sits just left of the boundary. Four overlapping square windows, one per corner direction and each sharing the centre pixel, are outlined. The two windows that straddle the boundary have high variance; the upper-left window, all dark, has the lowest variance, so the centre pixel takes that window's mean and the edge stays sharp. Right, the steps from Blender's classic Kuwahara shader.", svg: () => {
  let o = title("Kuwahara filter", "Average over four corner windows and keep the calmest one, so edges stay sharp while flat areas smooth out");
  o += rect(24, 70, 360, 270, "fl", 10);
  const s = 30, ox = 44, oy = 96; const v = [0.18, 0.25, 0.15, 0.22, 0.2, 0.28, 0.16];
  for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) { const dark = i <= 3; const shade = dark ? v[(i + j * 3) % 7] : 0.75 + v[(i * 2 + j) % 7] * 0.4; const g = Math.round(shade * 255); o += '<rect x="' + (ox + i * s) + '" y="' + (oy + j * s) + '" width="' + (s - 1) + '" height="' + (s - 1) + '" fill="rgb(' + g + "," + g + "," + Math.min(255, g + 12) + ')"/>'; }
  const cx = ox + 3 * s, cy = oy + 3 * s;
  o += rect(cx - 3 * s, cy - 3 * s, 4 * s, 4 * s, "a1", 0, ' fill="none" stroke-width="3"') + rect(cx, cy - 3 * s, 4 * s - 1, 4 * s, "a2", 0, ' fill="none" stroke-width="1.5" stroke-dasharray="5 3"') + rect(cx - 3 * s, cy, 4 * s, 4 * s - 1, "a3", 0, ' fill="none" stroke-width="1.5" stroke-dasharray="2 3"') + rect(cx, cy, 4 * s - 1, 4 * s - 1, "a2", 0, ' fill="none" stroke-width="1.5" stroke-dasharray="2 3"');
  o += rect(cx + 6, cy + 6, s - 13, s - 13, "fa1");
  o += text(270, 120, "4 windows, radius 3", "mut s") + text(270, 138, "each includes the", "mut s") + text(270, 152, "centre pixel", "mut s") + text(270, 186, "bold: all dark,", "mut s") + text(270, 200, "lowest variance", "mut s") + text(270, 214, "-> output its mean", "mut s") + text(270, 248, "orange, purple:", "mut s") + text(270, 262, "cross the edge,", "mut s") + text(270, 276, "high variance", "mut s");
  o += steps("Blender classic Kuwahara", ["for each pixel and radius r:", "  4 windows of (r+1) x (r+1)", "  one per corner direction", "  sum colour and colour squared", "  (direct loop, or two summed-", "  area tables for big radii)", "  variance = mean sq - mean^2", "  sum variance over r, g, b", "pick window with least variance", "write that window's mean"]);
  return svg("Kuwahara filter", "A grid of pixels across an edge, four corner windows around one pixel, the calmest window chosen, and Blender's steps.", o, 352);
} };

// Single-pass barycentric wireframe (three.js webgl_materials_wireframe example, MIT).
D["rendering.barycentric-wireframe"] = { alt: "Left, one triangle whose three corners carry the vectors (1,0,0), (0,1,0) and (0,0,1). Inside, the interpolated values fade so that each component is 0 along the edge opposite its corner. A thin band along every edge is shaded where the smallest component is below the screen-space width from fwidth times the thickness, which draws the edge. Below, the formula: edge = 1 - min of smoothstep((thickness - 1) x fwidth, thickness x fwidth, centre). Right, the steps from the three.js wireframe example.", svg: () => {
  let o = title("Single-pass barycentric wireframe", "Give each corner a different unit vector; near an edge one component goes to zero, so draw a line there");
  o += rect(24, 70, 360, 270, "fl", 10);
  const A: P[] = [[80, 270], [330, 270], [190, 96]];
  o += poly(A, "sl", 1);
  const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const inner = (k: number) => { const c: P = [(A[0][0] + A[1][0] + A[2][0]) / 3, (A[0][1] + A[1][1] + A[2][1]) / 3]; return A.map((p) => lerp(p, c, k)); };
  o += poly(A, "a1", 3) + poly(inner(0.12), "ln", 1);
  o += circle(A[0][0], A[0][1], 4, "fa2") + circle(A[1][0], A[1][1], 4, "fa2") + circle(A[2][0], A[2][1], 4, "fa2");
  o += text(70, 290, "(1,0,0)", "ink", "middle") + text(340, 290, "(0,1,0)", "ink", "middle") + text(190, 88, "(0,0,1)", "ink", "middle");
  o += text(255, 180, "x = 0 on", "mut s") + text(255, 194, "this edge", "mut s") + text(205, 230, "inside: all three > 0", "mut s", "middle");
  o += text(36, 318, "edge = 1 - min(smoothstep((k-1)w, k w, c))", "ink m") + text(36, 334, "w = fwidth(c), k = thickness in pixels", "mut s");
  o += steps("three.js wireframe example", ["un-indexed mesh: 3 verts/tri", "attribute centre: vertex i", "  gets unit vector i mod 3", "fragment: w = fwidth(centre)", "smoothstep each component", "  from (k-1)w to k w", "edge = 1 - smallest result", "use edge as alpha", "front and back faces tinted", "alpha to coverage for edges"]);
  return svg("Single-pass barycentric wireframe", "A triangle with unit vectors at its corners, a band along each edge where one component nears zero, the edge formula and the three.js steps.", o, 352);
} };
