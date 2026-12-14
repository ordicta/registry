import { svg, rect, line, circle, text, title, poly, path, pline } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
type P = [number, number];
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); rows.forEach((t, i) => { o += text(410, 116 + i * 19, t, "mut s"); }); return o; };

D["rendering.reversed-z-depth"] = { alt: "Left, two graphs of stored depth against distance from the camera, from 0.1 to 1000 metres on a log scale. In the standard graph the curve reaches 0.9 by 1 metre and hugs 1 after that, where float steps (tick marks) are coarse. In the reversed graph it falls from 1 towards 0, where float steps are packed tightly, so distant surfaces get fine steps. A note gives the measured step at 900 metres: 450 mm standard against about 0.001 mm reversed. Right, three.js's steps: reversed matrix, clip range 0 to 1, swapped depth tests and a clear to 0.", svg: () => {
  let o = title("Reversed-Z depth buffer", "Put the far plane at 0, where floating-point values are finest");
  o += rect(24, 70, 360, 270, "fl", 10);
  const g = (x0: number, y0: number, lab: string, rev: boolean) => { let s = rect(x0, y0, 160, 120, "sl3", 6) + line(x0 + 22, y0 + 14, x0 + 22, y0 + 104, "ln", 1) + line(x0 + 22, y0 + 104, x0 + 152, y0 + 104, "ln", 1);
    const pts: P[] = []; for (let i = 0; i <= 40; i++) { const lg = -1 + (4 * i) / 40, d = Math.pow(10, lg); const z = rev ? (0.1 * (1000 / d - 1)) / 999.9 : 1 - (0.1 * (1000 / d - 1)) / 999.9; pts.push([x0 + 22 + (i / 40) * 130, y0 + 104 - z * 88]); } s += pline(pts, rev ? "a1" : "a2", 2.5);
    for (let k = 0; k < 9; k++) { const v = rev ? Math.pow(2, -k * 1.4) : 1 - Math.pow(2, -k * 1.4) * 0.5 - 0.5; const yy = y0 + 104 - (rev ? v : 0.5 + (1 - Math.pow(2, -k)) * 0.5) * 88; s += line(x0 + 10, yy, x0 + 18, yy, "sk", 1); }
    s += text(x0 + 6, y0 + 12, lab, "ink s") + text(x0 + 24, y0 + 116, "0.1 m", "mut s") + text(x0 + 150, y0 + 116, "1000 m", "mut s", "end"); return s; };
  o += g(36, 84, "standard: far = 1", false) + g(210, 84, "reversed: far = 0", true);
  o += text(40, 230, "ticks = float steps: dense near 0, sparse near 1", "mut s");
  o += text(40, 254, "standard: distant scene sits near 1 (coarse)", "ink s");
  o += text(40, 274, "reversed: distant scene sits near 0 (fine)", "ink s");
  o += text(40, 300, "step at 900 m: 450 mm standard,", "mut s") + text(40, 316, "0.0012 mm reversed (float32, rounding only)", "mut s");
  o += steps("three.js", ["1 makePerspective(reversed):", "   near maps to 1, far to 0", "2 EXT_clip_control: depth", "   range 0..1 (not -1..1)", "3 swap tests: Less > Greater,", "   LessEqual > GreaterEqual", "4 clear depth to 1 - value,", "   so far = 0", "5 flag cameras reversed and", "   rebuild their matrices", "needs a float32 depth buffer"]);
  return svg("Reversed-Z depth buffer", "Standard and reversed depth curves against distance with float step marks, beside the three.js steps.", o, 352);
} };

D["rendering.weighted-blended-oit"] = { alt: "Left, a camera looking through three overlapping coloured panes in front of an opaque wall, labelled with their depths. Below, two buffers: an accumulation buffer that adds each pane's colour times alpha times a depth weight, and a revealage buffer that multiplies (1 - alpha) for each pane, both marked as order-free. A resolve box divides the summed colour by the summed weight and mixes it over the wall by the revealage. A small chart shows the weight falling steeply with distance, clamped between 0.01 and 3000. Right, three.js OITPassNode's steps from the opaque pass to the resolve.", svg: () => {
  let o = title("Weighted blended order-independent transparency", "Two sums that do not care about draw order, then one resolve");
  o += rect(24, 70, 360, 270, "fl", 10);
  o += circle(48, 132, 9, "fa3") + line(57, 132, 300, 132, "ln", 1, "", "4 3");
  [[110, "fa2", "z 2"], [160, "fa1", "z 5"], [210, "fa3", "z 9"]].forEach(([x, c, l]) => { o += '<rect x="' + x + '" y="96" width="34" height="72" rx="4" class="' + c + '" fill-opacity="0.45"/>' + text((x as number) + 17, 184, l as string, "mut s", "middle"); });
  o += rect(300, 90, 16, 84, "sl", 2) + text(308, 184, "wall", "mut s", "middle");
  o += rect(40, 200, 150, 54, "sl2", 6) + text(50, 218, "accumulate (sum)", "ink s") + text(50, 236, "+ rgb x a x w(z), a x w(z)", "mut s") + text(50, 250, "RGBA16F, clear 0", "mut s");
  o += rect(200, 200, 170, 54, "sl", 6) + text(210, 218, "revealage (product)", "ink s") + text(210, 236, "x (1 - a) per layer", "mut s") + text(210, 250, "R8, clear 1", "mut s");
  o += rect(40, 266, 330, 40, "sl3", 6) + text(50, 284, "resolve: (sum rgb / sum aw) x (1 - reveal)", "ink s") + text(50, 299, "+ opaque x reveal", "mut s");
  o += text(36, 326, "coverage exact; colour mix is a depth-weighted estimate", "mut s");
  o += steps("three.js OITPassNode", ["1 opaque + unsuitable", "   materials: normal pass", "2 OIT pass, shared depth,", "   no depth writes", "3 w = a x clamp(0.03 /", "   ((z/200)^4 + 1e-5),", "   0.01, 3000)", "4 blend One,One / Zero,", "   OneMinusSrcColor", "5 resolve: mix over opaque", "   by revealage"]);
  return svg("Weighted blended order-independent transparency", "Panes at different depths feeding an order-free colour sum and revealage product, a resolve step, and the three.js steps.", o, 352);
} };

D["rendering.jump-flood-distance-field"] = { alt: "Left, four small grids showing jump flooding on a mask with one solid shape. The first pass compares each pixel with neighbours half the grid away, the next with a quarter, then an eighth and finally one pixel, with arrows from a pixel to its eight neighbours at the current stride shrinking each time. The last panel shows the finished distance field as rings around the shape, negative inside. Right, the Godot steps: load with a sign, the stride loop from the next power of two down to 1 with ping-pong buffers, and the store pass scaled by 16384.", svg: () => {
  let o = title("Jump flooding for distance fields", "Each pass checks 8 neighbours at a stride that halves: 32, 16, 8 ... 1");
  o += rect(24, 70, 360, 270, "fl", 10);
  const grid = (x0: number, y0: number, st: number, lab: string) => { let s = rect(x0, y0, 80, 80, "sl3", 4); for (let i = 1; i < 8; i++) { s += line(x0 + i * 10, y0, x0 + i * 10, y0 + 80, "ln", 0.5) + line(x0, y0 + i * 10, x0 + 80, y0 + i * 10, "ln", 0.5); }
    s += rect(x0 + 50, y0 + 20, 20, 20, "fa1", 2); const c: P = [x0 + 35, y0 + 45];
    for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]) { const ex = c[0] + dx * st, ey = c[1] + dy * st; if (ex < x0 || ex > x0 + 80 || ey < y0 || ey > y0 + 80) continue; s += line(c[0], c[1], ex, ey, "a2", 1) + circle(ex, ey, 2, "fa2"); }
    s += circle(c[0], c[1], 3, "fa3") + text(x0 + 40, y0 + 96, lab, "mut s", "middle"); return s; };
  o += grid(36, 86, 40, "stride 4") + grid(124, 86, 20, "stride 2") + grid(212, 86, 10, "stride 1");
  o += rect(300, 86, 80, 80, "sl3", 4); [36, 26, 16].forEach((r, i) => { o += circle(340, 116, r, i === 2 ? "fa1" : "a1", i === 2 ? "" : ' stroke-width="1"'); }); o += text(340, 120, "-", "ink s", "middle") + text(340, 182, "distance", "mut s", "middle");
  o += text(36, 214, "pixel keeps the closest candidate seen:", "ink s");
  o += text(36, 232, "neighbour on the other side: its own position", "mut s");
  o += text(36, 250, "neighbour on the same side: its found position", "mut s");
  o += text(36, 274, "passes = log2(size); cost does not depend", "mut s") + text(36, 290, "on how many shapes there are", "mut s");
  o += text(36, 316, "approximate: a few pixels off by under 1 px", "mut s");
  o += steps("Godot canvas_sdf", ["1 load: far coordinate,", "   negated when solid", "2 stride = next power of 2", "   at or above max(w,h)/2", "3 per pixel: 8 neighbours", "   at +-stride, keep nearest", "4 barrier, swap buffers,", "   halve stride, repeat to 1", "5 store: length to found", "   coordinate, minus inside,", "   / 16384 into R16 snorm"]);
  return svg("Jump flooding for distance fields", "Three jump-flood passes at shrinking strides and the resulting distance rings, beside Godot's steps.", o, 352);
} };

D["geometry.projected-mesh-decals"] = { alt: "Left, a curved surface seen from the side with a box-shaped projector over it. The triangles inside the box are kept, those outside are cut away, and one triangle crossing the box's side is shown being clipped: with one corner outside, the part inside becomes a four-sided shape split into two triangles; with two corners outside, one smaller triangle remains. A small square shows the texture coordinates coming from the box: u = 0.5 + x / width, v = 0.5 + y / height. Right, three.js DecalGeometry's steps, from moving the mesh into projector space to drawing with a polygon offset.", svg: () => {
  let o = title("Projected mesh decals", "Clip the target's triangles to a box and take UVs from the box");
  o += rect(24, 70, 360, 270, "fl", 10);
  o += path("M36 206 C 90 150, 170 130, 250 150 S 360 200, 372 214", "ln", 2);
  o += poly([[120, 96], [220, 96], [220, 196], [120, 196]], "a1", 1.5) + text(124, 90, "projector box", "ink s");
  o += path("M120 158 C 150 142, 190 136, 220 140", "a2", 3) + text(170, 128, "decal", "mut s", "middle");
  o += line(170, 70, 170, 96, "a1", 1, "ah1");
  o += rect(36, 220, 160, 86, "sl", 6) + text(44, 236, "1 corner outside:", "ink s");
  o += poly([[60, 290], [120, 250], [150, 290]], "ln", 1) + line(100, 244, 100, 300, "a1", 1.5, "", "4 3") + poly([[60, 290], [100, 263], [100, 290]], "a2", 1.5) + poly([[100, 263], [100, 290], [60, 290]], "sl2", 0); o += text(118, 300, "out", "mut s");
  o += text(44, 316, "inside part = 2 triangles", "mut s");
  o += rect(208, 220, 162, 86, "sl2", 6) + text(216, 236, "UV from box space", "ink s");
  o += rect(230, 246, 46, 46, "sl3", 2) + text(253, 274, "uv", "ink s", "middle");
  o += text(286, 258, "u = 0.5 + x/w", "mut s") + text(286, 276, "v = 0.5 + y/h", "mut s") + text(216, 300, "then back to world space", "mut s");
  o += text(36, 332, "no facing test: a deep box decals both sides", "mut s");
  o += steps("three.js DecalGeometry", ["1 projector matrix from", "   position + rotation", "2 each vertex: local > world", "   > projector space", "3 clip against x, y, z =", "   +-size/2 (0/1/2/3 out)", "4 uv from x and y", "5 back to world, new mesh", "6 draw: depth test on,", "   no depth write, polygon", "   offset -4"]);
  return svg("Projected mesh decals", "A box projector over a curved surface, triangle clipping cases and box-space UVs, beside the three.js steps.", o, 352);
} };

D["animation.blend-space-2d"] = { alt: "Left, a chart of sideways speed across and forward speed up, with clip points (idle, walk, run, backpedal, strafe left and right) joined into triangles. A marker for the current blend position sits inside one triangle, with lines to its three corners labelled with barycentric weights 0.1, 0.3 and 0.6. Outside the triangles a second marker snaps to the nearest edge point, shared between that edge's two ends. Below, a 1 second walk and a 0.6 second run share one 0.8 second cycle. Right, Godot's steps.", svg: () => {
  let o = title("2D blend spaces for locomotion", "Triangles over a chart of clips, barycentric weights, cycles kept in step");
  o += rect(24, 70, 360, 270, "fl", 10);
  const X = (x: number) => 200 + x * 90, Y = (y: number) => 200 - y * 50;
  const pts: Record<string, P> = { idle: [0, 0], walk: [0, 1], run: [0, 2], back: [0, -1], left: [-1, 0], right: [1, 0] };
  const tris = [["idle", "walk", "right"], ["idle", "walk", "left"], ["walk", "run", "right"], ["walk", "run", "left"], ["idle", "back", "right"], ["idle", "back", "left"]];
  for (const t of tris) o += poly(t.map((k) => [X(pts[k][0]), Y(pts[k][1])] as P), "ln", 1);
  for (const [k, p] of Object.entries(pts)) o += circle(X(p[0]), Y(p[1]), 5, "fa1") + text(X(p[0]) + (p[0] < 0 ? -8 : 8), Y(p[1]) - 6, k, "ink s", p[0] < 0 ? "end" : "start");
  const b: P = [X(0.6), Y(0.3)]; o += line(b[0], b[1], X(0), Y(0), "a2", 1) + line(b[0], b[1], X(0), Y(1), "a2", 1) + line(b[0], b[1], X(1), Y(0), "a2", 1) + circle(b[0], b[1], 5, "fa2");
  o += text(X(0.15), Y(0.08), "0.1", "mut s") + text(X(0.12), Y(0.7), "0.3", "mut s") + text(X(0.72), Y(0.05), "0.6", "mut s");
  o += circle(X(1.25), Y(1.4), 4, "fa3") + line(X(1.25), Y(1.4), X(0.6), Y(1.3), "a3", 1, "", "3 3") + circle(X(0.6), Y(1.3), 3, "fa3") + text(X(1.25), Y(1.4) - 8, "outside: nearest edge", "mut s", "end");
  o += text(36, 92, "forward speed", "mut s") + text(372, 222, "sideways", "mut s", "end");
  o += rect(36, 276, 336, 54, "sl3", 6) + text(46, 292, "cyclic sync: walk 1.0 s, run 0.6 s at 0.5 each", "ink s") + text(46, 310, "shared cycle 0.8 s: walk x1.25, run x0.75 speed", "mut s") + text(46, 324, "feet land together", "mut s");
  o += steps("Godot BlendSpace2D", ["1 Delaunay triangles over", "   the blend points", "2 find the triangle holding", "   the blend position", "3 barycentric weights", "   (sum to 1)", "4 outside: nearest edge,", "   split by position on it", "5 heaviest = closest clip", "6 sync: step x own length", "   / shared length"]);
  return svg("2D blend spaces for locomotion", "A chart of clip points triangulated, a blend position with three weights, an outside position snapping to an edge, and cycle sync, beside Godot's steps.", o, 352);
} };
