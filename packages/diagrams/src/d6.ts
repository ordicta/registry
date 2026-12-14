import { svg, rect, line, path, circle, text, pline, poly, box, title, grid, f } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};

const splits = (n: number, near: number, far: number, lambda: number) => { const o: number[] = []; for (let i = 1; i <= n; i++) { const u = (near + (far - near) * i / n) / far, l = (near * (far / near) ** (i / n)) / far; o.push(i === n ? 1 : u + (l - u) * lambda); } return o; };

D["rendering.cascaded-shadow-maps"] = { alt: "Top-down view of a camera frustum split into four depth slices by the practical split scheme. Each slice is covered by its own square shadow map aligned to the sun, small and sharp near the camera, large and coarse far away. A side panel compares where uniform, logarithmic and practical schemes put the splits for near 1 and far 100.", svg: () => {
  let o = title("Cascaded shadow maps", "Each depth slice gets its own sun shadow map; near slices are small and sharp");
  const cx = 60, cy = 210, L = 330, half = 0.58; const fr = splits(4, 1, 100, 0.5); let prev = 0.01;
  fr.forEach((s, i) => { const x0 = cx + prev * L, x1 = cx + s * L, h0 = prev * L * half, h1 = s * L * half; o += poly([[x0, cy - h0], [x1, cy - h1], [x1, cy + h1], [x0, cy + h0]], i % 2 ? "sl2" : "sl3", 1);
    const w = Math.hypot(x1 - x0, 2 * h1); o += rect((x0 + x1) / 2 - w / 2, cy - w / 2, w, w, "ln", 0, ' fill="none" stroke-dasharray="4 3"'); o += text((x0 + x1) / 2, cy + 4, "C" + (i + 1), "ink s", "middle"); prev = s; });
  o += circle(cx, cy, 5, "fa1") + text(cx, cy + 22, "camera", "mut s", "middle");
  o += line(cx + 40, 78, cx + 10, 108, "sk", 1.5, "ah") + text(cx + 46, 78, "sun", "mut s");
  const px = 420; o += text(px, 92, "splits for near 1, far 100", "ink s");
  const rows: [string, number[]][] = [["uniform", splits(4, 1, 100, 0)], ["logarithmic", splits(4, 1, 100, 1)], ["practical (0.5)", fr]];
  rows.forEach(([n, s], r) => { const y = 120 + r * 50; o += text(px, y, n, "mut s"); o += line(px, y + 14, px + 190, y + 14, "ln", 1); s.forEach((v) => { o += line(px + v * 190, y + 6, px + v * 190, y + 22, "a2", 2); }); o += text(px + 190, y + 36, s.slice(0, 3).map((v) => (v * 100).toFixed(1)).join(", "), "mut s", "end"); });
  o += box(420, 290, 196, 46, "snap to whole texels", "fl", "stops shadow edges crawling");
  return svg("Cascaded shadow maps", "A camera frustum cut into four slices with one sun shadow map each, and the split positions of three schemes.", o);
} };

D["animation.linear-blend-skinning"] = { alt: "An arm mesh with two bones. Vertices near the shoulder follow bone one, vertices near the hand follow bone two, and vertices around the elbow carry weights for both, shown as a colour gradient. The formula sum of weight times bone matrix times inverse bind matrix is shown, with a callout that a 50/50 vertex on a 90 degree bend lands inside the true arc, the volume loss known as the candy-wrapper effect at large twists.", svg: () => {
  let o = title("Linear blend skinning", "Each vertex moves with a weighted mix of its bones");
  const sx = 60, sy = 200, L1 = 150, L2 = 130, ang = -0.9; const ex = sx + L1, ey = sy, hx = ex + Math.cos(ang) * L2, hy = ey + Math.sin(ang) * L2;
  for (let i = 0; i <= 14; i++) { const t = i / 14, d = t * (L1 + L2) - L1; const w = Math.min(1, Math.max(0, (d + 40) / 80)); for (const side of [-1, 1]) { const r = 22 * side; const ax = sx + Math.min(t * (L1 + L2), L1), ay = sy + r; const bx = ex + Math.cos(ang) * Math.max(0, d) - Math.sin(ang) * r, by = ey + Math.sin(ang) * Math.max(0, d) + Math.cos(ang) * r;
    const x = ax * (1 - w) + bx * w, y = ay * (1 - w) + by * w; o += circle(x, y, 3.2, w < 0.15 ? "fa1" : w > 0.85 ? "fa2" : "fa3"); } }
  o += line(sx, sy, ex, ey, "sk", 4) + line(ex, ey, hx, hy, "sk", 4) + circle(sx, sy, 6, "fa1") + circle(ex, ey, 6, "fa3") + circle(hx, hy, 6, "fa2");
  o += text(sx, sy + 46, "bone 1", "mut s") + text(hx + 10, hy, "bone 2", "mut s") + text(ex, ey + 46, "elbow: weights for both", "mut s", "middle");
  o += box(380, 86, 236, 56, "v' = Σ wᵢ · Mᵢ · Bᵢ · v", "sl", "M = bone now, B = inverse bind pose");
  o += box(380, 156, 236, 56, "up to 4 bones per vertex", "fl", "weights add up to 1 (glTF)");
  o += box(380, 226, 236, 70, "50/50 vertex, 90° bend", "sl3", "lands at length 0.707, not 1: volume loss");
  return svg("Linear blend skinning", "Vertices near a joint blend the transforms of two bones; the formula and its volume-loss limit.", o);
} };

D["ai.boids-flocking"] = { alt: "One boid with three rings around it. Inside the inner ring neighbours push it away (separation); in the middle ring it turns to match their heading (alignment); in the outer ring it is pulled towards them (cohesion). Neighbours beyond the outer ring are ignored. A small panel shows the three steering vectors adding up to a new velocity that is then clamped to a speed limit.", svg: () => {
  let o = title("Boids: three local rules", "Separation, alignment and cohesion, from neighbours only");
  const cx = 200, cy = 210; o += circle(cx, cy, 130, "fl", ' opacity=".35"') + circle(cx, cy, 86, "sl3", ' opacity=".5"') + circle(cx, cy, 40, "sl2", ' opacity=".7"');
  const boid = (x: number, y: number, a: number, cls: string) => poly([[x + Math.cos(a) * 12, y + Math.sin(a) * 12], [x + Math.cos(a + 2.5) * 8, y + Math.sin(a + 2.5) * 8], [x + Math.cos(a - 2.5) * 8, y + Math.sin(a - 2.5) * 8]], cls, 1);
  o += boid(cx, cy, -0.4, "a2"); o += boid(cx + 26, cy - 14, 0.2, "fa1") + boid(cx - 60, cy + 40, -0.6, "fa1") + boid(cx + 70, cy - 60, -0.3, "fa1") + boid(cx - 100, cy - 70, -0.5, "fa1") + boid(cx + 160, cy + 40, 2, "ln");
  o += text(cx, cy + 60 - 30, "separation", "ink s", "middle") + text(cx, cy + 112, "alignment", "ink s", "middle") + text(cx, cy + 150, "cohesion", "ink s", "middle") + text(cx + 160, cy + 70, "ignored", "mut s", "middle");
  const px = 420, py = 120; o += text(px, py - 16, "add, then clamp speed", "ink s");
  o += line(px, py + 60, px - 10, py + 20, "a2", 2, "ah") + line(px - 10, py + 20, px + 50, py + 10, "sk", 2, "ah") + line(px + 50, py + 10, px + 90, py + 30, "sk", 2, "ah") + line(px, py + 60, px + 90, py + 30, "sk", 2.5, "ah");
  o += text(px + 100, py + 34, "new velocity", "mut s");
  o += box(400, 230, 216, 70, "every boid, every frame", "sl", "read old state, write new (double buffer)");
  return svg("Boids flocking", "Three zones around a boid and how its steering adds up.", o);
} };

D["voxels.morton-codes"] = { alt: "Left: the bits of x, y and z written out and interleaved into one Morton code, z bit then y bit then x bit for each level. Right: an 8 by 8 grid with the Z-shaped path that visits cells in increasing Morton order, showing four 2 by 2 blocks nested inside each 4 by 4 block, so nearby cells get nearby numbers.", svg: () => {
  let o = title("Morton codes: interleave the bits", "Nearby cells get nearby numbers (Z-order)");
  const bits = (v: number) => [2, 1, 0].map((i) => (v >> i) & 1);
  o += text(30, 100, "x = 5", "ink s") + text(30, 130, "y = 3", "ink s") + text(30, 160, "z = 1", "ink s");
  [[5, "fa1"], [3, "fa2"], [1, "fa3"]].forEach(([v, c], r) => bits(v as number).forEach((b, i) => { o += rect(90 + i * 30, 86 + r * 30, 24, 22, c as string, 3) + text(102 + i * 30, 101 + r * 30, String(b), "ink s", "middle"); }));
  o += text(30, 210, "code (z y x per level) = 87", "ink s"); const code = 87; for (let i = 8; i >= 0; i--) { const c = ["fa1", "fa2", "fa3"][i % 3]; o += rect(30 + (8 - i) * 28, 222, 24, 22, c, 3) + text(42 + (8 - i) * 28, 237, String((code >> i) & 1), "ink s", "middle"); }
  o += text(30, 274, "bit 3i = x, 3i+1 = y, 3i+2 = z", "mut s");
  const gx = 380, gy = 80, s = 28; o += grid(gx, gy, 8, 8, s);
  const dec = (m: number) => { let x = 0, y = 0; for (let i = 0; i < 3; i++) { x |= ((m >> (2 * i)) & 1) << i; y |= ((m >> (2 * i + 1)) & 1) << i; } return [x, y]; };
  const pts: [number, number][] = []; for (let m = 0; m < 64; m++) { const [x, y] = dec(m); pts.push([gx + x * s + s / 2, gy + y * s + s / 2]); }
  o += pline(pts, "a2", 2); o += rect(gx, gy, s * 2, s * 2, "ln", 0, ' fill="none" stroke-width="3"') + rect(gx, gy, s * 4, s * 4, "ln", 0, ' fill="none" stroke-width="2" stroke-dasharray="5 3"');
  o += text(gx, gy + 8 * s + 22, "2D Z-order path over an 8 x 8 grid", "mut s");
  return svg("Morton codes", "Bit interleaving of three coordinates and the Z-order path it produces.", o);
} };

D["rendering.octahedral-normal-encoding"] = { alt: "Three steps. A unit sphere of directions is projected onto an octahedron by dividing by the sum of absolute values. The upper half of the octahedron flattens to a diamond in the middle of a square; the lower half is folded out over the diamond's edges into the four corners. The result is a square where every point is one direction, ready to store in two 8 or 16 bit channels.", svg: () => {
  let o = title("Octahedral normal encoding", "A direction in two numbers: sphere → octahedron → square");
  o += circle(110, 200, 70, "sl3") + text(110, 300, "unit sphere", "mut s", "middle");
  o += line(190, 200, 230, 200, "sk", 1.5, "ah") + text(210, 186, "÷ (|x|+|y|+|z|)", "mut s", "middle");
  o += poly([[320, 130], [390, 200], [320, 270], [250, 200]], "sl2", 1.5) + line(250, 200, 390, 200, "ln", 1) + line(320, 130, 320, 270, "ln", 1) + text(320, 300, "octahedron (top view)", "mut s", "middle");
  o += line(400, 200, 440, 200, "sk", 1.5, "ah") + text(420, 186, "fold", "mut s", "middle");
  const x0 = 460, y0 = 120, S = 160; o += rect(x0, y0, S, S, "sl3", 0);
  o += poly([[x0 + S / 2, y0], [x0 + S, y0 + S / 2], [x0 + S / 2, y0 + S], [x0, y0 + S / 2]], "sl2", 1.5);
  o += text(x0 + S / 2, y0 + S / 2 + 4, "z ≥ 0", "ink s", "middle") + text(x0 + 18, y0 + 20, "z<0", "mut s", "middle") + text(x0 + S - 18, y0 + S - 10, "z<0", "mut s", "middle");
  o += text(x0 + S / 2, 300, "square: 2 channels", "mut s", "middle");
  o += box(40, 316, 576, 34, "lower half: x' = (1 - |y|) · sign(x),  y' = (1 - |x|) · sign(y)", "fl");
  return svg("Octahedral normal encoding", "Sphere projected to an octahedron and unfolded into a square.", o);
} };
