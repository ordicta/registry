import { svg, rect, line, circle, text, title, poly, path, pline } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
type P = [number, number];
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); rows.forEach((t, i) => { o += text(410, 116 + i * 19, t, "mut s"); }); return o; };

D["ai.finite-state-machine"] = { alt: "Left, three states of a guard drawn as rounded boxes, Idle, Patrol and Chase, with labelled arrows for the transitions between them, and a separate Global box above them whose execute hook runs every update before the current state. Below, the order of calls during one change: exit on the old state, previous state remembered, current state replaced, enter on the new state, and revert swapping back to the remembered state. Right, Yuka's steps from adding states by id to routing a message to the current state first and then the global state.", svg: () => {
  let o = title("Finite state machine for agents", "One current state with enter, execute and exit; a global state runs every update");
  o += rect(24, 70, 360, 270, "fl", 10);
  o += rect(124, 80, 160, 30, "sl3", 8) + text(204, 99, "Global: if dead -> Dead", "ink s", "middle");
  const st = (x: number, y: number, name: string, cls: string) => rect(x, y, 92, 34, cls, 9) + text(x + 46, y + 21, name, "ink", "middle");
  o += st(40, 150, "Idle", "sl") + st(158, 150, "Patrol", "sl2") + st(276, 150, "Chase", "sl3");
  o += line(132, 160, 156, 160, "sk", 1.2, "ah") + line(158, 176, 134, 176, "sk", 1.2, "ah");
  o += line(250, 160, 274, 160, "sk", 1.2, "ah") + line(276, 176, 252, 176, "sk", 1.2, "ah");
  o += text(144, 144, "timer", "mut s", "middle") + text(144, 200, "tired", "mut s", "middle");
  o += text(262, 144, "sees foe", "mut s", "middle") + text(262, 200, "lost foe", "mut s", "middle");
  o += line(204, 112, 204, 146, "a3", 1.2, "ah", "3 3") + text(198, 127, "runs first each update", "mut s", "end");
  o += text(36, 232, "changeTo(id):", "ink s");
  const seq = ["prev = current", "old.exit()", "current = new", "new.enter()"];
  seq.forEach((s, i) => { o += rect(36 + i * 87, 242, 82, 30, "sl", 6) + text(77 + i * 87, 261, s, "ink s", "middle"); if (i < 3) o += line(118 + i * 87, 257, 123 + i * 87, 257, "sk", 1, "ah"); });
  o += text(36, 292, "revert(): changeTo(previous) - one step of memory", "mut s");
  o += text(36, 310, "update(): global.execute, then current.execute", "mut s");
  o += text(36, 328, "message: current state first, then global", "mut s");
  o += steps("Yuka StateMachine", ["1 states: map of id -> state", "2 changeTo(start) runs its", "   enter", "3 owner.update: advance", "   timers, machine.update()", "4 a state's execute calls", "   changeTo when done", "5 change: remember, exit,", "   swap, enter", "6 revert for interruptions", "7 messages: current, global"]);
  return svg("Finite state machine for agents", "Three guard states with transitions and a global state, the order of calls in a change, beside Yuka's steps.", o, 352);
} };

D["procedural.herringbone-wang-tiles"] = { alt: "Left, a patch of herringbone tiling made of horizontal and vertical 2 by 1 rectangles, each row shifted one square to the right of the row above so the pattern repeats every four rows, with one horizontal tile highlighted and its six corner points labelled a to f. Below, the rule that a corner's colour family depends on its position as (column minus row plus 1) modulo 4, and the two-pass choice: count matching tiles, then pick the m-th. Right, the steps of Sean Barrett's stb_herringbone_wang_tile.h from colouring the corner grid to drawing each tile.", svg: () => {
  let o = title("Herringbone Wang tiles", "2 x 1 tiles in a herringbone; each picked to match colours already fixed around it");
  o += rect(24, 70, 360, 270, "fl", 10);
  const s = 18, ox = 40, oy = 84, cols = 12, rows = 7; const cls = ["sl", "sl2", "sl3"];
  let k = 0;
  for (let j = -1; j < rows; j++) { const ph = j & 3; for (let i = ph === 0 ? 0 : ph - 4; i < cols; i += 4) {
    const hx = i, hy = j; if (hy >= 0 && hx + 2 > 0) { const x0 = Math.max(hx, 0), x1 = Math.min(hx + 2, cols); if (x1 > x0) o += rect(ox + x0 * s + 1, oy + hy * s + 1, (x1 - x0) * s - 2, s - 2, cls[k++ % 3], 2); }
    const vx = i + 3, vy = j; if (vx >= 0 && vx < cols) { const y0 = Math.max(vy, 0), y1 = Math.min(vy + 2, rows); if (y1 > y0) o += rect(ox + vx * s + 1, oy + y0 * s + 1, s - 2, (y1 - y0) * s - 2, cls[k++ % 3], 2); } } }
  const hx = ox + 4 * s, hy = oy + 4 * s; o += rect(hx, hy, 2 * s, s, "a2", 2, ' stroke-width="2.5" fill="none"');
  const lab: [number, number, string][] = [[0, 0, "a"], [1, 0, "b"], [2, 0, "c"], [0, 1, "d"], [1, 1, "e"], [2, 1, "f"]];
  lab.forEach(([a, b, l]) => { o += circle(hx + a * s, hy + b * s, 3, "fa2"); });
  o += text(ox + cols * s + 8, oy + 20, "highlighted tile:", "mut s") + text(ox + cols * s + 8, oy + 36, "6 corners a..f", "mut s") + text(ox + cols * s + 8, oy + 52, "must match", "mut s");
  o += text(ox + cols * s + 8, oy + 84, "rows repeat", "mut s") + text(ox + cols * s + 8, oy + 100, "every 4", "mut s");
  o += text(36, 232, "corner family = (col - row + 1) mod 4", "ink s");
  o += text(36, 250, "corner mode: colour every corner first, so", "mut s") + text(36, 266, "tiles can be chosen in any order", "mut s");
  o += text(36, 290, "choose: pass 1 count n matches (-1 = free)", "mut s") + text(36, 306, "pass 2 return match number rand mod n", "mut s");
  o += text(36, 326, "no match: error (it never backtracks)", "mut s");
  o += steps("stb_herringbone_wang_tile", ["1 draw tiles from the", "   generated template", "2 random colour per corner,", "   by its family", "3 break up 3 x 2 repeats", "4 rows: start offset from", "   row mod 4", "5 every 4 squares: one", "   horizontal + one vertical", "6 pick a random tile whose", "   6 labels match; draw it"]);
  return svg("Herringbone Wang tiles", "A herringbone patch with one tile's six corners marked, the corner family rule and the two-pass choice, beside the stb library's steps.", o, 352);
} };

D["rendering.screen-space-contact-shadows"] = { alt: "Left, a side view of a floor and a small box lit by a sun from the upper right. From a floor pixel next to the box, a short ray towards the sun is sampled in eight steps; one sample finds the box's surface just in front of it in the depth buffer, so the pixel is shadowed. A ray from a pixel further away stays clear and the pixel is lit. Labels give the hit test, 0 < scene depth minus ray depth < 2 x tolerance, and the start jitter. Right, Filament's steps from projecting the ray to fading it near the screen edge.", svg: () => {
  let o = title("Screen-space contact shadows", "March a short ray to the light through the depth buffer");
  o += rect(24, 70, 360, 270, "fl", 10);
  o += line(36, 230, 372, 230, "sk", 2) + text(40, 246, "floor", "mut s");
  o += rect(182, 186, 44, 44, "sl3", 2) + text(204, 182, "box", "mut s", "middle");
  o += circle(350, 96, 12, "fa2") + text(330, 92, "light", "mut s", "end");
  const a: P = [160, 230], dir: P = [0.62, -0.78]; for (let i = 1; i <= 8; i++) { const t = i * 9; const p: P = [a[0] + dir[0] * t * 1.9, a[1] + dir[1] * t * 1.0]; o += circle(p[0], p[1], 2.6, i === 3 ? "fa2" : i > 3 ? "ln" : "fa1"); }
  o += line(a[0], a[1], a[0] + dir[0] * 72 * 1.9, a[1] + dir[1] * 72, "a1", 1, "", "3 3") + circle(a[0], a[1], 4, "fa2") + text(110, 266, "pixel near box: hit -> shadow", "ink s");
  const b: P = [96, 230]; o += line(b[0], b[1], b[0] + 80, b[1] - 100, "a1", 1, "", "3 3") + circle(b[0], b[1], 4, "fa1") + text(40, 282, "pixel further away: ray stays clear -> lit", "mut s");
  o += text(36, 304, "hit if 0 < depth(q) - q.z < 2 x tolerance", "ink s");
  o += text(36, 320, "start jitter: dt x (noise - 0.5) + dt, N = 8 steps", "mut s");
  o += text(36, 336, "stops at the first hit; only what the camera sees can cast", "mut s");
  o += steps("Filament contact shadows", ["1 ray: point -> light, 0.3 m", "2 project ends to screen uv", "   and depth (1 near, 0 far)", "3 same-length ray along view", "   axis sets the tolerance", "4 jitter the first sample", "   with gradient noise", "5 N depth reads, stop on hit", "6 fade near screen edges", "7 visibility x= 1 - hit", "   (after the shadow map)"]);
  return svg("Screen-space contact shadows", "A short ray from a floor pixel towards the light hits a box in the depth buffer, a second ray stays clear, beside Filament's steps.", o, 352);
} };

D["rendering.specular-antialiasing"] = { alt: "Left top, a glossy curved surface crossing three pixels, with the surface normal fanning out widely inside the middle pixel. Below, the fix: the normal's change to the next pixel across (du) and down (dv), kernel = min(2 x variance x (du.du + dv.dv), threshold), and roughness squared plus the kernel, with a narrow highlight lobe before and a wider one after. Right, Filament's steps from the geometric normal's derivatives to filtering the base, clear coat and sheen lobes.", svg: () => {
  let o = title("Geometric specular anti-aliasing", "Turn the normal's spread inside a pixel into extra roughness");
  o += rect(24, 70, 360, 270, "fl", 10);
  for (let i = 0; i < 3; i++) o += rect(60 + i * 96, 84, 92, 96, "ln", 0, ' fill="none"');
  o += path("M60 168 Q156 70 252 168 T 344 168", "sk", 2);
  for (let i = 0; i <= 8; i++) { const x = 156 + (i - 4) * 9, y = 120 + Math.abs(i - 4) * 4; const a = (i - 4) * 0.28; o += line(x, y, x + Math.sin(a) * 22, y - Math.cos(a) * 22, "a1", 1.2); }
  o += text(156, 196, "normals fan out in one pixel", "mut s", "middle");
  o += text(36, 222, "du = dFdx(n), dv = dFdy(n)", "ink s");
  o += text(36, 240, "kernel = min(2 x v x (du.du + dv.dv), threshold)", "mut s");
  o += text(36, 256, "alpha = p^2;  alpha'^2 = alpha^2 + kernel", "mut s");
  o += text(36, 272, "defaults: v = 0.15, threshold = 0.2", "mut s");
  o += path("M70 330 Q100 286 130 330", "a2", 2) + text(100, 344, "before", "mut s", "middle");
  o += path("M180 330 Q220 304 260 330", "a1", 2) + text(220, 344, "after: wider", "mut s", "middle");
  o += text(276, 304, "p 0.2 -> 0.359", "ink s") + text(276, 320, "(du.du+dv.dv = 0.05)", "mut s");
  o += steps("Filament specular AA", ["1 world geometric normal", "   (not the normal map)", "2 screen derivatives across", "   and down a 2 x 2 group", "3 variance x squared lengths", "   x resolution scale", "4 kernel = min(2 x var, T)", "5 roughness^2 += kernel", "6 same kernel for base,", "   clear coat and sheen", "7 T = 0 switches it off"]);
  return svg("Geometric specular anti-aliasing", "Normals fanning out inside a pixel, the kernel formula and a narrow lobe widened by it, beside Filament's steps.", o, 352);
} };

D["rendering.output-dithering"] = { alt: "Left top, a strip of pixels whose true value 76.5 lies between two 8-bit levels: without dithering every pixel rounds to 77, a flat band; with triangular noise of up to one level added first, pixels land on 76 or 77 (sometimes 75 or 78) and average 76.5. Left bottom, the flat shape of uniform noise and the tent shape of triangular noise, which gives the same grain at every brightness. Right, Filament's steps from the final colour to the 8-bit target.", svg: () => {
  let o = title("Output dithering against banding", "Add about one level of noise before rounding to 8 bits");
  o += rect(24, 70, 360, 270, "fl", 10);
  const X = (i: number) => 40 + i * 10;
  o += text(36, 90, "true 76.5, no dither: every pixel -> 77 (a band)", "ink s");
  for (let i = 0; i < 32; i++) o += rect(X(i), 98, 9, 18, "sl2", 0);
  o += text(36, 136, "with triangular noise -1..1: 76 or 77 (sometimes", "ink s") + text(36, 150, "75 or 78), average 76.5", "ink s");
  const lv = [77, 76, 77, 76, 76, 77, 78, 76, 77, 76, 77, 77, 75, 76, 77, 76, 77, 76, 76, 77, 77, 76, 78, 76, 77, 76, 76, 77, 76, 77, 77, 76];
  lv.forEach((v, i) => { o += rect(X(i), 158, 9, 18, v >= 77 ? "sl2" : "sl", 0, v === 78 || v === 75 ? ' fill-opacity=".5"' : ""); });
  o += text(36, 196, "noise shapes (probability against offset):", "mut s");
  o += pline([[44, 260], [44, 220], [124, 220], [124, 260]], "a1", 2) + line(36, 260, 132, 260, "ln", 1) + text(84, 276, "uniform", "mut s", "middle");
  o += pline([[164, 260], [204, 216], [244, 260]], "a2", 2) + line(156, 260, 252, 260, "ln", 1) + text(204, 276, "triangular = u1 + u2 - 1", "mut s", "middle");
  o += text(36, 300, "uniform: grain strength varies with the value", "mut s");
  o += text(36, 316, "triangular: same grain everywhere (Gjøl 2016)", "mut s");
  o += text(36, 332, "add noise / 255 in the final colour encoding", "mut s");
  o += steps("Filament dithering", ["1 grade, encode, premultiply", "2 uv = pixel / viewport", "   + 0.07 x frame noise", "3 hash -> two fractions", "4 noise = f1 + f2 - 1", "   (tent, -1..1)", "5 rgba += noise / 255", "   (alpha too: premultiplied)", "6 8-bit target rounds", "7 setting: none or temporal", "   (temporal is the default)"]);
  return svg("Output dithering against banding", "A band from plain rounding, the same ramp with triangular noise, and the uniform and triangular noise shapes, beside Filament's steps.", o, 352);
} };
