import { svg, rect, line, circle, text, pline, title, poly, grid, path } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
type P = [number, number];
const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1], sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];

D["physics.separating-axis-test"] = { alt: "Left, two overlapping boxes A and B, B tilted. For each of A's four edge directions a bar shows how far B's deepest corner is from that edge; the bar for A's right edge is the least negative, so that edge is the reference face, drawn bold. B's edge that faces most directly against it is the incident edge, drawn orange. Dashed side lines at the ends of the reference face clip the incident edge, and two dots mark the contact points with their depths. A side panel lists the steps: separation per axis, early out if any is positive, reference and incident edges, clip, keep depths.", svg: () => {
  let o = title("Separating axis test and clipped contacts", "Try every edge normal; the least-negative one is the reference face; clip the facing edge to it");
  // A: 1 x 1 box at the origin; B: 0.9 x 0.9 box at (0.86, 0.12) turned 0.22 rad (computed with the Box2D steps)
  const mk = (h: number, cx: number, cy: number, a: number) => { const c = Math.cos(a), s = Math.sin(a); const L: P[] = [[-h, -h], [h, -h], [h, h], [-h, h]], N: P[] = [[0, -1], [1, 0], [0, 1], [-1, 0]]; const R = (p: P): P => [c * p[0] - s * p[1], s * p[0] + c * p[1]]; return { v: L.map((p) => { const r = R(p); return [r[0] + cx, r[1] + cy] as P; }), n: N.map(R) }; };
  const A = mk(0.5, 0, 0, 0), B = mk(0.45, 0.86, 0.12, 0.22);
  const sepOf = (p1: typeof A, p2: typeof A) => p1.n.map((n, i) => Math.min(...p2.v.map((q) => dot(n, sub(q, p1.v[i])))));
  const sa = sepOf(A, B), sb = sepOf(B, A); const ea = sa.indexOf(Math.max(...sa)), eb = sb.indexOf(Math.max(...sb)); const flip = sb[eb] > sa[ea]; const ref = flip ? B : A, inc = flip ? A : B, ei = flip ? eb : ea;
  const nrm = ref.n[ei]; let ii = 0, mn = Infinity; inc.n.forEach((m, i) => { const d = dot(nrm, m); if (d < mn) { mn = d; ii = i; } });
  const v11 = ref.v[ei], v12 = ref.v[(ei + 1) % 4], v21 = inc.v[ii], v22 = inc.v[(ii + 1) % 4], tg: P = [-nrm[1], nrm[0]]; const up1 = dot(sub(v12, v11), tg), up2 = dot(sub(v21, v11), tg), lo2 = dot(sub(v22, v11), tg);
  const lerp = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; const vL = lo2 < 0 ? lerp(v22, v21, (0 - lo2) / (up2 - lo2)) : v22, vU = up2 > up1 ? lerp(v22, v21, (up1 - lo2) / (up2 - lo2)) : v21;
  const sx = (p: P): P => [140 + p[0] * 120, 182 - p[1] * 120];
  o += rect(24, 70, 360, 270, "fl", 10);
  o += poly(A.v.map(sx), "sl", 0) + poly(A.v.map(sx), "a1", 1.5) + poly(B.v.map(sx), "sl3", 0) + poly(B.v.map(sx), "a3", 1.5);
  o += text(...sx([-0.1, -0.05]), "A", "ink") + text(...sx([0.86, 0.08]), "B", "ink");
  o += line(...sx(v11), ...sx(v12), "sk", 4) + line(...sx(v21), ...sx(v22), "a2", 3);
  for (const a of [v11, v12]) o += line(...sx([a[0] - nrm[0] * 0.25, a[1] - nrm[1] * 0.25]), ...sx([a[0] + nrm[0] * 0.55, a[1] + nrm[1] * 0.55]), "ln", 1, "", "4 4");
  for (const q of [vL, vU]) { const s = dot(sub(q, v11), nrm); o += circle(...sx([q[0] - 0.5 * s * nrm[0], q[1] - 0.5 * s * nrm[1]]), 4.5, "fa2") + text(sx(q)[0] + 10, sx(q)[1] + (q === vL ? 14 : -8), "depth " + s.toFixed(2), "ink s"); }
  o += text(36, 92, "reference face (bold) on " + (flip ? "B" : "A") + ", incident edge orange", "ink s");
  // separation bars for A's four normals and B's four
  o += text(36, 292, "separation", "mut s") + text(36, 306, "per axis", "mut s"); const bars = [...sa.map((v, i) => ({ v, A: true, best: i === ea })), ...sb.map((v, i) => ({ v, A: false, best: i === eb }))];
  bars.forEach((b, i) => { const x = 140 + i * 26, hgt = Math.min(24, Math.abs(b.v) * 30); o += rect(x, 290, 18, hgt, b.A ? "fa1" : "fa3", 0, b.best ? "" : ' fill-opacity="0.35"'); if (b.best) o += text(x + 9, 290 + hgt + 12, b.v.toFixed(2), "ink s", "middle"); });
  o += line(136, 290, 350, 290, "ln", 1) + text(140, 282, "A's 4 normals", "mut s") + text(244, 282, "B's 4 normals", "mut s");
  o += rect(398, 70, 218, 270, "fl", 10) + text(410, 92, "Box2D b2CollidePolygons", "ink");
  ["1 for each edge of A: deepest vertex", "   of B below that edge = separation", "2 same with B's edges against A", "3 any separation > 0.02 m: no contact", "4 larger separation owns the", "   reference edge (A wins ties)", "5 incident edge: normal most", "   opposite the reference normal", "6 clip it to the reference edge's ends", "7 depth of each end = contact points", "8 store edge pair as the contact ID"].forEach((t, i) => { o += text(410, 116 + i * 19, t, "mut s"); });
  return svg("Separating axis test and clipped contacts", "Two boxes tested along every edge normal; the best axis picks a reference face, and clipping the facing edge gives two contact points.", o, 352);
} };

D["animation.quaternion-slerp"] = { alt: "Left, a quarter of a circle standing for the unit quaternion sphere, with q0 and q1 on it at an angle theta apart. Five blue dots along the arc are evenly spaced: slerp. Five orange dots on the straight chord between q0 and q1, pushed out to the circle, bunch towards the middle: lerp then normalise. A dashed q1 on the opposite side shows that minus q1 is the same rotation, and an arrow notes the code flips it when the dot product is negative. A side panel gives the weights sin((1 minus t) theta) over sin theta and sin(t theta) over sin theta and the 0.9995 cut-over to the straight blend.", svg: () => {
  let o = title("Quaternion slerp", "Follow the arc between two unit quaternions at a constant rate, the short way round");
  const cx = 44, cy = 312, R = 176, th = (80 * Math.PI) / 180; const at = (a: number): P => [cx + Math.cos(a) * R, cy - Math.sin(a) * R];
  o += rect(24, 70, 360, 270, "fl", 10);
  const arc: P[] = []; for (let i = 0; i <= 60; i++) arc.push(at((i / 60) * th)); o += pline(arc, "ln", 1.5);
  o += line(cx, cy, ...at(0), "ln", 1) + line(cx, cy, ...at(th), "ln", 1) + line(...at(0), ...at(th), "a2", 1, "", "4 4");
  for (let k = 0; k <= 4; k++) { const t = k / 4; o += circle(...at(t * th), 5, "fa1"); const p: P = [Math.cos(0) * (1 - t) + Math.cos(th) * t, Math.sin(0) * (1 - t) + Math.sin(th) * t]; const a = Math.atan2(p[1], p[0]); o += circle(...at(a), 3.2, "fa2"); o += circle(cx + p[0] * R, cy - p[1] * R, 2.2, "fa2") + line(cx + p[0] * R, cy - p[1] * R, ...at(a), "a2", 0.8); }
  o += text(at(0)[0] - 8, at(0)[1] + 18, "q0", "ink") + text(at(th)[0] + 8, at(th)[1] - 4, "q1", "ink");
  const ap: P[] = []; for (let i = 0; i <= 20; i++) ap.push([cx + Math.cos((i / 20) * th) * 40, cy - Math.sin((i / 20) * th) * 40]); o += pline(ap, "sk", 1) + text(cx + 30, cy - 46, "theta", "ink s");
  o += ["blue: slerp,", "evenly spaced", "orange: straight", "blend pushed out", "to the circle,", "bunched in the", "middle"].map((t, i) => text(236, 92 + i * 15, t, "ink s")).join("");
  o += ["q and -q are the", "same rotation; if", "q0 . q1 < 0, use -q1", "(the shorter way)"].map((t, i) => text(236, 212 + i * 15, t, "mut s")).join("");
  o += text(236, 286, "angle turned", "mut s") + text(236, 301, "= 2 theta", "mut s");
  o += rect(398, 70, 218, 270, "fl", 10) + text(410, 92, "three.js Quaternion.slerp", "ink");
  ["d = q0 . q1 (= cos theta)", "if d < 0: q1 = -q1, d = -d", "if d < 0.9995:", "  theta = acos(d)", "  w0 = sin((1 - t) theta) / sin theta", "  w1 = sin(t theta) / sin theta", "else (under about 3.6 degrees):", "  w0 = 1 - t, w1 = t, normalise", "result = w0 q0 + w1 q1", "", "170 degree turn at t = 0.25:", "  slerp 42.5, straight blend 35.8"].forEach((t, i) => { o += text(410, 116 + i * 18, t, i === 9 ? "mut s" : "mut s"); });
  return svg("Quaternion slerp", "Slerp moves evenly along the arc between two unit quaternions; a normalised straight blend bunches in the middle.", o, 352);
} };

D["animation.two-bone-ik"] = { alt: "Left, hip a, knee b and heel c form a shaded triangle with the heel on target t; sides are labelled L1, L2 and d. The law of cosines for the knee angle is printed above with its value. A dashed line shows the pose before solving and a pole arrow points from the knee to the side it should bend. Steps listed below: open the knee, swing about the hip, roll to the pole. Right, a graph of reached length against target distance: a dashed line that stops dead at full length and a softened curve that eases into it.", svg: () => {
  let o = title("Analytic two-bone IK", "Law of cosines for the middle joint, one swing at the start joint, a pole vector for the bend side");
  const L1 = 1, L2 = 0.85, a: P = [0, 0], t: P = [1.35, -0.9]; const d = Math.hypot(t[0], t[1]);
  const mid = Math.acos((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2)), ang = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)), base = Math.atan2(t[1], t[0]);
  const b: P = [L1 * Math.cos(base + ang), L1 * Math.sin(base + ang)]; const sx = (p: P): P => [90 + p[0] * 130, 130 - p[1] * 130];
  // pose before solving: chain straight-ish pointing down
  const b0: P = [-0.35, -0.85];
  o += rect(24, 70, 360, 270, "fl", 10);
  o += pline([sx(a), sx(b0), sx([-0.2, -1.4])], "ln", 2, "", "4 4") + text(sx(b0)[0] + 8, sx(b0)[1] + 4, "before", "mut s");
  o += poly([sx(a), sx(b), sx(t)], "sl", 0) + line(...sx(a), ...sx(t), "ln", 1, "", "3 3");
  o += line(...sx(a), ...sx(b), "a1", 5) + line(...sx(b), ...sx(t), "a2", 4);
  o += circle(...sx(a), 5, "fa1") + circle(...sx(b), 5, "fa1") + circle(...sx(t), 5, "fa2");
  o += text(sx(a)[0] - 14, sx(a)[1] - 8, "a", "ink") + text(sx(b)[0] + 8, sx(b)[1] - 6, "b", "ink") + text(sx(t)[0] + 8, sx(t)[1] + 4, "c = t", "ink");
  const ma = sx([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), mb = sx([(b[0] + t[0]) / 2, (b[1] + t[1]) / 2]), md = sx([t[0] / 2, t[1] / 2]);
  o += text(ma[0] - 34, ma[1], "L1", "ink s") + text(mb[0] + 8, mb[1], "L2", "ink s") + text(md[0] - 10, md[1] + 16, "d", "ink s");
  o += line(...sx(b), sx(b)[0] + 34, sx(b)[1] - 30, "sk", 1.2, "ah") + text(sx(b)[0] + 36, sx(b)[1] - 34, "pole", "mut s");
  o += text(36, 92, "knee angle = acos((L1\u00b2 + L2\u00b2 - d\u00b2) / (2 L1 L2)) = " + ((mid * 180) / Math.PI).toFixed(0) + " deg", "ink s");
  o += text(36, 326, "steps: open the knee, swing onto t, roll to the pole", "mut s");
  // soften graph
  o += rect(398, 70, 218, 270, "fl", 10) + text(410, 92, "softening (ozz, soften 0.9)", "ink");
  const gx = 420, gy = 110, gw = 180, gh = 150, mx = 2.6, my = 2.1; const G = (x: number, y: number): P => [gx + (x / mx) * gw, gy + gh - (y / my) * gh];
  o += line(gx, gy + gh, gx + gw, gy + gh, "ln", 1) + line(gx, gy, gx, gy + gh, "ln", 1);
  const hard: P[] = [G(0, 0), G(2, 2), G(mx, 2)]; o += pline(hard, "a2", 1.5, "", "4 3");
  const soft: P[] = []; for (let i = 0; i <= 60; i++) { const x = (i / 60) * mx; const da = 1.8, ds = 0.2; const y = x > da ? da + ds - ds * (81 / Math.pow((x - da) / ds + 3, 4)) : x; soft.push(G(x, y)); } o += pline(soft, "a1", 2);
  o += text(gx, gy + gh + 16, "target distance (chain length 2)", "mut s") + text(gx + 4, gy + 10, "reached", "mut s");
  o += text(410, 296, "dashed: snaps straight at 2", "mut s") + text(410, 312, "blue: eases in past 1.8", "mut s") + text(410, 328, "1 - 3^4 / (alpha + 3)^4", "mut s");
  return svg("Analytic two-bone IK", "A two-bone chain solved in closed form with the law of cosines, plus the softening curve near full reach.", o, 352);
} };

D["procedural.marching-squares"] = { alt: "Left, a table of the 16 cases of a square with four corners, each corner filled when its value is at or above the level, and the short line segment that each case draws across the square; cases 5 and 10, where opposite corners match, draw two segments. Middle, a 5 by 4 grid of numbers with the level 0.5 traced as a closed blue ring, crossings placed part way along each edge in proportion to the values. Right, a side panel lists the steps: classify the four corners, look up the case, interpolate the crossings, stitch pieces into rings, then sort rings into outlines and holes by their winding.", svg: () => {
  let o = title("Marching squares", "Four corner tests pick one of 16 cases; interpolate the crossings; stitch pieces into rings");
  // d3-contour's case table: points on a square from 0.5 to 1.5; bit 0 = (x+1, y+1)... use d3's corner order
  const cases: P[][][] = [[], [[[1.0, 1.5], [0.5, 1.0]]], [[[1.5, 1.0], [1.0, 1.5]]], [[[1.5, 1.0], [0.5, 1.0]]], [[[1.0, 0.5], [1.5, 1.0]]], [[[1.0, 1.5], [0.5, 1.0]], [[1.0, 0.5], [1.5, 1.0]]], [[[1.0, 0.5], [1.0, 1.5]]], [[[1.0, 0.5], [0.5, 1.0]]], [[[0.5, 1.0], [1.0, 0.5]]], [[[1.0, 1.5], [1.0, 0.5]]], [[[0.5, 1.0], [1.0, 0.5]], [[1.5, 1.0], [1.0, 1.5]]], [[[1.5, 1.0], [1.0, 0.5]]], [[[0.5, 1.0], [1.5, 1.0]]], [[[1.0, 1.5], [1.5, 1.0]]], [[[0.5, 1.0], [1.0, 1.5]]], []];
  // in d3 the case bits are t0 = (x, y+1), t1 = (x+1, y+1), t2 = (x+1, y), t3 = (x, y) for value centres at the square corners 0.5..1.5
  const corner = [[0.5, 1.5], [1.5, 1.5], [1.5, 0.5], [0.5, 0.5]];
  o += rect(24, 70, 200, 270, "fl", 10) + text(36, 90, "the 16 cases (d3-contour table)", "ink s");
  for (let c = 0; c < 16; c++) { const gx = 40 + (c % 4) * 44, gy = 104 + Math.floor(c / 4) * 56, S = 30; const X = (p: number[]): P => [gx + (p[0] - 0.5) * S, gy + (p[1] - 0.5) * S];
    o += rect(gx, gy, S, S, "ln", 0, ' stroke-width="1"'); corner.forEach((p, bit) => { o += circle(...X(p), 3.2, (c >> bit) & 1 ? "fa2" : "ln"); });
    for (const seg of cases[c]) o += line(...X(seg[0]), ...X(seg[1]), "a1", 2); o += text(gx + S / 2, gy + S + 12, String(c), "mut s", "middle"); }
  // a 5 x 4 grid traced at 0.5, computed with the d3 logic (corner tests + smoothLinear)
  const dx = 5, dy = 4, v = [0.1, 0.2, 0.3, 0.2, 0.1, 0.2, 0.7, 0.9, 0.4, 0.1, 0.1, 0.6, 0.8, 0.3, 0.0, 0.0, 0.2, 0.3, 0.1, 0.0];
  const S = 27, ox = 240, oy = 108; const X = (p: P): P => [ox + p[0] * S, oy + p[1] * S];
  o += rect(236, 70, 150, 270, "fl", 10) + text(246, 90, "level 0.5 on a 5 x 4 grid", "ink s");
  for (let j = 0; j < dy; j++) for (let i = 0; i < dx; i++) { const val = v[j * dx + i]; o += text(ox + (i + 0.5) * S + 3, oy + (j + 0.5) * S - 4, val.toFixed(1), val >= 0.5 ? "ink s" : "mut s"); }
  o += grid(ox + S / 2, oy + S / 2, dx - 1, dy - 1, S, "ln");
  for (let j = 0; j < dy; j++) for (let i = 0; i < dx; i++) o += circle(ox + (i + 0.5) * S, oy + (j + 0.5) * S, 2.5, v[j * dx + i] >= 0.5 ? "fa2" : "ln");
  // crossings on each edge between neighbouring centres, interpolated
  const pts: P[] = []; const lev = 0.5; for (let j = 0; j < dy; j++) for (let i = 0; i < dx; i++) { const a = v[j * dx + i]; if (i < dx - 1) { const b = v[j * dx + i + 1]; if ((a >= lev) !== (b >= lev)) pts.push([i + 0.5 + (lev - a) / (b - a), j + 0.5]); } if (j < dy - 1) { const b = v[(j + 1) * dx + i]; if ((a >= lev) !== (b >= lev)) pts.push([i + 0.5, j + 0.5 + (lev - a) / (b - a)]); } }
  const cxm = pts.reduce((s, p) => s + p[0], 0) / pts.length, cym = pts.reduce((s, p) => s + p[1], 0) / pts.length; pts.sort((p, q) => Math.atan2(p[1] - cym, p[0] - cxm) - Math.atan2(q[1] - cym, q[0] - cxm));
  o += poly(pts.map(X), "sl", 0) + poly(pts.map(X), "a1", 2); for (const p of pts) o += circle(...X(p), 3, "fa1");
  o += ["each crossing sits", "where a straight line", "between two values", "reaches 0.5"].map((t, i) => text(246, 238 + i * 15, t, "mut s")).join("") + text(246, 316, pts.length + " crossings, one ring", "mut s");
  o += rect(398, 70, 218, 270, "fl", 10) + text(410, 92, "d3-contour", "ink");
  ["1 every square, plus a border", "  of squares round the grid", "2 case = which corners >= level", "3 look up its segments", "4 stitch: join pieces that share", "  an end point; closed = ring", "5 slide points along their edge", "  by linear interpolation", "6 ring area > 0: outline", "  ring area < 0: hole", "cases 5 and 10 always split,", "so diagonal bumps stay apart"].forEach((t, i) => { o += text(410, 116 + i * 18, t, "mut s"); });
  return svg("Marching squares", "The 16 marching squares cases and one interpolated contour ring on a small grid.", o, 352);
} };

D["voxels.flood-fill-lighting"] = { alt: "Left, a 9 by 7 grid with a lamp of level 6 and a wall with a gap at the top. Each open cell shows its light level, falling by one per step in a diamond; behind the wall light arrives only through the gap, and unreachable cells show 0. Arrows show the four directions tried in this flat slice (six in 3D). Right, a 3 by 3 block of chunks with the middle one being rebuilt from the lamps in all nine. Below, four cells around a face corner are averaged into that corner's brightness.", svg: () => {
  let o = title("Flood-fill block lighting", "Each step from a lamp loses one level; walls stop it; the brightest path wins");
  const W = 9, H = 7, S = 30, ox = 44, oy = 86; const op = new Uint8Array(W * H); for (let y = 1; y < H; y++) op[y * W + 5] = 1; // wall at x = 5 with a gap at the top row (y = 0)
  const L = new Uint8Array(W * H); const fill = (x: number, y: number, w: number, force: boolean) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; if (L[i] >= w) return; if (!force && op[i]) return; L[i] = w--; fill(x - 1, y, w, false); fill(x + 1, y, w, false); fill(x, y - 1, w, false); fill(x, y + 1, w, false); };
  fill(2, 4, 6, true);
  o += rect(24, 70, 340, 270, "fl", 10);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, X = ox + x * S, Y = oy + y * S; if (op[i]) { o += rect(X, Y, S, S, "fa3", 0, ' fill-opacity="0.75"'); continue; } const b = L[i] / 6; if (b > 0) o += rect(X, Y, S, S, "fa2", 0, ' fill-opacity="' + (0.12 + b * 0.7).toFixed(2) + '"'); o += text(X + S / 2, Y + S / 2 + 4, String(L[i]), L[i] ? "ink s" : "mut s", "middle"); }
  o += grid(ox, oy, W, H, S, "ln") + circle(ox + 2.5 * S, oy + 4.5 * S, 8, "fa2");
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) o += line(ox + 2.5 * S + dx * 10, oy + 4.5 * S + dy * 10, ox + 2.5 * S + dx * 26, oy + 4.5 * S + dy * 26, "sk", 1.2, "ah");
  o += text(36, 322, "lamp level 6, wall purple, gap in the top row", "mut s");
  o += rect(378, 70, 238, 150, "fl", 10) + text(390, 90, "rebuild one chunk (Craft)", "ink s");
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) o += rect(390 + i * 30, 104 + j * 30, 28, 28, i === 1 && j === 1 ? "sl2" : "ln", 0, ' stroke-width="1"');
  o += circle(396, 110, 3.5, "fa2") + circle(472, 166, 3.5, "fa2") + circle(432, 114, 3.5, "fa2");
  ["zero one light array", "for the chunk and its", "8 neighbours, then", "fill from every lamp", "in all 9 (level 15", "reaches 14 cells)"].forEach((t, i) => { o += text(488, 112 + i * 15, t, "mut s"); });
  o += text(390, 212, "neighbours are marked dirty too", "mut s");
  o += rect(378, 230, 238, 110, "fl", 10) + text(390, 250, "smooth shading per face corner", "ink s");
  const vals = [9, 7, 8, 6]; vals.forEach((v, i) => { const X = 392 + (i % 2) * 30, Y = 262 + Math.floor(i / 2) * 30; o += rect(X, Y, 28, 28, "fa2", 0, ' fill-opacity="' + (0.15 + v / 15 * 0.7).toFixed(2) + '"') + text(X + 14, Y + 18, String(v), "ink s", "middle"); });
  o += circle(421, 291, 4, "fa1") + ["corner light =", "(9 + 7 + 8 + 6) / 4 / 15", "= 0.5, added to", "daylight and AO"].map((t, i) => text(462, 274 + i * 15, t, "mut s")).join("");
  return svg("Flood-fill block lighting", "Light levels spreading from a lamp round a wall, the 3 by 3 chunk rebuild, and per-corner averaging.", o, 352);
} };
