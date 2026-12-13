import { svg, rect, line, path, circle, text, poly, pline, box, flow, title, grid, hull, rng, f, W } from "./lib.ts";
export type Diagram = { alt: string; svg: () => string };
export const D: Record<string, Diagram> = {};

// ---------- voxels ----------
D["voxels.dda-grid-traversal"] = { alt: "A ray crosses a grid from cell (0,0). Each step moves to the neighbouring cell whose boundary is nearest: visited cells (0,0), (1,0), (1,1), (2,1), (3,1) are shaded, with crossing points labelled by their ray distance t.", svg: () => {
  const s = 56, x0 = 40, y0 = 334; const P = (x: number, y: number): [number, number] => [x0 + x * s, y0 - y * s];
  let o = title("Grid ray traversal (DDA)", "Always cross the nearest boundary next: compare tMax.x and tMax.y") + grid(x0, y0 - 4 * s, 6, 4, s);
  const ox = 0.5, oy = 0.5, dx = 1, dy = 0.5; let cx = 0, cy = 0, tmx = (1 - ox) / dx, tmy = (1 - oy) / dy; const tdx = 1 / dx, tdy = 1 / dy; const cells = [[0, 0]]; const hits: [number, number, string][] = [];
  for (let i = 0; i < 4; i++) { if (tmx < tmy) { hits.push([tmx, 0, "x"]); cx++; tmx += tdx; } else { hits.push([tmy, 1, "y"]); cy++; tmy += tdy; } cells.push([cx, cy]); }
  cells.forEach(([a, b], i) => { o += rect(x0 + a * s + 2, y0 - (b + 1) * s + 2, s - 4, s - 4, i === 0 ? "sl2" : "sl", 6); o += text(x0 + a * s + 12, y0 - (b + 1) * s + 18, String(i + 1), "mut s", "middle"); });
  const [ax, ay] = P(ox, oy), [bx, by] = P(ox + dx * 4.6, oy + dy * 4.6); o += line(ax, ay, bx, by, "a2", 2.5, "ah2") + circle(ax, ay, 5, "fa2");
  for (const [t, , ax2] of hits) { const [hx, hy] = P(ox + dx * t, oy + dy * t); o += circle(hx, hy, 4.5, "fa1") + (ax2 === "x" ? text(hx + 6, hy + 16, "t=" + f(t) + " (x)", "ink s") : text(hx - 8, hy - 8, "t=" + f(t) + " (y)", "ink s", "end")); }
  o += box(452, 76, 168, 112, "", "fl") + text(466, 100, "tDelta.x = 1/|dir.x| = 1", "ink s") + text(466, 120, "tDelta.y = 1/|dir.y| = 2", "ink s") + text(466, 146, "step: smaller tMax wins,", "mut s") + text(466, 162, "then tMax += tDelta", "mut s") + text(466, 178, "origin (0.5,0.5) dir (1,0.5)", "mut s");
  return svg("Grid ray traversal", "Visited cells in order with boundary crossing distances.", o);
} };

D["voxels.sparse-voxel-octree-traversal"] = { alt: "Left: a square split as a quadtree (2D slice of an octree), only occupied children subdivided, with a ray passing through. Right: one node stores an 8-bit child mask and a pointer to its packed children; traversal pushes the parent on a stack when it descends and pops when the ray leaves.", svg: () => {
  let o = title("Sparse voxel octree traversal", "2D slice: only occupied children are stored and subdivided");
  const X = 30, Y = 70, S = 256; o += rect(X, Y, S, S, "fl") + rect(X, Y, S, S, "ln", 0, ' stroke-width="1.5"');
  const sub = (x: number, y: number, s: number, d: number, occ: number[]) => { let q = line(x + s / 2, y, x + s / 2, y + s, "ln", 1) + line(x, y + s / 2, x + s, y + s / 2, "ln", 1); return q; };
  o += sub(X, Y, S, 0, []); o += sub(X + 128, Y, 128, 1, []) + sub(X, Y + 128, 128, 1, []) + sub(X + 192, Y, 64, 2, []) + sub(X + 64, Y + 192, 64, 2, []);
  for (const [x, y, s] of [[X + 224, Y + 32, 32], [X + 192, Y + 32, 32], [X + 128, Y + 64, 64], [X + 64, Y + 224, 32], [X + 96, Y + 192, 32], [X, Y + 128, 64]]) o += rect(x + 1, y + 1, s - 2, s - 2, "sl", 3);
  o += line(X - 10, Y + 250, X + S + 10, Y + 20, "a2", 2.5, "ah2");
  o += text(X + 10, Y + S + 22, "empty quadrants: ray advances to the next sibling", "mut s");
  const nx = 330; o += box(nx, 90, 120, 50, "node", "fl", "mask + child ptr");
  const bits = "10010110"; for (let i = 0; i < 8; i++) { o += rect(nx + 140 + i * 18, 98, 16, 22, bits[i] === "1" ? "sl" : "fl", 3) + text(nx + 148 + i * 18, 114, bits[i], "ink m", "middle"); }
  o += text(nx + 140, 136, "child mask (bit per child)", "mut s");
  for (let i = 0; i < 4; i++) { o += box(nx + 10 + i * 66, 190, 56, 36, "c" + "0347"[i], "sl"); }
  o += line(nx + 60, 140, nx + 40, 188, "sk", 1.5, "ah") + text(nx + 10, 248, "4 set bits -> 4 children stored contiguously", "mut s");
  o += box(nx, 270, 280, 56, "", "fl") + text(nx + 14, 292, "descend: push parent on stack[scale]", "ink s") + text(nx + 14, 312, "exit: pop to the level where position bits differ", "ink s");
  return svg("Sparse voxel octree traversal", "Quadtree slice, child mask and stack.", o);
} };

D["voxels.wide-64-tree"] = { alt: "A 64-ary node shown as a 4 by 4 slice of its 4x4x4 children with occupied bits shaded. The packed child slot for child i is the first child index plus the popcount of mask bits below i, worked through for an example.", svg: () => {
  let o = title("64-ary voxel tree", "One 64-bit mask per node; children packed densely");
  const set = new Set([1, 2, 5, 6, 7, 10, 11, 14]); const X = 40, Y = 80, s = 52;
  for (let i = 0; i < 16; i++) { const x = X + (i % 4) * s, y = Y + Math.floor(i / 4) * s; o += rect(x + 2, y + 2, s - 4, s - 4, set.has(i) ? (i === 7 ? "sl2" : "sl") : "fl", 6) + text(x + s / 2, y + s / 2 + 4, String(i), "mut s", "middle"); }
  o += text(X, Y + 4 * s + 22, "slice of 4x4x4 children (bit i = child i)", "mut s");
  const bx = 300; o += text(bx, 100, "child i = 7", "ink t");
  o += text(bx, 130, "mask below bit 7: bits 1,2,5,6 set", "ink"); o += text(bx, 156, "slot = first + popcount(mask & ((1<<7)-1))", "ink m"); o += text(bx, 180, "     = first + 4", "ink m");
  for (let i = 0; i < 8; i++) o += box(bx + i * 38, 210, 34, 34, String([1, 2, 5, 6, 7, 10, 11, 14][i]), i === 4 ? "sl2" : "sl");
  o += text(bx, 266, "packed children array (only set bits stored)", "mut s");
  o += text(bx, 300, "Half the depth of an octree for the same size;", "mut s") + text(bx, 318, "edits repack one node's children.", "mut s");
  return svg("64-ary tree", "Mask and popcount child addressing.", o);
} };

D["voxels.sparse-brick-map"] = { alt: "A coarse grid of sectors where only some cells hold allocated bricks. One brick is zoomed to show its voxel mask. A ray takes large steps through empty sectors and small steps inside bricks; an unloaded brick sends a streaming request.", svg: () => {
  let o = title("Sparse brick map", "Coarse sectors -> small bricks only where there is geometry");
  const X = 30, Y = 80, s = 44; o += grid(X, Y, 6, 5, s);
  const alloc = [[3, 1], [4, 1], [4, 2], [1, 3], [2, 3], [5, 0]]; for (const [a, b] of alloc) o += rect(X + a * s + 3, Y + b * s + 3, s - 6, s - 6, "sl", 4);
  o += rect(X + 2 * s + 3, Y + 1 * s + 3, s - 6, s - 6, "sl2", 4) + text(X + 2.5 * s, Y + 1.5 * s + 4, "?", "ink", "middle");
  o += pline([[X + 5, Y + 205], [X + 90, Y + 160], [X + 176, Y + 116], [X + 200, Y + 104], [X + 214, Y + 97]], "a2", 2.5, "ah2");
  for (const p of [[X + 90, Y + 160], [X + 176, Y + 116]]) o += circle(p[0], p[1], 4, "fa2");
  o += text(X, Y + 5 * s + 24, "big jumps across empty sectors; '?' = not loaded -> request", "mut s");
  const zx = 360, zy = 90, zs = 26; o += text(zx, zy - 10, "one brick: 4x4 slice of its voxel mask", "mut s");
  const vm = [0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 0, 0]; for (let i = 0; i < 16; i++) o += rect(zx + (i % 4) * zs + 1, zy + Math.floor(i / 4) * zs + 1, zs - 2, zs - 2, vm[i] ? "sl" : "fl", 3);
  o += line(X + 4.5 * s, Y + 1.5 * s, zx - 6, zy + 40, "ln", 1, "", "4 3");
  o += box(zx, 220, 250, 100, "", "fl") + text(zx + 12, 244, "sector: u64 brick mask + base address", "ink s") + text(zx + 12, 266, "brick: u64 voxel mask + material ids", "ink s") + text(zx + 12, 288, "step size = first level whose bit is clear", "ink s") + text(zx + 12, 310, "edit: touch one brick + its sector bit", "mut s");
  return svg("Sparse brick map", "Sectors, bricks, masks and streaming.", o);
} };

D["voxels.distance-field-skipping"] = { alt: "A grid with solid cells. At the ray's current empty cell a stored empty box is drawn; the ray jumps straight to the box exit, then reads the next cell's box, crossing open space in a few large steps before hitting a solid cell.", svg: () => {
  let o = title("Distance-field empty space skipping", "Each empty cell stores how far you can go per axis without hitting anything");
  const X = 40, Y = 72, s = 26, C = 18, Rr = 9; o += grid(X, Y, C, Rr, s);
  const solid = (a: number, b: number) => (a >= 13 && b <= 3) || (a >= 15) || (b >= 8 && a <= 4) || (a === 8 && b >= 5);
  for (let a = 0; a < C; a++) for (let b = 0; b < Rr; b++) if (solid(a, b)) o += rect(X + a * s + 1, Y + b * s + 1, s - 2, s - 2, "sl3");
  const boxes = [[0, 0, 8, 5, "a1"], [8, 0, 5, 5, "a1"], [9, 4, 6, 4, "a1"]]; for (const [a, b, w, h] of boxes as any) o += rect(X + a * s, Y + b * s, w * s, h * s, "a1", 0, ' stroke-width="2" stroke-dasharray="6 4"');
  const pts: [number, number][] = [[1, 4.5], [8, 3.0], [12.9, 2.2], [14.8, 1.9]]; o += pline(pts.map(([a, b]) => [X + a * s, Y + b * s]), "a2", 2.5, "ah2");
  pts.slice(0, 3).forEach(([a, b], i) => o += circle(X + a * s, Y + b * s, 5, "fa2") + text(X + a * s + 6, Y + b * s - 8, "jump " + (i + 1), "ink s"));
  o += text(X, Y + Rr * s + 24, "dashed: stored empty box; the ray exits it in one step, then reads the next box", "mut s");
  return svg("Distance-field skipping", "Empty boxes and jumps.", o);
} };

D["voxels.sparse-voxel-dag"] = { alt: "Left: a tree with two identical subtrees. Right: the same data as a directed acyclic graph where the identical subtree is stored once and both parents point to it. An edit rebuilds only the path from the changed leaf to a new root.", svg: () => {
  let o = title("Sparse voxel DAG", "Identical subtrees are stored once (hash each node by its children)");
  const n = (x: number, y: number, l: string, c = "fl") => box(x - 22, y - 16, 44, 32, l, c);
  o += n(150, 100, "R") + n(90, 170, "A") + n(210, 170, "B") + n(60, 240, "X", "sl") + n(120, 240, "Y", "sl2") + n(180, 240, "X", "sl") + n(240, 240, "Y", "sl2");
  for (const [a, b, c, d] of [[150, 116, 90, 154], [150, 116, 210, 154], [90, 186, 60, 224], [90, 186, 120, 224], [210, 186, 180, 224], [210, 186, 240, 224]]) o += line(a, b, c, d, "sk", 1.2);
  o += text(150, 290, "tree: 7 nodes", "mut", "middle");
  o += line(290, 180, 340, 180, "sk", 2, "ah");
  o += n(470, 100, "R") + n(470, 170, "A=B", "fl") + n(430, 240, "X", "sl") + n(510, 240, "Y", "sl2");
  o += line(460, 116, 466, 154, "sk", 1.2) + line(480, 116, 474, 154, "sk", 1.2) + line(460, 186, 436, 224, "sk", 1.2) + line(480, 186, 504, 224, "sk", 1.2);
  o += text(470, 290, "DAG: 4 nodes, both pointers share A", "mut", "middle");
  o += text(24, 330, "HashDAG keeps the hash table at runtime: an edit rebuilds the leaf-to-root path and reuses every unchanged node.", "mut s");
  return svg("Sparse voxel DAG", "Tree versus DAG.", o);
} };

D["voxels.voxel-ambient-occlusion"] = { alt: "A face corner with its two side blocks and the diagonal corner block. If both sides are solid the corner level is 0; otherwise it is 3 minus the number of solid blocks among side1, side2 and corner. A table shows levels 3, 2, 1 and 0 with matching shading.", svg: () => {
  let o = title("Per-vertex voxel ambient occlusion", "Look at side1, side2 and the diagonal corner on the face's outer layer");
  const X = 60, Y = 80, s = 64; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) o += rect(X + a * s + 2, Y + b * s + 2, s - 4, s - 4, "fl", 6);
  o += rect(X + 2, Y + 2, s - 4, s - 4, "sl3", 6) + text(X + s / 2, Y + s / 2 + 4, "corner", "ink s", "middle");
  o += rect(X + s + 2, Y + 2, s - 4, s - 4, "sl3", 6) + text(X + 1.5 * s, Y + s / 2 + 4, "side1", "ink s", "middle");
  o += rect(X + 2, Y + s + 2, s - 4, s - 4, "sl3", 6) + text(X + s / 2, Y + 1.5 * s + 4, "side2", "ink s", "middle");
  o += rect(X + s + 2, Y + s + 2, s - 4, s - 4, "sl", 6) + text(X + 1.5 * s, Y + 1.5 * s + 4, "face", "ink s", "middle") + circle(X + s + 2, Y + s + 2, 7, "fa2");
  o += text(X, Y + 3 * s + 26, "orange dot: the vertex being shaded", "mut s");
  const tx = 330; o += text(tx, 96, "if side1 and side2: level 0", "ink m") + text(tx, 120, "else: 3 - (side1 + side2 + corner)", "ink m");
  const rows = [["0 0 0", 3], ["1 0 0", 2], ["1 0 1", 1], ["1 1 x", 0]] as const; rows.forEach(([k, v], i) => { const y = 150 + i * 40; o += text(tx, y + 20, "s1 s2 c = " + k, "ink m") + rect(tx + 190, y, 70, 30, "fl", 6, ' style="fill:var(--d-ink,#e6edf3);fill-opacity:' + (0.15 + v * 0.27) + '"') + text(tx + 225, y + 20, "level " + v, "bg", "middle"); });
  o += text(tx, 330, "flip the quad diagonal to keep shading symmetric", "mut s");
  return svg("Voxel AO", "Corner rule and levels.", o);
} };

D["voxels.binary-greedy-meshing"] = { alt: "A 64-bit occupancy column 0110 shifted by one bit shows visible faces as col AND NOT shifted col. Then a slice of face bits is merged greedily into large rectangles, extending each run row by row while the next row has the same bits.", svg: () => {
  let o = title("Binary greedy meshing", "Faces from bit shifts, then merge runs into big quads");
  const bits = (x: number, y: number, v: string, lab: string, hi = "") => { let q = text(x - 10, y + 17, lab, "mut m", "end"); for (let i = 0; i < v.length; i++) q += rect(x + i * 26, y, 24, 24, v[i] === "1" ? (hi && hi[i] === "1" ? "sl2" : "sl") : "fl", 4) + text(x + i * 26 + 12, y + 17, v[i], "ink m", "middle"); return q; };
  o += bits(150, 76, "00110110", "col") + bits(150, 106, "00011011", "col >> 1") + bits(150, 136, "00100100", "col & ~(col>>1)", "00100100");
  o += text(370, 154, "faces facing one way", "mut s");
  const X = 60, Y = 200, s = 20; const F = ["11110000", "11110110", "11110110", "00000110", "00111110"]; for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) if (F[r][c] === "1") o += rect(X + c * s + 1, Y + r * s + 1, s - 2, s - 2, "sl", 2);
  o += grid(X, Y, 8, 5, s); o += text(X, Y + 124, "face bits in one slice", "mut s");
  o += line(250, 250, 300, 250, "sk", 2, "ah");
  const Q = [[0, 0, 4, 3, "sl"], [5, 1, 2, 4, "sl2"], [2, 4, 3, 1, "sl3"]]; const X2 = 320; o += grid(X2, Y, 8, 5, s); for (const [c, r, w, h, cl] of Q as any) o += rect(X2 + c * s + 2, Y + r * s + 2, w * s - 4, h * s - 4, cl, 4) + rect(X2 + c * s + 2, Y + r * s + 2, w * s - 4, h * s - 4, "sk", 4, ' stroke-width="1.5"');
  o += text(X2, Y + 124, "3 quads instead of 23 faces", "mut s");
  return svg("Binary greedy meshing", "Bit tricks and greedy merge.", o);
} };
