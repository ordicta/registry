import { svg, rect, line, circle, text, title, poly, path, pline } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
type P = [number, number];
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); rows.forEach((t, i) => { o += text(410, 116 + i * 19, t, "mut s"); }); return o; };

D["lighting.ltc-area-lights"] = { alt: "Left, a shaded point on a floor under a rectangular light, with the four corner directions drawn from the point to the light. Middle, the same rectangle after the inverse transform from a lookup table, drawn as a squashed quadrilateral on a hemisphere, and the four edge terms that add up to a vector form factor. A note shows the diffuse case uses the identity matrix. Right, three.js's steps, from building the corners to adding the specular and diffuse results.", svg: () => {
  let o = title("Area lights with linearly transformed cosines", "Move the light's corners by a fitted matrix, then sum four edge terms");
  o += rect(24, 70, 360, 270, "fl", 10);
  o += line(36, 196, 176, 196, "ln", 2) + text(40, 212, "floor", "mut s");
  const L: P[] = [[66, 96], [150, 104], [158, 126], [74, 118]]; o += poly(L, "a2", 2) + text(112, 90, "rect light", "ink s", "middle");
  const S: P = [104, 196]; o += circle(S[0], S[1], 4, "fa3"); L.forEach((p) => { o += line(S[0], S[1], p[0], p[1], "a3", 1, "", "3 3"); });
  o += line(104, 196, 104, 150, "sk", 1.5, "ah") + text(110, 156, "N", "ink s");
  o += line(186, 150, 214, 150, "sk", 1.5, "ah") + text(200, 142, "x M^-1", "mut s", "middle");
  o += path("M226 196 A 70 70 0 0 1 366 196", "ln", 1.5) + line(226, 196, 366, 196, "ln", 1.5) + circle(296, 196, 3, "fa3");
  const Q: P[] = [[262, 150], [322, 140], [338, 164], [276, 172]]; o += poly(Q, "a1", 2);
  Q.forEach((p, i) => { const q = Q[(i + 1) % 4]; o += circle((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 2.5, "fa2"); });
  o += text(296, 222, "corners on the unit sphere", "mut s", "middle");
  o += text(36, 248, "edge term: cross(v1, v2) x theta / sin(theta) / 2pi", "ink s");
  o += text(36, 266, "sum of 4 edges = vector form factor f", "mut s");
  o += text(36, 284, "horizon step: (|f|^2 + f.z) / (|f| + 1)", "mut s");
  o += text(36, 306, "specular: M^-1 from a 64 x 64 table (roughness, view)", "mut s");
  o += text(36, 324, "diffuse: identity matrix, the exact matte formula", "mut s");
  o += steps("three.js RectAreaLight", ["1 corners = centre +- half", "   width +- half height (ccw)", "2 behind the light: return 0", "3 uv = (roughness,", "   sqrt(1 - N.V)) in a 64 table", "4 M^-1 from ltc_1, Fresnel", "   scale and bias from ltc_2", "5 frame from N and V, move", "   corners, normalise, sum", "6 specular with M^-1,", "   diffuse with identity"]);
  return svg("Area lights with linearly transformed cosines", "A rectangular light over a shaded point, its corners transformed onto a sphere and summed edge by edge, beside the three.js steps.", o, 352);
} };

D["rendering.variance-shadow-maps"] = { alt: "Top left, a row of light dots above a floor with a occluder. Top right, three rows of shadow-map texels: the depth the light sees, the blurred mean and the blurred spread (standard deviation), which is only large where the occluder's edges were blurred. Bottom left, a curve of the Chebyshev bound falling as the receiver gets further behind the mean, with the light-bleeding cut-off at 0.3 marked; beside it, notes on how two occluders at different depths cause light bleeding and how the cut-off hides most of it. Right, three.js's steps from the depth pass and the two blur passes to the lookup.", svg: () => {
  let o = title("Variance shadow maps", "Blur mean and spread of depth, then bound the lit share with Chebyshev");
  o += rect(24, 70, 360, 270, "fl", 10);
  for (let i = 0; i < 7; i++) o += circle(48 + i * 22, 84, 2.5, "fa2");
  o += rect(90, 108, 50, 12, "fa3", 2) + line(36, 150, 196, 150, "ln", 2) + text(40, 164, "floor", "mut s") + text(146, 118, "occluder", "mut s");
  const row = (y: number, vals: number[], lab: string, cls: string) => { let s = text(210, y + 10, lab, "mut s"); vals.forEach((v, i) => { s += rect(260 + i * 14, y, 13, 14, cls, 1, ' fill-opacity="' + (0.2 + 0.8 * v).toFixed(2) + '"'); }); return s; };
  o += row(96, [0.85, 0.85, 0.85, 0.3, 0.3, 0.3, 0.85, 0.85], "depth", "fa1");
  o += row(120, [0.85, 0.85, 0.66, 0.48, 0.3, 0.48, 0.66, 0.85], "mean", "fa2");
  o += row(144, [0, 0, 0.26, 0.27, 0, 0.27, 0.26, 0], "spread", "fa3");
  o += text(210, 176, "blur depth and depth^2", "mut s");
  const gx = 40, gy = 196, gw = 180, gh = 100; o += rect(gx, gy, gw, gh, "sl3", 4);
  const pts: P[] = []; for (let i = 0; i <= 40; i++) { const dd = (i / 40) * 0.6, v = 0.04; pts.push([gx + (i / 40) * gw, gy + gh - (v / (v + dd * dd)) * gh]); } o += pline(pts, "a2", 2.5);
  o += line(gx, gy + gh - 0.3 * gh, gx + gw, gy + gh - 0.3 * gh, "a1", 1, "", "4 3") + text(gx + gw - 4, gy + gh - 0.3 * gh - 4, "cut 0.3", "mut s", "end");
  o += text(gx, gy + gh + 14, "receiver depth - mean", "mut s") + text(gx + 4, gy + 14, "lit <= v / (v + d^2)", "ink s");
  o += text(232, 214, "two occluders at different", "mut s") + text(232, 230, "depths inflate v: light", "mut s") + text(232, 246, "bleeds into full shadow", "mut s");
  o += text(232, 270, "cut-off remaps 0.3..0.95", "ink s") + text(232, 286, "to 0..1 and hides most", "mut s") + text(232, 302, "of it", "mut s");
  o += steps("three.js VSMShadowMap", ["1 depth pass into a float", "   depth texture", "2 vertical blur: mean and", "   std dev to RG half-float", "3 horizontal blur: rebuild", "   E[z^2] = sd^2 + mean^2", "4 lookup: lit if z <= mean", "5 else v / (v + (z - mean)^2)", "   with v >= 1e-7", "6 remap (p - 0.3) / 0.65", "no point lights"]);
  return svg("Variance shadow maps", "Depth, blurred mean and spread rows, the Chebyshev bound curve with the bleeding cut-off, beside the three.js steps.", o, 352);
} };

D["rendering.hashed-alpha-testing"] = { alt: "Top, a leaf cut-out near, at middle distance and far away, where its mipmapped alpha has averaged down to 0.3. With a fixed 0.5 threshold the far copy is gone; with a hashed threshold about 30% of its pixels are kept. Below, how the threshold is built: a scale from the pixel size in object units, hashes of the position snapped at the two nearest power-of-two scales, a blend and a correction to an even spread between 0 and 1, then keep the pixel if alpha is at least the threshold. Right, three.js's steps.", svg: () => {
  let o = title("Hashed alpha testing", "A stable random threshold instead of 0.5, so far cut-outs keep coverage");
  o += rect(24, 70, 360, 270, "fl", 10);
  const leaf = (x: number, y: number, s: number, cls: string) => poly([[x, y - s], [x + s * 0.6, y], [x, y + s], [x - s * 0.6, y]], cls, 1.5);
  o += text(36, 90, "near", "mut s") + text(150, 90, "middle", "mut s") + text(262, 90, "far: mip alpha 0.3", "mut s");
  o += leaf(70, 128, 28, "a1") + leaf(176, 128, 14, "a1") + rect(262, 118, 20, 20, "sl", 2);
  o += text(36, 176, "fixed 0.5:", "ink s") + leaf(150, 172, 7, "a1") + text(262, 180, "gone (0.3 < 0.5)", "mut s");
  o += text(36, 198, "hashed:", "ink s") + leaf(150, 194, 7, "a1");
  for (let i = 0; i < 16; i++) { if ((i * 7) % 10 < 3) o += rect(262 + (i % 4) * 5, 186 + Math.floor(i / 4) * 5, 4, 4, "fa1"); else o += rect(262 + (i % 4) * 5, 186 + Math.floor(i / 4) * 5, 4, 4, "ln"); }
  o += text(290, 200, "~30% kept", "mut s");
  o += text(36, 232, "threshold from the surface position:", "ink s");
  o += text(36, 250, "scale s = 1 / (0.05 x pixel size in object units)", "mut s");
  o += text(36, 268, "hash floor(p x 2^floor(log2 s)) and floor(p x 2^ceil)", "mut s");
  o += text(36, 286, "blend by fract(log2 s), then correct to uniform 0..1", "mut s");
  o += text(36, 304, "keep the pixel if alpha >= threshold (min 1e-6)", "mut s");
  o += text(36, 326, "stable: same spot, same threshold every frame", "mut s");
  o += steps("three.js alphaHash", ["1 vPosition = object-space", "   position (begin_vertex)", "2 maxDeriv = max length of", "   dFdx, dFdy of position", "3 two power-of-two grid", "   scales around 1 / (0.05 d)", "4 hash3D at each, blend", "5 three-case correction", "   (Wyman and McGuire)", "6 discard if alpha <", "   threshold"]);
  return svg("Hashed alpha testing", "A cut-out at three distances under a fixed and a hashed threshold, how the threshold is built, beside the three.js steps.", o, 352);
} };

D["animation.morph-targets"] = { alt: "Top, three simple faces: the base shape, a smile target with the mouth curved up and a blink target with the eyes shut, and a note that offsets are stored per vertex and are mostly zero. Middle, the result face with the sum written beside it: base plus 0.6 times the smile offsets plus 0.3 times the blink offsets. Bottom, the data texture as three rows of texels, one layer per target and one to three texels per vertex for position, normal and colour offsets. Right, three.js's steps from packing the texture to the vertex shader loop.", svg: () => {
  let o = title("Morph targets (blend shapes)", "Final shape = base + sum of weight x per-vertex offset");
  o += rect(24, 70, 360, 270, "fl", 10);
  const face = (cx: number, cy: number, sm: number, bl: number, lab: string) => { let s = path("M" + (cx - 26) + " " + cy + " a26 32 0 1 0 52 0 a26 32 0 1 0 -52 0", "sk", 1.5);
    s += path("M" + (cx - 13) + " " + (cy - 8) + " q4 " + (-5 * (1 - bl)) + " 8 0", "a1", 1.5) + path("M" + (cx + 5) + " " + (cy - 8) + " q4 " + (-5 * (1 - bl)) + " 8 0", "a1", 1.5);
    s += path("M" + (cx - 12) + " " + (cy + 14) + " q12 " + (2 + 10 * sm) + " 24 0", "a2", 1.8) + text(cx, cy + 50, lab, "mut s", "middle"); return s; };
  o += face(70, 118, 0, 0, "base") + face(150, 118, 1, 0, "smile") + face(230, 118, 0, 1, "blink");
  o += text(300, 112, "offsets", "ink s") + text(300, 128, "per vertex,", "mut s") + text(300, 144, "mostly zero", "mut s");
  o += face(70, 204, 0.6, 0.3, "result") + text(110, 198, "= base + 0.6 x smile", "ink s") + text(110, 216, "+ 0.3 x blink", "ink s");
  o += text(36, 280, "data texture (2D array, RGBA32F):", "ink s");
  for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) o += rect(36 + i * 14, 292 + r * 12, 13, 10, i % 2 ? "sl" : "sl2", 1);
  o += text(266, 300, "layer = target", "mut s") + text(266, 314, "texels = vertex x", "mut s") + text(266, 328, "(pos, normal, colour)", "mut s");
  o += steps("three.js morph targets", ["1 per target: offsets for", "   position, normal, colour", "2 pack: 1 to 3 texels per", "   vertex, rows wrap at max", "   texture size", "3 base influence = 1 (offsets)", "   or 1 - sum(weights)", "4 vertex shader: base x", "   influence + sum w x offset", "5 skip weight 0; texelFetch", "   by gl_VertexID"]);
  return svg("Morph targets (blend shapes)", "Base, smile and blink faces with offsets, their weighted sum and the packed data texture, beside the three.js steps.", o, 352);
} };

D["ai.steering-behaviours"] = { alt: "Left, a vehicle with its current velocity arrow and a target; the desired velocity points at the target at full speed, and the steering force is the arrow from the tip of the current velocity to the tip of the desired one. Middle, three small panels: arrive slowing inside a radius, pursuit aiming at the evader's predicted position, and wander steering towards a point jittering on a circle ahead. Right, Yuka's steps: each behaviour's force, weighted, added until the maximum force is used, then force over mass, speed clamp and move.", svg: () => {
  let o = title("Steering behaviours", "Steering force = desired velocity - current velocity, capped");
  o += rect(24, 70, 360, 270, "fl", 10);
  o += poly([[60, 170], [48, 164], [48, 176]], "fa1", 1) + circle(200, 96, 5, "fa2") + text(210, 100, "target", "mut s");
  o += line(56, 170, 140, 170, "a1", 2, "ah1") + text(96, 186, "velocity", "mut s", "middle");
  o += line(56, 170, 130, 118, "a2", 2, "ah2") + text(70, 126, "desired", "mut s");
  o += line(140, 170, 132, 122, "sk", 1.5, "ah", "4 3") + text(146, 146, "force", "ink s");
  o += text(36, 212, "seek: desired = dir to target x max speed", "mut s");
  const panel = (x: number, lab: string) => rect(x, 226, 110, 84, "sl3", 6) + text(x + 55, 324, lab, "mut s", "middle");
  o += panel(36, "arrive") + circle(76, 268, 26, "a1", ' stroke-width="1" stroke-dasharray="3 3"') + circle(76, 268, 3, "fa2") + line(40, 246, 64, 260, "a2", 1.5, "ah2") + text(104, 244, "slow", "mut s");
  o += panel(152, "pursuit") + circle(186, 290, 3, "fa1") + circle(236, 252, 3, "fa3") + line(236, 252, 236, 238, "a3", 1, "ah") + path("M231 233 l8 8 M239 233 l-8 8", "a2", 1.5) + line(186, 290, 232, 240, "sk", 1, "ah", "3 3");
  o += panel(268, "wander") + poly([[290, 280], [280, 275], [280, 285]], "fa1", 1) + circle(334, 270, 16, "ln", ' stroke-width="1"') + circle(344, 258, 3, "fa2") + line(290, 280, 342, 260, "a2", 1, "ah2");
  o += steps("Yuka steering", ["1 each behaviour returns", "   desired - velocity", "2 arrive: speed = dist /", "   deceleration, capped", "3 pursuit: seek evader pos +", "   vel x dist / (sum speeds)", "4 wander: jitter x dt on a", "   circle ahead, seek it", "5 add weighted forces until", "   maxForce is used up", "6 v += F / m dt, clamp, move"]);
  return svg("Steering behaviours", "A vehicle's velocity, desired velocity and steering force, with arrive, pursuit and wander panels, beside Yuka's steps.", o, 352);
} };
