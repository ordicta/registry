import { svg, rect, line, circle, text, pline, title, poly, grid, rng } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};

D["ai.jump-point-search"] = { alt: "Two grids with the same wall, start and goal. On the left, ordinary A* has shaded almost every cell between start and goal because it adds every neighbour to its list. On the right, jump point search scans in straight lines from the start without storing the cells it passes; it stops only at a few ringed jump points next to wall corners, where a shorter path could turn, and only those are stored. Both find the same shortest path. A side panel lists the rule: keep going straight unless a forced neighbour appears, and on a diagonal step first scan the two straight directions.", svg: () => {
  let o = title("Jump point search", "Scan in straight lines; store only the cells where a path could turn");
  const s = 16, cols = 12, rows = 7; const wall = (x: number, y: number) => x === 6 && y >= 1 && y <= 5;
  const panel = (x0: number, y0: number, label: string, jps: boolean) => {
    let p = text(x0, y0 - 8, label, "ink s");
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const X = x0 + x * s, Y = y0 + y * s; if (wall(x, y)) p += rect(X, Y, s, s, "fa3", 0); else if (!jps && Math.abs(x - 1) + Math.abs(y - 3) <= 8 && x <= 10) p += rect(X, Y, s, s, "sl", 0); else if (jps && ((y === 3 && x <= 5) || (x === 1) || (x - 1 === 3 - y && y <= 3) )) p += rect(X, Y, s, s, "sl2", 0); }
    p += grid(x0, y0, cols, rows, s);
    const c = (x: number, y: number): [number, number] => [x0 + x * s + s / 2, y0 + y * s + s / 2];
    p += pline([c(1, 3), c(4, 0), c(6, 0), c(9, 3), c(10, 3)], "a2", 2.5);
    p += circle(...c(1, 3), 5, "fa1") + circle(...c(10, 3), 5, "fa2");
    if (jps) for (const q of [[4, 0], [6, 0], [9, 3]] as [number, number][]) p += circle(...c(q[0], q[1]), 7, "a1");
    return p;
  };
  o += panel(24, 92, "A*: 66 cells opened", false) + panel(224, 92, "JPS: 9 opened, rest only scanned", true);
  o += text(24, 230, "same grid, same shortest path (PathFinding.js run, diagonal moves on)", "mut s");
  o += rect(24, 248, 392, 66, "fl", 10) + text(36, 270, "forced neighbour: a wall beside you hides a cell", "ink s") + text(36, 288, "that only this cell can reach cheaply, so stop here", "mut s") + text(36, 304, "and make it a jump point", "mut s");
  o += rect(432, 76, 184, 238, "fl", 10) + text(444, 98, "jump rules", "ink");
  ["moving straight:", "  step until a wall,", "  the goal, or a forced", "  neighbour appears", "moving diagonally:", "  first scan both straight", "  parts; stop if either", "  finds a jump point", "only jump points are", "pushed on the open list"].forEach((t, i) => { o += text(444, 122 + i * 18, t, i === 8 || i === 9 ? "ink s" : "mut s"); });
  return svg("Jump point search", "A* on a uniform grid with pruning: straight and diagonal scans skip over cells and only jump points, where a path might turn, are stored.", o);
} };

D["rendering.triplanar-mapping"] = { alt: "Left, a rock-like sphere with a texture projected from above only: the sides show the texture smeared into long streaks. Middle, the same texture projected three times, along x, y and z, each picture shown as a flat square facing its axis. Right, the three projections blended per pixel with weights taken from how much the surface normal points along each axis, so the top uses the y projection, the sides use x and z, and the seams in between are soft. A side panel gives the weight rule: take the absolute normal, raise it to a sharpness power, divide by the sum so the weights add up to one.", svg: () => {
  let o = title("Triplanar mapping", "Project the texture along x, y and z; blend by the surface normal");
  const ball = (cx: number, cy: number, r: number, mode: number) => { let p = circle(cx, cy, r, "fl") + circle(cx, cy, r, "ln", ' stroke-width="1"');
    for (let i = -3; i <= 3; i++) { const yy = cy + i * r / 3.5; const half = Math.sqrt(Math.max(0, r * r - (yy - cy) ** 2)); if (mode === 0) { for (let j = -3; j <= 3; j++) { const xx = cx + j * r / 3.5; if (Math.abs(xx - cx) < half) p += line(xx, cy - Math.sqrt(Math.max(0, r * r - (xx - cx) ** 2)), xx, cy + Math.sqrt(Math.max(0, r * r - (xx - cx) ** 2)), "a1", 0.8); } break; } p += line(cx - half, yy, cx + half, yy, "a1", 0.8); }
    if (mode === 1) for (let j = -3; j <= 3; j++) { const xx = cx + j * r / 3.5; const hv = Math.sqrt(Math.max(0, r * r - (xx - cx) ** 2)); p += line(xx, cy - hv, xx, cy + hv, "a3", 0.8); }
    return p; };
  o += ball(90, 170, 56, 0) + text(90, 246, "one projection (top)", "mut s", "middle") + text(90, 262, "sides stretch into streaks", "mut s", "middle");
  const sq = (x: number, y: number, l: string, c: string) => rect(x, y, 44, 44, c, 4) + rect(x, y, 44, 44, "ln", 4, ' stroke-width="1"') + text(x + 22, y + 60, l, "mut s", "middle");
  o += sq(176, 100, "x: uses zy", "sl3") + sq(232, 100, "y: uses xz", "sl") + sq(288, 100, "z: uses xy", "sl2");
  o += line(204, 176, 236, 176, "sk", 1.5, "ah") + text(260, 200, "blend", "mut s", "middle") + line(284, 176, 316, 176, "sk", 1.5, "ah");
  o += ball(380, 170, 56, 1) + text(380, 246, "three projections, blended", "mut s", "middle") + text(380, 262, "no stretching, soft seams", "mut s", "middle");
  o += rect(24, 280, 412, 36, "sl2", 8) + text(34, 302, "weights for normal (0.6, 0.8, 0): sharpness 1 gives 0.43, 0.57, 0; sharpness 4 gives 0.24, 0.76, 0", "ink s");
  o += rect(452, 76, 164, 196, "fl", 10) + text(464, 98, "weights", "ink");
  ["w = |normal|", "w = w ^ sharpness", "w = w / (wx + wy + wz)", "", "colour =", "  tex(zy) x wx", "+ tex(xz) x wy", "+ tex(xy) x wz", "3 samples per texture"].forEach((t, i) => { o += text(464, 122 + i * 17, t, "mut s"); });
  return svg("Triplanar mapping", "Texture coordinates come from the world or object position along each axis; three samples are blended by weights from the normal, so steep and curved surfaces do not stretch.", o);
} };

D["procedural.cellular-automata-caves"] = { alt: "Four small grids in a row show one cave being made. The first is random noise, about half the cells filled as rock. In the second, after one pass of the rule, rock cells with many rock neighbours stay and lonely ones vanish. After four passes the third grid has smooth blobs of rock and open tunnels. The fourth colours each open region a different colour and draws a short dug tunnel joining two regions that were cut off. Below, a 3 by 3 block shows the rule: count the eight neighbours; an empty cell with five or more rock neighbours becomes rock, a rock cell with four or more stays rock.", svg: () => {
  let o = title("Cellular automata caves", "Random fill, then smooth with a neighbour-count rule");
  const N = 22, s = 6; const R = rng(7); let g = Array.from({ length: N * N }, () => (R() < 0.5 ? 1 : 0));
  const step = (a: number[]) => a.map((v, i) => { const x = i % N, y = (i / N) | 0; let c = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= N || Y >= N) c++; else c += a[Y * N + X]; } return v ? (c >= 4 ? 1 : 0) : (c >= 5 ? 1 : 0); });
  // one rect per horizontal run of same-class cells keeps the file small
  const runs = (cls: (i: number) => string, x0: number, y0: number) => { let p = ""; for (let y = 0; y < N; y++) { let x = 0; while (x < N) { const c = cls(y * N + x); let e = x + 1; while (e < N && cls(y * N + e) === c) e++; if (c) p += rect(x0 + x * s, y0 + y * s, (e - x) * s, s, c, 0); x = e; } } return p; };
  const draw = (a: number[], x0: number, y0: number, lab: string) => { let p = rect(x0, y0, N * s, N * s, "fl", 0) + runs((i) => (a[i] ? "fa3" : ""), x0, y0); return p + rect(x0, y0, N * s, N * s, "ln", 0, ' stroke-width="1"') + text(x0 + N * s / 2, y0 + N * s + 16, lab, "mut s", "middle"); };
  const g0 = g.slice(); g = step(g); const g1 = g.slice(); g = step(step(step(g)));
  o += draw(g0, 24, 80, "random, 50% rock") + draw(g1, 176, 80, "after 1 pass") + draw(g, 328, 80, "after 4 passes");
  o += rect(480, 80, N * s, N * s, "fl", 0) + runs((i) => (g[i] ? "fa3" : (i % N) < N / 2 ? "sl" : "sl2"), 480, 80);
  o += line(480 + 9 * s, 80 + 11 * s, 480 + 14 * s, 80 + 11 * s, "a2", 3) + text(480 + N * s / 2, 80 + N * s + 16, "regions joined", "mut s", "middle");
  const bx = 24, by = 250; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const fill = [1, 1, 0, 1, 0, 1, 0, 1, 1][j * 3 + i]; o += rect(bx + i * 18, by + j * 18, 18, 18, i === 1 && j === 1 ? "sl2" : fill ? "fa3" : "fl", 0) + rect(bx + i * 18, by + j * 18, 18, 18, "ln", 0, ' stroke-width="1"'); }
  o += text(90, 264, "centre is empty, 6 of 8 neighbours are rock: it becomes rock", "ink s") + text(90, 282, "rule (4-5): rock stays with 4 or more, empty fills with 5 or more", "mut s") + text(90, 300, "repeat a few times: noise clumps into caves", "mut s");
  return svg("Cellular automata caves", "A grid is filled at random and then smoothed several times with a rule based on counting rock neighbours; separate open regions are found and joined.", o);
} };

D["geometry.delaunay-triangulation"] = { alt: "Scattered points are joined into triangles. Two triangles have their circumcircles drawn, the circle through all three corners, and no other point lies inside either, which is the Delaunay rule. An inset shows an edge flip: two triangles sharing an edge where one far corner falls inside the other's circle, and the same four points after the shared edge is swapped to the other diagonal. A side panel gives Delaunator's order: a seed triangle near the middle, points sorted by distance from its circumcentre, each joined to the hull edges it can see, then edge flips.", svg: () => {
  let o = title("Delaunay triangulation", "Join points into triangles whose circumcircles hold no other point");
  const P: [number, number][] = [[60, 110], [140, 90], [220, 120], [300, 96], [90, 180], [170, 160], [250, 190], [320, 170], [60, 260], [140, 240], [210, 270], [300, 250], [360, 120]];
  const T = [[0, 1, 5], [0, 5, 4], [1, 2, 5], [2, 6, 5], [2, 3, 6], [3, 7, 6], [3, 12, 7], [4, 5, 9], [4, 9, 8], [5, 6, 9], [6, 10, 9], [6, 7, 11], [6, 11, 10]];
  T.forEach(([a, b, c]) => { o += poly([P[a], P[b], P[c]], "a1", 1.2); });
  const cc = (a: number[], b: number[], c: number[]) => { const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])); const ux = ((a[0] ** 2 + a[1] ** 2) * (b[1] - c[1]) + (b[0] ** 2 + b[1] ** 2) * (c[1] - a[1]) + (c[0] ** 2 + c[1] ** 2) * (a[1] - b[1])) / d; const uy = ((a[0] ** 2 + a[1] ** 2) * (c[0] - b[0]) + (b[0] ** 2 + b[1] ** 2) * (a[0] - c[0]) + (c[0] ** 2 + c[1] ** 2) * (b[0] - a[0])) / d; return [ux, uy, Math.hypot(a[0] - ux, a[1] - uy)]; };
  [T[2], T[9]].forEach(([a, b, c]) => { const [x, y, r] = cc(P[a], P[b], P[c]); o += circle(x, y, r, "a2", ' stroke-width="1.2" stroke-dasharray="4 3"'); });
  P.forEach((p) => { o += circle(p[0], p[1], 3.5, "fa1"); });
  o += text(24, 300, "dashed: circumcircles, none holds another point", "mut s");
  const fx = 400, fy = 80; o += rect(fx, fy, 216, 108, "fl", 10) + text(fx + 12, fy + 20, "edge flip", "ink s");
  const q: [number, number][] = [[fx + 20, fy + 64], [fx + 60, fy + 34], [fx + 100, fy + 64], [fx + 60, fy + 98]];
  o += poly(q, "ln", 1) + line(q[1][0], q[1][1], q[3][0], q[3][1], "a2", 2) + text(fx + 60, fy + 50, "bad", "mut s", "middle");
  const q2 = q.map(([x, y]) => [x + 104, y] as [number, number]); o += poly(q2, "ln", 1) + line(q2[0][0], q2[0][1], q2[2][0], q2[2][1], "a1", 2) + text(fx + 164, fy + 58, "good", "mut s", "middle") + line(fx + 106, fy + 64, fx + 120, fy + 64, "sk", 1.2, "ah");
  o += rect(fx, 200, 216, 116, "fl", 10) + text(fx + 12, 220, "Delaunator order", "ink s");
  ["seed triangle near the centre", "sort points by distance from", "  its circumcentre", "join each to the hull edges", "  it can see, then flip edges"].forEach((t, i) => { o += text(fx + 12, 240 + i * 16, t, "mut s"); });
  return svg("Delaunay triangulation", "Points are joined into triangles so that no point lies inside any triangle's circumcircle; bad edges are flipped to the other diagonal.", o);
} };

D["rendering.sdf-sphere-tracing"] = { alt: "A side view of a camera ray heading towards two round shapes. At each step a circle is drawn around the current point with radius equal to the distance function's value, the distance to the nearest surface, so the circle touches a shape but never crosses one; the ray then jumps to the edge of that circle. The circles shrink near the surface and the march stops below a small threshold. A second ray passes close to the edge of a shape and takes many small steps, showing why silhouettes cost the most. A side panel lists the loop and notes that the normal comes from a few extra distance samples.", svg: () => {
  let o = title("Sphere tracing", "Step along the ray by the distance to the nearest surface");
  const shapes: [number, number, number][] = [[330, 190, 54], [400, 236, 40]];
  const sdf = (x: number, y: number) => Math.min(...shapes.map(([cx, cy, r]) => Math.hypot(x - cx, y - cy) - r));
  shapes.forEach(([cx, cy, r]) => { o += circle(cx, cy, r, "sl3") + circle(cx, cy, r, "a3", ' stroke-width="1.5"'); });
  const march = (ox: number, oy: number, dx: number, dy: number, cls: string, fill: string) => { const l = Math.hypot(dx, dy); dx /= l; dy /= l; let t = 0, p = ""; const pts: [number, number][] = [[ox, oy]];
    for (let i = 0; i < 40; i++) { const x = ox + dx * t, y = oy + dy * t, d = sdf(x, y); if (d > 3) p += circle(x, y, d, cls, ' stroke-width="0.9" fill="none"'); p += circle(x, y, 2.6, fill); if (d < 0.6 || t > 420) break; t += d; pts.push([ox + dx * t, oy + dy * t]); }
    return pline(pts, cls, 1.2, "", "3 3") + p; };
  o += circle(40, 196, 8, "fa2") + text(40, 222, "camera", "mut s", "middle");
  o += march(48, 194, 1, -0.02, "a1", "fa1");
  o += march(48, 190, 1, -0.33, "a2", "fa2");
  o += text(150, 92, "grazing ray: many small steps", "mut s") + text(150, 300, "direct ray: a few big steps", "mut s");
  o += rect(452, 76, 164, 240, "fl", 10) + text(464, 98, "per pixel", "ink");
  ["t = 0", "repeat up to N times:", "  d = sdf(origin + t x dir)", "  if d < epsilon: hit", "  t = t + d", "  if t > far: miss", "", "normal: sample sdf at", "  4 nearby points", "blend shapes with a", "  smooth minimum"].forEach((s, i) => { o += text(464, 122 + i * 17, s, "mut s"); });
  return svg("Sphere tracing", "A ray advances by the signed distance to the nearest surface, a step that can never pass through a shape, until the distance is tiny.", o);
} };
