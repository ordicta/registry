import { svg, rect, line, circle, text, title, path, pline } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
type P = [number, number];
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); rows.forEach((t, i) => { o += text(410, 116 + i * 19, t, "mut s"); }); return o; };
const hexPath = (cx: number, cy: number, r: number) => { let d = ""; for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i * Math.PI) / 3; d += (i ? "L" : "M") + (cx + r * Math.cos(a)).toFixed(1) + " " + (cy + r * Math.sin(a)).toFixed(1) + " "; } return d + "Z"; };

D["rendering.hex-tiling"] = { alt: "Left top, a patch of hexagons with three highlighted centres joined into a triangle around a pixel, labelled with barycentric weights w1, w2 and w3; each hexagon has its own offset and rotation from its id. Below, the blend: each weight raised to the 7th power and multiplied by the sample's luminance (or a normal map's slope), then normalised, and a seam profile showing a narrow transition compared with a plain average. Right, the steps of Mikkelsen's hextiling.h from the triangle grid to the blended result.", svg: () => {
  let o = title("Hex-tiling", "Three offset, rotated samples per pixel from the nearest hex tiles, blended with sharp weights");
  o += rect(24, 70, 360, 270, "fl", 10);
  const r = 22, dx = r * Math.sqrt(3), dy = r * 1.5; const cls = ["sl", "sl2", "sl3"];
  for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) { const cx = 52 + i * dx + (j % 2) * dx / 2, cy = 94 + j * dy; if (cx > 300) continue; o += path(hexPath(cx, cy, r - 1), cls[(i + 2 * j) % 3], 1); }
  const A: P = [52 + 3 * dx, 94 + 2 * dy], B: P = [52 + 4 * dx, 94 + 2 * dy], Cc: P = [52 + 3.5 * dx, 94 + 3 * dy];
  o += pline([A, B, Cc, A], "a2", 1.6) + circle(A[0], A[1], 3, "fa2") + circle(B[0], B[1], 3, "fa2") + circle(Cc[0], Cc[1], 3, "fa2");
  const px: P = [A[0] + 14, A[1] + 10]; o += circle(px[0], px[1], 3.5, "fa1");
  o += text(A[0] - 6, A[1] - 6, "w1", "ink s", "end") + text(B[0] + 6, B[1] - 6, "w2", "ink s") + text(Cc[0] + 6, Cc[1] + 14, "w3", "ink s");
  o += text(304, 100, "each hex:", "mut s") + text(304, 116, "own offset", "mut s") + text(304, 132, "+ rotation", "mut s") + text(304, 148, "from its id", "mut s");
  o += text(36, 252, "W_i = lum(sample_i)' x w_i^7, then W /= sum", "ink s");
  o += text(36, 270, "lum' = lerp(1, lum, 0.6)", "mut s") + text(36, 286, "normal maps: slope instead of lum", "mut s");
  o += text(36, 302, "sample with rotated gradients", "mut s");
  const gx = 262, gy = 330, gw = 110, gh = 40; o += line(gx, gy, gx + gw, gy, "ln", 1);
  let avg = "", sharp = ""; for (let i = 0; i <= 24; i++) { const t = i / 24; const s7 = Math.pow(t, 7) / (Math.pow(t, 7) + Math.pow(1 - t, 7)); avg += (i ? "L" : "M") + (gx + t * gw).toFixed(1) + " " + (gy - t * gh).toFixed(1) + " "; sharp += (i ? "L" : "M") + (gx + t * gw).toFixed(1) + " " + (gy - s7 * gh).toFixed(1) + " "; }
  o += path(avg, "a1", 1.2) + path(sharp, "a2", 2) + text(gx, gy - gh - 6, "seam profile", "mut s");
  o += text(36, 320, "orange: ^7 weights, narrow seam", "mut s") + text(36, 336, "blue: plain average, wide blur", "mut s");
  o += steps("hextiling.h (Mikkelsen)", ["1 uv x 2 sqrt 3, skew to a", "   triangle grid", "2 3 hex centres + weights", "3 per centre: rotate about", "   it, add hash offset", "4 SampleGrad with rotated", "   derivatives", "5 weight: lum or slope x w^7", "6 normalise, optional gain", "7 normal maps: rotate the", "   slopes back, then blend"]);
  return svg("Hex-tiling", "A hex grid with three centres around a pixel and their weights, the sharpened blend and a seam profile, beside the hextiling.h steps.", o, 352);
} };

D["animation.aim-ik-look-at"] = { alt: "Left, a side view of a stick figure's spine, neck and head joints with a target point ahead and above. The eye point sits in front of the head joint; the corrected forward vector runs from the head joint to where a line from the eyes meets a circle through the target, so the eyes, not the joint, end up looking at it. Below, the chain weights: head 0.35, neck 0.35, spine 1.0 last, processed child to parent, and the pole vector that fixes roll. Right, ozz-animation's IKAimJob steps from moving the target into joint space to the weighted correction.", svg: () => {
  let o = title("Aim IK for look-at chains", "Point an offset forward axis at a target, fix the roll with a pole, spread it over a chain");
  o += rect(24, 70, 360, 270, "fl", 10);
  const spine: P = [90, 250], neck: P = [104, 196], head: P = [112, 160];
  o += pline([[80, 320], spine, neck, head], "sk", 3) + circle(spine[0], spine[1], 5, "fa1") + circle(neck[0], neck[1], 5, "fa1") + circle(head[0], head[1], 6, "fa2");
  const eye: P = [132, 150], tgt: P = [330, 104];
  o += circle(eye[0], eye[1], 3.5, "fa1") + text(eye[0] + 4, eye[1] + 16, "eyes (offset)", "mut s");
  o += circle(tgt[0], tgt[1], 6, "fa2") + text(tgt[0], tgt[1] + 22, "target", "ink s", "middle");
  o += line(eye[0], eye[1], tgt[0], tgt[1], "a2", 1.4, "ah") + line(head[0], head[1], tgt[0] + 2, tgt[1] - 22, "a1", 1.2, "ah", "4 3");
  o += text(200, 156, "eye ray hits the target", "mut s") + text(150, 98, "corrected forward from the joint", "mut s");
  o += line(head[0], head[1], head[0], head[1] - 44, "a3", 1.2, "ah") + text(head[0] - 4, head[1] - 48, "pole: fixes roll", "mut s", "start");
  o += text(150, 230, "chain, child -> parent:", "ink s");
  o += text(150, 248, "head  w = 0.35", "mut s") + text(150, 264, "neck  w = 0.35", "mut s") + text(150, 280, "spine w = 1.0 (last: reaches)", "mut s");
  o += text(150, 300, "carry forward + offset through", "mut s") + text(150, 316, "each correction to the next joint", "mut s");
  o += steps("ozz IKAimJob", ["1 target into joint space", "2 offset: slide from eyes", "   along forward to the", "   target sphere", "   (none: not reached)", "3 aim = shortest arc", "   forward -> target", "4 roll up into pole plane", "5 optional twist", "6 w >= 0, nlerp by weight", "7 multiply onto local rot"]);
  return svg("Aim IK for look-at chains", "A spine, neck and head aiming the eyes at a target with the corrected forward vector, pole and chain weights, beside the IKAimJob steps.", o, 352);
} };

D["audio.distance-attenuation-doppler"] = { alt: "Left top, gain against distance from the minimum to the maximum distance for the inverse (default), linear and exponential models, all flat at 1 inside the minimum. Top right, a source cone: gain 1 inside the inner cone, the outer gain beyond the outer cone, a blend between. Bottom, a car approaching a listener with its pitch above 1, below 1 once it has passed, and the formula (c - f vls) / (c - f vss). Right, miniaudio's spatializer steps per audio buffer.", svg: () => {
  let o = title("Distance attenuation, cones and Doppler", "Three clamped falloff curves, inner and outer cones, and a pitch ratio from velocities");
  o += rect(24, 70, 360, 270, "fl", 10);
  const gx = 44, gy = 170, gw = 150, gh = 80, mn = 0.1; const X = (t: number) => gx + t * gw, Y = (g: number) => gy - g * gh;
  o += line(gx, gy, gx + gw, gy, "ln", 1) + line(gx, gy, gx, gy - gh - 4, "ln", 1) + text(gx, gy + 14, "min", "mut s") + text(gx + gw, gy + 14, "max", "mut s", "end");
  const curve = (f: (d: number) => number) => { let d = ""; for (let i = 0; i <= 40; i++) { const t = i / 40, dist = Math.max(t, mn); d += (i ? "L" : "M") + X(t).toFixed(1) + " " + Y(f(dist)).toFixed(1) + " "; } return d; };
  o += path(curve((d) => mn / (mn + 1 * (d - mn))), "a1", 2) + path(curve((d) => 1 - (d - mn) / (1 - mn)), "a2", 2) + path(curve((d) => Math.pow(d / mn, -0.7)), "a3", 2);
  o += text(gx + 4, gy - gh - 8, "gain", "mut s") + text(gx + gw + 6, Y(0.2), "inverse", "mut s") + text(gx + gw - 40, Y(0.42), "linear", "mut s") + text(gx + 34, Y(0.18) + 18, "exp", "mut s");
  const sx = 280, sy = 130; o += circle(sx, sy, 6, "fa2") + path(`M ${sx} ${sy} L ${sx + 70} ${sy - 30} A 76 76 0 0 1 ${sx + 70} ${sy + 30} Z`, "sl2", 1) + path(`M ${sx} ${sy} L ${sx + 52} ${sy - 54} A 75 75 0 0 1 ${sx + 52} ${sy + 54} Z`, "ln", 1, ' fill="none" stroke-dasharray="3 3"');
  o += text(sx - 10, sy - 30, "inner: 1", "mut s", "end") + text(sx - 10, sy - 14, "outer: outerGain", "mut s", "end") + text(sx - 10, sy + 4, "between: blend", "mut s", "end");
  o += line(40, 276, 220, 276, "ln", 1) + rect(60, 266, 26, 14, "sl3", 4) + line(90, 273, 130, 273, "a2", 1.4, "ah") + circle(150, 300, 6, "fa1") + text(160, 304, "listener", "mut s");
  o += text(40, 260, "approaching: pitch > 1", "mut s") + text(200, 260, "receding: < 1", "mut s");
  o += text(36, 322, "pitch = (c - f vls) / (c - f vss), c = 343.3", "ink s");
  o += text(36, 338, "speeds along source -> listener, capped < c / f", "mut s");
  o += steps("miniaudio spatializer", ["1 position relative to the", "   listener, distance d", "2 clamp d to [min, max]", "3 inverse | linear | exp", "4 x source cone x listener", "   cone, clamp gain", "5 per-channel gains, smoothed", "6 pan by direction", "7 Doppler ratio from the", "   velocities -> resampler", "   rate (x sound pitch)"]);
  return svg("Distance attenuation, cones and Doppler", "Inverse, linear and exponential falloff curves, a source cone and a passing car's Doppler ratio, beside miniaudio's spatializer steps.", o, 352);
} };

D["engine.transform-dirty-flags"] = { alt: "Left, a scene graph tree: a root, a car node with two wheel children, and a tree node with a leaf child. The car is marked dirty after it moved, so during the traversal its world matrix is recomputed and force is passed down, recomputing both wheels; the tree and its leaf are clean and skipped. Below, the rule at each node: if dirty or forced, world = parent world x local, clear the flag, force the children; and the caveat that three.js rebuilds every local matrix by default unless automatic updates are turned off. Right, the steps of three.js updateMatrix and updateMatrixWorld.", svg: () => {
  let o = title("World transforms with dirty flags", "Recompute a world matrix only when the node or one of its ancestors changed");
  o += rect(24, 70, 360, 270, "fl", 10);
  const node = (x: number, y: number, label: string, cls: string) => rect(x - 36, y - 14, 72, 28, cls, 8) + text(x, y + 5, label, "ink s", "middle");
  const root: P = [200, 96], car: P = [110, 150], tree: P = [290, 150], w1: P = [70, 206], w2: P = [150, 206], leaf: P = [290, 206];
  [[root, car], [root, tree], [car, w1], [car, w2], [tree, leaf]].forEach(([a, b]) => { o += line(a[0], a[1] + 14, b[0], b[1] - 14, "sk", 1.2); });
  o += node(root[0], root[1], "root", "sl") + node(car[0], car[1], "car (dirty)", "sl3") + node(tree[0], tree[1], "tree", "sl") + node(w1[0], w1[1], "wheel", "sl2") + node(w2[0], w2[1], "wheel", "sl2") + node(leaf[0], leaf[1], "leaf", "sl");
  o += text(110, 236, "recomputed (forced)", "mut s", "middle") + text(290, 236, "skipped: clean", "mut s", "middle") + text(200, 128, "clean, no force", "mut s", "middle");
  o += text(36, 262, "if dirty or force:", "ink s");
  o += text(36, 278, "   world = parent.world x local", "mut s");
  o += text(36, 294, "   dirty = false; force = true for children", "mut s");
  o += text(36, 314, "three.js: matrixAutoUpdate (default on) rebuilds", "mut s");
  o += text(36, 330, "every local matrix, so turn it off to save work", "mut s");
  o += steps("three.js Object3D", ["1 updateMatrix: compose", "   position, rotation, scale;", "   set matrixWorldNeedsUpdate", "2 renderer: once per render", "   scene.updateMatrixWorld()", "3 per node: auto local?", "   then dirty || force ->", "   world = parent x local", "4 children get force", "5 updateWorldMatrix: walk", "   up first, mid-frame reads"]);
  return svg("World transforms with dirty flags", "A scene graph where a moved car and its wheels are recomputed while a clean subtree is skipped, beside the three.js steps.", o, 352);
} };

D["ai.dijkstra-safety-maps"] = { alt: "Left top, a profile of map values along a corridor running away from the player: the distance map rising from 0, the same values compressed and multiplied by -3 so they fall away from the player, and the second Dijkstra scan smoothing them into a steady downhill slope towards the far end. Left bottom, a small room plan where a naive monster climbing the distance map runs into the nearest corner, while the safety-map monster rolls downhill out through the door. Right, Brogue CE's steps from building cost grids to stepping to the lowest neighbour.", svg: () => {
  let o = title("Safety maps for fleeing monsters", "Flip a distance map, scan it again, and roll downhill");
  o += rect(24, 70, 360, 270, "fl", 10);
  const gx = 50, gy = 150, gw = 200; const X = (i: number) => gx + (i / 10) * gw; const dist = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const sh = [0, 0, -3, -6, -9, -12, -15, -18, -18, -21, -24], s2 = [0, -15, -16, -17, -18, -19, -20, -21, -22, -23, -24];
  o += line(gx, gy, gx + gw, gy, "ln", 1) + text(gx - 4, gy + 4, "0", "mut s", "end") + circle(gx, gy, 4, "fa2") + text(gx, gy + 18, "player", "mut s", "middle");
  o += pline(dist.map((d, i) => [X(i), gy - d * 5] as P), "a1", 1.6) + pline(sh.slice(1).map((d, i) => [X(i + 1), gy - d * 2.4] as P), "a3", 1.4) + pline(s2.slice(1).map((d, i) => [X(i + 1), gy - d * 2.4] as P), "a2", 2);
  o += text(gx + gw + 6, gy - 50, "distance", "mut s") + text(gx + gw + 6, gy + 50, "x -3", "mut s") + text(gx + gw + 6, gy + 64, "2nd scan", "mut s");
  const rx = 40, ry = 236; o += rect(rx, ry, 120, 84, "ln", 2, ' fill="none"') + rect(rx + 118, ry + 32, 6, 22, "fl", 0) + text(rx + 130, ry + 47, "door", "mut s");
  o += circle(rx + 60, ry + 46, 5, "fa2") + text(rx + 60, ry + 64, "player", "mut s", "middle");
  o += circle(rx + 36, ry + 36, 4, "fa1") + line(rx + 36, ry + 36, rx + 10, ry + 10, "a1", 1.4, "ah") + text(rx + 8, ry + 78, "naive: corner", "mut s");
  o += circle(rx + 86, ry + 28, 4, "fa1") + path(`M ${rx + 86} ${ry + 28} Q ${rx + 108} ${ry + 34} ${rx + 136} ${ry + 43}`, "a2", 1.6) + text(rx + 60, ry - 6, "safety map: out of the door", "mut s");
  o += text(262, 250, "d -> 50 d / (50 + d)", "ink s") + text(262, 266, "unreached -> 150", "mut s") + text(262, 282, "x -3, loops -10", "mut s") + text(262, 298, "scan again", "mut s") + text(262, 314, "step to biggest drop", "mut s");
  o += steps("Brogue CE updateSafetyMap", ["1 cost grids: player and", "   monster (walls, water 5,", "   traps, still monsters)", "2 scan distance from player", "3 reshape: cap, compress,", "   x -3, loop bonus", "4 scan again (monster costs)", "5 forbidden cells -> 30000", "6 nextStep: biggest drop", "7 rebuilt once per turn;", "   lost monsters keep a copy"]);
  return svg("Safety maps for fleeing monsters", "Distance, flipped and rescanned values along a corridor and a room where the naive monster corners itself, beside Brogue CE's steps.", o, 352);
} };
