import { svg, rect, line, circle, text, pline, box, title, grid } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};

D["animation.fabrik-inverse-kinematics"] = { alt: "Three panels showing one FABRIK iteration on a four-joint arm. In the first, the arm is in its starting pose and a target sits out of reach of the tip. In the backward pass, the tip is moved onto the target and each joint in turn is pulled along the line toward its child until the bone is the right length, which leaves the root out of place. In the forward pass, the root is put back at its fixed base and each joint is pulled along the line toward the next one, leaving the tip close to the target.", svg: () => {
  let o = title("FABRIK inverse kinematics", "Drag joints along lines: tip to root, then root to tip");
  const solve = (p: [number, number][], t: [number, number], back: boolean, fwd: boolean) => { const q = p.map((v) => [...v] as [number, number]); const d = p.slice(1).map((v, i) => Math.hypot(v[0] - p[i][0], v[1] - p[i][1])); const lim = (a: [number, number], b: [number, number], l: number): [number, number] => { const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1; return [a[0] + (dx / m) * l, a[1] + (dy / m) * l]; };
    const n = q.length - 1; if (back) { q[n] = [...t]; for (let i = n - 1; i >= 0; i--) q[i] = lim(q[i + 1], q[i], d[i]); } if (fwd) { q[0] = [...p[0]]; for (let i = 0; i < n; i++) q[i + 1] = lim(q[i], q[i + 1], d[i]); } return q; };
  const P: [number, number][] = [[0, 0], [44, -20], [90, -10], [128, -36]], T: [number, number] = [96, -110];
  const panel = (x0: number, label: string, sub: string, pts: [number, number][], ghost?: [number, number][]) => { const X = (p: [number, number]): [number, number] => [x0 + 30 + p[0], 270 + p[1]];
    o += rect(x0, 78, 196, 230, "fl", 10) + text(x0 + 98, 100, label, "ink", "middle") + text(x0 + 98, 116, sub, "mut s", "middle");
    if (ghost) o += pline(ghost.map(X), "ln", 2, "", "4 3");
    o += rect(x0 + 18, 272, 26, 8, "fa3") + circle(...X(T), 6, "fa2") + pline(pts.map(X), "a1", 3); pts.forEach((p, i) => { o += circle(...X(p), i === 0 ? 5 : 4, i === 0 ? "fa3" : "fa1"); }); };
  const B = solve(P, T, true, false), F = solve(B, T, false, true).map((v, i) => (i === 0 ? P[0] : v)) as [number, number][]; const F2 = solve(P, T, true, true);
  panel(24, "start", "target out of reach of the tip", P);
  panel(222, "backward pass", "tip on target; root drifts off", B, P);
  panel(420, "forward pass", "root pinned back; tip near target", F2, B); void F;
  o += text(24, 330, "each step: p = origin + normalise(p - origin) x bone length", "mut s") + text(24, 346, "repeat until the tip is within tolerance or the iteration cap is reached", "mut s");
  return svg("FABRIK inverse kinematics", "One iteration of FABRIK: a backward pass from the target to the root, then a forward pass from the fixed root to the tip.", o);
} };

D["voxels.dual-contouring"] = { alt: "A two-dimensional grid with a square shape whose corner sits inside one cell. Edges where the inside and outside change are marked with a crossing point and an arrow showing the surface direction there. In each crossed cell, one vertex is placed where the lines through those crossing points meet, which puts a vertex right on the square's corner. Neighbouring cell vertices are joined across every crossed edge. A side note shows the same idea in 3D, where the four cells around a crossed edge give one quad.", svg: () => {
  let o = title("Dual contouring", "One vertex per crossed cell, placed to fit the surface normals");
  const gx = 40, gy = 80, s = 52; o += grid(gx, gy, 5, 5, s);
  const cx = gx + 2.5 * s, cy = gy + 2.5 * s; // solid square with its top-left corner in cell (1,1)
  o += rect(gx + 1.4 * s, gy + 1.45 * s, 3.6 * s, 3.55 * s, "sl", 0);
  const X0 = gx + 1.4 * s, Y0 = gy + 1.45 * s; void cx; void cy;
  // crossings on the edges of cell (1,1) and its neighbours
  const cr: [number, number, number, number][] = [[X0, gy + 2 * s, -1, 0], [gx + 2 * s, Y0, 0, -1], [X0, gy + 3 * s, -1, 0], [gx + 3 * s, Y0, 0, -1], [X0, gy + 4 * s, -1, 0], [gx + 4 * s, Y0, 0, -1]];
  cr.forEach(([x, y, nx, ny]) => { o += circle(x, y, 4, "fa2") + line(x, y, x + nx * 18, y + ny * 18, "a2", 1.5, "ah2"); });
  const V: [number, number][] = [[X0, Y0], [X0, gy + 2.5 * s], [X0, gy + 3.5 * s], [gx + 2.5 * s, Y0], [gx + 3.5 * s, Y0]];
  o += pline([V[2], V[1], V[0], V[3], V[4]], "a1", 3); V.forEach((v, i) => { o += circle(v[0], v[1], i === 0 ? 7 : 5, i === 0 ? "fa3" : "fa1"); });
  o += text(gx + 1.4 * s - 8, Y0 - 12, "corner kept", "ink s", "end");
  o += box(340, 84, 276, 50, "1. crossed edges", "fl", "where inside meets outside, plus normal") + box(340, 144, 276, 50, "2. one vertex per cell", "sl", "minimise sum of squared plane distances");
  o += box(340, 204, 276, 50, "3. join across each edge", "fl", "4 cells around an edge make a quad (3D)") + box(340, 264, 276, 50, "keep the vertex in its cell", "sl2", "flat areas: clamp or bias to centre");
  return svg("Dual contouring", "Crossed edges with normals, one best-fit vertex per crossed cell that keeps the sharp corner, and quads joining neighbouring cells.", o);
} };

D["ai.utility-ai"] = { alt: "Inputs such as health, distance to the enemy and ammo each pass through a response curve, a linear line, a rising quadratic and an S-shaped logistic curve, which turn them into scores between 0 and 1. The scores for each action are combined into one action score. A picker takes the highest scoring action, attack at 0.72 beating heal at 0.41 and flee at 0.18, and a note explains that the current action gets a small bonus so the character does not flip between two close options.", svg: () => {
  let o = title("Utility AI", "Score every option from 0 to 1, re-score often, do the best");
  const curves: [string, (x: number) => number][] = [["linear", (x) => x], ["quadratic x^2", (x) => x * x], ["logistic", (x) => 1 / (1 + Math.exp(-12 * (x - 0.5)))]];
  const ins = ["enemy close", "low health", "ammo left"];
  curves.forEach(([n, fn], i) => { const y = 84 + i * 82, x = 160; o += box(24, y + 8, 116, 44, ins[i], "fl", "0..1") + line(142, y + 30, x - 4, y + 30, "sk", 1.5, "ah");
    o += rect(x, y, 110, 62, "fl", 8) + pline(Array.from({ length: 23 }, (_, k) => { const t = k / 22; return [x + 8 + t * 94, y + 54 - fn(t) * 46] as [number, number]; }), "a1", 2) + text(x + 55, y + 76, n, "mut s", "middle"); });
  const acts: [string, number][] = [["attack", 0.72], ["heal", 0.41], ["flee", 0.18]];
  acts.forEach(([n, v], i) => { const y = 96 + i * 62; o += line(274, 114 + i * 82, 316, y + 18, "ln", 1) + text(324, y + 14, n, "ink s") + rect(380, y, 160, 26, "fl", 6) + rect(380, y, 160 * v, 26, i === 0 ? "sl" : "sl3", 6) + text(548, y + 18, v.toFixed(2), i === 0 ? "ink s" : "mut s"); });
  o += box(324, 290, 292, 50, "pick highest: attack", "sl", "current action gets a small bonus (inertia)");
  return svg("Utility AI", "Inputs pass through response curves to scores, actions combine scores, and the picker takes the best, with a bonus for the running action.", o);
} };

D["ai.flow-field-pathfinding"] = { alt: "Three grids side by side. The cost field marks walls and slow ground such as swamp. The integration field shows the cost to reach the goal from each square, spreading outwards from the goal like a ripple and flowing around the walls. The flow field shows an arrow in each square pointing to its cheapest neighbour, so arrows bend around the walls towards the goal. Several units sit on the flow field and simply follow the arrows.", svg: () => {
  let o = title("Flow field pathfinding", "One search from the goal serves every unit");
  const N = 6, s = 28, wall = (i: number, j: number) => i === 3 && j >= 1 && j <= 4, swamp = (i: number, j: number) => i === 1 && j === 4, G: [number, number] = [5, 2];
  const cost = (i: number, j: number) => (wall(i, j) ? 255 : swamp(i, j) ? 3 : 1);
  const D2: number[][] = Array.from({ length: N }, () => Array(N).fill(Infinity)); D2[G[1]][G[0]] = 0; let changed = true;
  while (changed) { changed = false; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (wall(i, j)) continue; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= N || b >= N || wall(a, b)) continue; const v = D2[b][a] + cost(i, j); if (v < D2[j][i]) { D2[j][i] = v; changed = true; } } } }
  const panel = (x0: number, label: string, cell: (i: number, j: number, x: number, y: number) => string) => { o += text(x0 + (N * s) / 2, 82, label, "ink", "middle"); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = x0 + i * s, y = 96 + j * s; o += rect(x, y, s, s, wall(i, j) ? "fa3" : "fl", 0, ' stroke="var(--d-line,#334150)" stroke-width="1"') + cell(i, j, x, y); } o += circle(x0 + (G[0] + 0.5) * s, 96 + (G[1] + 0.5) * s, 6, "fa2"); };
  panel(24, "cost field", (i, j, x, y) => (swamp(i, j) ? rect(x + 3, y + 3, s - 6, s - 6, "sl2", 4) + text(x + s / 2, y + 18, "3", "ink s", "middle") : wall(i, j) ? "" : text(x + s / 2, y + 18, "1", "mut s", "middle")));
  panel(230, "integration field", (i, j, x, y) => (wall(i, j) ? "" : text(x + s / 2, y + 18, String(D2[j][i]), "ink s", "middle")));
  panel(436, "flow field", (i, j, x, y) => { if (wall(i, j) || (i === G[0] && j === G[1])) return ""; let best: [number, number] = [0, 0], bv = D2[j][i]; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= N || b >= N || wall(a, b)) continue; if (di && dj && (wall(i + di, j) || wall(i, j + dj))) continue; if (D2[b][a] < bv) { bv = D2[b][a]; best = [di, dj]; } } const m = Math.hypot(best[0], best[1]) || 1; return line(x + s / 2 - (best[0] / m) * 8, y + s / 2 - (best[1] / m) * 8, x + s / 2 + (best[0] / m) * 8, y + s / 2 + (best[1] / m) * 8, "a1", 1.5, "ah1"); });
  o += text(24, 300, "cost: 1 to enter, 3 for swamp, purple = wall", "mut s") + text(230, 300, "cost to goal, grown out from the goal", "mut s") + text(436, 300, "arrow to the cheapest neighbour", "mut s");
  o += text(24, 330, "Units read the arrow under them each tick; no per-unit path search.", "ink s");
  return svg("Flow field pathfinding", "Cost field, integration field grown from the goal around a wall, and the flow field of arrows to the cheapest neighbour.", o);
} };

D["physics.spatial-hash-grid"] = { alt: "Seven circles over a square grid, each with a dashed bounding box. Orange lines join only circles whose boxes share a grid cell, giving 4 candidate pairs instead of 21 all-pairs tests. Four steps on the right. Cell equals floor of position over cell size; slot equals hash of column and row mod table size, so an endless world fits a fixed table; pair objects in the same slot, counting shared cells to report each pair once; then run the exact test, since hash collisions only cost time.", svg: () => {
  let o = title("Spatial hash grid", "Only test objects that share a grid cell");
  const gx = 30, gy = 80, s = 44; o += grid(gx, gy, 6, 5, s);
  const C: [number, number, number][] = [[0.6, 0.7, 0.3], [1.05, 0.9, 0.28], [3.5, 1.4, 0.35], [3.9, 1.8, 0.3], [2.2, 3.4, 0.3], [5.2, 4.3, 0.32], [4.5, 3.2, 0.25]];
  const cells = (c: [number, number, number]) => { const r: string[] = []; for (let j = Math.floor(c[1] - c[2]); j <= Math.floor(c[1] + c[2]); j++) for (let i = Math.floor(c[0] - c[2]); i <= Math.floor(c[0] + c[2]); i++) r.push(i + "," + j); return r; };
  const pairs: [number, number][] = []; for (let a = 0; a < C.length; a++) for (let b = a + 1; b < C.length; b++) if (cells(C[a]).some((k) => cells(C[b]).includes(k))) pairs.push([a, b]);
  C.forEach((c) => { o += rect(gx + (c[0] - c[2]) * s, gy + (c[1] - c[2]) * s, 2 * c[2] * s, 2 * c[2] * s, "ln", 0, ' stroke-dasharray="3 3"') + circle(gx + c[0] * s, gy + c[1] * s, c[2] * s, "sl"); });
  pairs.forEach(([a, b]) => { o += line(gx + C[a][0] * s, gy + C[a][1] * s, gx + C[b][0] * s, gy + C[b][1] * s, "a2", 2.5); });
  o += text(gx, gy + 5 * s + 20, pairs.length + " candidate pairs instead of " + (C.length * (C.length - 1)) / 2 + " all-pairs tests", "ink s");
  o += box(330, 80, 286, 50, "cell = floor(position / h)", "fl", "h about one object across") + box(330, 140, 286, 50, "slot = hash(col, row) mod n", "sl", "endless world, fixed-size table");
  o += box(330, 200, 286, 50, "pair objects in the same slot", "fl", "count shared cells to report once") + box(330, 260, 286, 50, "exact test on candidates", "sl2", "hash collisions only cost time");
  return svg("Spatial hash grid", "Objects mapped to grid cells by their bounding boxes, cells hashed into a table, and candidate pairs only between objects that share a cell.", o);
} };
