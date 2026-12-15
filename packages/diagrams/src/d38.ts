import { svg, rect, line, circle, text, title, pline } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); const dy = Math.min(19, 222 / rows.length); rows.forEach((t, i) => { o += text(410, 116 + i * dy, t, "mut s"); }); return o; };
type P = [number, number];

// Hierarchical timing wheel (tokio, MIT).
D["engine.hierarchical-timing-wheel"] = { alt: "Left, three rings of eight slots drawn as rows of boxes, labelled level 0 (one tick per slot), level 1 (eight ticks per slot) and level 2 (sixty-four ticks per slot). A pointer marks the current time in each row. Timers are dots in slots: near ones sit in level 0, later ones higher up. An arrow shows a level 1 slot being emptied when its time arrives and its timers dropping into exact level 0 slots. Right, the steps tokio follows: pick the level from the highest differing bit, find the next busy slot with a bit mask, cascade or fire.", svg: () => {
  let o = title("Hierarchical timing wheel", "Rings of slots at coarser and coarser widths; timers drop to finer rings as their time nears");
  o += rect(24, 70, 360, 270, "fl", 10);
  const rows: [string, number[], number][] = [["level 2: 64 ticks/slot", [1, 3], 0], ["level 1: 8 ticks/slot", [2, 5, 5, 7], 1], ["level 0: 1 tick/slot", [3, 4, 6], 2]];
  rows.forEach(([lab, dots, cur], r) => { const y = 96 + r * 66; o += text(36, y - 6, lab, "mut s"); for (let s = 0; s < 8; s++) { const x = 40 + s * 40; o += rect(x, y, 36, 30, s === cur ? "sl2" : "sl", 4); }
    const cnt: Record<number, number> = {}; dots.forEach((s) => { cnt[s] = (cnt[s] ?? 0) + 1; o += circle(40 + s * 40 + 10 + (cnt[s] - 1) * 12, y + 15, 4.5, "fa1"); }); o += line(40 + cur * 40 + 18, y + 34, 40 + cur * 40 + 18, y + 44, "a2", 2); });
  o += pline([[40 + 5 * 40 + 18, 196], [40 + 5 * 40 + 18, 214], [40 + 4 * 40 + 18, 228]], "a1", 1.5, "ah1");
  o += text(36, 318, "level = highest bit of (now XOR due | 7) / 3", "ink m") + text(36, 334, "slot = digit of due at that level", "mut s");
  o += steps("tokio wheel", ["6 levels x 64 slots, 1 ms ticks", "level: XOR now with deadline,", "  OR low 6 bits, top bit / 6", "slot: deadline >> 6 x level, & 63", "busy-slot bit mask per level", "next slot: rotate mask,", "  count trailing zeros", "slot due: take its whole list", "fire if due, else re-insert", "  one level lower (cascade)"]);
  return svg("Hierarchical timing wheel", "Three levels of slots with timers, the current-slot pointers, a cascade arrow and the tokio steps.", o, 352);
} };

// Deferred shading (Bevy, MIT OR Apache-2.0).
D["rendering.deferred-shading"] = { alt: "Left, a small scene of three spheres. Arrows lead from it to four tiles that make up the G-buffer: base colour with roughness, emissive light, material properties (reflectance, metallic, occlusion) and an encoded normal with flags, plus a depth tile. Another arrow leads from all tiles into a lighting pass box with several light icons, and from there to the final lit image. Right, the steps Bevy follows: pack 32 bits per channel in a four-channel integer texture, rebuild position from depth, light each pixel once.", svg: () => {
  let o = title("Deferred shading with a packed G-buffer", "Store surface facts per pixel once, then light every pixel in one full-screen pass");
  o += rect(24, 70, 360, 270, "fl", 10);
  o += rect(36, 96, 80, 64, "ln", 6) + circle(58, 136, 12, "sl") + circle(84, 126, 16, "sl2") + circle(100, 142, 9, "sl3") + text(76, 176, "geometry pass", "mut s", "middle");
  const tiles = ["R: colour + rough", "G: emissive", "B: metal, AO...", "A: normal + flags", "depth"]; tiles.forEach((t, i) => { const y = 84 + i * 30; o += rect(150, y, 110, 24, i === 4 ? "sl3" : "sl", 4) + text(156, y + 16, t, "ink s"); o += line(118, 128, 148, y + 12, "ln", 1); });
  o += line(262, 160, 282, 160, "sk", 1.5, "ah") + rect(284, 110, 88, 100, "sl2", 6) + text(328, 132, "lighting", "ink s", "middle") + text(328, 146, "pass", "ink s", "middle");
  for (let i = 0; i < 4; i++) o += circle(302 + i * 18, 176, 5, "fa2");
  o += line(328, 212, 328, 236, "sk", 1.5, "ah") + rect(284, 238, 88, 52, "sl", 6) + text(328, 268, "lit image", "ink s", "middle");
  o += text(36, 318, "128 bits per pixel (4 x u32) + depth", "ink m") + text(36, 334, "lights cost per lit pixel, not per object", "mut s");
  o += steps("Bevy deferred", ["G-buffer: one RGBA32Uint texel", "colour sRGB 8 bit + roughness", "emissive as RGB9E5", "reflectance, metallic, AO,", "  clearcoat in 4 x 8 bits", "octahedral normal 24 bits", "  + 8 bits of flags", "full-screen triangle, depth", "  = lighting pass id / 255", "unpack, rebuild position, light"]);
  return svg("Deferred shading with a packed G-buffer", "Geometry pass into G-buffer channels and depth, a lighting pass, the lit image and the Bevy steps.", o, 352);
} };

// Falling-sand cellular automaton (Sandspiel, MIT).
D["physics.falling-sand-cellular-automaton"] = { alt: "Left, a small grid showing one sand cell and its neighbours: arrows show it trying straight down first, then one random diagonal, then swapping places with water below. Beside it, a water cell with the same first two moves plus sideways moves of one or two cells. Below, notes explain that each written cell is stamped with the next clock value so it is skipped if reached again in the same step, and that the grid is updated in place, column by column. Right, the steps Sandspiel follows.", svg: () => {
  let o = title("Falling-sand cellular automaton", "Each cell follows local rules: fall, slide diagonally, swap with lighter fluids, spread");
  o += rect(24, 70, 360, 270, "fl", 10); const s = 26;
  const cell = (x: number, y: number, cls: string) => rect(x, y, s - 2, s - 2, cls, 3);
  const g1: P = [44, 96]; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) o += cell(g1[0] + i * s, g1[1] + j * s, "ln");
  o += cell(g1[0] + s, g1[1], "fa2") + cell(g1[0] + s, g1[1] + 2 * s, "sl");
  o += line(g1[0] + s + 12, g1[1] + 24, g1[0] + s + 12, g1[1] + s + 20, "a1", 2, "ah1") + line(g1[0] + s + 6, g1[1] + 22, g1[0] + 14, g1[1] + s + 14, "a2", 1.5, "ah2");
  o += text(g1[0], g1[1] + 3 * s + 14, "sand: 1 down, 2 diagonal,", "mut s") + text(g1[0], g1[1] + 3 * s + 28, "3 swap with water below", "mut s");
  const g2: P = [214, 96]; for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) o += cell(g2[0] + i * s, g2[1] + j * s, "ln");
  o += cell(g2[0] + 2 * s, g2[1] + s, "sl") + rect(g2[0], g2[1] + 2 * s, 5 * s - 2, s - 2, "sl3", 3);
  o += line(g2[0] + 2 * s + 24, g2[1] + s + 12, g2[0] + 4 * s + 10, g2[1] + s + 12, "a1", 2, "ah1") + text(g2[0], g2[1] + 3 * s + 14, "water: then sideways", "mut s") + text(g2[0], g2[1] + 3 * s + 28, "2 cells if free, else 1", "mut s");
  o += text(36, 270, "written cell: clock = generation + 1", "ink m") + text(36, 288, "skip a cell whose clock is one ahead", "mut s") + text(36, 318, "update in place, column by column", "ink m") + text(36, 334, "random side choice avoids a lean", "mut s");
  o += steps("Sandspiel", ["cell: material, 2 spare, clock", "step: wind, then generation++", "visit columns, then rows", "skip cells moved this step", "material rule via get/set", "  offsets up to 2 cells", "out of grid reads as wall", "sand: down, diagonal, sink", "water: down, diagonal, sideways", "  keeps a preferred direction"]);
  return svg("Falling-sand cellular automaton", "Sand and water neighbourhood rules, the clock stamp and the Sandspiel steps.", o, 352);
} };

// Weighted clip crossfade (three.js, MIT).
D["animation.weighted-clip-crossfade"] = { alt: "Top left, two weight lines over time: walk falls from 1 to 0 while run rises from 0 to 1 over the fade duration, crossing at one half. Below, a property mixer box shows how each clip's sampled value is folded in with weight divided by the running total, and how any missing weight is filled from the rest pose. A dashed line shows the optional time warp, where each clip's playback speed is scaled by the ratio of clip lengths at the start or end of the fade. Right, the steps three.js follows.", svg: () => {
  let o = title("Weighted crossfade between animation clips", "Ramp one clip's weight down and the other's up, and average poses by weight");
  o += rect(24, 70, 360, 270, "fl", 10);
  const gx = 50, gy = 92, gw = 300, gh = 90; o += rect(gx, gy, gw, gh, "ln", 0) + line(gx + 60, gy, gx + 60, gy + gh, "ln", 1, "", "3 3") + line(gx + 240, gy, gx + 240, gy + gh, "ln", 1, "", "3 3");
  o += pline([[gx, gy + 8], [gx + 60, gy + 8], [gx + 240, gy + gh - 4], [gx + gw, gy + gh - 4]], "a1", 2.5) + pline([[gx, gy + gh - 4], [gx + 60, gy + gh - 4], [gx + 240, gy + 8], [gx + gw, gy + 8]], "a2", 2.5);
  o += text(gx + 4, gy - 4, "walk weight", "mut s") + text(gx + gw - 4, gy - 4, "run weight", "mut s", "end") + text(gx + 150, gy + gh + 14, "fade duration", "mut s", "middle");
  o += rect(50, 216, 300, 66, "sl", 6) + text(60, 236, "per property: first value copied", "ink s") + text(60, 252, "then acc += (v - acc) x w / total", "ink m") + text(60, 270, "total < 1: rest pose fills the rest", "ink s");
  o += text(36, 318, "warp: speeds ramp by length ratio", "ink m") + text(36, 334, "so both cycles match at each end", "mut s");
  o += steps("three.js mixer", ["crossFadeFrom: old fades out,", "  new fades in, same duration", "fade = 2-key interpolant", "  (now, a) to (now + d, b)", "weight = base x fade value", "fade ended at 0: disable", "PropertyMixer: running average", "  w / total, slerp for rotations", "apply: fill with rest if < 1", "optional warp of time scales"]);
  return svg("Weighted crossfade between animation clips", "Two crossing weight curves, the property mixer rule, the warp note and the three.js steps.", o, 352);
} };

// Closest points between two segments (Box2D, MIT).
D["physics.segment-closest-points"] = { alt: "Left, two line segments in different directions. A dashed line joins the closest points on them, labelled with fractions f1 and f2 along each segment. A second panel shows the case where the unclamped answer would fall past the end of the second segment: f2 is clamped to 1 and f1 is recomputed for that end point. Around both segments, rounded capsule outlines show that two capsules touch when the distance is less than the sum of their radii. Right, the steps Box2D follows.", svg: () => {
  let o = title("Closest points between two line segments", "Solve for both fractions, clamp, recompute, clamp again; capsules touch below the radius sum");
  o += rect(24, 70, 360, 270, "fl", 10);
  const capsule = (a: P, b: P, r: number, cls: string) => '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" class="' + cls + '" stroke-width="' + r * 2 + '" stroke-linecap="round" stroke-opacity="0.25"/>';
  const A1: P = [50, 120], B1: P = [180, 200], A2: P = [80, 220], B2: P = [190, 120];
  o += capsule(A1, B1, 12, "a1") + capsule(A2, B2, 10, "a2") + line(A1[0], A1[1], B1[0], B1[1], "sk", 2) + line(A2[0], A2[1], B2[0], B2[1], "sk", 2);
  o += circle(133.5, 171.4, 5, "fa1") + text(60, 112, "segment 1", "mut s") + text(150, 236, "segment 2", "mut s") + text(36, 254, "crossing: distance 0", "mut s");
  const C1: P = [216, 200], D1: P = [366, 200], C2: P = [250, 120], D2: P = [300, 160];
  o += line(C1[0], C1[1], D1[0], D1[1], "sk", 2) + line(C2[0], C2[1], D2[0], D2[1], "sk", 2) + circle(300, 160, 4, "fa2") + circle(300, 200, 4, "fa1") + line(300, 160, 300, 200, "a1", 1.5, "", "4 3");
  o += text(216, 112, "f2 would pass the end:", "mut s") + text(216, 236, "clamp f2 = 1, redo f1", "mut s");
  o += text(36, 300, "point = start + f x (end - start)", "ink m") + text(36, 318, "s = clamp((b f - c e) / (a e - b^2))", "ink m") + text(36, 334, "t = (b s + f) / e, clamp, redo s", "mut s");
  o += steps("Box2D segment distance", ["d1, d2 directions; r = p1 - p2", "dots: a, e, b, c, f", "zero-length segment:", "  point-to-segment instead", "s from 2 x 2 system, clamp", "  (parallel: s = 0)", "t = closest on 2 to point s", "t outside 0..1: clamp t,", "  recompute s and clamp", "return points, squared dist"]);
  return svg("Closest points between two line segments", "Crossing and clamped segment pairs with capsule outlines, the formulas and the Box2D steps.", o, 352);
} };
