import { svg, rect, line, circle, text, pline, box, title } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};

D["networking.snapshot-interpolation"] = { alt: "A timeline of server snapshots arriving at a client at irregular moments, one of them lost. The client renders a little behind the newest snapshot, at a render time that sits between two buffered snapshots. The entity position is blended between those two snapshots by the fraction of the way the render time is from the older to the newer one.", svg: () => {
  let o = title("Snapshot interpolation", "Draw remote entities a little in the past, blended between two snapshots");
  o += line(40, 120, 600, 120, "ln", 1.5) + text(40, 104, "server sends a snapshot every 100 ms", "mut s");
  const T = [60, 150, 240, 330, 420, 510]; T.forEach((x, i) => { o += rect(x - 3, 112, 6, 16, i === 3 ? "fa2" : "fa1") + text(x, 146, "t" + i, "mut s", "middle"); });
  o += text(330, 166, "lost", "mut s", "middle");
  o += line(40, 210, 600, 210, "ln", 1.5) + text(40, 194, "client buffer (late, uneven arrival)", "mut s");
  [[60, 95], [150, 205], [240, 268], [420, 470], [510, 560]].forEach(([s, a]) => { o += line(s, 128, a, 204, "a1", 1, "ah1") ; });
  o += line(560, 196, 560, 240, "sk", 1.5) + text(560, 256, "now", "ink s", "middle");
  o += line(300, 196, 300, 240, "a2", 2) + text(300, 256, "render time = now - delay", "ink s", "middle");
  o += box(40, 280, 270, 52, "f = (render - t2) / (t4 - t2)", "fl", "t3 lost: blend t2 to t4");
  o += box(330, 280, 270, 52, "x = x2 + f (x4 - x2)", "sl", "angles: shortest way round");
  return svg("Snapshot interpolation", "Snapshots arrive late and uneven, one is lost; the client renders behind now and blends between the snapshots either side.", o);
} };

D["animation.critically-damped-spring"] = { alt: "A graph of position over time after the target jumps from 0 to 1. The under-damped spring overshoots above 1 and wobbles. The over-damped spring creeps up slowly. The critically damped spring rises quickly and settles on 1 without going past it. Below, the half-life is converted to damping and the exact exponential step is written out.", svg: () => {
  let o = title("Critically damped spring", "Fastest approach to the target with no overshoot");
  const X0 = 50, X1 = 380, Y0 = 212, Y1 = 104; o += line(X0, Y0, X1, Y0, "ln", 1) + line(X0, Y0, X0, 76, "ln", 1) + line(X0, Y1, X1, Y1, "ln", 1, "", "4 3") + text(X0 - 8, Y1 + 4, "1", "mut s", "end") + text(X0 - 8, Y0 + 4, "0", "mut s", "end") + text(X1, Y0 + 18, "time", "mut s", "end");
  const curve = (fn: (t: number) => number) => Array.from({ length: 61 }, (_, i) => { const t = i / 60 * 4; return [X0 + (i / 60) * (X1 - X0), Y0 - fn(t) * (Y0 - Y1)] as [number, number]; });
  o += pline(curve((t) => 1 - Math.exp(-2 * t) * Math.cos(4 * t)), "a2", 2) + pline(curve((t) => 1 - Math.exp(-0.5 * t)), "a3", 2) + pline(curve((t) => 1 - Math.exp(-3 * t) * (1 + 3 * t)), "a1", 2.5);
  o += circle(410, 100, 5, "fa2") + text(422, 104, "under-damped: wobbles", "ink s") + circle(410, 130, 5, "fa1") + text(422, 134, "critical: quick, no overshoot", "ink s") + circle(410, 160, 5, "fa3") + text(422, 164, "over-damped: slow", "ink s");
  o += box(40, 240, 270, 44, "damping = 4 ln 2 / half-life", "fl", "y = damping / 2") + box(330, 240, 270, 44, "j0 = x - goal, j1 = v + j0 y", "fl");
  o += box(40, 296, 560, 44, "x = e^(-y dt) (j0 + j1 dt) + goal,  v = e^(-y dt) (v - j1 y dt)", "sl", "exact for any dt, so frame rate does not change the motion");
  return svg("Critically damped spring", "Under-damped, critical and over-damped responses to a step, with the exact critical update.", o);
} };

D["physics.stable-fluids"] = { alt: "One simulation step on a grid, from left to right. Forces are added to the velocity. The velocity is advected by tracing each cell backwards along the flow. The divergence is measured. A pressure field is found by twenty relaxation passes. The pressure gradient is subtracted so the velocity no longer gathers or spreads. Finally the dye is advected by the corrected velocity.", svg: () => {
  let o = title("Stable fluids, one step", "Trace back along the flow, then remove any squeezing");
  const S: [string, string][] = [["add forces", "input splats"], ["advect u", "trace back"], ["divergence", "spread per cell"], ["pressure", "20 passes"], ["subtract grad", "now no squeeze"], ["advect dye", "trace back"]];
  S.forEach(([a, b], i) => { const x = 24 + i * 100; o += box(x, 80, 88, 56, a, i % 2 ? "sl" : "fl", b); if (i < 5) o += line(x + 89, 108, x + 99, 108, "sk", 1.5, "ah"); });
  const gx = 60, gy = 170, s = 26; for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) o += rect(gx + i * s, gy + j * s, s, s, "ln", 0, ' stroke-width="1"');
  o += circle(gx + 4.5 * s, gy + 2.5 * s, 5, "fa1") + line(gx + 4.5 * s, gy + 2.5 * s, gx + 2.2 * s, gy + 1.4 * s, "a2", 2, "ah2") + circle(gx + 2.2 * s, gy + 1.4 * s, 4, "fa2");
  o += text(gx, gy + 5 * s + 20, "new value = old field sampled where", "mut s") + text(gx, gy + 5 * s + 36, "this cell's flow came from", "mut s");
  o += box(300, 170, 320, 50, "p = (pL + pR + pB + pT - div) / 4", "fl", "one Jacobi pass, repeated");
  o += box(300, 232, 320, 50, "u = u - grad p", "sl", "velocity now conserves mass");
  o += text(300, 310, "never blows up: it only samples and averages", "ink s");
  return svg("Stable fluids, one step", "Forces, semi-Lagrangian advection, divergence, Jacobi pressure solve, gradient subtraction and dye advection.", o);
} };

D["ai.goal-oriented-action-planning"] = { alt: "A small planning graph. The start state says the soldier is unarmed and the enemy is alive; the goal says the enemy is dead. Each action lists its preconditions, effects and a cost. A star search adds cost so far to the number of goal facts still wrong and finds the cheapest chain, draw weapon, load and shoot, ignoring a more expensive approach and melee route.", svg: () => {
  let o = title("Goal-oriented action planning", "A star search over world states instead of map tiles");
  o += box(24, 150, 120, 56, "start", "fl", "unarmed, enemy alive") + box(500, 150, 116, 56, "goal", "sl3", "enemyDead = true");
  const A: [number, number, string, string][] = [[170, 90, "draw (1)", "-> armed"], [290, 90, "load (1)", "needs armed"], [400, 90, "shoot (1)", "needs loaded"], [200, 230, "approach (2)", "-> near"], [350, 230, "melee (5)", "needs near"]];
  A.forEach(([x, y, a, b], i) => { o += box(x, y, 100, 50, a, i < 3 ? "sl" : "fl", b); });
  o += line(144, 170, 168, 120, "a1", 2, "ah1") + line(270, 115, 288, 115, "a1", 2, "ah1") + line(390, 115, 398, 115, "a1", 2, "ah1") + line(500, 120, 520, 148, "a1", 2, "ah1");
  o += line(144, 190, 198, 250, "ln", 1.5, "ah") + line(300, 255, 348, 255, "ln", 1.5, "ah") + line(450, 250, 520, 208, "ln", 1.5, "ah");
  o += text(320, 72, "cheapest plan: cost 3", "ink s", "middle") + text(320, 300, "other route: cost 7", "mut s", "middle");
  o += box(24, 312, 592, 36, "f = cost so far + goal facts still wrong; an action applies when its preconditions match", "fl");
  return svg("Goal-oriented action planning", "Actions with preconditions, effects and costs searched with A star from the start state to the goal.", o);
} };

D["procedural.worley-noise"] = { alt: "A three by three block of grid squares, each with one randomly placed feature point. A sample position sits in the centre square, with lines to all nine points; the shortest is labelled F1 and the second shortest F2. Beside it, three notes describe the patterns from F1 (soft round cells), F2 minus F1 (thin lines along cell borders) and the nearest point's id (flat regions).", svg: () => {
  let o = title("Worley (cellular) noise", "Distance to the nearest scattered points, one point per cell");
  const gx = 40, gy = 80, s = 80; const P: [number, number][] = [[0.3, 0.6], [0.7, 0.3], [0.5, 0.8], [0.2, 0.3], [0.6, 0.55], [0.8, 0.7], [0.4, 0.2], [0.75, 0.5], [0.3, 0.4]];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) o += rect(gx + i * s, gy + j * s, s, s, i === 1 && j === 1 ? "sl" : "ln", 0, ' stroke-width="1"');
  const sx = gx + 1.35 * s, sy = gy + 1.3 * s; const pts = P.map(([u, v], n) => [gx + ((n % 3) + u) * s, gy + (Math.floor(n / 3) + v) * s] as [number, number]);
  const dd = pts.map(([x, y]) => Math.hypot(x - sx, y - sy)); const ord = dd.map((d, i) => [d, i]).sort((a, b) => a[0] - b[0]);
  pts.forEach(([x, y], i) => { const r = ord.findIndex((q) => q[1] === i); o += line(sx, sy, x, y, r === 0 ? "a1" : r === 1 ? "a2" : "ln", r < 2 ? 2 : 1) + circle(x, y, 5, r === 0 ? "fa1" : r === 1 ? "fa2" : "fa3"); });
  o += circle(sx, sy, 6, "fa3") + text(gx, gy + 3 * s + 18, "check own cell and 8 neighbours", "mut s");
  o += circle(320, 96, 5, "fa1") + text(332, 100, "F1: nearest point", "ink s") + circle(320, 120, 5, "fa2") + text(332, 124, "F2: second nearest", "ink s");
  o += box(320, 150, 296, 44, "F1", "fl", "soft round cells, stone, scales") + box(320, 204, 296, 44, "F2 - F1", "sl", "zero on borders: cracks, veins") + box(320, 258, 296, 44, "nearest point id", "fl", "flat Voronoi regions");
  return svg("Worley (cellular) noise", "Feature points per cell, the nine-cell search, and patterns from F1, F2 - F1 and the nearest id.", o);
} };
