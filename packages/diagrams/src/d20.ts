import { svg, rect, line, circle, text, title, poly, path, pline } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
type P = [number, number];
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); rows.forEach((t, i) => { o += text(410, 116 + i * 19, t, "mut s"); }); return o; };

D["rendering.bc1-block-compression"] = { alt: "Left, a 4 by 4 block of pixels in shades between an orange and a dark brown. Beside it, the block's 8 bytes: colour 0 and colour 1 as 16-bit 5:6:5 values, then sixteen 2-bit codes. Under that, the palette the codes index: colour 0, colour 1, a two-thirds blend and a one-third blend, all on one straight line in RGB between the two endpoints, with each pixel snapped to the nearest of the four. A note gives the size: 48 bytes of RGB become 8 bytes. Right, stb_dxt's steps, from finding the main colour axis to writing the larger endpoint first.", svg: () => {
  let o = title("BC1 (DXT1) block compression", "Every 4 x 4 block: two 565 colours and a 2-bit code per pixel, 8 bytes in all");
  o += rect(24, 70, 360, 270, "fl", 10);
  const pal = ["#e8873a", "#5a2e14", "#b4632c", "#874820"]; const codes = [0, 2, 2, 3, 0, 2, 3, 1, 2, 3, 3, 1, 2, 3, 1, 1];
  codes.forEach((c, i) => { const x = 40 + (i % 4) * 26, y = 92 + Math.floor(i / 4) * 26; o += '<rect x="' + x + '" y="' + y + '" width="24" height="24" rx="3" fill="' + pal[c] + '"/>' + text(x + 12, y + 16, String(c), "ink s", "middle"); });
  o += text(40, 214, "4 x 4 pixels with their codes", "mut s");
  o += rect(160, 92, 210, 30, "sl", 6) + text(170, 111, "colour 0 (565)  colour 1 (565)", "ink s");
  o += rect(160, 128, 210, 30, "sl2", 6) + text(170, 147, "16 codes x 2 bits = 32 bits", "ink s");
  o += text(160, 176, "= 8 bytes for 16 pixels", "ink s") + text(160, 194, "(48 bytes as 8-bit RGB)", "mut s");
  const L: P = [48, 262], R: P = [360, 262]; o += line(L[0], L[1], R[0], R[1], "ln", 2);
  const xs = [360, 48, 256, 152]; const lab = ["c0", "c1", "2/3 c0", "1/3 c0"];
  xs.forEach((x, i) => { o += '<circle cx="' + x + '" cy="262" r="9" fill="' + pal[i] + '"/>' + text(x, 288, lab[i], "mut s", "middle") + text(x, 246, "code " + i, "ink s", "middle"); });
  o += text(36, 318, "every pixel snaps to one of four points on one line", "mut s");
  o += steps("stb_dxt", ["1 all 16 equal: table lookup", "   gives the best endpoints", "2 else covariance of colours,", "   4 power steps: main axis", "3 endpoints = the two pixels", "   furthest along that axis", "4 code = nearest of the 4", "5 refine: least squares for", "   the endpoints, re-match", "6 write larger endpoint first", "   (four-colour mode)"]);
  return svg("BC1 (DXT1) block compression", "A 4 by 4 block, its 8-byte layout and its four-colour palette on one line in RGB, beside stb_dxt's steps.", o, 352);
} };

D["rendering.per-pixel-motion-blur"] = { alt: "Left, a moving car shape over a background with an arrow for its motion vector. A pixel on the car has its exposure vector, the motion vector times the shutter angle, drawn as a segment with sample dots spread along it. A second panel shows a sharp, tracked object in front of a streaking background: samples from the background around it are rejected because their motion, projected on the pixel's motion, is too short to reach it. Right, Bevy's steps, from the exposure vector to the fallback to the sharp colour.", svg: () => {
  let o = title("Per-pixel motion blur", "Gather along each pixel's own motion vector, and keep only samples that could have smeared over it");
  o += rect(24, 70, 360, 270, "fl", 10);
  o += rect(40, 90, 330, 100, "sl3", 8) + path("M80 160 L110 128 L190 124 L220 160 Z", "a1", 2) + circle(105, 164, 8, "fa1") + circle(195, 164, 8, "fa1");
  o += line(230, 140, 300, 140, "a2", 2, "ah2") + text(240, 132, "motion", "mut s");
  const px = 150; o += circle(px, 142, 4, "fa2") + line(px - 48, 142, px + 48, 142, "a2", 1, "", "3 3");
  [-0.5, -0.17, 0.17].forEach((t) => { o += circle(px + t * 96 + 8, 142, 2.5, "fa3"); });
  o += text(48, 108, "exposure = shutter angle x motion", "ink s") + text(48, 182, "samples from -1/2 to +1/2 of it, jittered", "mut s");
  o += rect(40, 204, 330, 92, "sl", 8);
  for (let i = 0; i < 9; i++) o += line(48 + i * 36, 226 + (i % 3) * 18, 78 + i * 36, 226 + (i % 3) * 18, "ln", 2);
  o += rect(176, 222, 56, 52, "fl", 6) + rect(176, 222, 56, 52, "ln", 6) + text(204, 252, "tracked", "ink s", "middle");
  o += text(48, 290, "background streaks; samples from it are rejected", "mut s");
  o += text(36, 320, "a sample counts if its motion reaches this pixel", "mut s");
  o += steps("Bevy motion_blur.wesl", ["1 exposure = shutter angle", "   x motion vector (UV)", "2 noise per pixel and frame", "3 i = -n..n-1: offset =", "   exposure x (i + noise) / 2n", "4 skip samples off screen", "5 nearer sample: keep only if", "   its motion reaches here", "6 none kept, or moved < 1 px:", "   keep the sharp colour", "7 else weighted average"]);
  return svg("Per-pixel motion blur", "Exposure vector and jittered samples along it, and a tracked object rejecting background samples, beside Bevy's steps.", o, 352);
} };

D["rendering.depth-of-field-hexagonal-bokeh"] = { alt: "Top left, a lens diagram: a point at the focal distance converges to a point on the sensor, while a nearer point converges behind it and lands as a disc, the circle of confusion. Its formula in pixels is shown. Bottom left, three line-shaped box blurs from one pixel, straight down, at minus 30 degrees and at minus 150 degrees, and the three parallelograms they make sharing a corner at the pixel and fitting together into a hexagon. Right, Bevy's steps for the circle of confusion and the two bokeh passes.", svg: () => {
  let o = title("Depth of field, hexagonal bokeh", "Blur size from depth, then three one-direction box blurs 120 degrees apart make a hexagon");
  o += rect(24, 70, 360, 270, "fl", 10);
  o += line(60, 120, 330, 120, "ln", 1) + '<ellipse cx="170" cy="120" rx="7" ry="34" class="sl"/>' + line(320, 86, 320, 154, "sk", 2) + text(326, 158, "sensor", "mut s");
  o += pline([[60, 104], [170, 92], [320, 120]], "a1", 1.5) + pline([[60, 136], [170, 148], [320, 120]], "a1", 1.5) + circle(60, 104, 3, "fa1") + text(40, 98, "in focus", "mut s");
  o += pline([[100, 120], [170, 90], [300, 132]], "a2", 1.5) + pline([[100, 120], [170, 150], [300, 108]], "a2", 1.5) + circle(100, 120, 3, "fa2") + line(320, 101, 320, 139, "a2", 4) + text(250, 172, "circle of confusion", "ink s");
  o += text(36, 196, "px = scale x |d - focus| x focus / d x height", "ink s");
  const c: P = [130, 272], r = 46; const dirs: P[] = [[0, 1], [0.866, -0.5], [-0.866, -0.5]];
  const hex: P[] = []; for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + (k * Math.PI) / 3; hex.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); }
  o += '<polygon points="' + hex.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ") + '" class="sl2"/>';
  dirs.forEach(([dx, dy], i) => { o += line(c[0], c[1], c[0] + dx * r, c[1] + dy * r, i === 0 ? "a1" : i === 1 ? "a2" : "a3", 2.5, i === 0 ? "ah1" : i === 1 ? "ah2" : ""); });
  o += poly(hex, "ln", 1) + circle(c[0], c[1], 3.5, "fa2");
  o += text(196, 236, "pass A: down, and", "mut s") + text(196, 252, "down + (-30 degrees)", "mut s") + text(196, 274, "pass B: -30 and -150,", "mut s") + text(196, 290, "then average", "mut s") + text(196, 316, "3 parallelograms = hexagon", "ink s");
  o += steps("Bevy dof.wesl", ["1 V = 2 focus tan(fov / 2)", "2 scale = sensor height /", "   (f-stops x V x (V - h))", "3 per pixel: blur diameter,", "   clamped to 64 px by default", "4 box blur: diameter/2 + 1", "   equal samples, one way", "5 pass A: 2 targets at once", "6 pass B: 2 blurs, average", "7 runs after bloom, before", "   tone mapping"]);
  return svg("Depth of field, hexagonal bokeh", "Circle of confusion from a lens, its formula, and three box-blur directions forming a hexagon, beside Bevy's steps.", o, 352);
} };

D["geometry.parallel-transport-frames"] = { alt: "Left, a curve snaking across the panel with frames drawn at several points: a tangent arrow along the curve and a normal arrow at right angles that turns smoothly with it. An inset shows one step: the previous tangent and the new tangent, their cross product as the rotation axis and the angle between them, which rotates the previous normal into the new one. A note says Frenet frames flip at inflections while transported frames do not. Right, the three.js steps, from the first normal to spreading the leftover twist on closed curves and building tube rings.", svg: () => {
  let o = title("Parallel transport frames", "Carry the frame forward with the smallest rotation that fits the next tangent, so it never flips");
  o += rect(24, 70, 360, 270, "fl", 10);
  const pt = (t: number): P => [44 + t * 320, 160 - 46 * Math.sin(t * Math.PI * 2)]; const pts: P[] = []; for (let i = 0; i <= 40; i++) pts.push(pt(i / 40));
  o += pline(pts, "sk", 2);
  for (let i = 1; i < 8; i++) { const t = i / 8, p = pt(t), q = pt(t + 0.01); const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); const tx = dx / l, ty = dy / l; o += line(p[0], p[1], p[0] + tx * 26, p[1] + ty * 26, "a1", 2, "ah1") + line(p[0], p[1], p[0] - ty * 22, p[1] + tx * 22, "a2", 2, "ah2"); }
  o += text(40, 236, "pink = tangent T, orange = normal N", "mut s");
  o += rect(40, 250, 170, 76, "sl", 8);
  o += line(70, 312, 120, 270, "a1", 2, "ah1") + line(70, 312, 140, 292, "a1", 2, "ah1") + path("M100 287 Q108 292 106 300", "a3", 1.5) + text(112, 266, "T[i-1]", "mut s") + text(146, 296, "T[i]", "mut s") + text(84, 324, "angle about T[i-1] x T[i]", "mut s");
  o += text(220, 270, "Frenet: N from bending,", "mut s") + text(220, 286, "flips at inflections", "mut s") + text(220, 310, "transport: N turns only", "ink s") + text(220, 326, "as much as T does", "ink s");
  o += steps("three.js Curve.js", ["1 unit tangents at n + 1", "   evenly spaced points", "2 N0: cross with the axis", "   where T0 is smallest", "3 N[i] = N[i-1] rotated by", "   angle(T[i-1], T[i]) about", "   T[i-1] x T[i]", "4 B[i] = T[i] x N[i]", "5 closed: spread the end", "   twist evenly over the loop", "6 tube ring: P + r(cos N + sin B)"]);
  return svg("Parallel transport frames", "Frames along a curve, one transport step, and a comparison with Frenet frames, beside three.js's steps.", o, 352);
} };

D["geometry.vertex-tangent-generation"] = { alt: "Left, a triangle with corners A, B and C drawn over its UV square: edge vectors e1 and e2 run from A, and their UV differences give two equations whose solution is the tangent T, the direction in which u increases, and the bitangent, the direction in which v increases. Below, a vertex shared by several triangles sums their tangents, the sum is made perpendicular to the normal N, and w records whether the bitangent agrees with N cross T, which flips to minus 1 on a mirrored UV island. Right, the three.js computeTangents steps and the shader's rebuild of the bitangent.", svg: () => {
  let o = title("Vertex tangents for normal mapping", "Solve each triangle's UV edges for the u and v directions, sum per vertex, straighten against the normal");
  o += rect(24, 70, 360, 270, "fl", 10);
  const A: P = [60, 214], B: P = [220, 196], Cc: P = [110, 96]; o += '<polygon points="60,214 220,196 110,96" class="sl"/>' + poly([A, B, Cc], "a1", 2);
  o += text(44, 230, "A", "ink s") + text(226, 206, "B", "ink s") + text(104, 90, "C", "ink s");
  o += line(60, 214, 150, 204, "a2", 2, "ah2") + text(150, 222, "T (u grows)", "ink s") + line(60, 214, 80, 150, "a3", 2) + text(40, 150, "v grows", "mut s");
  o += text(240, 110, "e1 = B - A", "ink s") + text(240, 128, "e2 = C - A", "ink s") + text(240, 150, "e1 = du1 T + dv1 Bt", "mut s") + text(240, 168, "e2 = du2 T + dv2 Bt", "mut s") + text(240, 186, "solve the 2 x 2", "mut s");
  o += line(70, 300, 70, 252, "sk", 2, "ah") + text(76, 256, "N", "ink s") + line(70, 300, 140, 296, "a2", 2, "ah2") + line(70, 300, 128, 316, "a2", 1, "", "3 3") + text(146, 298, "T, made at right angles to N", "mut s");
  o += text(36, 330, "w = +1, or -1 where the UVs are mirrored", "ink s");
  o += steps("three.js computeTangents", ["1 per triangle: edges and", "   UV deltas, r = 1 / det", "   (skip if not finite)", "2 add u and v directions", "   to all three corners", "3 per vertex: T minus its", "   part along N, normalise", "4 w = sign of", "   (N x T) . v direction", "5 shader: Bt = w (N x T)", "6 baked maps: MikkTSpace"]);
  return svg("Vertex tangents for normal mapping", "A triangle's UV edges solved for the tangent and bitangent, and the per-vertex straightening and handedness sign, beside three.js's steps.", o, 352);
} };
