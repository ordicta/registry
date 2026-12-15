import { svg, rect, line, circle, text, title, path, pline, poly } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
type P = [number, number];
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); rows.forEach((t, i) => { o += text(410, 116 + i * 19, t, "mut s"); }); return o; };

// Extinction from three.js Sky.js (MIT) at default uniforms: Rayleigh per channel, Mie total x coefficient x colour,
// optical lengths 8.4 km and 1.25 km times the rational Kasten-Young air-mass fit.
const TR = [5.804542996261093e-6, 1.3562911419845635e-5, 3.0265902468824876e-5], MC = [0.451084, 0.681483, 1.0];
const MIE = 0.434 * (0.2 * 2 * 10e-18) * 4.0790479543861094e14 * 0.005;
export const airMass = (c: number) => 1 / (c + 0.02739 / (1 + c * (18.6 + 26 * c)));
export const fex = (c: number) => TR.map((b, i) => Math.exp(-(b * 8.4e3 + MIE * MC[i] * 1.25e3) * airMass(c)));

D["atmosphere.preetham-analytic-sky"] = { alt: "Left, a curved slice of atmosphere over flat ground with the sun low on the right. Two view rays leave the camera: one straight up, with air mass about 1, and one near the horizon, with air mass about 36, much longer inside the air. Dotted arrows show sunlight scattering towards the camera. Below, bars give the red, green and blue light left after each ray: about 0.95, 0.89 and 0.77 at the zenith and 0.16, 0.01 and 0.00 at the horizon, which is why the horizon turns orange. Right, the steps of the three.js Sky shader.", svg: () => {
  let o = title("Analytic daylight sky", "Closed-form single scattering: extinction along the view ray, in-scatter by phase");
  o += rect(24, 70, 360, 270, "fl", 10);
  const gy = 214, cx = 110;
  o += path("M 36 " + gy + " Q 204 118 372 " + gy, "a1", 1.2, ' stroke-dasharray="4 3"') + text(300, 150, "top of air layer", "mut s");
  o += path("M 36 " + gy + " Q 204 96 372 " + gy + " L 372 " + gy + " Z", "sl", 0, "");
  o += line(36, gy, 372, gy, "sk", 1.5) + text(368, gy + 14, "ground", "mut s", "end");
  o += circle(cx, gy - 4, 5, "fa2") + text(cx, gy + 14, "camera", "mut s", "middle");
  o += line(cx, gy - 8, cx, 128, "a2", 2, "ah2") + text(cx + 6, 126, "zenith: air mass " + airMass(1).toFixed(2), "ink s");
  o += line(cx + 4, gy - 6, 368, gy - 18, "a2", 2, "ah2") + text(240, gy - 24, "horizon: air mass " + airMass(0).toFixed(1), "ink s", "middle");
  o += circle(350, 104, 12, "fa2") + text(350, 86, "sun", "mut s", "middle");
  for (const [x, y] of [[cx, 176], [cx, 150], [200, gy - 10], [290, gy - 14]] as P[]) o += line(x + 34, y - 24, x + 4, y - 3, "sk", 1, "ah", "2 2");
  const bars = (x0: number, label: string, v: number[]) => { let s = text(x0, 252, label, "mut s"); const cls = ["sl2", "sl3", "sl"]; const nm = ["R", "G", "B"]; v.forEach((f, i) => { const y = 262 + i * 22; s += rect(x0, y, 104, 14, "bg", 2) + rect(x0, y, Math.max(1, 104 * f), 14, cls[i], 2) + text(x0 + 110, y + 11, nm[i] + " " + f.toFixed(2), "mut s"); }); return s; };
  o += bars(36, "light left, zenith ray", fex(1)) + bars(210, "light left, horizon ray", fex(0));
  o += steps("three.js Sky shader", ["1 vertex: sun energy, fades", "   past ~92.3 deg from up", "2 Rayleigh ~ 1/lambda^4,", "   blue 5.2x red", "3 Mie = turbidity total x", "   coefficient x colour", "4 pixel: air mass from the", "   view ray's height", "5 Fex = exp(-beta x length)", "6 in-scatter = sun x phase", "   / extinction x (1 - Fex)"]);
  return svg("Analytic daylight sky", "Two view rays through a curved air layer, the zenith ray short and the horizon ray long, with the red, green and blue light left after each, beside the steps of the three.js Sky shader.", o, 352);
} };

// Godot's box projection (scene_forward_lights_inc.glsl, MIT), in 2D: nearest exit plane along the ray, then
// the direction from the capture point to that exit point.
export function boxProject(ext: number[], p: number[], d: number[]) { const l = Math.hypot(...d); const n = d.map((v) => v / l); const t = Math.min(...n.map((v, i) => (v > 0 ? (ext[i] - p[i]) / v : (-ext[i] - p[i]) / v))); return p.map((v, i) => v + n[i] * t); }

D["lighting.box-projected-reflection-probes"] = { alt: "Left, a room seen from above as a box, with the probe capture point in the middle and a shaded point near the right wall. Its reflected ray runs to the upper right until it leaves the box. A dashed arrow from the capture point along the raw ray direction points at the wrong spot on the wall; a solid arrow from the capture point to where the ray actually leaves the box is the corrected lookup. A dashed inner outline marks the blend band near the walls. Right, the steps of Godot's reflection_process.", svg: () => {
  let o = title("Box-projected reflection probe", "Intersect the reflected ray with the room box; look up towards the hit point");
  o += rect(24, 70, 360, 270, "fl", 10);
  const s = 19, cx = 204, cy = 180, E = 5; const X = (u: number) => cx + u * s, Y = (v: number) => cy - v * s;
  o += rect(X(-E), Y(E), 2 * E * s, 2 * E * s, "sl", 2) + rect(X(-E), Y(E), 2 * E * s, 2 * E * s, "sk", 2, ' stroke-width="1.5"');
  o += rect(X(-E + 1), Y(E - 1), 2 * (E - 1) * s, 2 * (E - 1) * s, "ln", 0, ' stroke-dasharray="3 3"') + text(X(-E) + 4, Y(-E) - 4, "blend band (fades to 0 at the wall)", "mut s");
  const p = [3, 2], d = [1, 1]; const hit = boxProject([E, E], p, d); const raw = boxProject([E, E], [0, 0], d);
  o += circle(X(0), Y(0), 5, "fa1") + text(X(0) - 8, Y(0) + 4, "capture", "mut s", "end");
  o += circle(X(p[0]), Y(p[1]), 5, "fa2") + text(X(p[0]) + 10, Y(p[1]) + 16, "shaded point", "mut s");
  o += line(X(p[0]), Y(p[1]), X(hit[0]), Y(hit[1]), "a2", 2, "ah2") + text(X(hit[0]) + 4, Y(hit[1]) + 4, "ray exit", "ink s");
  o += line(X(0), Y(0), X(raw[0]) - 4, Y(raw[1]) + 4, "sk", 1.2, "ah", "4 3") + text(X(raw[0]) - 6, Y(raw[1]) - 6, "raw lookup (wrong)", "mut s", "end");
  o += line(X(0), Y(0), X(hit[0]) - 3, Y(hit[1]) + 2, "a1", 2, "ah1") + text(X(1.6) - 6, Y(1.2) - 2, "corrected", "ink s", "end");
  o += text(36, 300, "t = min over axes of (+/-extent - p) / dir", "mut s");
  o += text(36, 318, "lookup = p + dir x t - capture offset", "mut s");
  o += text(36, 336, "mip = sqrt(roughness) x max mip", "mut s");
  o += steps("Godot reflection_process", ["1 point and ray into probe", "   space; outside box: skip", "2 blend: fade over band at", "   each wall, product, squared", "3 per axis: distance to the", "   max and min planes", "4 keep the plane ahead,", "   take the nearest", "5 dir = hit - capture offset", "6 sample octahedral atlas", "7 add with leftover coverage"]);
  return svg("Box-projected reflection probe", "A top-down room with a probe's capture point, a shaded point near a wall and its reflected ray, comparing the raw cube-map lookup with the box-projected one, beside Godot's steps.", o, 352);
} };

// Godot Input.get_vector (core/input/input.cpp, MIT): radial dead zone, clamp to 1, rescale (d..1) to (0..1).
export const deadzone = (x: number, y: number, dz: number): P => { const l = Math.hypot(x, y); if (l <= dz) return [0, 0]; if (l > 1) return [x / l, y / l]; const k = (l - dz) / (1 - dz) / l; return [x * k, y * k]; };

D["gameplay.stick-dead-zones"] = { alt: "Three square plots of the stick's range, each a unit circle. Left, an axial dead zone: a plus-shaped band along both axes is greyed out, so diagonal input near the axes snaps to the axis. Middle, a radial dead zone without rescaling: a small grey circle in the centre, but output jumps from 0 to 0.2 at its edge. Right, the radial dead zone with rescaling: the same circle, with output rising from 0 at its edge to 1 at the rim. Below, a graph of output length against input length for the plain radial and rescaled cases with a dead zone of 0.2. Right, the steps of Godot's Input.get_vector.", svg: () => {
  let o = title("Radial stick dead zone with rescaling", "Test the vector's length, not each axis; stretch what is left back to 0..1");
  o += rect(24, 70, 360, 270, "fl", 10);
  const R = 46, dz = 0.2; const cs: [number, string][] = [[84, "axial"], [204, "radial"], [324, "radial, rescaled"]];
  cs.forEach(([cx, name], k) => { const cy = 136; o += circle(cx, cy, R, "fl", ' stroke="var(--d-line,#334150)" stroke-width="1.5"');
    if (k === 0) { const h = R * dz, w = Math.sqrt(R * R - h * h); o += rect(cx - w, cy - h, 2 * w, 2 * h, "sl3") + rect(cx - h, cy - w, 2 * h, 2 * w, "sl3"); }
    else o += circle(cx, cy, R * dz, "sl3");
    if (k === 2) for (let i = 1; i <= 4; i++) o += circle(cx, cy, R * (dz + (1 - dz) * i / 4), "a1", ' stroke-width="0.8" stroke-opacity="' + (0.25 + i * 0.15) + '"');
    o += line(cx - R, cy, cx + R, cy, "ln", 0.8) + line(cx, cy - R, cx, cy + R, "ln", 0.8) + text(cx, cy + R + 16, name, "ink s", "middle"); });
  const gx = 60, gy = 210, gw = 200, gh = 100; o += line(gx, gy + gh, gx + gw, gy + gh, "sk", 1) + line(gx, gy + gh, gx, gy, "sk", 1);
  const plain: P[] = [], resc: P[] = []; for (let i = 0; i <= 100; i++) { const l = i / 100; const pl = l <= dz ? 0 : l; plain.push([gx + l * gw, gy + gh - pl * gh]); resc.push([gx + l * gw, gy + gh - Math.hypot(...deadzone(l, 0, dz)) * gh]); }
  o += pline(plain.slice(0, 21), "a3", 2) + pline(plain.slice(21), "a3", 2) + line(gx + dz * gw, gy + gh, gx + dz * gw, gy + gh - dz * gh, "a3", 1, "", "2 2") + pline(resc, "a1", 2);
  o += text(gx + gw / 2, gy + gh + 16, "input length (dead zone 0.2)", "mut s", "middle") + text(gx - 6, gy + 4, "1", "mut s", "end") + text(gx - 6, gy + gh, "0", "mut s", "end");
  o += text(gx + gw + 10, gy + 30, "plain radial:", "ink s") + text(gx + gw + 10, gy + 44, "jumps 0 to 0.2", "mut s") + text(gx + gw + 10, gy + 70, "rescaled:", "ink s") + text(gx + gw + 10, gy + 84, "(len - d) / (1 - d)", "mut s");
  o += steps("Godot Input.get_vector", ["1 x = right - left,", "   y = down - up (raw)", "2 no dead zone given: average", "   of the four actions'", "3 len <= d: return (0, 0)", "4 len > 1: return v / len", "5 else scale v so its length", "   is (len - d) / (1 - d)", "6 direction never changes", "", "get_axis: positive - negative"]);
  return svg("Radial stick dead zone with rescaling", "Axial, radial and rescaled radial dead zones on a stick's unit circle, and a graph of output length against input length, beside the steps of Godot's Input.get_vector.", o, 352);
} };

// Godot proximity fade (scene/resources/material.cpp, MIT): alpha *= 1 - smoothstep(zScene + d, zScene, zFrag).
const sstep = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const proximityFade = (gap: number, d: number) => Math.min(1, Math.max(0, 1 - sstep(d, 0, gap)));

D["rendering.soft-particles-depth-fade"] = { alt: "Left top, a side view of a camera looking at a flat smoke sprite that crosses the ground. Where the sprite enters the ground there is a hard cut line. A band of fade distance d is drawn just above the ground; inside the band the sprite's alpha is reduced. Left bottom, a graph of the alpha multiplier against the gap between the sprite pixel and the scene surface behind it: 0 at a gap of 0, rising along an S-shaped smoothstep to 1 at a gap of d and staying 1 beyond. Right, the steps of Godot's proximity fade.", svg: () => {
  let o = title("Soft particles", "Fade a sprite's alpha as it nears the surface behind it in the depth buffer");
  o += rect(24, 70, 360, 270, "fl", 10);
  const gy = 182; o += line(36, gy, 372, gy, "sk", 1.5) + rect(36, gy, 336, 12, "sl3") + text(40, gy + 24, "opaque ground (in the depth buffer)", "mut s");
  o += circle(56, 120, 6, "fa1") + text(56, 106, "camera", "mut s", "middle");
  o += line(62, 122, 240, 160, "a1", 1, "ah1", "3 3");
  const sx = 250; for (let i = 0; i < 12; i++) { const y0 = 96 + i * 8; const a = proximityFade((gy - (y0 + 4)) / 24, 1); if (y0 + 8 > gy) break; o += rect(sx - 8, y0, 16, 8, "sl2", 0, ' style="fill-opacity:' + (0.15 + 0.6 * a).toFixed(2) + '"'); }
  o += line(sx, 96, sx, gy, "a2", 1.2) + text(sx + 14, 104, "sprite (flat quad)", "ink s");
  o += rect(sx + 24, gy - 24, 56, 24, "ln", 0, ' stroke-dasharray="3 2"') + text(sx + 84, gy - 8, "band d", "mut s");
  o += line(sx - 14, gy, sx + 14, gy, "a2", 2) + text(sx - 18, gy - 12, "hard cut without fade", "mut s", "end");
  const gx = 60, g0 = 300, gw = 260, gh = 70; o += line(gx, g0, gx + gw, g0, "sk", 1) + line(gx, g0, gx, g0 - gh, "sk", 1);
  const pts: P[] = []; for (let i = 0; i <= 80; i++) { const gap = (i / 80) * 2; pts.push([gx + (gap / 2) * gw, g0 - proximityFade(gap, 1) * gh]); } o += pline(pts, "a2", 2);
  o += line(gx + gw / 2, g0, gx + gw / 2, g0 - gh, "ln", 1, "", "3 3") + text(gx + gw / 2, g0 + 14, "gap = d", "mut s", "middle") + text(gx, g0 + 14, "0", "mut s", "middle") + text(gx + gw, g0 + 14, "2d", "mut s", "middle");
  o += text(gx - 6, g0 - gh + 4, "1", "mut s", "end") + text(gx + 8, g0 - gh - 6, "alpha multiplier", "mut s") + text(gx + gw, g0 + 30, "gap between sprite and surface", "mut s", "end");
  o += steps("Godot proximity fade", ["1 read depth texture at the", "   pixel (nearest filter)", "2 NDC from screen uv and", "   depth; inverse projection", "3 divide by w: scene point", "   in view space", "4 alpha *= 1 - smoothstep(", "   zScene + d, zScene, zFrag)", "5 inverted depth test:", "   flip the sign of d", "6 d clamped to >= 0.01"]);
  return svg("Soft particles", "A sprite crossing the ground with a fade band above the surface, and the alpha multiplier as a smoothstep of the gap, beside the steps of Godot's proximity fade.", o, 352);
} };

// kdbush (mourner/kdbush, ISC) build, ported: recursively place the median of each range on alternating axes.
export function kdSort(pts: P[], nodeSize: number) { const a = pts.map((p, i) => ({ p, i })); const splits: { m: number; axis: number; l: number; r: number }[] = [];
  const rec = (l: number, r: number, axis: number) => { if (r - l <= nodeSize) return; const m = (l + r) >> 1; const part = a.slice(l, r + 1).sort((u, v) => u.p[axis] - v.p[axis]); for (let k = 0; k < part.length; k++) a[l + k] = part[k]; splits.push({ m, axis, l, r }); rec(l, m - 1, 1 - axis); rec(m + 1, r, 1 - axis); };
  rec(0, a.length - 1, 0); return { order: a, splits }; }

D["geometry.static-kd-tree"] = { alt: "Left, a square of scattered points split by a vertical line at the median x, then each half split by a horizontal line at its own median y, then again by vertical lines, with small leaf boxes of a few points each. A query rectangle overlaps some of the cells; the cells it overlaps are outlined and the points inside it are highlighted. Below, the same points as one flat array of ids and one of coordinates, with brackets showing that the middle element of each range is the split and the halves to its left and right are the two children. Right, the steps of kdbush.", svg: () => {
  let o = title("Static k-d tree in flat arrays", "Median splits on alternating axes, stored by position in two arrays");
  o += rect(24, 70, 360, 270, "fl", 10);
  let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const pts: P[] = Array.from({ length: 36 }, () => [rnd(), rnd()] as P); const { order, splits } = kdSort(pts, 4);
  const x0 = 40, y0 = 84, S = 170; const X = (u: number) => x0 + u * S, Y = (v: number) => y0 + v * S;
  o += rect(x0, y0, S, S, "bg", 2) + rect(x0, y0, S, S, "ln", 2);
  const q = [0.55, 0.2, 0.9, 0.55];
  const draw = (l: number, r: number, axis: number, bx: number[]) => { const sp = splits.find((s) => s.l === l && s.r === r); if (!sp) return; const p = order[sp.m].p; const depth = Math.round(Math.log2(36 / (r - l + 1)));
    const cls = depth === 0 ? "a2" : "a1"; const w = depth === 0 ? 1.8 : 1.1;
    if (axis === 0) { o += line(X(p[0]), Y(bx[1]), X(p[0]), Y(bx[3]), cls, w); draw(l, sp.m - 1, 1, [bx[0], bx[1], p[0], bx[3]]); draw(sp.m + 1, r, 1, [p[0], bx[1], bx[2], bx[3]]); }
    else { o += line(X(bx[0]), Y(p[1]), X(bx[2]), Y(p[1]), cls, w); draw(l, sp.m - 1, 0, [bx[0], bx[1], bx[2], p[1]]); draw(sp.m + 1, r, 0, [bx[0], p[1], bx[2], bx[3]]); } };
  draw(0, 35, 0, [0, 0, 1, 1]);
  o += rect(X(q[0]), Y(q[1]), (q[2] - q[0]) * S, (q[3] - q[1]) * S, "sl2", 0) + rect(X(q[0]), Y(q[1]), (q[2] - q[0]) * S, (q[3] - q[1]) * S, "a2", 0, ' stroke-width="1.5" stroke-dasharray="4 2"');
  for (const { p } of order) { const inside = p[0] >= q[0] && p[0] <= q[2] && p[1] >= q[1] && p[1] <= q[3]; o += circle(X(p[0]), Y(p[1]), inside ? 3.6 : 2.6, inside ? "fa2" : "fa1"); }
  o += text(x0 + S + 12, y0 + 14, "orange line: first", "mut s") + text(x0 + S + 12, y0 + 28, "split (median x)", "mut s") + text(x0 + S + 12, y0 + 50, "blue: deeper splits,", "mut s") + text(x0 + S + 12, y0 + 64, "y then x then y", "mut s") + text(x0 + S + 12, y0 + 86, "dashed: query box;", "mut s") + text(x0 + S + 12, y0 + 100, "only cells it touches", "mut s") + text(x0 + S + 12, y0 + 114, "are visited", "mut s") + text(x0 + S + 12, y0 + 136, "leaf: up to 5 points", "mut s") + text(x0 + S + 12, y0 + 150, "(node size 4), scanned", "mut s");
  const ids = [0, 2, 1, 3, 4]; const cx0 = 40, cy = 284, cw = 42; ids.forEach((id, k) => { o += rect(cx0 + k * cw, cy, cw - 4, 22, k === 2 ? "sl2" : "sl", 3) + text(cx0 + k * cw + (cw - 4) / 2, cy + 15, "id " + id, "ink s", "middle"); });
  o += path("M " + (cx0) + " " + (cy + 28) + " q 0 6 6 6 h " + (2 * cw - 16) + " q 6 0 6 -6", "a1", 1.2) + path("M " + (cx0 + 3 * cw) + " " + (cy + 28) + " q 0 6 6 6 h " + (2 * cw - 16) + " q 6 0 6 -6", "a1", 1.2);
  o += text(cx0 + 2 * cw + (cw - 4) / 2, cy - 6, "median x", "mut s", "middle") + text(cx0 + cw - 2, cy + 48, "left child", "mut s", "middle") + text(cx0 + 4 * cw - 2, cy + 48, "right child", "mut s", "middle") + text(cx0 + 5 * cw + 4, cy + 8, "5 points,", "mut s") + text(cx0 + 5 * cw + 4, cy + 22, "node size 2", "mut s");
  o += steps("kdbush", ["1 one buffer: header, ids,", "   interleaved x,y coords", "2 add(x, y): id = position", "3 finish: Floyd-Rivest select", "   the median to the middle", "4 recurse on both halves,", "   switching axis; stop at", "   node size (default 64)", "5 query: stack of (l, r, axis)", "6 leaf: scan; else test the", "   middle, push reachable halves"]);
  return svg("Static k-d tree in flat arrays", "Scattered points split at medians on alternating axes with a query box and the cells it touches, and a five-point id array showing the implicit tree, beside the steps of kdbush.", o, 352);
} };
