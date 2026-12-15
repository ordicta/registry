import { svg, rect, line, circle, text, title, pline } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); const dy = Math.min(19, 222 / rows.length); rows.forEach((t, i) => { o += text(410, 116 + i * dy, t, "mut s"); }); return o; };

// Freeverb (SoLoud's port of Jezar's public-domain Freeverb, Zlib): 8 parallel damped combs, then 4 series all-passes.
D["audio.freeverb-reverb"] = { alt: "Left, the signal flow for one channel. The left and right inputs are added and scaled by 0.015, then split into eight comb filters drawn as a stack of boxes labelled with their delay lengths from 1116 to 1617 samples, each with a feedback loop that passes through a small low-pass. Their outputs are summed and pass through four all-pass boxes in a row (556, 441, 341, 225 samples) to the wet output, which is mixed with the dry input. Below, a sketch of the impulse response: sparse echoes at first that grow denser and fade. Right, the steps run for each sample.", svg: () => {
  let o = title("Freeverb: damped combs then all-passes", "Eight parallel feedback combs make the decay; four all-passes make it dense");
  o += rect(24, 70, 360, 270, "fl", 10);
  o += rect(34, 128, 44, 40, "sl", 6) + text(56, 145, "L+R", "ink s", "middle") + text(56, 160, "x0.015", "mut s", "middle");
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617];
  combs.forEach((n, i) => { const y = 100 + i * 15.5; o += rect(98, y, 74, 13, "sl3", 3) + text(135, y + 10, "comb " + n, "ink s", "middle"); o += line(78, 148, 98, y + 6.5, "ln", 1); o += line(172, y + 6.5, 190, 148, "ln", 1); });
  o += pline([[172, 106.5], [182, 106.5], [182, 93], [92, 93], [92, 106.5], [98, 106.5]], "a2", 1.2);
  o += text(36, 86, "each comb: feedback through a low-pass", "a2 s");
  o += circle(196, 148, 7, "fl") + text(196, 152, "+", "ink s", "middle");
  const aps = [556, 441, 341, 225];
  aps.forEach((n, i) => { const x = 214 + i * 42; o += rect(x, 136, 34, 24, "sl2", 4) + text(x + 17, 152, String(n), "ink s", "middle"); if (i < 3) o += line(x + 35, 148, x + 41, 148, "sk", 1.2, "ah"); });
  o += line(203, 148, 213, 148, "sk", 1.2, "ah") + text(297, 128, "4 all-passes in series", "mut s", "middle");
  o += text(300, 182, "wet x3, width mix, + dry", "mut s", "middle");
  o += text(34, 236, "right channel: every delay 23 samples longer", "a1 s");
  // impulse response sketch: echoes from the combs, denser and quieter over time
  const y0 = 316; o += line(36, y0, 372, y0, "ln", 1);
  let s = 11; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 150; i++) { const t = i < 8 ? 0.06 + i * 0.012 : 0.06 + rnd() * 0.94; const x = 36 + t * 336, a = Math.exp(-3.2 * t) * (0.5 + rnd() * 0.5) * 52; o += line(x, y0, x, y0 - a, i < 8 ? "a2" : "a1", 1); }
  o += text(36, 256, "impulse response: sparse, then dense, then fading", "mut s");
  o += steps("Per sample (SoLoud)", ["x = (left + right) x 0.015", "for each of 8 combs:", "  out = buffer[i]", "  store = out x (1-d) + store x d", "  buffer[i] = x + store x fb", "sum the 8 outputs", "for each of 4 all-passes:", "  b = buffer[i]; y = b - in", "  buffer[i] = in + b x 0.5", "mix wet L, wet R and dry", "fb = room x 0.28 + 0.7", "d = damp x 0.4"]);
  return svg("Freeverb comb and all-pass reverb", "Eight damped feedback combs in parallel and four all-passes in series for one channel, an impulse response sketch, and the per-sample steps.", o, 352);
} };

// Virtual voices (SoLoud, Zlib): many virtual voices, only the loudest few are mixed; oldest unprotected voice is stolen.
D["audio.virtual-voices"] = { alt: "Left, a row of twelve voice slots, each drawn as a bar whose height is its overall volume. Two are marked must tick and sit first in the active list; the remaining ones are sorted by volume and the loudest fill the rest of a budget of six active voices, drawn highlighted, while the quiet ones are drawn faded as virtual. Below, a full table where a new sound arrives and replaces the slot holding the oldest unprotected voice, shown by its play index. Right, the steps used to rebuild the active list and to find a slot.", svg: () => {
  let o = title("Virtual voices and voice stealing", "Every sound keeps a slot; only the loudest few are mixed each block");
  o += rect(24, 70, 360, 270, "fl", 10);
  const vol = [0.9, 0.08, 0.6, 0.3, 0.72, 0.15, 0.45, 0.05, 0.55, 0.2, 0.35, 0.12], must = [1, 7];
  const order = [...must, ...vol.map((_, i) => i).filter((i) => !must.includes(i)).sort((a, b) => vol[b] - vol[a])]; const active = new Set(order.slice(0, 6));
  vol.forEach((v, i) => { const x = 40 + i * 28, hgt = v * 90; const on = active.has(i); o += rect(x, 180 - hgt, 20, hgt, on ? (must.includes(i) ? "sl2" : "sl") : "fl", 3) + rect(x, 90, 20, 90, "ln", 3, ' stroke-width="1" fill="none"'); o += text(x + 10, 196, String(i), on ? "ink s" : "mut s", "middle"); if (must.includes(i)) o += text(x + 10, 86, "tick", "a2 s", "middle"); });
  o += text(40, 214, "active budget 6: 2 must-tick first, then the 4 loudest", "a1 s");
  o += text(40, 230, "faded voices keep their slot but are not mixed", "mut s");
  // stealing
  const pi = [7, 3, 9, 4], prot = [false, true, false, false];
  pi.forEach((p, i) => { const x = 40 + i * 70; o += rect(x, 258, 62, 30, i === 3 ? "sl2" : "sl3", 5) + text(x + 31, 272, "play #" + p, "ink s", "middle") + text(x + 31, 284, prot[i] ? "protected" : i === 3 ? "stolen" : "", prot[i] ? "a1 s" : "a2 s", "middle"); });
  o += text(40, 250, "table full: new sound takes the oldest unprotected slot", "mut s");
  o += line(332, 273, 318, 273, "a2", 1.5, "ah2") + text(336, 277, "new", "a2 s");
  o += text(40, 310, "slot 1 has the lowest play index but is protected,", "mut s") + text(40, 326, "so slot 3 (play index 4) is stopped and reused", "mut s");
  o += steps("SoLoud", ["start a sound:", "  first empty slot, else", "  stop lowest play index", "  that is not protected", "before mixing (if dirty):", "  gather playing, audible", "  voices + must-tick ones", "  must-tick go first", "  if more than the limit:", "    partial sort by volume", "  mix only that list", "3D update: volume < 0.001", "  -> inaudible (wait,", "  keep ticking or kill)"]);
  return svg("Virtual voices and voice stealing", "Twelve voices as volume bars with six chosen for mixing, a full voice table where the oldest unprotected voice is stolen, and the steps SoLoud follows.", o, 352);
} };

// Bresenham lines (libtcod, BSD-3-Clause): one cell per step on the major axis, sideways when the error goes negative.
D["geometry.bresenham-lines"] = { alt: "Left, a grid with a straight line drawn from cell (0, 0) to cell (9, 4). The cells the Bresenham method picks are filled: one per column, moving up a row only at some steps. Next to each column the error counter is written, dropping by twice the rise each step and jumping back up by twice the run when it goes below zero. Below the grid, a small example where the line from (0, 0) to (2, 1) passes through a different middle cell from the line traced back from (2, 1). Right, the setup and per-step rules libtcod uses.", svg: () => {
  let o = title("Bresenham lines on a grid", "Always step on the longer axis; step sideways when the error counter goes negative");
  o += rect(24, 70, 360, 270, "fl", 10);
  const s = 30, x0 = 40, y0 = 80, cols = 11, rows = 5;
  for (let i = 0; i <= cols; i++) o += line(x0 + i * s, y0, x0 + i * s, y0 + rows * s, "ln", 1);
  for (let j = 0; j <= rows; j++) o += line(x0, y0 + j * s, x0 + cols * s, y0 + j * s, "ln", 1);
  // line (0,0)->(9,4), y grows downward in the drawing from the bottom row
  const X1 = 9, Y1 = 4; let x = 0, y = 0, dx = 2 * X1, dy = 2 * Y1, e = X1; const cells: [number, number, number][] = [[0, 0, e]];
  while (x !== X1) { x++; e -= dy; if (e < 0) { y++; e += dx; } cells.push([x, y, e]); }
  const cx = (c: number) => x0 + c * s, cy = (r: number) => y0 + (rows - 1 - r) * s;
  cells.forEach(([c, r, ev]) => { o += rect(cx(c) + 2, cy(r) + 2, s - 4, s - 4, "sl", 4); o += text(cx(c) + s / 2, cy(r) + 19, String(ev), "ink s", "middle"); });
  o += line(cx(0) + s / 2, cy(0) + s / 2, cx(X1) + s / 2, cy(Y1) + s / 2, "a2", 1.5);
  o += text(40, 250, "(0,0) to (9,4): numbers are the error after each step", "mut s");
  o += text(40, 266, "error starts at 9, minus 8 each step, plus 18 when below 0", "a1 s");
  // asymmetry mini example
  const m = 16, mx = 52, my = 284;
  const mini = (ox: number, pts: [number, number][], lab: string) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) o += rect(ox + i * m, my + (1 - j) * m, m, m, pts.some((p) => p[0] === i && p[1] === j) ? "sl2" : "fl", 0) + rect(ox + i * m, my + (1 - j) * m, m, m, "ln", 0, ' stroke-width="1" fill="none"'); o += text(ox + 1.5 * m, my + 2 * m + 14, lab, "mut s", "middle"); };
  mini(mx, [[0, 0], [1, 0], [2, 1]], "(0,0) to (2,1)"); mini(mx + 120, [[0, 0], [1, 1], [2, 1]], "(2,1) to (0,0)");
  o += text(270, 300, "not symmetric:", "a2 s") + text(270, 316, "trace from the viewer", "a2 s");
  o += steps("libtcod", ["setup:", "  dx, dy and their signs", "  major = longer axis", "  error = |major delta|", "  double dx and dy", "each step:", "  at the end? stop", "  move 1 on the major axis", "  error -= |2 x minor|", "  if error < 0:", "    move 1 on the minor axis", "    error += |2 x major|", "field of view: cast a line", "  to every border cell"]);
  return svg("Bresenham lines on a grid", "A line from (0,0) to (9,4) on a grid with the chosen cells and error values, an asymmetry example, and libtcod's rules.", o, 352);
} };

// Nine-slice (Phaser NineSlice.js, MIT): corners fixed, edges stretch in one direction, centre in both; optional tiling.
D["ui.nine-slice-scaling"] = { alt: "Left top, a small square source image with a rounded border, cut by four dashed lines into a 3 by 3 grid of corners, edges and centre. An arrow leads to the same frame drawn much wider and a little taller: the four corners are the same size as in the source, the top and bottom edges are stretched sideways, the left and right edges stretched up and down, and the centre fills the rest. Below, the same wide panel in tile mode, with the middle strip repeated ten times. Right, the steps for computing positions and texture coordinates.", svg: () => {
  let o = title("Nine-slice scaling", "Corners keep their size; edges stretch one way; the centre stretches both ways");
  o += rect(24, 70, 360, 270, "fl", 10);
  const frame = (x: number, y: number, w: number, h: number, b: number, cls: string) => rect(x, y, w, h, cls, Math.min(10, b * 0.6)) + rect(x + b * 0.35, y + b * 0.35, w - b * 0.7, h - b * 0.7, "ln", Math.min(6, b * 0.4), ' stroke-width="1.5" fill="none"');
  // source 48x48 at 1.4x, border 16
  const sx = 40, sy = 90, S = 67, B = 22; o += frame(sx, sy, S, S, B, "sl3");
  for (const d of [B, S - B]) { o += line(sx + d, sy - 4, sx + d, sy + S + 4, "a2", 1, "", "3 3"); o += line(sx - 4, sy + d, sx + S + 4, sy + d, "a2", 1, "", "3 3"); }
  o += text(36, sy + S + 18, "48 x 48, borders 16", "mut s");
  o += line(sx + S + 10, sy + S / 2, 134, sy + S / 2, "sk", 1.5, "ah");
  // stretched 200x100 drawn at scale
  const tx = 140, ty = 84, TW = 232, TH = 96; o += frame(tx, ty, TW, TH, B, "sl3");
  for (const d of [B, TW - B]) o += line(tx + d, ty, tx + d, ty + TH, "a1", 1, "", "3 3");
  for (const d of [B, TH - B]) o += line(tx, ty + d, tx + TW, ty + d, "a1", 1, "", "3 3");
  o += text(tx + B / 2, ty + B / 2 + 4, "1", "ink s", "middle") + text(tx + TW / 2, ty + B / 2 + 4, "2: stretch x", "ink s", "middle") + text(tx + B / 2, ty + TH / 2 + 4, "4", "ink s", "middle") + text(tx + TW / 2, ty + TH / 2 + 4, "5: stretch both", "ink s", "middle") + text(tx + TW - B / 2, ty + TH / 2 + 4, "6", "ink s", "middle");
  o += text(tx + TW / 2, ty + TH + 16, "200 x 100: corners still 16 pixels", "mut s", "middle");
  // tile mode strip
  const yy = 226, tw = (TW - 2 * B) / 10; o += frame(tx, yy, TW, 50, B, "sl3");
  for (let i = 0; i <= 10; i++) o += line(tx + B + i * tw, yy, tx + B + i * tw, yy + 50, "a2", 1, "", i === 0 || i === 10 ? "" : "2 2");
  o += text(tx + TW / 2, yy + 66, "tile mode: floor(168 / 16) = 10 copies, 16.8 each", "a2 s", "middle");
  o += text(40, 250, "texture cut lines", "ink s") + text(40, 266, "u = 16/48, 32/48", "mut s") + text(40, 282, "never change", "mut s") + text(40, 298, "on resize", "mut s");
  o += steps("Phaser NineSlice", ["texture cuts (from the image):", "  u = left / w, 1 - right / w", "  v = top / h, 1 - bottom / h", "position cuts (from the size):", "  x = 0, left, W - right, W", "  y = 0, top, H - bottom, H", "tile mode:", "  n = max(1, floor(middle /", "      source middle))", "emit rows of quads:", "  cap, n middles, cap", "minimum size:", "  left + right by top + bottom"]);
  return svg("Nine-slice scaling", "A source image cut into nine parts, the same frame stretched wide with fixed corners, a tiled version, and the steps for positions and texture coordinates.", o, 352);
} };

// Single-pass downsampler (AMD FidelityFX SPD, MIT): per-tile reduction in shared memory, last workgroup finishes the chain.
D["rendering.single-pass-downsampler"] = { alt: "Left, a source image split into a 4 by 4 grid of 64 by 64 pixel tiles, each handled by its own workgroup. Each tile is shown shrinking through six levels, 32, 16, 8, 4, 2 and 1 pixel wide, inside the workgroup. A global counter box counts finished workgroups from 1 to 16; the workgroup that reads 15 is highlighted as the last one. It gathers the 1 pixel results of all tiles, a 4 by 4 image, and builds the remaining levels down to 1 by 1. Right, the steps of the single dispatch.", svg: () => {
  let o = title("Single-pass mip chain downsampling", "Each workgroup shrinks its own tile; the last one to finish builds the small levels");
  o += rect(24, 70, 360, 270, "fl", 10);
  const gx = 40, gy = 86, t = 34; const done = [3, 7, 0, 12, 9, 14, 1, 5, 11, 2, 15, 8, 6, 13, 4, 10];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const k = j * 4 + i, last = done[k] === 15; o += rect(gx + i * t, gy + j * t, t - 3, t - 3, last ? "sl2" : "sl", 3); o += text(gx + i * t + (t - 3) / 2, gy + j * t + 20, String(done[k]), last ? "ink s" : "mut s", "middle"); }
  o += text(gx, gy + 4 * t + 14, "16 tiles of 64 x 64,", "mut s") + text(gx, gy + 4 * t + 28, "one workgroup each;", "mut s") + text(gx, gy + 4 * t + 42, "number = counter", "mut s") + text(gx, gy + 4 * t + 56, "value it read", "mut s");
  // one tile's levels
  let x = 192; const sizes = [32, 16, 8, 4, 2, 1]; o += text(192, 92, "per group, in shared memory", "ink s");
  sizes.forEach((n, i) => { const w = 6 + n * 0.9; o += rect(x, 104 + (32 * 0.9 + 6 - w) / 2, w, w, "sl3", 2); o += text(x + w / 2, 152, String(n), "mut s", "middle"); x += w + 10; });
  o += text(192, 168, "levels 0 to 5: 32, 16, 8, 4, 2, 1", "a1 s");
  o += rect(192, 184, 176, 36, "fl", 6) + rect(192, 184, 176, 36, "ln", 6, ' stroke-width="1" fill="none"') + text(280, 200, "atomic counter += 1", "ink s", "middle") + text(280, 214, "read 15 = 16 - 1: I am last", "a2 s", "middle");
  // last group's work
  let x2 = 192; [4, 2, 1].forEach((n, i) => { const w = 10 + n * 6; o += rect(x2, 240 + (34 - w) / 2, w, w, "sl2", 2); o += text(x2 + w / 2, 290, n + "x" + n, "mut s", "middle"); if (i < 2) o += line(x2 + w + 2, 257, x2 + w + 12, 257, "sk", 1.2, "ah"); x2 += w + 16; });
  o += text(192, 306, "last group reads level 5 (4 x 4 here)", "a2 s") + text(192, 322, "and builds the remaining levels", "a2 s");
  o += steps("FidelityFX SPD", ["dispatch: 1 group per 64x64", "  tile, 256 threads each", "each group:", "  level 0: 2x2 reduce of the", "    source, 4 blocks per thread", "  level 1: share via LDS", "    or wave ops", "  levels 2-5: barrier, reduce", "if more than 6 levels:", "  thread 0: counter += 1", "  barrier; not last? exit", "last group: reset counter,", "  read level 5, build 6-11"]);
  return svg("Single-pass mip chain downsampling", "Sixteen tiles each reduced by their own workgroup through six levels, a global counter electing the last group, which builds the final levels, and the SPD steps.", o, 352);
} };
