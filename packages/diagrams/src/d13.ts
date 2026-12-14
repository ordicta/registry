import { svg, rect, line, circle, text, pline, box, title, poly } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};

D["rendering.screen-space-reflections"] = { alt: "A side view of a camera looking at a shiny floor with a box standing on it. A view ray hits the floor and bounces up as a reflected ray. The reflected ray is cut into equal steps; each step is compared with the depth buffer, drawn as a stepped height line. The first step that lands behind the stored depth is ringed, and a few smaller bisection steps narrow it down before the colour already on screen at that point is reused. A side panel notes that anything off screen or hidden cannot be reflected, so the result fades to an environment map.", svg: () => {
  let o = title("Screen-space reflections", "March the reflected ray through the depth buffer; reuse the colour it hits");
  const fy = 300; o += line(24, fy, 410, fy, "sk", 2) + text(30, fy + 18, "shiny floor", "mut s");
  o += rect(300, 150, 70, 150, "sl3", 4) + rect(300, 150, 70, 150, "a3", 4) + text(335, 142, "box", "mut s", "middle");
  const dz: [number, number][] = [[24, fy], [300, fy], [300, 150], [370, 150], [370, fy], [410, fy]]; o += pline(dz, "a3", 1.2, "", "4 3");
  o += circle(40, 110, 9, "fa2") + text(40, 92, "camera", "mut s", "middle");
  o += line(46, 116, 170, fy, "sk", 1.5, "ah");
  const sx = 170, sy = fy, ex = 400, ey = 110; o += line(sx, sy, ex, ey, "a1", 1.5, "ah1", "5 4");
  let hit = -1; for (let i = 1; i <= 8; i++) { const t = i / 8, x = sx + (ex - sx) * t, y = sy + (ey - sy) * t; const behind = x > 300 && x < 370 && y > 150; if (behind && hit < 0) hit = i; o += circle(x, y, 4, behind ? "fa2" : "fa1"); if (hit >= 0 && i > hit) break; }
  const ht = hit / 8, hx = sx + (ex - sx) * ht, hy = sy + (ey - sy) * ht; o += circle(hx, hy, 10, "a2") + text(hx - 14, hy - 16, "first step behind depth", "ink s", "end");
  for (let k = 1; k <= 3; k++) { const t = ht - 1 / 8 / Math.pow(2, k), x = sx + (ex - sx) * t, y = sy + (ey - sy) * t; o += circle(x, y, 2.2, "fa2"); }
  o += text(226, 262, "ray steps", "mut s");
  o += rect(430, 76, 186, 244, "fl", 10) + text(442, 98, "per shiny pixel", "ink");
  ["1. reflect view ray off normal", "2. take up to N linear steps", "3. stop when ray is behind", "    the stored depth", "4. bisect, then one secant", "5. reject if deeper than", "    the assumed thickness", "6. read colour at the hit"].forEach((s, i) => { o += text(442, 122 + i * 18, s, "mut s"); });
  o += rect(442, 272, 168, 38, "sl2", 8) + text(450, 288, "off screen or hidden:", "ink s") + text(450, 302, "use the environment map", "mut s");
  return svg("Screen-space reflections", "A reflected ray is stepped across the depth buffer until it passes behind a stored surface; the hit is refined and the on-screen colour there becomes the reflection.", o);
} };

D["physics.sweep-and-prune"] = { alt: "Four boxes drawn above a horizontal axis, with each box's left and right edges dropped onto the axis as min and max markers in one sorted list. One box moves left; its min marker slides past another box's max marker, and at that swap a new candidate pair is added after a check on the other two axes. A second row shows the reverse case, where a min marker moving right past a max marker removes a pair. A side panel notes that end points which do not change order cost nothing, and that there is one sorted list per axis.", svg: () => {
  let o = title("Sweep and prune", "Keep box end points sorted per axis; pairs change only when end points swap");
  const X = (v: number) => 30 + v * 40, ay = 200;
  const boxes: [string, number, number, number, string][] = [["A", 0, 2, 90, "sl"], ["B", 1, 3, 120, "sl3"], ["C", 2.5, 3.5, 150, "sl2"], ["D", 6, 8, 100, "sl"]];
  boxes.forEach(([n, a, b, y, c]) => { o += rect(X(a), y, X(b) - X(a), 24, c, 4) + rect(X(a), y, X(b) - X(a), 24, "ln", 4, ' stroke-width="1"') + text((X(a) + X(b)) / 2, y + 16, n, "ink", "middle"); o += line(X(a), y + 24, X(a), ay - 6, "ln", 1, "", "2 3") + line(X(b), y + 24, X(b), ay - 6, "ln", 1, "", "2 3"); });
  o += line(20, ay, 380, ay, "sk", 1.5, "ah") + text(384, ay + 4, "x", "mut s");
  const ends: [string, number, boolean][] = [["A", 0, false], ["B", 1, false], ["A", 2, true], ["C", 2.5, false], ["B", 3, true], ["C", 3.5, true], ["D", 6, false], ["D", 8, true]];
  ends.forEach(([n, v, mx], i) => { o += circle(X(v), ay, 5, mx ? "fa2" : "fa1"); o += text(X(v), ay + 22 + (i % 2) * 14, n + (mx ? " max" : " min"), "mut s", "middle"); });
  o += line(X(4.9), 162, X(3.65), 162, "a2", 2, "ah2") + text(X(4.9) + 6, 166, "C moved left", "ink s");
  o += rect(24, 262, 356, 52, "fl", 8) + text(36, 282, "C min slid past B max: test y and z, add pair (B, C)", "ink s") + text(36, 302, "it stopped before A max, so A and C are never tested", "mut s");
  o += rect(400, 76, 216, 238, "fl", 10) + text(412, 98, "update rules", "ink");
  ["min moves down past a max:", "  maybe add a pair", "max moves up past a min:", "  maybe add a pair", "min moves up past a max:", "  remove the pair", "max moves down past a min:", "  remove the pair", "no swaps: no work at all", "one sorted list per axis"].forEach((s, i) => { o += text(412, 122 + i * 18, s, i >= 8 ? "ink s" : "mut s"); });
  return svg("Sweep and prune", "Box end points sit in one sorted list per axis; a moving end point is insertion-sorted, and pairs are added or removed only when a min passes a max.", o);
} };

D["rendering.octahedral-impostors"] = { alt: "Left, a hemisphere of camera positions around a tree, spaced evenly by folding an octahedron flat. Middle, the flattened grid becomes a texture atlas where each cell is the tree photographed from one direction. Right, at run time the direction to the camera is turned back into a point on the grid; it falls inside a triangle of three neighbouring cells, whose pictures are blended with weights that add up to one, and the depth picture shifts each sample slightly so the views line up.", svg: () => {
  let o = title("Octahedral impostors", "Bake views on a folded octahedron; blend the three nearest at run time");
  const cx = 110, cy = 220, R = 80; o += pline(Array.from({ length: 33 }, (_, i) => { const a = Math.PI + (i / 32) * Math.PI; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R * 0.95] as [number, number]; }), "ln", 1);
  o += line(cx - R - 6, cy, cx + R + 6, cy, "ln", 1);
  for (let i = 0; i < 9; i++) { const a = Math.PI + ((i + 0.5) / 9) * Math.PI, r = i % 2 ? R : R * 0.7, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.95; o += circle(x, y, 3.5, "fa1"); }
  o += line(cx, cy, cx, cy - 34, "a3", 3) + poly([[cx - 18, cy - 26], [cx, cy - 58], [cx + 18, cy - 26]], "sl3", 1.5);
  o += text(cx, cy + 24, "capture cameras", "mut s", "middle") + text(cx, cy + 38, "(hemisphere)", "mut s", "middle");
  o += line(204, 200, 232, 200, "sk", 1.5, "ah");
  const gx = 240, gy = 104, n = 6, s = 26; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const tilt = (i - 2.5) * 3, h = (j - 2.5) * 2; o += rect(gx + i * s, gy + j * s, s, s, (i + j) % 2 ? "fl" : "sl", 0) + rect(gx + i * s, gy + j * s, s, s, "ln", 0, ' stroke-width="0.6"'); o += poly([[gx + i * s + 6 + tilt * 0.3, gy + j * s + 20], [gx + i * s + 13 + tilt, gy + j * s + 5 + h * 0.3], [gx + i * s + 20 + tilt * 0.3, gy + j * s + 20]], "sl3", 1); }
  o += text(gx + n * s / 2, gy + n * s + 18, "atlas: one view per cell", "mut s", "middle");
  const px = gx + 3.4 * s, py = gy + 2.3 * s; o += poly([[gx + 3 * s + s / 2, gy + 2 * s + s / 2], [gx + 4 * s + s / 2, gy + 2 * s + s / 2], [gx + 4 * s + s / 2, gy + 3 * s + s / 2]], "a2", 2) + circle(px + s / 2, py + s / 2, 4, "fa2");
  o += line(412, 200, 440, 200, "sk", 1.5, "ah");
  o += rect(446, 76, 170, 238, "fl", 10) + text(458, 98, "at run time", "ink");
  ["camera direction", "  -> point on the grid", "3 nearest frames:", "  current, side, diagonal", "weights add up to 1", "depth shifts each sample", "  so the views line up", "one quad per object"].forEach((t, i) => { o += text(458, 122 + i * 18, t, "mut s"); });
  o += rect(458, 272, 146, 30, "sl2", 8) + text(466, 291, "views blend: no popping", "ink s");
  return svg("Octahedral impostors", "Views of an object are baked from directions laid out on a folded octahedron into an atlas; at run time the camera direction picks three neighbouring views, which are blended.", o);
} };

D["water.gerstner-waves"] = { alt: "A side view of one wave. Evenly spaced marker points on flat water each travel round a small circle as the wave passes; because they also move sideways towards the crest, the points crowd together at the top and spread out in the trough, giving a sharp peak and a wide valley. Below, three waves of different length and direction are added together. A side panel gives the two rules used, wave speed from wavelength (longer waves travel faster) and a steepness limit beyond which the crest folds over into a loop.", svg: () => {
  let o = title("Gerstner waves", "Each wave moves water in circles; points crowd at the crests");
  const y0 = 160, A = 26, k = (2 * Math.PI) / 180, Q = 0.85 / (k * A); const pts: [number, number][] = [];
  for (let i = 0; i <= 120; i++) { const x = 24 + i * 3.2, ph = k * (x - 24); pts.push([x - Q * A * Math.sin(ph), y0 - A * Math.cos(ph)]); }
  o += pline(pts, "a1", 2.5) + line(24, y0, 410, y0, "ln", 1, "", "3 4");
  for (let i = 0; i <= 12; i++) { const x = 24 + i * 32, ph = k * (x - 24); const px = x - Q * A * Math.sin(ph), py = y0 - A * Math.cos(ph); o += circle(x, y0, A * 0.55, "ln") + circle(px, py, 3.5, "fa2"); }
  o += text(24, 112, "crest: points bunch up", "mut s") + text(150, 210, "trough: points spread out", "mut s");
  const y1 = 280; const sum: [number, number][] = []; for (let x = 24; x <= 410; x += 3) { const a = 12 * Math.cos((x - 24) * 0.035) + 7 * Math.cos((x - 24) * 0.081 + 1) + 4 * Math.cos((x - 24) * 0.17 + 2); sum.push([x, y1 - a]); }
  o += pline(sum, "a3", 2) + text(24, y1 + 34, "sum of several waves with different lengths and directions", "mut s");
  o += rect(430, 76, 186, 244, "fl", 10) + text(442, 98, "two rules", "ink");
  ["speed from wavelength:", "  speed = sqrt(g x length / 2 pi)", "  longer waves travel faster", "", "steepness Q per wave:", "  0 = rolling sine", "  1 / (k x A) = sharp crest", "  more = crest loops over", "", "keep sum of Q x k x A <= 1"].forEach((t, i) => { o += text(442, 122 + i * 18, t, i === 9 ? "ink s" : "mut s"); });
  return svg("Gerstner waves", "Points on the surface move in circles so they gather at the crests; several such waves are summed, with speed set by wavelength and steepness kept below the looping limit.", o);
} };

D["procedural.l-systems"] = { alt: "Three rows of text show a word growing. The starting word X becomes F-[[X]+X]+F[+FX]-X after one step, and much longer after two, because every letter is replaced at the same time. To the right, a turtle reads the string - F draws a line forward, plus and minus turn by 22.5 degrees, an opening bracket saves its position and heading, and a closing bracket jumps back - and the drawing branches into a small plant. A side panel notes that adding random choices between rules makes each plant different.", svg: () => {
  let o = title("L-systems", "Rewrite every symbol at once, then draw the word with a turtle");
  o += rect(24, 72, 330, 112, "fl", 10) + text(36, 94, "rules: X -> F-[[X]+X]+F[+FX]-X,  F -> FF", "m ink");
  o += text(36, 118, "step 0:  X", "m mut") + text(36, 138, "step 1:  F-[[X]+X]+F[+FX]-X", "m mut") + text(36, 158, "step 2:  FF-[[F-[[X]+X]+F[+FX]-X]+...", "m mut") + text(36, 176, "step 5:  6,263 symbols", "m mut");
  o += rect(24, 200, 330, 118, "fl", 10) + text(36, 222, "turtle", "ink");
  [["F", "draw one step forward"], ["+  -", "turn left or right by 22.5 degrees"], ["[", "save position and heading"], ["]", "go back to the saved state"], ["X", "does nothing when drawn"]].forEach(([a, b], i) => { o += text(36, 244 + i * 16, a, "m ink") + text(80, 244 + i * 16, b, "mut s"); });
  const segs: [number, number, number, number][] = []; let st: [number, number, number][] = []; let x = 490, y = 318, h = -Math.PI / 2; const d = 7.2, del = (22.5 * Math.PI) / 180;
  let w = "X"; for (let i = 0; i < 3; i++) w = w.replace(/[XF]/g, (c) => (c === "X" ? "F-[[X]+X]+F[+FX]-X" : "FF"));
  for (const c of w) { if (c === "F") { const nx = x + Math.cos(h) * d, ny = y + Math.sin(h) * d; segs.push([x, y, nx, ny]); x = nx; y = ny; } else if (c === "+") h -= del; else if (c === "-") h += del; else if (c === "[") st.push([x, y, h]); else if (c === "]") { const s = st.pop()!; x = s[0]; y = s[1]; h = s[2]; } }
  segs.forEach(([a, b, c2, e]) => { o += line(a, b, c2, e, "a1", 1.2); });
  o += text(520, 96, "3 steps drawn", "mut s", "middle") + rect(470, 104, 146, 30, "sl2", 8) + text(478, 123, "random rules: each differs", "ink s");
  return svg("L-systems", "A word is rewritten in parallel by rules, then a turtle reads it as moves, turns and saved branch points to draw a plant.", o);
} };
