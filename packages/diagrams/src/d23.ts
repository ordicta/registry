import { svg, rect, line, circle, text, title, poly, path, pline } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
type P = [number, number];
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); rows.forEach((t, i) => { o += text(410, 116 + i * 19, t, "mut s"); }); return o; };

D["rendering.lut-colour-grading"] = { alt: "Left, a pixel's colour (r, g, b) used as a position inside a cube of stored colours, with the eight nearest lattice points that trilinear filtering blends. Below, a strip of five texels showing that texture coordinate 0 is the outer edge of the first texel, and that the shader moves inputs 0 and 1 to the first and last texel centres with uvw = 0.5/N + rgb x (1 - 1/N). Right, three.js's steps from loading a .cube file to mixing the graded colour by intensity.", svg: () => {
  let o = title("Colour grading with a 3D lookup table", "The pixel's colour is the address; the cube holds the graded colour");
  o += rect(24, 70, 360, 270, "fl", 10);
  const ox = 70, oy = 210, s = 90, dx = 40, dy = -30;
  const F: P[] = [[ox, oy], [ox + s, oy], [ox + s, oy - s], [ox, oy - s]]; const Bk: P[] = F.map(([x, y]) => [x + dx, y + dy]);
  o += poly(Bk, "ln", 1) + poly(F, "sk", 1.5); F.forEach((p, i) => { o += line(p[0], p[1], Bk[i][0], Bk[i][1], "ln", 1); });
  o += text(ox + s / 2, oy + 16, "red", "mut s", "middle") + text(ox - 8, oy - s / 2, "green", "mut s", "end") + text(ox + s + dx + 4, oy + dy + 4, "blue", "mut s");
  const c: P = [ox + s * 0.55 + dx * 0.4, oy - s * 0.5 + dy * 0.4]; const h = 10;
  for (const a of [0, 1]) for (const b of [0, 1]) for (const z of [0, 1]) o += circle(c[0] - h + a * 2 * h + z * 6, c[1] - h + b * 2 * h - z * 5, 2.5, "fa2");
  o += circle(c[0] + 3, c[1] - 2, 4, "fa1") + text(c[0] + 22, c[1] - 30, "pixel (r, g, b)", "ink s");
  o += line(c[0] + 20, c[1] - 26, c[0] + 5, c[1] - 6, "sk", 1, "ah");
  o += text(214, 102, "8 nearest entries,", "mut s") + text(214, 118, "blended by the GPU", "mut s") + text(214, 134, "(trilinear filtering)", "mut s");
  o += text(214, 166, "N = 33 is common:", "mut s") + text(214, 182, "35,937 entries", "mut s");
  const tx = 44, ty = 252, tw = 56; for (let i = 0; i < 5; i++) { o += rect(tx + i * tw, ty, tw - 2, 20, "sl", 2); o += circle(tx + i * tw + tw / 2 - 1, ty + 10, 2.5, "fa2"); }
  o += line(tx, ty - 6, tx, ty + 28, "a3", 1.5) + text(tx, ty + 42, "coord 0 = edge", "mut s");
  o += line(tx + tw / 2 - 1, ty - 14, tx + tw / 2 - 1, ty, "a1", 1.5, "ah") + text(tx + tw / 2 + 4, ty - 16, "input 0 -> first centre", "ink s");
  o += text(36, 318, "uvw = 0.5/N + rgb x (1 - 1/N)", "ink s") + text(36, 334, "out = mix(rgb, cube(uvw), intensity)", "mut s");
  o += steps("three.js LUTPass", ["1 load .cube: LUT_3D_SIZE,", "   then r g b lines in order", "2 N x N x N 3D texture,", "   linear filter, clamp edge", "3 lutSize = texture width", "4 per pixel: inset by half", "   a texel at both ends", "5 one textureLod read", "6 keep the original alpha", "7 mix with the input by", "   intensity (0..1)"]);
  return svg("Colour grading with a 3D lookup table", "A colour used as an address into a cube of stored colours, the half-texel inset, and the three.js steps.", o, 352);
} };

D["rendering.exponential-height-fog"] = { alt: "Left, a side view of fog whose density falls off exponentially with height above a fog floor, shown as horizontal bands fading upwards, with a camera above the floor and three rays: a flat ray, a rising ray and a ray down into a valley. Labels give the density law, the optical path formula with its flat-ray limit, and Beer-Lambert opacity. Right, Filament's steps, from the per-frame constant on the CPU to the capped opacity and sun glow in the shader.", svg: () => {
  let o = title("Exponential height fog", "Thick near the floor, thin higher up, integrated exactly along each ray");
  o += rect(24, 70, 360, 270, "fl", 10);
  for (let i = 0; i < 9; i++) { const y = 226 - i * 16; o += rect(36, y - 16, 336, 16, "fa1", 0, ' fill-opacity="' + (0.5 * Math.exp(-i * 0.45)).toFixed(3) + '"'); }
  o += line(36, 226, 372, 226, "sk", 2) + text(40, 240, "fog floor (height h0)", "mut s");
  o += pline([[36, 226], [120, 226], [150, 206], [180, 196], [210, 214], [250, 226], [300, 226], [330, 160], [360, 130], [372, 130]], "sk", 1.5);
  const cam: P = [70, 170]; o += rect(cam[0] - 8, cam[1] - 6, 16, 12, "fa3", 2) + text(cam[0] - 10, cam[1] - 12, "camera", "ink s");
  o += line(cam[0] + 8, cam[1], 330, cam[1], "a2", 1.5, "ah") + text(260, cam[1] - 6, "flat ray", "mut s");
  o += line(cam[0] + 8, cam[1] - 2, 340, 136, "a2", 1.5, "ah") + text(250, 126, "rising ray: less fog", "mut s");
  o += line(cam[0] + 8, cam[1] + 3, 180, 196, "a2", 1.5, "ah") + text(120, 214, "valley ray", "mut s");
  o += text(36, 266, "density(h) = d x exp(-f x (h - h0))", "ink s");
  o += text(36, 284, "path/m = d e^e x (1 - e^-fh) / fh,  fh = f x climb", "mut s");
  o += text(36, 300, "flat ray (|fh| tiny): path/m = d e^e", "mut s");
  o += text(36, 318, "opacity = min(1 - exp(-path/m x (dist - start)), max)", "mut s");
  o += text(36, 334, "e = -f x (camera height - h0), once per frame", "mut s");
  o += steps("Filament fog", ["1 CPU: e = -f(cam y - h0),", "   pack d, e, d x exp(e)", "2 skip if dist < start", "   or dist > cut-off", "3 fh = f x view.y", "4 path/m: formula, or the", "   limit when |fh| <= 0.00125", "5 x (dist - start)", "6 exp(-path): transmittance", "7 opacity capped at max", "8 optional sun glow term"]);
  return svg("Exponential height fog", "Fog bands thinning with height, three rays from a camera, the closed-form optical path, and Filament's steps.", o, 352);
} };

D["ai.fuzzy-logic"] = { alt: "Left top, three overlapping membership shapes for distance to the target: close (a left shoulder), medium (a triangle) and far (a right shoulder), with a vertical line at 7.5 crossing close and medium at 0.5 each. Left middle, two of the nine rules, each an AND that takes the smaller degree: close and low ammo gives desirable 0.5, close and okay ammo gives very desirable 0.2. Left bottom, the output shapes clipped at their degrees and the average of maxima result 60.7. Right, Yuka's steps from fuzzify to defuzzify.", svg: () => {
  let o = title("Fuzzy logic decisions", "Degrees of membership, min-and-max rules, then one crisp number");
  o += rect(24, 70, 360, 270, "fl", 10);
  const gx = 40, gy = 92, gw = 200, gh = 52, X = (v: number) => gx + (v / 20) * gw, Yv = (m: number) => gy + gh - m * gh;
  o += line(gx, gy + gh, gx + gw, gy + gh, "ln", 1);
  o += pline([[X(0), Yv(1)], [X(5), Yv(1)], [X(10), Yv(0)]], "a1", 2) + pline([[X(5), Yv(0)], [X(10), Yv(1)], [X(15), Yv(0)]], "a2", 2) + pline([[X(10), Yv(0)], [X(15), Yv(1)], [X(20), Yv(1)]], "a3", 2);
  o += text(X(1), gy - 4, "close", "mut s") + text(X(10), gy - 4, "medium", "mut s", "middle") + text(X(19), gy - 4, "far", "mut s", "end");
  o += line(X(7.5), gy - 2, X(7.5), gy + gh, "sk", 1, "", "3 3") + circle(X(7.5), Yv(0.5), 3, "fa2") + text(X(7.5), gy + gh + 13, "distance 7.5", "ink s", "middle");
  o += text(252, 104, "close 0.5", "mut s") + text(252, 120, "medium 0.5", "mut s") + text(252, 136, "far 0", "mut s");
  o += text(36, 178, "ammo 3: low 0.5, okay 0.2", "mut s");
  o += text(36, 198, "close AND low  -> desirable  min(0.5, 0.5) = 0.5", "ink s");
  o += text(36, 214, "close AND okay -> very desirable  min = 0.2", "ink s");
  o += text(36, 230, "rules sharing an output keep the max", "mut s");
  const hx = 40, hy = 248, hw = 220, hh = 44, H2 = (v: number) => hx + (v / 100) * hw, Hm = (m: number) => hy + hh - m * hh;
  o += line(hx, hy + hh, hx + hw, hy + hh, "ln", 1);
  o += pline([[H2(25), Hm(0)], [H2(50), Hm(1)], [H2(75), Hm(0)]], "ln", 1) + pline([[H2(50), Hm(0)], [H2(75), Hm(1)], [H2(100), Hm(1)]], "ln", 1);
  o += poly([[H2(25), Hm(0)], [H2(37.5), Hm(0.5)], [H2(62.5), Hm(0.5)], [H2(75), Hm(0)]], "fa2", 1) + poly([[H2(50), Hm(0)], [H2(55), Hm(0.2)], [H2(100), Hm(0.2)], [H2(100), Hm(0)]], "fa3", 1);
  o += line(H2(60.7), hy - 4, H2(60.7), hy + hh, "a1", 2) + text(270, 264, "average of maxima", "mut s") + text(270, 280, "(0.5x50 + 0.2x87.5)/0.7", "mut s") + text(270, 296, "= 60.7", "ink s");
  o += text(36, 318, "output: shotgun desirability 0..100", "mut s");
  o += steps("Yuka FuzzyModule", ["1 fuzzify each input:", "   degree in every set", "   (out of range: warn, skip)", "2 clear every consequence", "3 each rule: AND = min,", "   consequence keeps the max", "4 defuzzify the output:", "   MaxAv = sum(rep x deg)", "   / sum(deg), or centroid", "   over 10 samples", "5 pick the best option"]);
  return svg("Fuzzy logic decisions", "Membership shapes for distance, two AND rules, clipped output shapes and the average of maxima, beside Yuka's steps.", o, 352);
} };

D["animation.additive-blending"] = { alt: "Left top, three stick arms: the reference pose of an extra clip at 30 degrees, a key of the same clip at 90 degrees, and the stored change of 60 degrees found as the inverse of the reference times the key. Left bottom, a base pose at 10 degrees from a walk with the change added on top at weight 1 (70 degrees) and weight 0.5 (40 degrees). Notes show that numbers are stored as value minus reference and added back times the weight. Right, three.js's steps from makeClipAdditive to applying the accumulator.", svg: () => {
  let o = title("Additive animation blending", "Store the change from a reference pose, add it over any base pose");
  o += rect(24, 70, 360, 270, "fl", 10);
  const arm = (x: number, y: number, deg: number, cls: string, lab: string) => { const a = (-deg * Math.PI) / 180, L = 46; return circle(x, y, 3, "fa3") + line(x, y, x + L * Math.cos(a), y + L * Math.sin(a), cls, 3) + line(x, y, x + 50, y, "ln", 1, "", "3 3") + text(x, y + 18, lab, "mut s"); };
  o += text(36, 90, "extra clip, converted once:", "ink s");
  o += arm(44, 150, 30, "a3", "reference 30") + arm(150, 150, 90, "a2", "key 90") + arm(256, 150, 60, "a1", "change 60");
  o += text(134, 112, "->", "mut s") + text(236, 112, "=", "mut s");
  o += text(36, 186, "rotation: change = inverse(ref) x key", "mut s") + text(36, 202, "numbers: change = value - ref", "mut s");
  o += text(36, 222, "at play time, over a walk pose:", "ink s");
  o += arm(44, 282, 10, "a3", "base 10") + arm(150, 282, 70, "a1", "weight 1: 70") + arm(256, 282, 40, "a2", "weight 0.5: 40");
  o += text(36, 330, "numbers: base + change x weight", "mut s");
  o += steps("three.js additive", ["1 makeClipAdditive: sample", "   the reference frame", "2 rotations: inverse(ref)", "   x key; numbers: minus ref", "3 clip marked additive", "   (changed in place)", "4 per frame: accumulator", "   starts at identity", "5 each layer: add or slerp", "   by its weight", "6 apply on the blended pose"]);
  return svg("Additive animation blending", "Reference, key and stored change for a rotation, then the change added over a base pose at two weights, beside the three.js steps.", o, 352);
} };

D["ecs.change-detection"] = { alt: "Left top, a timeline of world ticks from 8 to 16 with a system's last run at 10 and this run at 15; three components carry changed stamps at 9, 12 and 15, and the two newer than the last run are highlighted as seen. Left bottom, a ring showing the 32-bit counter wrapping, with ages measured backwards from this run, the rule that a stamp is new when its age is less than the last run's age, and the periodic clamp to the maximum age. Right, Bevy's steps from stamping writes to the clamping scan.", svg: () => {
  let o = title("Change detection with ticks", "Stamp writes with a tick; compare ages back from this run");
  o += rect(24, 70, 360, 270, "fl", 10);
  const tx = (t: number) => 44 + (t - 8) * 40; o += line(40, 120, 372, 120, "sk", 1.5);
  for (let t = 8; t <= 16; t++) o += line(tx(t), 116, tx(t), 124, "sk", 1) + text(tx(t), 138, String(t), "mut s", "middle");
  o += line(tx(10), 96, tx(10), 124, "a3", 2) + text(tx(10), 92, "last run 10", "ink s", "middle");
  o += line(tx(15), 96, tx(15), 124, "a2", 2) + text(tx(15) - 6, 92, "this run 15", "ink s", "middle");
  const comps: [string, number][] = [["A", 9], ["B", 12], ["C", 15]];
  comps.forEach(([n, t], i) => { const y = 160 + i * 18, seen = t > 10; o += text(40, y + 4, "comp " + n + " changed " + t, "mut s"); o += circle(tx(t), y, 4, seen ? "fa1" : "fa3"); o += text(tx(t) + 10, y + 4, seen ? "seen" : "old", seen ? "ink s" : "mut s"); });
  o += path("M 120 250 m -34 0 a 34 34 0 1 0 68 0 a 34 34 0 1 0 -68 0", "ln", 1.5);
  o += circle(120, 216, 3, "fa2") + text(120, 210, "this run", "mut s", "middle") + circle(91, 268, 3, "fa3") + text(52, 296, "last run", "mut s") + circle(150, 233, 3, "fa1") + text(158, 230, "stamp", "mut s");
  o += text(176, 256, "age = this run - tick (wrapping)", "mut s") + text(176, 272, "new if age(stamp) < age(last run)", "ink s") + text(176, 288, "ages clamped to MAX_CHANGE_AGE", "mut s");
  o += text(36, 318, "scan every 518,400,000 ticks: stamps older", "mut s") + text(36, 334, "than the max age move up to the max age", "mut s");
  o += steps("Bevy change ticks", ["1 added + changed u32 per", "   component value", "2 mutable access stamps", "   changed = this run", "   (set_if_neq compares)", "3 Changed<T>: skip table", "   by summary tick, else", "   test each row's stamp", "4 is_newer_than with", "   wrapping ages", "5 periodic clamping scan"]);
  return svg("Change detection with ticks", "A tick timeline with last and current runs and three stamped components, the wrapping counter ring, beside Bevy's steps.", o, 352);
} };
