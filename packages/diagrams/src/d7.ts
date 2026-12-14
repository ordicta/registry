import { svg, rect, line, circle, text, pline, poly, box, title } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};

D["voxels.marching-cubes"] = { alt: "Left, one cube of the grid with its eight corners numbered; corners below the surface level are filled and give an 8-bit case number. Middle, the case number looks up a 12-bit edge mask in the edge table and the triangle list in the triangle table. Right, the surface crosses each flagged edge at a point found by linear interpolation between the two corner values, and the triangles join those points.", svg: () => {
  let o = title("Marching cubes", "8 corners → case number → table lookup → interpolated triangle");
  const cx = 70, cy = 130, s = 110, dx = 40, dy = -30; const P: [number, number][] = [[cx, cy + s], [cx + s, cy + s], [cx + s, cy], [cx, cy], [cx + dx, cy + s + dy], [cx + s + dx, cy + s + dy], [cx + s + dx, cy + dy], [cx + dx, cy + dy]];
  [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([a, b]) => { o += line(P[a][0], P[a][1], P[b][0], P[b][1], "ln", 1.2); });
  const inside = [0, 1, 4]; P.forEach(([x, y], i) => { o += circle(x, y, 7, inside.includes(i) ? "fa2" : "sl3") + text(x - 14, y - 8, String(i), "mut s", "middle"); });
  o += pline([[cx, cy + s * 0.45], [cx + s, cy + s * 0.55], [cx + s + dx * 0.6, cy + s + dy * 0.6], [cx + dx * 0.5, cy + s + dy * 0.5 - 30]], "a2", 2.5);
  o += text(40, 300, "filled = below level", "mut s");
  o += line(250, 190, 290, 190, "sk", 1.5, "ah");
  o += box(296, 110, 150, 40, "case = 0b00010011", "fa1") + box(296, 165, 150, 40, "edgeTable → 12 bits", "fl") + box(296, 220, 150, 40, "triTable → triangles", "fl");
  o += line(452, 190, 482, 190, "sk", 1.5, "ah");
  o += line(500, 260, 610, 120, "ln", 1.5) + circle(500, 260, 7, "fa2") + circle(610, 120, 7, "sl3") + circle(527, 225, 6, "fa1");
  o += text(500, 284, "v1 = 0.2", "mut s", "middle") + text(600, 104, "v2 = 1.0", "mut s", "middle") + text(540, 220, "vertex", "ink s");
  o += box(40, 316, 576, 34, "mu = (level − v1) / (v2 − v1);  level 0.4 → mu = 0.25 along the edge", "fl");
  return svg("Marching cubes", "Corner signs form a case index; tables give crossed edges and triangles; vertices are interpolated.", o);
} };

D["rendering.frustum-culling"] = { alt: "Top-down view of a camera and its view volume, drawn as a wedge bounded by left, right, near and far planes. Boxes fully inside are drawn, boxes fully outside are skipped, and a box straddling the left plane is kept. A side panel shows the box test, which for each plane takes the box corner furthest along the plane normal and rejects the box if even that corner is behind the plane.", svg: () => {
  let o = title("View frustum culling", "Test each bounding box against the six planes; drop it if it is fully behind one");
  const ex = 50, ey = 200; o += poly([[ex + 30, ey - 15], [ex + 330, ey - 140], [ex + 330, ey + 140], [ex + 30, ey + 15]], "sl3", 1.5) + circle(ex, ey, 6, "fa1") + text(ex, ey + 22, "camera", "mut s", "middle");
  o += text(ex + 180, ey - 92, "left", "mut s", "middle") + text(ex + 180, ey + 104, "right", "mut s", "middle") + text(ex + 340, ey - 120, "far", "mut s") + text(ex + 6, ey - 24, "near", "mut s");
  const boxes: [number, number, string][] = [[200, 190, "fa1"], [280, 230, "fa1"], [180, 110, "fa3"], [330, 70, "sl2"], [140, 290, "sl2"]];
  boxes.forEach(([x, y, c]) => { o += rect(x, y, 34, 26, c, 3); });
  o += text(400, 100, "kept: inside", "ink s") + rect(384, 90, 10, 10, "fa1") + text(400, 120, "kept: straddles a plane", "ink s") + rect(384, 110, 10, 10, "fa3") + text(400, 140, "culled: outside", "ink s") + rect(384, 130, 10, 10, "sl2");
  o += box(384, 170, 236, 110, "for each of 6 planes:", "fl", "corner furthest along normal; behind? → cull");
  o += box(40, 316, 576, 34, "planes from projection × view: row4 ± row1, row4 ± row2, row4 ± row3", "fl");
  return svg("View frustum culling", "Camera wedge with boxes inside, outside and straddling, and the per-plane test.", o);
} };

D["rendering.aces-filmic-tone-mapping"] = { alt: "A graph of output brightness against scene brightness on a log scale. A straight clamp hits white early and cuts off highlights. The ACES fitted curve has a gentle toe in the shadows, a steeper middle and a long shoulder that approaches white slowly. Below, the pipeline runs scene colour, times exposure, input matrix, the rational fit a over b, output matrix, clamp, then the sRGB transfer.", svg: () => {
  let o = title("ACES filmic tone mapping", "Fit a film curve: soft toe, long shoulder, no hard clip");
  const gx = 60, gy = 80, gw = 300, gh = 200; o += rect(gx, gy, gw, gh, "sl3", 0) + text(gx + gw / 2, gy + gh + 18, "scene brightness (log, 1/64 to 64)", "mut s", "middle") + text(gx - 8, gy + 8, "1", "mut s", "end") + text(gx - 8, gy + gh, "0", "mut s", "end");
  const nk = (x: number) => Math.min(1, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14));
  const X = (i: number) => Math.pow(2, -6 + (12 * i) / 120); const pa: [number, number][] = [], pc: [number, number][] = [];
  for (let i = 0; i <= 120; i++) { const x = X(i); pa.push([gx + (gw * i) / 120, gy + gh - nk(x) * gh]); pc.push([gx + (gw * i) / 120, gy + gh - Math.min(1, x) * gh]); }
  o += pline(pc, "ln", 1.5, "", "4 3") + pline(pa, "a2", 2.5);
  o += text(gx + 160, gy + 20, "clamp: white at 1", "mut s") + text(gx + 170, gy + 60, "ACES fit: long shoulder", "ink s");
  o += box(390, 80, 230, 34, "x · exposure / 0.6", "fl") + box(390, 122, 230, 34, "input matrix (to ACES)", "fl") + box(390, 164, 230, 34, "a / b rational fit", "fa1") + box(390, 206, 230, 34, "output matrix, clamp 0..1", "fl") + box(390, 248, 230, 34, "sRGB transfer, then UI", "fl");
  o += box(40, 316, 576, 34, "Narkowicz: x(2.51x + 0.03) / (x(2.43x + 0.59) + 0.14), input 1 → about 0.80", "fl");
  return svg("ACES filmic tone mapping", "Fitted ACES curve against a hard clamp, and the operator's steps.", o);
} };
