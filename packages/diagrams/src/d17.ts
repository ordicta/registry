import { svg, rect, line, circle, text, pline, title, poly } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
type P = [number, number];

D["animation.inertialization"] = { alt: "Left, a graph of a joint value over time. The old animation (faint dashed grey) runs until a switch at the dashed vertical line; the new animation (purple) starts elsewhere. The output (blue) leaves the switch with the old animation's position and slope and curves onto the new animation. Below it, the offset starts at the gap between the two and decays smoothly to zero. Right, a panel with the two steps: at the switch store offset = old output minus new pose, for position and velocity; every frame decay the offset with a critically damped spring and add it to the new pose.", svg: () => {
  let o = title("Inertialization", "Keep the old motion as an offset at the switch, then decay the offset to zero");
  o += rect(24, 70, 360, 270, "fl", 10); const X = (t: number) => 40 + t * 330, ts = 0.42, hl = 0.12;
  const old = (t: number) => 0.6 * Math.sin(5 * t + 0.4), neu = (t: number) => -0.35 + 0.25 * Math.sin(9 * t + 2), dold = (t: number) => 3 * Math.cos(5 * t + 0.4), dneu = (t: number) => 2.25 * Math.cos(9 * t + 2);
  const y = 175, sy = 70, y2 = 300, sy2 = 22;
  let ox = old(ts) - neu(ts), ov = dold(ts) - dneu(ts); const offStart = ox; const out: P[] = [], off: P[] = [], a: P[] = [], b: P[] = [];
  for (let i = 0; i <= 100; i++) { const t = i / 100; a.push([X(t), y - old(t) * sy]); if (t >= ts) b.push([X(t), y - neu(t) * sy]); }
  for (let t = 0; t <= ts; t += 0.01) out.push([X(t), y - old(t) * sy]);
  const dt = 0.005, k = (4 * Math.LN2) / hl / 2; for (let t = ts; t <= 1; t += dt) { out.push([X(t), y - (neu(t) + ox) * sy]); off.push([X(t), y2 - (ox / offStart) * sy2]); const j1 = ov + ox * k, e = Math.exp(-k * dt); ox = e * (ox + j1 * dt); ov = e * (ov - j1 * k * dt); }
  o += pline(a, "ln", 1.5, "", "4 4") + pline(b, "a3", 1.5) + pline(out, "a1", 3) + line(X(ts), 104, X(ts), 326, "mut", 1, "", "3 4") + text(X(ts) - 4, 286, "switch", "mut s", "end");
  o += line(30, y2, 378, y2, "ln", 1) + pline(off, "a2", 2) + text(40, 270, "offset decays to 0", "ink s") + text(40, 96, "old (grey), new (purple), output (blue)", "ink s");
  o += rect(398, 70, 218, 270, "fl", 10) + text(410, 92, "Spring-It-On inertialization.c", "ink");
  ["at the switch:", "  off_x = old_x + off_x - new_x", "  off_v = old_v + off_v - new_v", "every frame:", "  decay off with a critically", "  damped spring (half-life)", "  out_x = new_x + off_x", "  out_v = new_v + off_v", "no second animation is", "evaluated after the switch"].forEach((t, i) => { o += text(410, 118 + i * 20, t, i === 0 || i === 3 ? "ink s" : "mut s"); });
  return svg("Inertialization", "A switch between two animations: the offset between them is stored at the switch and decays to zero while being added to the new animation.", o, 352);
} };

D["geometry.quickhull"] = { alt: "Left, a 2D cloud of points and a hull edge from a to b. The point p furthest beyond that edge is marked; the triangle a, p, b is shaded, the points inside it are dim because they are discarded, and the points beyond the new edges a-p and p-b stay bright. Right, the same step in 3D as a list: take a face's furthest outside point as the eye, find the faces it sees, walk their border to get the horizon, fan new faces from the horizon to the eye, merge nearly flat neighbours, and reassign the freed points.", svg: () => {
  let o = title("Quickhull", "Furthest point beyond an edge or face is on the hull; everything inside the new triangle is thrown away");
  o += rect(24, 70, 360, 270, "fl", 10);
  const a: P = [60, 290], b: P = [350, 270], pp: P = [190, 120]; const S = (q: P): P => q;
  const pts: P[] = [[120, 230], [170, 250], [250, 240], [210, 200], [150, 190], [280, 220], [230, 170], [100, 180], [300, 170], [140, 140], [260, 130], [90, 250], [320, 240], [200, 260]];
  const side = (u: P, v: P, q: P) => (v[0] - u[0]) * (q[1] - u[1]) - (v[1] - u[1]) * (q[0] - u[0]);
  o += poly([a, pp, b], "sl3", 0) + line(...a, ...b, "a2", 2.5) + line(...a, ...pp, "a3", 1.5, "", "4 4") + line(...pp, ...b, "a3", 1.5, "", "4 4");
  for (const q of pts) { const inside = side(a, pp, q) > 0 && side(pp, b, q) > 0 && side(b, a, q) > 0; o += circle(...S(q), inside ? 3 : 4, inside ? "fl" : "fa1", inside ? ' stroke="var(--d-muted,#8b98a5)" stroke-width="1"' : ""); }
  o += circle(...pp, 6, "fa2") + text(pp[0] + 10, pp[1] - 6, "p: furthest beyond a-b", "ink s") + text(a[0] - 4, a[1] + 18, "a", "ink") + text(b[0], b[1] + 18, "b", "ink");
  o += text(36, 92, "dim points inside triangle a-p-b: discarded", "ink s");
  o += rect(398, 70, 218, 270, "fl", 10) + text(410, 92, "quickhull3d, one iteration", "ink");
  ["1 face with outside points;", "   eye = its furthest point", "2 faces the eye sees (distance", "   above plane > tolerance)", "3 horizon: edges between seen", "   and unseen faces, in order", "4 new face per horizon edge,", "   joined to its neighbours", "5 merge faces that are not", "   clearly convex", "6 reassign orphaned points"].forEach((t, i) => { o += text(410, 116 + i * 19, t, "mut s"); });
  return svg("Quickhull", "One quickhull step in 2D, and the equivalent 3D step with eye point, visible faces and horizon.", o, 352);
} };

D["ai.monte-carlo-tree-search"] = { alt: "Four boxes in a row show one simulation of Monte Carlo tree search on a small tree. Select: from the root, an arrow path picks the child with the highest score, mean reward plus c times the square root of log N over n. Expand: a node visited before gets its children added. Simulate: a dashed zigzag shows random moves to the end of the game, ending in a result of plus one. Back up: arrows climb the same path, adding one visit and the result to every node. A note below says the move finally played is the root's most visited child, not the one with the best average.", svg: () => {
  let o = title("Monte Carlo tree search", "Select, expand, simulate, back up; repeat thousands of times, then play the most visited move");
  const panel = (x: number, name: string) => rect(x, 76, 140, 210, "fl", 10) + text(x + 70, 98, name, "ink", "middle");
  const tree = (x: number, hi: number[]) => { let s = ""; const n: P[] = [[x + 70, 124], [x + 36, 170], [x + 104, 170], [x + 18, 216], [x + 54, 216], [x + 88, 216], [x + 122, 216]]; const e = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
    for (const [i, j] of e) s += line(...n[i], ...n[j], hi.includes(j) && hi.includes(i) ? "a1" : "ln", hi.includes(j) && hi.includes(i) ? 2.5 : 1); n.forEach((q, i) => { s += circle(...q, 7, hi.includes(i) ? "fa1" : "fl", ' stroke="var(--d-line,#334150)" stroke-width="1.5"'); }); return { s, n }; };
  let t = tree(24, [0, 2, 5]); o += panel(24, "1 select") + t.s + text(94, 256, "mean + c sqrt(ln N / n)", "mut s", "middle");
  t = tree(176, [0, 2, 5]); o += panel(176, "2 expand") + t.s + line(t.n[5][0], t.n[5][1] + 7, t.n[5][0] - 12, 252, "a2", 1.5) + line(t.n[5][0], t.n[5][1] + 7, t.n[5][0] + 12, 252, "a2", 1.5) + circle(t.n[5][0] - 12, 256, 5, "fa2") + circle(t.n[5][0] + 12, 256, 5, "fa2") + text(246, 278, "children added", "mut s", "middle");
  t = tree(328, [0, 2, 5]); o += panel(328, "3 simulate") + t.s + pline([t.n[5], [t.n[5][0] - 10, 236], [t.n[5][0] + 6, 250], [t.n[5][0] - 8, 264]], "a2", 1.5, "", "3 3") + text(t.n[5][0] - 8, 280, "+1", "ink s", "middle");
  t = tree(480, [0, 2, 5]); o += panel(480, "4 back up") + t.s; for (const [i, j] of [[5, 2], [2, 0]]) o += line(t.n[i][0] + 9, t.n[i][1] - 4, t.n[j][0] + 9, t.n[j][1] + 4, "a3", 1.5, "ah");
  o += text(550, 256, "n += 1, w += result", "mut s", "middle") + text(550, 270, "(from the mover's view)", "mut s", "middle");
  o += text(24, 312, "OpenSpiel mcts.py: expand on the second visit, random rollouts, back up each mover's result.", "mut s");
  o += text(24, 330, "Play the child with the most visits (proven wins first), not the best average.", "ink s");
  return svg("Monte Carlo tree search", "The four phases of one simulation drawn on a small tree.", o, 344);
} };

D["voxels.palette-compression"] = { alt: "Left, a 4 by 4 corner of a chunk section with block names: stone, dirt, grass and air. An arrow leads to a palette table that maps index 0 to air, 1 to stone, 2 to dirt and 3 to grass, and then to the same grid holding small indices instead of full ids. Below, a 64-bit word is drawn as sixteen 4-bit cells, and a second word as twelve 5-bit cells with 4 grey unused bits at the end, labelled no value straddles two words. Right, a ladder of states: one type uses 0 bits, 2 to 16 types use 4 bits, up to 256 types use 5 to 8 bits, and more than that switches to direct global ids.", svg: () => {
  let o = title("Palette compression", "Store each block as a small index into a per-section list of block types, packed into 64-bit words");
  const names = ["air", "stone", "dirt", "grass"], grid = [[3, 3, 0, 0], [2, 2, 3, 0], [1, 2, 2, 3], [1, 1, 1, 2]], cls = ["fl", "sl", "sl2", "sl3"];
  o += rect(24, 70, 360, 270, "fl", 10);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const v = grid[r][c]; o += rect(36 + c * 34, 90 + r * 26, 32, 24, cls[v], 3) + text(52 + c * 34, 106 + r * 26, names[v], "ink s", "middle"); }
  o += line(178, 140, 196, 140, "sk", 1.5, "ah");
  names.forEach((n, i) => { o += rect(202, 98 + i * 24, 26, 20, cls[i], 3) + text(215, 112 + i * 24, String(i), "ink s", "middle") + text(234, 112 + i * 24, n, "mut s"); });
  o += text(202, 90, "palette", "mut s");
  o += line(282, 140, 298, 140, "sk", 1.5, "ah"); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o += text(312 + c * 16, 106 + r * 26, String(grid[r][c]), "ink m", "middle");
  const word = (y: number, bits: number) => { const per = Math.floor(64 / bits); let s = ""; for (let e = 0; e < per; e++) s += rect(36 + e * bits * 5.2, y, bits * 5.2 - 1, 18, e % 2 ? "sl" : "sl3", 2); if (per * bits < 64) s += rect(36 + per * bits * 5.2, y, (64 - per * bits) * 5.2 - 1, 18, "ln", 2, ' fill="var(--d-line,#334150)"'); return s; };
  o += text(36, 222, "one 64-bit word, 4 bits per block: 16 blocks", "mut s") + word(228, 4) + text(36, 270, "5 bits per block: 12 blocks, 4 bits unused", "mut s") + word(276, 5) + text(36, 320, "no value straddles two words (Minecraft 1.16 and later)", "ink s");
  o += rect(398, 70, 218, 270, "fl", 10) + text(410, 92, "prismarine-chunk containers", "ink");
  ["1 type: single value, 0 bits", "2 to 16 types: palette, 4 bits", "17 to 256 types: 5 to 8 bits", "  (grow when an index needs", "   one more bit)", "more than 256: direct global", "  ids, bits for the highest id", "", "4096 blocks at 4 bits = 256", "words = 2048 bytes, against", "8192 for 16-bit ids"].forEach((t, i) => { o += text(410, 116 + i * 19, t, "mut s"); });
  return svg("Palette compression", "A chunk section stores small palette indices packed into 64-bit words, growing the index width as types are added.", o, 352);
} };

D["physics.time-of-impact"] = { alt: "Left, a thin box drawn at the start and end of one physics step on either side of a thin vertical wall, so checking only those two poses misses the hit. Purple outlines between them mark each safe advance, a dashed orange line marks the separating axis, and a blue outline just touches the wall. Below, a graph of separation along the axis from t = 0 to 1 falls to the target line at a blue dot, the time of impact. Right, the steps of Box2D's b2ComputeTimeOfImpact.", svg: () => {
  let o = title("Time of impact", "Find the first moment two moving shapes touch, so fast objects cannot pass through thin walls");
  o += rect(24, 70, 360, 270, "fl", 10); o += rect(214, 84, 10, 126, "fa3", 0, ' fill-opacity="0.6"');
  const boxAt = (cx: number, cy: number, a: number): P[] => { const c = Math.cos(a), s = Math.sin(a); return ([[-30, -9], [30, -9], [30, 9], [-30, 9]] as P[]).map(([x, y]) => [cx + c * x - s * y, cy + s * x + c * y]); };
  o += poly(boxAt(64, 116, 0.3), "ln", 1.5) + poly(boxAt(350, 150, 2.2), "ln", 1.5) + text(40, 96, "start", "mut s") + text(326, 186, "end", "mut s");
  [[110, 124, 0.6], [160, 132, 0.95], [190, 137, 1.15]].forEach(([x, y, a], i) => { o += poly(boxAt(x, y, a), i === 2 ? "a1" : "a3", i === 2 ? 2.5 : 1.5); });
  o += line(200, 100, 200, 200, "a2", 1, "", "4 4") + text(206, 214, "axis at t1", "mut s", "end");
  const gx = 40, gw = 330, gy = 316, sy = 60; const f = (t: number) => 1.1 - 2.2 * t * t + 0.35 * t; const pts: P[] = []; for (let i = 0; i <= 60; i++) { const t = i / 60; pts.push([gx + t * gw, gy - f(t) * sy * 0.6]); }
  o += line(gx, gy, gx + gw, gy, "ln", 1) + pline(pts, "a2", 2) + text(gx, 246, "separation along the axis, t from 0 to 1", "mut s");
  let lo = 0, hi = 1; for (let i = 0; i < 4; i++) { const t = i & 1 ? lo + ((0 - f(lo)) * (hi - lo)) / (f(hi) - f(lo)) : (lo + hi) / 2; o += line(gx + t * gw, gy - 6, gx + t * gw, gy + 6, "mut", 1.5); if (f(t) > 0) lo = t; else hi = t; }
  o += circle(gx + lo * gw, gy, 4, "fa1");
  o += rect(398, 70, 218, 270, "fl", 10) + text(410, 92, "Box2D b2ComputeTimeOfImpact", "ink");
  ["1 distance at t1 (GJK); touching", "   within slop: hit at t1", "2 closest features give a", "   separation function", "3 deepest point at t2 = 1;", "   still apart: no hit", "4 root-find the time that point", "   reaches the target distance", "   (bisection, false position)", "5 t1 = that time; repeat up", "   to 20 times"].forEach((t, i) => { o += text(410, 116 + i * 19, t, "mut s"); });
  return svg("Time of impact", "Conservative advancement on a separating axis finds when a fast box first touches a thin wall during one step.", o, 352);
} };
