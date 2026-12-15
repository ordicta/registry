import { svg, rect, line, circle, text, title, path, pline, poly } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
type P = [number, number];
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); rows.forEach((t, i) => { o += text(410, 116 + i * 19, t, "mut s"); }); return o; };

D["voxels.surface-nets"] = { alt: "Left, a 2D slice of a sampled grid: corner dots filled where the density is negative (inside) and hollow where it is positive. The surface crosses some cell edges, marked with small crosses at the interpolated zero. Each cell the surface passes through gets one vertex at the average of its crossings, and vertices of neighbouring cells are joined across every crossed edge, forming a smooth closed outline. Below, the per-edge rule t = f0 / (f0 - f1). Right, the steps of the isosurface library's surfaceNets function.", svg: () => {
  let o = title("Naive surface nets", "One vertex per surface cell, at the average of its edge crossings; one quad per crossed edge");
  o += rect(24, 70, 360, 270, "fl", 10);
  const N = 7, s = 34, x0 = 52, y0 = 86; const f = (i: number, j: number) => Math.hypot(i - 3.1, (j - 2.9) * 1.15) - 2.2;
  for (let i = 0; i < N; i++) { o += line(x0 + i * s, y0, x0 + i * s, y0 + (N - 2) * s, "ln", 1); }
  for (let j = 0; j < N - 1; j++) { o += line(x0, y0 + j * s, x0 + (N - 1) * s, y0 + j * s, "ln", 1); }
  const vx: Record<string, P> = {};
  for (let j = 0; j < N - 2; j++) for (let i = 0; i < N - 1; i++) {
    const c = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => f(i + a, j + b)); const ins = c.map((v) => v < 0); if (ins.every((v) => v) || ins.every((v) => !v)) continue;
    let sx = 0, sy = 0, n = 0; const E: [number, number, number, number][] = [[0, 1, 0, 0], [1, 2, 1, 0], [3, 2, 0, 1], [0, 3, 0, 0]];
    for (const [a, b] of E) { if (ins[a] === ins[b]) continue; const t = c[a] / (c[a] - c[b]); const pa = [[0, 0], [1, 0], [1, 1], [0, 1]][a], pb = [[0, 0], [1, 0], [1, 1], [0, 1]][b]; const px = pa[0] + (pb[0] - pa[0]) * t, py = pa[1] + (pb[1] - pa[1]) * t; sx += px; sy += py; n++; const X = x0 + (i + px) * s, Y = y0 + (j + py) * s; o += line(X - 3, Y - 3, X + 3, Y + 3, "a2", 1.2) + line(X - 3, Y + 3, X + 3, Y - 3, "a2", 1.2); }
    vx[i + "," + j] = [x0 + (i + sx / n) * s, y0 + (j + sy / n) * s];
  }
  for (const k of Object.keys(vx)) { const [i, j] = k.split(",").map(Number); for (const [di, dj] of [[1, 0], [0, 1]]) { const m = vx[(i + di) + "," + (j + dj)]; if (m) o += line(vx[k][0], vx[k][1], m[0], m[1], "a1", 2.2); } }
  for (const k of Object.keys(vx)) o += circle(vx[k][0], vx[k][1], 3.6, "fa1");
  for (let j = 0; j < N - 1; j++) for (let i = 0; i < N; i++) { const v = f(i, j); o += circle(x0 + i * s, y0 + j * s, 3, v < 0 ? "fa3" : "bg", v < 0 ? "" : ' stroke="var(--d-muted,#8b98a5)" stroke-width="1"'); }
  o += text(36, 292, "filled corner: inside (f < 0)   hollow: outside", "mut s");
  o += text(36, 310, "x: edge crossing at t = f0 / (f0 - f1)", "mut s");
  o += text(36, 328, "dot: cell vertex = average of its crossings", "mut s");
  o += steps("isosurface surfaceNets", ["1 tables: 12 cube edges,", "   256 masks of crossed edges", "2 per cell: 8 samples,", "   sign mask; skip 0 or 255", "3 interpolate each crossed", "   edge; average = vertex", "4 ring buffer of 2 slices", "   holds vertex indices", "5 per crossed low edge:", "   2 triangles with 3 earlier", "   neighbours; wind by sign"]);
  return svg("Naive surface nets", "A 2D slice of a density grid with one averaged vertex per crossed cell, joined across crossed edges into a smooth outline, beside the steps of the isosurface library.", o, 352);
} };

D["physics.epa-penetration-depth"] = { alt: "Left, the Minkowski difference of two overlapping convex shapes drawn as a polygon around the origin. Inside it, the starting polytope from GJK (a small triangle) and two expansion steps: the edge nearest the origin is pushed out to the support point along its normal, adding a vertex, until the nearest edge lies on the polygon's boundary. An arrow from the origin to that edge is the penetration vector. Below, the stopping rule: stop when the new support point gains less than the tolerance over the face distance. Right, the steps of Jolt Physics' EPAPenetrationDepth.", svg: () => {
  let o = title("EPA penetration depth", "Push the face nearest the origin outwards until the Minkowski difference's surface is reached");
  o += rect(24, 70, 360, 270, "fl", 10);
  const cx = 196, cy = 172; const M: P[] = [[-128, -34], [-66, -76], [40, -84], [126, -42], [132, 24], [70, 72], [-48, 78], [-124, 38]].map(([x, y]) => [cx + x, cy + y] as P);
  o += poly(M, "sl", 1) + poly(M, "sk", 1.4) + text(M[3][0] + 6, M[3][1] - 6, "A - B", "mut s");
  const near = (Q: P[]) => { let best = 1e9, bi = 0, foot: P = [0, 0]; for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length]; const ex = b[0] - a[0], ey = b[1] - a[1]; const t = ((cx - a[0]) * ex + (cy - a[1]) * ey) / (ex * ex + ey * ey); const q: P = [a[0] + ex * t, a[1] + ey * t]; const d = Math.hypot(q[0] - cx, q[1] - cy); if (d < best) { best = d; bi = i; foot = q; } } return { bi, foot, d: best }; };
  const T: P[] = [M[0], M[2], M[5]]; o += poly(T, "a3", 1.4);
  const n0 = near(T), ea = T[n0.bi], eb = T[(n0.bi + 1) % 3]; o += line(ea[0], ea[1], eb[0], eb[1], "a3", 3);
  const nx = (n0.foot[0] - cx) / n0.d, ny = (n0.foot[1] - cy) / n0.d; let si = 0, sd = -1e9; M.forEach((m, i) => { const d = (m[0] - cx) * nx + (m[1] - cy) * ny; if (d > sd) { sd = d; si = i; } });
  o += line(n0.foot[0], n0.foot[1], n0.foot[0] + nx * 26, n0.foot[1] + ny * 26, "a1", 1.4, "ah1");
  o += line(ea[0], ea[1], M[si][0], M[si][1], "a1", 1.4, "", "5 3") + line(M[si][0], M[si][1], eb[0], eb[1], "a1", 1.4, "", "5 3") + circle(M[si][0], M[si][1], 4.5, "fa1");
  const fin = near(M); o += line(M[fin.bi][0], M[fin.bi][1], M[(fin.bi + 1) % M.length][0], M[(fin.bi + 1) % M.length][1], "a2", 3) + line(cx, cy, fin.foot[0], fin.foot[1], "a2", 2, "ah2");
  o += line(cx - 6, cy, cx + 6, cy, "sk", 1.4) + line(cx, cy - 6, cx, cy + 6, "sk", 1.4) + text(cx + 8, cy - 8, "origin", "ink s");
  o += text(36, 292, "purple: polytope, thick: nearest face; blue: support point", "mut s");
  o += text(36, 310, "orange: final face and depth; stop when the gain is tiny", "mut s");
  o += text(36, 328, "contacts: same barycentric weights on A and B", "mut s");
  o += steps("Jolt EPAPenetrationDepth", ["1 GJK on shapes shrunk by", "   convex radius; most stop", "2 top simplex up to 4 pts", "3 grow hull to hold origin", "   (give up after 32 pts)", "4 heap of faces by distance", "5 pop nearest; add support", "   point; rebuild hull fan", "6 stop: converged, not", "   facing, or hull defect", "7 vector + contact points"]);
  return svg("EPA penetration depth", "The Minkowski difference of two overlapping shapes with the expanding polytope and the penetration vector, beside the steps of Jolt Physics.", o, 352);
} };

D["networking.bit-packing-serialization"] = { alt: "Left top, a packet of four fields drawn as a strip of bits: a 1-bit boolean, a weapon index from 0 to 15 in 4 bits, health from 0 to 100 in 7 bits, and an x position from -10 to 10 at 0.01 resolution in 11 bits, 23 bits in all, compared with 10 bytes (80 bits) for the same fields stored as a byte, a byte, a 32-bit int and a 32-bit float. Left bottom, the 64-bit scratch word filling up and flushing a 32-bit word to the buffer. Below, bits_required(min, max) is the bit length of max - min. Right, the steps of the serialize library.", svg: () => {
  let o = title("Bit-packed serialization", "Each field takes only the bits its range needs; read and write share one function");
  o += rect(24, 70, 360, 270, "fl", 10);
  const F: [string, number, string][] = [["alive", 1, "sl3"], ["weapon 0..15", 4, "sl2"], ["health 0..100", 7, "sl"], ["x -10..10 @0.01", 11, "sl3"]];
  let x = 40; const bw = 13.5; o += text(40, 96, "packed: 23 bits", "ink s");
  F.forEach(([l, n, c], i) => { o += rect(x, 104, n * bw, 24, c, 3) + rect(x, 104, n * bw, 24, "ln", 3, ' stroke-width="1"'); o += text(x + (n * bw) / 2, 144 + (i % 2) * 14, l + " (" + n + ")", "mut s", "middle"); x += n * bw; });
  o += text(40, 186, "as byte, byte, int32, float32: 10 bytes = 80 bits", "mut s");
  o += rect(40, 192, 80 * 3.1, 10, "ln", 2, ' stroke-width="1"') + rect(40, 192, 23 * 3.1, 10, "sl", 2);
  o += text(40, 226, "64-bit scratch", "ink s") + rect(40, 232, 300, 20, "ln", 3, ' stroke-width="1"') + rect(190, 232, 150, 20, "sl2", 3) + text(265, 246, "bits waiting", "mut s", "middle");
  o += line(265, 254, 265, 270, "a1", 1.4, "ah1") + rect(190, 272, 150, 18, "sl", 3) + text(265, 285, "store 32 bits, shift out", "mut s", "middle");
  o += text(36, 312, "bits_required(min, max) = bit length of (max - min)", "mut s");
  o += text(36, 328, "on read: past the end or out of range -> drop packet", "mut s");
  o += steps("serialize (Fiedler)", ["1 WriteBits: OR value into", "   64-bit scratch above the", "   bits already there", "2 >= 32 bits: store a word", "3 FlushBits at the end", "4 ints: value - min in", "   bits_required(min, max)", "5 floats: range / resolution", "6 rising ids: relative tiers", "7 one serialize() for read,", "   write and measure"]);
  return svg("Bit-packed serialization", "A packet's fields packed into 23 bits compared with 80 bits as bytes and 32-bit values, and the scratch word that flushes 32 bits at a time, beside the serialize library's steps.", o, 352);
} };

D["rendering.screen-space-god-rays"] = { alt: "Left top, a screen with a sun near the top and three dark columns in front of it. The occlusion mask marks the columns. Lines from a few pixels run towards the sun, with 6 sample dots on each; pixels whose line crosses open sky get light added, pixels whose line crosses a column stay darker, which forms shafts between the columns. Left bottom, the three passes drawn as tap spacings of 1/6, 1/36 and 1/216 of the screen that together act like 216 taps. Right, the steps of the three.js god rays example.", svg: () => {
  let o = title("Screen-space god rays", "Blur an occlusion mask towards the sun in three passes, then add it");
  o += rect(24, 70, 360, 270, "fl", 10);
  const sx = 200, sy = 96; o += circle(sx, sy, 12, "fa2") + text(sx + 18, sy + 4, "sun on screen", "mut s");
  [[120, 130], [190, 140], [262, 128]].forEach(([x, y]) => { o += rect(x, y, 18, 82, "sl3", 3) + rect(x, y, 18, 82, "ln", 3, ' stroke-width="1"'); });
  for (const [px, py, lit] of [[92, 236, 1], [150, 240, 1], [198, 238, 0], [228, 240, 1], [300, 236, 0]] as [number, number, number][]) {
    o += line(px, py, sx, sy, lit ? "a2" : "ln", lit ? 1.4 : 1, "", lit ? "" : "4 3"); for (let k = 0; k < 6; k++) { const t = k / 6 * 0.55; o += circle(px + (sx - px) * t, py + (sy - py) * t, 2, lit ? "fa2" : "fa3"); }
    o += circle(px, py, 4, lit ? "fa1" : "fa3");
  }
  o += text(36, 268, "pass 1 step 1/6", "mut s") + text(150, 268, "pass 2 step 1/36", "mut s") + text(268, 268, "pass 3 step 1/216", "mut s");
  const tick = (x0: number, d: number) => { let r = ""; for (let k = 0; k < 6; k++) r += circle(x0 + k * d, 280, 2, "fa1"); return r; };
  o += tick(40, 16) + tick(154, 6) + tick(272, 2.2);
  o += text(36, 304, "6 x 6 x 6 taps act like one 216-tap blur", "mut s");
  o += text(36, 322, "colour + intensity x (1 - blurred mask)", "mut s");
  o += steps("three.js god rays example", ["1 project sun: divide by w,", "   map to 0..1, keep clip z", "2 depth (sky cleared white)", "3 mask = 1 - depth, 1/4 size", "4 blur towards sun, 6 taps,", "   steps 1/6, 1/36, 1/216", "5 skip taps past the sun;", "   fade by sun clip z", "6 add intensity x", "   (1 - blurred) to colour", "7 large steps first: less", "   shimmer along beams"]);
  return svg("Screen-space god rays", "Rays from pixels towards the sun sampled in 6 taps, lit where they cross open sky, and the three pass step sizes, beside the three.js example's steps.", o, 352);
} };

D["animation.root-motion-extraction"] = { alt: "Left top, a walk clip seen from the side: the hips travel forward from 0 to 1 metre while the legs step. Extraction copies that travel into a motion track and bakes it out, so the clip walks in place with only a small bob left on the hips. Left bottom, runtime: the character moves by the change in the motion track each frame, and across a loop the motion to the clip's end and the motion since its start are added, so the path keeps going instead of snapping back. Right, the steps of ozz-animation's MotionExtractor and motion sampler.", svg: () => {
  let o = title("Root motion extraction", "Move the character by the clip's own travel, and play the clip in place");
  o += rect(24, 70, 360, 270, "fl", 10);
  const fig = (x: number, y: number, ph: number, cls: string) => { const a = Math.sin(ph) * 10; return circle(x, y - 46, 6, cls) + line(x, y - 40, x, y - 18, "sk", 1.6) + line(x, y - 18, x + a, y, "sk", 1.6) + line(x, y - 18, x - a, y, "sk", 1.6) + line(x, y - 34, x - a * 0.8, y - 22, "sk", 1.2) + line(x, y - 34, x + a * 0.8, y - 22, "sk", 1.2); };
  o += text(36, 92, "raw clip: root travels 0 -> 1 m", "ink s");
  for (let k = 0; k < 4; k++) o += fig(60 + k * 34, 156, k * 1.6, "fa1");
  o += line(52, 160, 182, 160, "ln", 1) + line(60, 166, 162, 166, "a2", 1.6, "ah2") + text(112, 180, "motion track (X, Z, yaw)", "mut s", "middle");
  o += text(226, 92, "baked: in place", "ink s");
  for (let k = 0; k < 4; k++) o += fig(270, 156, k * 1.6, k === 3 ? "fa3" : "bg");
  o += line(240, 160, 300, 160, "ln", 1) + text(270, 180, "only bob left on hips", "mut s", "middle");
  o += text(36, 206, "runtime: add the change in the track each frame", "ink s");
  const px = (r: number) => 50 + r * 120; o += line(px(0), 240, px(2.6), 240, "ln", 1);
  for (let l = 0; l < 3; l++) o += line(px(l), 234, px(l), 246, "ln", 1) + text(px(l), 258, "loop " + l, "mut s", "middle");
  o += pline([[px(0), 228], [px(1), 228], [px(1), 236], [px(0), 236]], "a3", 1.4, "", "4 3") + text(px(0.5), 224, "absolute: snaps back", "mut s", "middle");
  o += line(px(0.9), 222 + 50, px(1.1), 222 + 50, "a2", 2, "ah2") + text(px(1.15), 276, "end - 0.9, then 0.1 - start", "mut s");
  o += line(px(0), 290, px(2.5), 290, "a1", 2, "ah1") + text(px(0), 306, "accumulated deltas: keeps walking", "mut s");
  o += text(36, 330, "defaults: X and Z position, yaw only", "mut s");
  o += steps("ozz MotionExtractor", ["1 reference: absolute, rest", "   pose or first frame", "2 motion = root - reference,", "   masked (X, Z, yaw)", "3 bake: remove it from root", "4 fix root translation for", "   motion rotation", "5 loop (optional): spread", "   end - start over clip", "6 runtime: sample, add delta;", "   across loops add the end", "   then restart from start"]);
  return svg("Root motion extraction", "A walk clip whose root travel becomes a motion track and is baked out, and runtime accumulation across loops, beside ozz-animation's steps.", o, 352);
} };
