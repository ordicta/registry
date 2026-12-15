import { svg, rect, line, circle, text, title, pline, poly, rng } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); const dy = Math.min(19, 222 / rows.length); rows.forEach((t, i) => { o += text(410, 116 + i * dy, t, "mut s"); }); return o; };

// BSP rooms and corridors (libtcod bsp_c.c and the BSP sample in samples_c.c, BSD-3-Clause).
type N = { x: number; y: number; w: number; h: number; hz?: boolean; l?: N; r?: N };
function bspSplit(n: N, ri: (a: number, b: number) => number, nb: number, m: number) {
  if (nb === 0 || (n.w < 2 * m && n.h < 2 * m)) return; let hz: boolean;
  if (n.h < 2 * m || n.w > n.h * 1.5) hz = false; else if (n.w < 2 * m || n.h > n.w * 1.5) hz = true; else hz = ri(0, 1) === 0;
  const p = hz ? ri(n.y + m, n.y + n.h - m) : ri(n.x + m, n.x + n.w - m); n.hz = hz;
  n.l = hz ? { x: n.x, y: n.y, w: n.w, h: p - n.y } : { x: n.x, y: n.y, w: p - n.x, h: n.h };
  n.r = hz ? { x: n.x, y: p, w: n.w, h: n.y + n.h - p } : { x: p, y: n.y, w: n.x + n.w - p, h: n.h };
  bspSplit(n.l, ri, nb - 1, m); bspSplit(n.r, ri, nb - 1, m);
}
D["procedural.bsp-room-partition"] = { alt: "Left top, a 46 by 20 cell map cut by dashed lines into rectangles; each cut is vertical or horizontal and splits one rectangle in two, until the pieces are too small to split. Each final rectangle holds a room, one cell in from its top and left edges. Corridors join each pair of sibling rooms, straight where they overlap and Z-shaped where they do not. Left bottom, the matching binary tree, with the whole map at the root and the rooms as leaves. Right, the steps libtcod's split and its sample's dig pass follow.", svg: () => {
  let o = title("BSP rooms and corridors", "Cut the map in two again and again, put a room in every leaf, then join siblings");
  o += rect(24, 70, 360, 270, "fl", 10);
  let s = 5; const r = rng(s); const ri = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  const root: N = { x: 0, y: 0, w: 46, h: 20 }; bspSplit(root, ri, 4, 5); void s;
  const cs = 7.4, ox = 34, oy = 82;
  o += rect(ox, oy, 46 * cs, 20 * cs, "ln", 2, ' stroke-width="1"');
  const leaves: N[] = []; const walk = (n: N, d: number) => { if (n.l && n.r) { if (n.hz) o += line(ox + n.x * cs, oy + n.l.y * cs + n.l.h * cs, ox + (n.x + n.w) * cs, oy + n.l.y * cs + n.l.h * cs, "a2", 1, "", "4 3"); else o += line(ox + (n.l.x + n.l.w) * cs, oy + n.y * cs, ox + (n.l.x + n.l.w) * cs, oy + (n.y + n.h) * cs, "a2", 1, "", "4 3"); walk(n.l, d + 1); walk(n.r, d + 1); } else leaves.push(n); };
  walk(root, 0);
  for (const n of leaves) { const x0 = n.x + 1, y0 = n.y + 1, x1 = Math.min(n.x + n.w - 1, 45) - 1, y1 = Math.min(n.y + n.h - 1, 19) - 1; o += rect(ox + x0 * cs, oy + y0 * cs, (x1 - x0 + 1) * cs, (y1 - y0 + 1) * cs, "sl", 1); }
  const corr = (n: N) => { if (!n.l || !n.r) return; corr(n.l); corr(n.r); const a = n.l, b = n.r; const ax = ox + (a.x + a.w / 2) * cs, ay = oy + (a.y + a.h / 2) * cs, bx = ox + (b.x + b.w / 2) * cs, by = oy + (b.y + b.h / 2) * cs; o += pline(n.hz ? [[ax, ay], [ax, (ay + by) / 2], [bx, (ay + by) / 2], [bx, by]] : [[ax, ay], [(ax + bx) / 2, ay], [(ax + bx) / 2, by], [bx, by]], "a1", 1.4); };
  corr(root);
  o += text(34, 244, "dashed: cuts; filled: rooms; blue: corridors", "mut s");
  // tree
  const tx0 = 40, tw = 330, ty = 262; let leafI = 0; const nl = leaves.length; const pos = new Map<N, [number, number]>();
  const place = (n: N, d: number): number => { if (!n.l || !n.r) { const x = tx0 + (leafI++ + 0.5) * (tw / nl); pos.set(n, [x, ty + d * 16]); return x; } const xa = place(n.l, d + 1), xb = place(n.r, d + 1); const x = (xa + xb) / 2; pos.set(n, [x, ty + d * 16]); return x; };
  place(root, 0);
  for (const [n, [x, y]] of pos) { if (n.l && n.r) for (const c of [n.l, n.r]) { const [cx, cy] = pos.get(c)!; o += line(x, y, cx, cy, "ln", 1); } }
  for (const [n, [x, y]] of pos) o += circle(x, y, n.l ? 3.2 : 3.6, n.l ? "fa2" : "fa1");
  o += steps("libtcod split, then dig", ["stop at depth 0 or when both", "  sides are under 2 x min size", "too wide or too short? cut x", "too tall or too narrow? cut y", "else pick x or y at random", "cut at random, keeping min", "  size on both sides; recurse", "leaves: dig a room inside", "  (1-cell wall top and left)", "bottom-up, each parent:", "  grow to cover both children", "  overlap? straight corridor", "  no overlap? Z-shaped one"]);
  return svg("BSP rooms and corridors", "A map split recursively into rectangles, a room in each leaf, corridors between siblings, the matching binary tree, and libtcod's steps.", o, 352);
} };

// Halton points (pbrt-v4 lowdiscrepancy.h and samplers.h, Apache-2.0).
const radInv = (b: number, a: number) => { let inv = 1 / b, m = 1, rev = 0; while (a) { const nx = Math.floor(a / b); rev = rev * b + (a - nx * b); m *= inv; a = nx; } return rev * m; };
D["procedural.halton-low-discrepancy"] = { alt: "Left, two squares with 64 points each. In the first the points are random: some clump together and some patches are empty. In the second the points are the first 64 Halton points in bases 2 and 3: they spread evenly, with no clumps and no big gaps. Below, a worked example of the radical inverse: the index 6 is written in base 2 as 110, its digits are mirrored after the point to give 0.011 in base 2, which is 0.375. Right, the steps pbrt follows to make a Halton coordinate.", svg: () => {
  let o = title("Halton low-discrepancy points", "Mirror an index's digits after the point, one prime base per dimension");
  o += rect(24, 70, 360, 270, "fl", 10);
  const S = 150, y0 = 84; const r = rng(9);
  const box = (x0: number, lab: string, pts: [number, number][], cls: string) => { let s = rect(x0, y0, S, S, "ln", 2, ' stroke-width="1"'); for (let i = 1; i < 4; i++) { s += line(x0 + (i * S) / 4, y0, x0 + (i * S) / 4, y0 + S, "ln", 0.6); s += line(x0, y0 + (i * S) / 4, x0 + S, y0 + (i * S) / 4, "ln", 0.6); } for (const [u, v] of pts) s += circle(x0 + u * S, y0 + (1 - v) * S, 2.4, cls); return s + text(x0 + S / 2, y0 + S + 16, lab, "mut s", "middle"); };
  const R: [number, number][] = [], Hp: [number, number][] = []; for (let i = 1; i <= 64; i++) { R.push([r(), r()]); Hp.push([radInv(2, i), radInv(3, i)]); }
  o += box(36, "64 random points", R, "fa2") + box(222, "64 Halton points (2, 3)", Hp, "fa1");
  o += text(36, 274, "index 6 in base 2:  110", "ink m") + text(36, 292, "mirror after the point:  0.011", "ink m") + text(36, 310, "= 0/2 + 1/4 + 1/8 = 0.375", "a1 m");
  o += text(250, 274, "base 3, index 6:", "mut s") + text(250, 290, "20 -> 0.02 = 2/9", "mut s") + text(250, 306, "dimension d uses", "mut s") + text(250, 322, "the d-th prime", "mut s");
  o += steps("pbrt RadicalInverse", ["base = the prime for this", "  dimension (2, 3, 5, 7, ...)", "reversed = 0, scale = 1", "while the index is not 0:", "  digit = index mod base", "  reversed = reversed x base", "    + digit", "  scale = scale / base", "  index = index / base", "value = reversed x scale,", "  capped just below 1", "scrambled: permute each digit", "  with a seeded table first"]);
  return svg("Halton low-discrepancy points", "Random points beside Halton points in bases 2 and 3, a worked radical inverse, and pbrt's steps.", o, 352);
} };

// Matcap (three.js meshmatcap.glsl.js, MIT).
D["rendering.matcap-shading"] = { alt: "Left, a round matcap picture: a shaded ball with a bright highlight at the upper left, with u running left to right and v bottom to top. Arrows link three points on an object to three spots on the ball: a surface facing the viewer reads the centre, one facing right reads the right edge, and one facing up reads the top edge. Below, the lookup formula, and a note that three.js builds its two lookup axes from the view ray to each point, so off-centre faces looking back still read the centre. Right, the three.js shader steps.", svg: () => {
  let o = title("Matcap shading", "Look up a painted ball by the surface's view-space normal");
  o += rect(24, 70, 360, 270, "fl", 10);
  const cx = 110, cy = 170, R = 70;
  for (let i = 7; i >= 0; i--) { const k = i / 7; o += circle(cx - 20 * (1 - k), cy - 20 * (1 - k), R * k + 2, i % 2 ? "sl" : "sl3"); }
  o += circle(cx, cy, R, "ln", ' fill="none" stroke-width="1.5"') + circle(cx - 30, cy - 30, 9, "fa2");
  o += line(cx - R - 6, cy + R + 10, cx + R + 6, cy + R + 10, "sk", 1, "ah") + text(cx + R + 8, cy + R + 14, "u", "ink s");
  o += line(cx - R - 12, cy + R + 4, cx - R - 12, cy - R - 6, "sk", 1, "ah") + text(cx - R - 16, cy - R - 10, "v", "ink s");
  // object
  const ox = 290, oy = 165; o += circle(ox, oy, 46, "fl", ' stroke="var(--d-line,#334150)" stroke-width="1.5"');
  const pts: [number, number, number, number, string][] = [[ox, oy, cx, cy, "facing you: centre"], [ox + 46, oy, cx + R * 0.99, cy, "facing right: right edge"], [ox, oy - 46, cx, cy - R * 0.99, "facing up: top edge"]];
  pts.forEach(([x, y, tx, ty, lab], i) => { o += circle(x, y, 4, "fa1") + line(x, y, tx + 6, ty, "a1", 1, "ah1", "3 3") + circle(tx, ty, 3.5, "fa1") + text(232, 228 + i * 14, lab, "mut s"); });
  o += text(36, 274, "uv = (dot(x, n), dot(y, n)) x 0.495 + 0.5", "ink m");
  o += text(36, 294, "x, y: axes at right angles to the view ray", "mut s") + text(36, 310, "so off-centre faces looking back still read the centre", "mut s");
  o += text(36, 326, "no lights: the picture is the lighting", "a2 s");
  o += steps("three.js MeshMatcapMaterial", ["vertex: keep the view-space", "  position (negated)", "fragment: viewDir =", "  normalize(that position)", "x = normalize(viewDir.z, 0,", "  -viewDir.x)", "y = cross(viewDir, x)", "u = dot(x, n), v = dot(y, n)", "uv = (u, v) x 0.495 + 0.5", "  (0.495 keeps off the rim)", "colour = base x matcap(uv)", "no matcap: grey ramp by v"]);
  return svg("Matcap shading", "A matcap ball picture, three surface directions reading three spots on it, the lookup formula, and the three.js shader steps.", o, 352);
} };

// Polygon offsetting (Clipper2 clipper.offset.cpp, BSL-1.0).
D["geometry.polygon-offsetting"] = { alt: "Left, a five-sided shape with one inward-pointing corner. Around it, a grown outline the same distance away from every edge. At the outer corners the outline is closed three ways, shown side by side: a sharp mitred point, a rounded arc and a square cut. At the inward corner, the raw outline crosses itself and makes a small loop, drawn in a warning colour; a union step removes it. Inside, a dashed shrunken outline. Right, the steps Clipper2 follows for each corner.", svg: () => {
  let o = title("Polygon offsetting", "Push every edge out by the same distance, then close each corner");
  o += rect(24, 70, 360, 270, "fl", 10);
  const P: [number, number][] = [[80, 290], [330, 290], [330, 120], [205, 200], [80, 120]];
  o += poly(P, "sk", 1.6);
  const d = 18;
  // edges pushed out (screen space, polygon listed clockwise on screen)
  const nrm = (a: [number, number], b: [number, number]): [number, number] => { const dx = b[0] - a[0], dy = b[1] - a[1], h = Math.hypot(dx, dy); return [-dy / h, dx / h]; };
  const N2 = P.map((p, i) => nrm(p, P[(i + 1) % P.length]));
  P.forEach((p, i) => { const q = P[(i + 1) % P.length], n = N2[i]; o += line(p[0] + n[0] * d, p[1] + n[1] * d, q[0] + n[0] * d, q[1] + n[1] * d, "a1", 1.4); });
  // corners: 0 miter, 1 round, 2 square, 4 round, 3 concave loop
  const at = (j: number) => { const k = (j + P.length - 1) % P.length; return { p: P[j], nk: N2[k], nj: N2[j] }; };
  { const { p, nk, nj } = at(0); const c = nk[0] * nj[0] + nk[1] * nj[1], q = d / (c + 1); o += pline([[p[0] + nk[0] * d, p[1] + nk[1] * d], [p[0] + (nk[0] + nj[0]) * q, p[1] + (nk[1] + nj[1]) * q], [p[0] + nj[0] * d, p[1] + nj[1] * d]], "a1", 1.4); o += text(p[0] - 50, p[1] + 34, "miter", "a1 s"); }
  for (const j of [1, 4]) { const { p, nk, nj } = at(j); const a0 = Math.atan2(nk[1], nk[0]); let a1 = Math.atan2(nj[1], nj[0]); while (a1 < a0) a1 += Math.PI * 2; if (a1 - a0 > Math.PI) a1 -= Math.PI * 2; const pts: [number, number][] = []; for (let t = 0; t <= 8; t++) { const a = a0 + ((a1 - a0) * t) / 8; pts.push([p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d]); } o += pline(pts, "a1", 1.4); }
  o += text(338, 316, "round", "a1 s") + text(48, 104, "round", "a1 s");
  { const { p, nk, nj } = at(2); const vx = nk[0] + nj[0], vy = nk[1] + nj[1], h = Math.hypot(vx, vy); const ux = vx / h, uy = vy / h; const qx = p[0] + ux * d, qy = p[1] + uy * d; const tx = -uy, ty = ux; const e1 = [p[0] + nk[0] * d, p[1] + nk[1] * d], e2 = [p[0] + nj[0] * d, p[1] + nj[1] * d];
    const phi = Math.acos(Math.max(-1, Math.min(1, nk[0] * nj[0] + nk[1] * nj[1]))), hw = d * Math.tan(phi / 4); const s1: [number, number] = [qx - tx * hw, qy - ty * hw], s2: [number, number] = [qx + tx * hw, qy + ty * hw]; const near = (Math.hypot(s1[0] - e1[0], s1[1] - e1[1]) < Math.hypot(s2[0] - e1[0], s2[1] - e1[1]));
    o += pline([[e1[0], e1[1]], near ? s1 : s2, near ? s2 : s1, [e2[0], e2[1]]], "a1", 1.4); o += text(p[0] + 4, p[1] - 22, "square", "a1 s"); }
  { const { p, nk, nj } = at(3); const a = [p[0] + nk[0] * d, p[1] + nk[1] * d] as [number, number], b = [p[0] + nj[0] * d, p[1] + nj[1] * d] as [number, number]; o += pline([a, p, b], "a2", 1.4); o += text(p[0], p[1] + 34, "inward corner: raw loop,", "a2 s", "middle") + text(p[0], p[1] + 48, "removed by the union", "a2 s", "middle"); }
  // inset
  const I: [number, number][] = P.map((p, j) => { const { nk, nj } = at(j); const c = nk[0] * nj[0] + nk[1] * nj[1], q = -d / (c + 1); return [p[0] + (nk[0] + nj[0]) * q, p[1] + (nk[1] + nj[1]) * q]; }); o += pline([...I, I[0]], "a3", 1.2, "", "4 3");
  o += text(110, 262, "shrunk (dashed)", "a3 s");
  o += steps("Clipper2 ClipperOffset", ["unit normal for every edge", "for each corner (prev k, this j):", "  sin, cos of the turn", "  turns inward? add 3 points", "    (union removes the loop)", "  almost straight? one miter", "  miter: one point at d/(cos+1)", "    unless past the limit", "  round: arc in steps from", "    the arc tolerance", "  square or bevel: two points", "union with a positive fill", "  rule cleans the result"]);
  return svg("Polygon offsetting", "A shape grown by a fixed distance with miter, round and square corners, a self-crossing loop at an inward corner, a shrunk outline, and Clipper2's steps.", o, 352);
} };

// Windowed light falloff (three.js lights_pars_begin.glsl.js, Godot scene_forward_lights_inc.glsl; MIT).
D["lighting.windowed-light-falloff"] = { alt: "Left, light strength against distance for a point light with range 10. A dashed curve, plain inverse square, drops steeply but never reaches zero. A thin curve, the window (one minus distance over range to the fourth power, squared), stays near 1 for most of the range and falls smoothly to zero at 10. A thick curve, their product, follows the inverse square near the light and bends down to reach zero exactly at the range. A dotted line marks the range; below, a worked value at 8 units. Right, the steps three.js and Godot follow.", svg: () => {
  let o = title("Windowed inverse-square light falloff", "Keep 1 / d squared near the light, fade it to exactly zero at the range");
  o += rect(24, 70, 360, 270, "fl", 10);
  const gx = 58, gy = 96, gw = 300, gh = 156, R = 10, dmax = 12; const X = (d: number) => gx + (d / dmax) * gw, Y = (v: number) => gy + gh - Math.min(1.05, v) * gh * 0.92;
  o += line(gx, gy + gh, gx + gw, gy + gh, "sk", 1, "ah") + line(gx, gy + gh, gx, gy - 4, "sk", 1, "ah");
  for (const d of [0, 2, 4, 6, 8, 10]) o += text(X(d), gy + gh + 14, String(d), "mut s", "middle");
  o += text(gx + gw, gy + gh + 28, "distance", "mut s", "end") + text(gx - 6, gy - 8, "strength", "mut s");
  const win = (d: number) => { const t = Math.max(0, 1 - (d / R) ** 4); return t * t; };
  const inv = (d: number) => Math.min(1, 1 / Math.max(d * d, 1));
  const A: [number, number][] = [], B: [number, number][] = [], Cc: [number, number][] = [];
  for (let i = 0; i <= 120; i++) { const d = (i / 120) * dmax; A.push([X(d), Y(inv(d) * 1)]); B.push([X(d), Y(win(d))]); Cc.push([X(d), Y(inv(d) * win(d))]); }
  o += pline(A, "a2", 1.4, "", "5 4") + pline(B, "a3", 1.1) + pline(Cc, "a1", 2.4);
  o += line(X(R), gy + 10, X(R), gy + gh, "ln", 1, "", "2 3") + text(X(R) + 4, gy + 20, "range 10", "mut s");
  o += text(40, 285, "dashed: 1 / d squared (never zero)", "a2 s") + text(40, 300, "thin: window (1 - (d/10)^4)^2", "a3 s") + text(40, 315, "thick: product, zero at the range", "a1 s");
  o += text(40, 330, "at d = 8: 0.0156 x 0.3486 = 0.0054", "mut s");
  o += steps("three.js and Godot", ["d = distance to the light", "falloff = 1 / d^decay", "  (decay 2 = inverse square)", "three.js: d^decay at least", "  0.01; Godot: d at least", "  0.0001", "range r > 0:", "  t = 1 - (d / r)^4, at least 0", "  falloff = falloff x t x t", "zero from d = r onwards, so", "  culling can drop the light", "three.js: range 0 = no window"]);
  return svg("Windowed inverse-square light falloff", "Plain inverse square, the smooth window and their product plotted against distance for a light with range 10, and the steps used by three.js and Godot.", o, 352);
} };
