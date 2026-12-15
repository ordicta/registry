import { svg, rect, line, circle, text, title, pline, poly } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
type P = [number, number];
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); const dy = Math.min(19, 222 / rows.length); rows.forEach((t, i) => { o += text(410, 116 + i * dy, t, "mut s"); }); return o; };

// Jolt Quat::GetSwingTwist (MIT): twist about x = normalise(x, 0, 0, w); swing = q * conj(twist), which has no x part.
export type Q = [number, number, number, number];
export const qmul = (a: Q, b: Q): Q => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qaxis = (ax: [number, number, number], rad: number): Q => { const s = Math.sin(rad / 2); return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(rad / 2)]; };
export function swingTwist(q: Q): { swing: Q; twist: Q } { const [x, y, z, w] = q; const s = Math.sqrt(w * w + x * x);
  if (s !== 0) return { twist: [x / s, 0, 0, w / s], swing: [0, (w * y - x * z) / s, (w * z + x * y) / s, s] }; return { twist: [0, 0, 0, 1], swing: q }; }
export const qrot = (q: Q, v: [number, number, number]): [number, number, number] => { const p = qmul(qmul(q, [v[0], v[1], v[2], 0]), [-q[0], -q[1], -q[2], q[3]]); return [p[0], p[1], p[2]]; };

D["animation.swing-twist-decomposition"] = { alt: "Left, a bone drawn as a long arrow along the x axis from a shoulder joint, shown twice. In the first view the full rotation tips the bone up and to the side and also rolls it, marked by a small fin on the bone. Below, the same rotation split into two parts: twist, a roll of the fin around the bone's own axis by 60 degrees, and swing, which tips the bone's axis by 40 degrees without any roll. A dashed cone around the rest axis marks a swing limit, and a note shows the 60 degree twist clamped to a 30 degree limit. Right, the steps of Jolt's GetSwingTwist and ClampSwingTwist.", svg: () => {
  let o = title("Swing-twist decomposition", "Split a joint rotation into a roll about the bone and a tilt of the bone");
  o += rect(24, 70, 360, 270, "fl", 10);
  const q = qmul(qaxis([0, 1, 0], (40 * Math.PI) / 180), qaxis([1, 0, 0], (60 * Math.PI) / 180)); const { swing, twist } = swingTwist(q);
  const pr = (v: [number, number, number], cx: number, cy: number, s: number): P => [cx + (v[0] - v[2] * 0.55) * s, cy - (v[1] - v[2] * 0.3) * s];
  const bone = (r: Q, cx: number, cy: number, s: number, cls: string) => { const tip = pr(qrot(r, [1, 0, 0]), cx, cy, s); const fin = qrot(r, [0, 0.28, 0]); const mid = qrot(r, [0.55, 0, 0]); const fp = pr([mid[0] + fin[0], mid[1] + fin[1], mid[2] + fin[2]], cx, cy, s), mp = pr(mid, cx, cy, s);
    return line(cx, cy, tip[0], tip[1], cls, 3, "ah") + line(mp[0], mp[1], fp[0], fp[1], "a2", 2.4) + circle(cx, cy, 4, "fa1"); };
  const ax = (cx: number, cy: number, s: number) => { const e = pr([1.15, 0, 0], cx, cy, s); return line(cx, cy, e[0], e[1], "ln", 1, "", "3 3"); };
  o += text(36, 92, "full rotation q (fin = roll)", "mut s") + ax(60, 160, 80) + bone([0, 0, 0, 1], 60, 160, 80, "ln") + bone(q, 60, 160, 80, "sk");
  o += text(36, 214, "twist: roll about x only", "mut s") + ax(60, 280, 70) + bone(twist, 60, 280, 70, "a1");
  o += text(214, 214, "swing: tilt, no roll", "mut s") + ax(226, 280, 70) + bone(swing, 226, 280, 70, "a3");
  // swing cone (side view) and twist limit arc
  o += pline([[226, 280], [226 + 80, 280 - 34], [226 + 80, 280 + 34], [226, 280]], "ln", 1, "", "4 3");
  o += text(214, 330, "dashed: swing cone limit", "mut s");
  const twDeg = (2 * Math.atan2(twist[0], twist[3]) * 180) / Math.PI; o += text(36, 330, "twist " + twDeg.toFixed(0) + " deg -> clamped to 30", "a2 s");
  o += text(214, 92, "q = swing x twist", "ink s") + text(214, 110, "s = sqrt(w^2 + x^2)", "ink s") + text(214, 128, "twist = (x/s, 0, 0, w/s)", "ink s") + text(214, 146, "swing = (0, (wy - xz)/s,", "ink s") + text(214, 164, "        (wz + xy)/s, s)", "ink s") + text(214, 182, "here: twist 60, swing 40 deg", "mut s");
  o += steps("Jolt swing-twist", ["1 express q in joint space,", "   twist axis = x", "2 s = sqrt(w^2 + x^2)", "3 s = 0: 180 deg about y/z,", "   twist = identity", "4 twist = (x, 0, 0, w) / s", "5 swing = q x conj(twist)", "6 force w > 0 on both", "7 clamp twist: sin(half angle)", "8 clamp swing: ellipse (cone)", "   or pyramid half angles", "9 limit constraints use the", "   clamped-to-current axis"]);
  return svg("Swing-twist decomposition", "A bone rotation split into a twist about the bone's own axis and a swing that tilts the axis, with a swing cone and a twist limit, beside the steps of Jolt's swing-twist code.", o, 352);
} };

// Box2D v3 (MIT) speculative contact: if separation s > 0, velocity bias = s / h, so the solver only removes approach speed beyond s / h.
export function specImpulse(vn: number, s: number, h: number) { const bias = s > 0 ? s / h : 0; return Math.max(-(vn + bias), 0); }

D["physics.speculative-contacts"] = { alt: "Left top, a ball above the ground with a 1.5 cm gap, inside the 2 cm speculative band drawn as a shaded strip above the ground. Its velocity arrow points down at 10 metres per second. A contact point already exists across the gap. Below, a number line of approach speed: the gap divided by the sub-step (1.5 cm x 240 = 3.6 m/s) is marked as the allowed speed; the solver removes only the 6.4 m/s beyond it, so the ball closes the gap exactly in one sub-step. A second ball 3 cm away, outside the band, has no contact point. Right, the steps Box2D follows.", svg: () => {
  let o = title("Speculative contacts", "Create the contact before the shapes touch and let the gap set the allowed approach speed");
  o += rect(24, 70, 360, 270, "fl", 10);
  const gy = 196; o += rect(36, gy - 40, 336, 40, "sl", 0) + line(36, gy, 372, gy, "sk", 2) + text(40, gy + 16, "ground", "mut s") + text(300, gy - 46, "2 cm band", "a1 s");
  o += circle(110, gy - 30 - 22, 22, "fa3") + line(110, gy - 30, 110, gy, "a2", 1.6, "", "3 2") + circle(110, gy, 3, "fa2") + line(140, gy - 52, 140, gy - 6, "sk", 1.8, "ah") + text(148, gy - 30, "10 m/s", "ink s") + text(60, gy - 84, "gap 1.5 cm: contact point", "ink s");
  o += circle(260, gy - 60 - 22, 22, "sl3") + text(220, gy - 110, "gap 3 cm: no contact", "mut s") + text(220, gy - 96, "(left to time of impact)", "mut s");
  const nx = (v: number) => 48 + v * 31; const ly = 262; o += line(nx(0), ly, nx(10.5), ly, "ln", 1.5) + text(36, 232, "approach speed this sub-step (m/s), h = 1/240 s", "mut s");
  for (let v = 0; v <= 10; v += 2) o += line(nx(v), ly - 4, nx(v), ly + 4, "ln", 1) + text(nx(v), ly + 18, String(v), "mut s", "middle");
  const allowed = 0.015 * 240; o += rect(nx(0), ly - 8, nx(allowed) - nx(0), 16, "sl", 0) + rect(nx(allowed), ly - 8, nx(10) - nx(allowed), 16, "sl2", 0);
  o += text(nx(allowed / 2), ly - 14, "kept: s / h = 3.6", "a1 s", "middle") + text(nx(7), ly - 14, "removed: " + specImpulse(-10, 0.015, 1 / 240).toFixed(1), "a2 s", "middle");
  o += text(36, 306, "impulse = max(-m (vn + s / h), -accumulated)", "ink s") + text(36, 324, "overlap (s < 0): soft push, capped by contact speed", "mut s");
  o += steps("Box2D speculative contact", ["1 fat AABB grows by 2 cm", "   (4 x linear slop 0.5 cm)", "2 manifold keeps points with", "   separation < 2 cm", "3 each sub-step: s = base", "   separation + motion . n", "4 s > 0: bias = s / h,", "   full mass, no softness", "5 s <= 0: soft overlap push", "6 relax pass: bias only s > 0", "7 never pull: impulse sum >= 0", "8 fast bodies: time of impact"]);
  return svg("Speculative contacts", "A ball inside the speculative band above the ground with a contact across the gap, and a number line showing the approach speed kept and removed, beside the steps of Box2D's speculative contacts.", o, 352);
} };

// Box2D v3 (MIT) constraint graph colouring: first colour whose body bitset holds neither dynamic body; static contacts fill from the top colour down.
export function graphColour(contacts: [number, number][], isStatic: (b: number) => boolean, count = 24) { const dyn = count - 4, ovf = count - 1; const sets: Set<number>[] = Array.from({ length: ovf }, () => new Set());
  return contacts.map(([a, b]) => { let c = ovf; const sa = isStatic(a), sb = isStatic(b);
    if (!sa && !sb) { for (let i = 0; i < dyn; i++) { if (sets[i].has(a) || sets[i].has(b)) continue; sets[i].add(a); sets[i].add(b); c = i; break; } }
    else { const d = sa ? b : a; for (let i = ovf - 1; i >= 1; i--) { if (sets[i].has(d)) continue; sets[i].add(d); c = i; break; } }
    return c; }); }

D["physics.constraint-graph-colouring"] = { alt: "Left, a small pyramid of six boxes on static ground: three on the bottom row, two above, one on top. Each contact between two boxes, or between a box and the ground, is drawn as a short coloured bar. Within any one colour, no box touches two bars. Box-ground contacts take colours from 22 down, box-box contacts from 0 up. A legend counts the contacts per colour. Right, the steps of Box2D's constraint graph: one body bitset per colour, the first free colour wins, an overflow colour for the rest, and the solver runs colour by colour with all contacts of a colour in parallel.", svg: () => {
  let o = title("Constraint graph colouring", "Group contacts so no body appears twice in a group, then solve each group in parallel");
  o += rect(24, 70, 360, 270, "fl", 10);
  const bw = 62, bh = 40, gy = 290; const boxes: P[] = [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1], [1, 2]]; const X = (b: P) => 80 + b[0] * (bw + 4), Y = (b: P) => gy - (b[1] + 1) * bh;
  o += line(40, gy, 368, gy, "sk", 2) + text(44, gy + 16, "static ground (body 0)", "mut s");
  boxes.forEach((b, i) => { o += rect(X(b), Y(b), bw, bh, "fl", 3) + rect(X(b), Y(b), bw, bh, "ln", 3, ' stroke-width="1.2"') + text(X(b) + bw / 2, Y(b) + bh / 2 + 4, String(i + 1), "ink s", "middle"); });
  const pairs: [number, number][] = [[1, 0], [2, 0], [3, 0], [1, 2], [2, 3], [4, 1], [4, 2], [5, 2], [5, 3], [4, 5], [6, 4], [6, 5]]; const col = graphColour(pairs, (b) => b === 0);
  const palette = ["a1", "a2", "a3", "sk"]; const used = [...new Set(col)].sort((a, b) => a - b); const cls = (c: number) => palette[used.indexOf(c) % palette.length];
  pairs.forEach(([a, b], k) => { const A = boxes[a - 1]; let x: number, y: number, vert = false;
    if (b === 0) { x = X(A) + bw / 2; y = gy; } else { const B = boxes[b - 1]; if (A[1] === B[1]) { x = (X(A) + X(B) + bw) / 2; y = Y(A) + bh / 2; vert = true; } else { const lo = A[1] < B[1] ? A : B, hi = A[1] < B[1] ? B : A; x = (X(lo) + X(hi)) / 2 + bw / 2; y = Y(lo); } }
    o += vert ? line(x, y - 9, x, y + 9, cls(col[k]), 4) : line(x - 11, y, x + 11, y, cls(col[k]), 4); });
  used.forEach((c, i) => { const n = col.filter((v) => v === c).length; o += line(232, 96 + i * 18, 252, 96 + i * 18, palette[i % palette.length], 4) + text(258, 100 + i * 18, "colour " + c + ": " + n, "ink s"); });
  o += text(40, 92, "bars = contacts", "mut s") + text(40, 110, "box-box: 0, 1, 2 ...", "mut s") + text(40, 128, "box-ground: 22, 21 ...", "mut s");
  o += steps("Box2D constraint graph", ["1 24 colours, last = overflow", "2 one body bitset per colour", "3 dyn-dyn: colours 0..19, first", "   with neither body bit set", "4 dyn-static: from 22 down,", "   only the dynamic bit counts", "5 set the bits, store colour", "6 none free: overflow, solved", "   single-threaded", "7 remove: clear the two bits", "8 solve colour by colour, all", "   contacts of one colour in", "   parallel / SIMD lanes"]);
  return svg("Constraint graph colouring", "A pyramid of boxes whose contacts are coloured so no box touches two contacts of one colour, beside the steps of Box2D's constraint graph colouring.", o, 352);
} };

// three.js Reflector (MIT), after Lengyel 2005: replace the projection's third row with the clip plane scaled by 2 / dot(plane, q).
export function obliqueRow(e: number[], clip: [number, number, number, number]) { const q = [(Math.sign(clip[0]) + e[8]) / e[0], (Math.sign(clip[1]) + e[9]) / e[5], -1, (1 + e[10]) / e[14]]; const d = clip[0] * q[0] + clip[1] * q[1] + clip[2] * q[2] + clip[3] * q[3]; const c = clip.map((v) => (v * 2) / d); return { q, d, row: [c[0], c[1], c[2] + 1, c[3]] }; }

D["rendering.planar-reflections-oblique-clipping"] = { alt: "Left, a side view of a scene with a horizontal mirror line. The main camera is above the mirror looking down at it; the reflection camera is its mirror image below the line. The reflection camera's view frustum is drawn with its near plane tilted to lie exactly along the mirror, so a rock that sticks down through the mirror is cut off at the mirror line and only the part above it is rendered. A dashed line shows the ordinary near plane, which would have let the part below the mirror leak into the reflection. Right, the steps of three.js Reflector.", svg: () => {
  let o = title("Planar reflections with an oblique near plane", "Render from the mirrored camera and use the mirror itself as the near clip plane");
  o += rect(24, 70, 360, 270, "fl", 10);
  const my = 200; o += line(36, my, 372, my, "a1", 3) + text(300, my - 8, "mirror", "a1 s");
  const cam: P = [96, 120], rcam: P = [96, 2 * my - 120]; o += circle(cam[0], cam[1], 6, "fa2") + text(cam[0] - 12, cam[1] - 12, "camera", "ink s") + circle(rcam[0], rcam[1], 6, "fa3") + text(rcam[0] - 12, rcam[1] + 22, "reflection camera", "ink s");
  o += line(cam[0], cam[1], 230, my, "a2", 1.2, "", "4 3") + line(230, my, 340, 110, "a2", 1.2, "ah", "4 3") + line(rcam[0], rcam[1], 230, my, "a3", 1.2, "", "2 3");
  // reflection frustum (looking up-right through the mirror)
  const fr: P[] = [[rcam[0], rcam[1]], [372, 96], [372, 176], [rcam[0], rcam[1]]]; o += pline(fr, "a3", 1.2);
  const nearOrd: P[] = [[150, 230], [168, 258]]; o += line(nearOrd[0][0], nearOrd[0][1], nearOrd[1][0], nearOrd[1][1], "ln", 1.4, "", "3 3") + text(56, 236, "usual near plane", "mut s");
  // rock straddling the mirror
  o += poly([[262, 168], [300, 160], [320, 214], [292, 236], [258, 224]], "sl2", 1.2) + text(232, 252, "rock below the mirror", "mut s") + text(232, 266, "is clipped away", "mut s");
  o += line(250, my, 330, my, "a2", 2.4) + text(40, 92, "keep only what is in front of the mirror", "mut s");
  o += text(36, 320, "row 3 = plane x 2 / dot(plane, q) + (0,0,1,0)", "ink s") + text(36, 334, "q = far corner opposite the plane; far plane tilts", "mut s");
  o += steps("three.js Reflector", ["1 skip if the mirror faces away", "2 reflect camera position and", "   look-at target in the plane", "3 copy projection, mirror the", "   view offset (e[8], e[12])", "4 texture matrix: bias x proj", "   x view x mirror world", "5 plane into reflection view", "6 q from the projection", "7 replace the third row with", "   the scaled plane", "8 hide mirror, render to target", "9 mirror samples projectively"]);
  return svg("Planar reflections with an oblique near plane", "A side view of a mirror, the camera and its reflection, and the reflection camera's frustum whose near plane lies on the mirror, beside the steps of three.js Reflector.", o, 352);
} };

// Godot LightmapGI (MIT): find the probe tetrahedron through a BSP tree, weight its four probes' SH by clamped barycentric coordinates.
export function bary2(a: P, b: P, c: P, p: P): [number, number, number] { const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); const u = ((b[1] - c[1]) * (p[0] - c[0]) + (c[0] - b[0]) * (p[1] - c[1])) / d; const v = ((c[1] - a[1]) * (p[0] - c[0]) + (a[0] - c[0]) * (p[1] - c[1])) / d; return [u, v, 1 - u - v]; }

D["lighting.tetrahedral-probe-interpolation"] = { alt: "Left, a top-down view in 2D of light probes scattered around a room, some lit warm by a window and some dark, joined into triangles by a Delaunay triangulation (standing in for tetrahedra in 3D). A moving object sits inside one triangle; lines run from it to the triangle's three corner probes, labelled with barycentric weights that add up to 1, and the light at the object is the weighted mix of the three probes. Two dashed splitting lines show the BSP tree that finds the triangle in a few plane tests. Right, the steps of Godot's LightmapGI probe capture.", svg: () => {
  let o = title("Tetrahedral light probe interpolation", "Find the probe cell around an object and blend its corner probes by barycentric weight");
  o += rect(24, 70, 360, 270, "fl", 10);
  const pts: P[] = [[60, 110], [170, 96], [300, 112], [352, 190], [300, 300], [180, 316], [60, 300], [110, 200], [230, 190]]; const lit = [0.9, 0.8, 0.3, 0.2, 0.1, 0.2, 0.4, 0.7, 0.45];
  const tris: [number, number, number][] = [[0, 1, 7], [1, 8, 7], [1, 2, 8], [2, 3, 8], [3, 4, 8], [4, 5, 8], [5, 7, 8], [5, 6, 7], [6, 0, 7]];
  for (const t of tris) o += poly([pts[t[0]], pts[t[1]], pts[t[2]]], "ln", 1);
  o += line(200, 80, 200, 318, "a3", 1.2, "", "5 4") + line(36, 205, 200, 205, "a3", 1.2, "", "5 4") + text(206, 90, "BSP split", "a3 s");
  pts.forEach((p, i) => { o += circle(p[0], p[1], 6, lit[i] > 0.6 ? "fa2" : lit[i] > 0.35 ? "sl2" : "fa1"); });
  const obj: P = [175, 160]; const w = bary2(pts[1], pts[8], pts[7], obj); const val = w[0] * lit[1] + w[1] * lit[8] + w[2] * lit[7];
  [[1, w[0]], [8, w[1]], [7, w[2]]].forEach(([k, wt]) => { const p = pts[k as number]; o += line(obj[0], obj[1], p[0], p[1], "a2", 1.4) + text((obj[0] + p[0]) / 2 + 4, (obj[1] + p[1]) / 2 - 4, (wt as number).toFixed(2), "ink s"); });
  o += rect(obj[0] - 9, obj[1] - 9, 18, 18, "sl2", 3) + rect(obj[0] - 9, obj[1] - 9, 18, 18, "sk", 3);
  o += text(36, 334, "weights sum to 1; light here = " + val.toFixed(2) + " (orange = bright probe)", "mut s");
  o += steps("Godot LightmapGI capture", ["1 bake SH (9 coefficients) at", "   each probe, indirect only", "2 Delaunay-tetrahedralise", "   the probe points", "3 BSP: pick face planes that", "   split cells evenly, cut few", "4 runtime: object centre into", "   lightmap space", "5 walk BSP to one tetrahedron", "   (or an empty leaf: no light)", "6 barycentric weights, each", "   clamped to 0..1, mix SH", "7 ease towards the new SH"]);
  return svg("Tetrahedral light probe interpolation", "Light probes joined into cells, a moving object inside one cell weighted towards its corner probes, and BSP splitting lines, beside the steps of Godot's lightmap probe capture.", o, 352);
} };
