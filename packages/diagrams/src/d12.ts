import { svg, rect, line, circle, text, pline, box, title, poly } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};

D["ai.htn-planning"] = { alt: "A task tree for a troll guard. The root compound task BeTrunkThumper has two methods in priority order: method 0, 'can see enemy', expands to the primitive tasks NavigateToEnemy and DoTrunkSlam; method 1, 'always', expands to ChooseBridge, NavigateToBridge and CheckBridge. A pretend world state panel shows WsCanSeeEnemy false, so method 0 is crossed out and method 1 is taken. The resulting plan is the three bridge tasks in order, with the method traversal record [1] written beside it.", svg: () => {
  let o = title("HTN planning", "Break big tasks into smaller ones; take the first method whose conditions hold");
  o += box(220, 68, 200, 40, "BeTrunkThumper", "sl", "compound task (root)");
  o += line(270, 108, 150, 140, "ln", 1.5) + line(370, 108, 470, 140, "a1", 2, "ah1");
  o += rect(40, 140, 220, 40, "fl", 10) + text(150, 158, "method 0: can see enemy", "ink", "middle") + text(150, 173, "priority first", "mut s", "middle");
  o += line(48, 146, 252, 176, "a2", 2) + line(252, 146, 48, 176, "a2", 2);
  o += rect(370, 140, 220, 40, "sl3", 10) + text(480, 158, "method 1: always", "ink", "middle") + text(480, 173, "taken", "mut s", "middle");
  o += box(40, 204, 104, 36, "NavToEnemy", "fl") + box(156, 204, 104, 36, "TrunkSlam", "fl");
  o += line(150, 180, 92, 204, "ln", 1) + line(150, 180, 208, 204, "ln", 1);
  const xs = [350, 452, 554]; ["ChooseBridge", "NavToBridge", "CheckBridge"].forEach((s, i) => { o += box(xs[i] - 48, 204, 96, 36, s, "sl"); o += line(480, 180, xs[i], 204, "a1", 1.2); });
  o += rect(40, 262, 220, 70, "fl", 10) + text(52, 282, "pretend world state", "ink") + text(52, 302, "WsCanSeeEnemy = false", "m mut") + text(52, 320, "effects apply to this copy", "mut s");
  o += rect(300, 262, 300, 70, "sl2", 10) + text(312, 282, "plan = primitive tasks in order", "ink") + text(312, 302, "ChooseBridge, NavToBridge, CheckBridge", "mut s") + text(312, 320, "traversal record [1]: replace only if better", "mut s");
  return svg("HTN planning", "A root task with two methods; the first fails its condition so the second is decomposed into three primitive tasks that form the plan.", o);
} };

D["rendering.parallax-occlusion-mapping"] = { alt: "A side view of a flat surface with a bumpy height profile drawn below it. A view ray enters at the top and is cut into equal depth layers; at each layer a dot marks the texture coordinate shifted along the ray, and the first dot below the height profile is ringed. The layer before it is also marked, and a short orange segment shows the straight-line blend between the two that lands close to the true crossing point. A side panel says layer count grows from 8 to 32 as the view gets more grazing, and that the result shifts the texture coordinate, not the geometry.", svg: () => {
  let o = title("Parallax occlusion mapping", "Step a view ray through height layers, then blend the last two steps");
  const x0 = 30, x1 = 410, top = 90, bot = 300, H = (x: number) => top + 70 + 50 * Math.sin((x - x0) / 38) + 22 * Math.sin((x - x0) / 13);
  o += line(x0, top, x1, top, "sk", 2) + text(x0, top - 8, "flat surface (what the mesh really is)", "mut s");
  const prof: [number, number][] = []; for (let x = x0; x <= x1; x += 4) prof.push([x, H(x)]); o += pline(prof, "a3", 2.5);
  const L = 8; for (let i = 1; i < L; i++) { const y = top + (i * (bot - top)) / L; o += line(x0, y, x1, y, "ln", 0.8, "", "3 4"); }
  const sx = 380, dx = -34; let hit = -1; const pts: [number, number][] = [];
  for (let i = 0; i <= L; i++) { const x = sx + dx * i, y = top + (i * (bot - top)) / L; pts.push([x, y]); if (hit < 0 && y >= H(x)) hit = i; }
  o += line(pts[0][0] + 30, top - 30, pts[0][0], top, "a1", 2, "ah1");
  pts.slice(0, hit + 1).forEach(([x, y], i) => { o += circle(x, y, 4, i === hit ? "fa2" : "fa1"); });
  o += pline(pts.slice(0, hit + 1), "a1", 1.5);
  const [ax, ay] = pts[hit - 1], [bx, by] = pts[hit]; o += circle(bx, by, 9, "a2") + line(ax, ay, bx, by, "a2", 3);
  o += text(bx - 8, by + 26, "first layer below", "mut s", "middle");
  o += box(430, 80, 186, 60, "layers: 8 to 32", "sl", "more at grazing angles");
  o += box(430, 152, 186, 60, "blend last 2 steps", "sl2", "weight from height gaps");
  o += box(430, 224, 186, 60, "shift the UV only", "sl3", "silhouette stays flat");
  o += text(30, 334, "each step: uv -= view.xy x scale / layers; stop when layer depth >= sampled depth", "mut s");
  return svg("Parallax occlusion mapping", "A view ray steps through equal depth layers over a height profile; the first step below it and the one before are blended to find the offset texture coordinate.", o);
} };

D["rendering.dual-kawase-blur"] = { alt: "Two sample patterns and a chain of shrinking and growing images. Left, the downsample pattern: a centre sample weighted one half and four diagonal samples half a pixel out, each weighted one eighth. Right, the upsample pattern: four diagonal samples weighted one sixth and four samples along the axes weighted one twelfth. Below, a row of images halves in size three times (full, half, quarter, eighth) and then doubles back to full, with arrows labelled 'down' and 'up', and a note that each pass reads 5 or 8 texels however wide the blur.", svg: () => {
  let o = title("Dual Kawase blur", "Halve the image with a 5-tap filter, grow it back with an 8-tap filter");
  const pat = (cx: number, cy: number, label: string, taps: [number, number, string, string][]) => { o += rect(cx - 90, cy - 70, 180, 150, "fl", 10) + text(cx, cy - 50, label, "ink", "middle"); for (let i = -1; i <= 1; i++) { o += line(cx - 54, cy + 5 + i * 36, cx + 54, cy + 5 + i * 36, "ln", 0.8); o += line(cx + i * 36, cy - 31, cx + i * 36, cy + 41, "ln", 0.8); } taps.forEach(([dx, dy, w, cls]) => { o += circle(cx + dx * 36, cy + 5 + dy * 36, cls === "fa2" ? 12 : 9, cls) + text(cx + dx * 36, cy + 5 + dy * 36 + 4, w, "s ink", "middle"); }); };
  pat(130, 140, "down: 5 taps", [[0, 0, "1/2", "fa2"], [-0.5, -0.5, "", "fa1"], [0.5, -0.5, "", "fa1"], [-0.5, 0.5, "", "fa1"], [0.5, 0.5, "", "fa1"]]);
  o += text(130, 210, "corners 1/8 each", "mut s", "middle");
  pat(510, 140, "up: 8 taps", [[-0.5, -0.5, "", "fa1"], [0.5, -0.5, "", "fa1"], [-0.5, 0.5, "", "fa1"], [0.5, 0.5, "", "fa1"], [-1, 0, "", "fa3"], [1, 0, "", "fa3"], [0, -1, "", "fa3"], [0, 1, "", "fa3"]]);
  o += text(510, 210, "diagonals 1/6, axes 1/12", "mut s", "middle");
  const sizes = [64, 32, 16, 8, 16, 32, 64]; let x = 34; const yb = 300;
  sizes.forEach((s, i) => { o += rect(x, yb - s, s, s, i < 3 ? "sl" : i === 3 ? "sl2" : "sl3", 3); if (i < sizes.length - 1) { o += line(x + s + 3, yb - 8, x + s + 19, yb - 8, "sk", 1.2, "ah"); } x += s + 22; });
  o += text(34, 228, "full", "mut s") + text(205, 228, "1/8 size", "mut s") + text(34, 326, "down, down, down, then up, up, up: 5 or 8 reads per pixel per pass", "mut s");
  o += box(300, 90, 120, 50, "Mali-T760, 1080p", "fl", "Gaussian 41.9 ms") + box(300, 150, 120, 50, "dual filter", "sl2", "2.8 ms (Bjorge 2015)");
  return svg("Dual Kawase blur", "Downsample and upsample tap patterns with their weights, and a chain of images that halves three times and doubles back.", o);
} };

D["lighting.restir"] = { alt: "Three stages left to right. First, a pixel draws dashed lines to eight random lights; bars show their estimated brightness and one is kept in a box labelled reservoir with its weight sum. Second, the same pixel's reservoir from last frame, found by following the motion vector, is merged in and the confidence count rises from 1 to 9 under a cap of 8 plus the new one. Third, up to five neighbours within 30 pixels are tried and one with a similar surface is merged. A footer gives the shading rule: the kept light's contribution times weight sum over its estimated brightness.", svg: () => {
  let o = title("ReSTIR", "Keep one good light per pixel, then share picks across frames and neighbours");
  o += rect(24, 70, 190, 220, "fl", 10) + text(119, 92, "1. candidates (8)", "ink", "middle");
  const lights: [number, number][] = []; for (let i = 0; i < 24; i++) lights.push([40 + (i * 37) % 160, 108 + ((i * 53) % 70)]);
  const pick = [1, 4, 7, 10, 13, 16, 19, 22]; lights.forEach(([x, y], i) => { o += circle(x, y, 3, pick.includes(i) ? "fa2" : "fa3"); });
  const px = 119, py = 236; pick.forEach((i) => { o += line(px, py, lights[i][0], lights[i][1], "ln", 0.8, "", "3 3"); }); o += circle(px, py, 6, "fa1");
  const hs = [6, 14, 4, 22, 9, 3, 12, 7]; hs.forEach((h, i) => { o += rect(40 + i * 20, 282 - h, 12, h, i === 3 ? "sl2" : "sl", 2); });
  o += text(119, 304, "keep one by weight", "mut s", "middle");
  o += rect(225, 70, 190, 220, "fl", 10) + text(320, 92, "2. last frame", "ink", "middle");
  o += box(250, 110, 140, 46, "reservoir t-1", "sl3", "follow motion vector") + line(320, 156, 320, 186, "a1", 2, "ah1");
  o += box(250, 188, 140, 46, "merge", "sl", "confidence 8 + 1 = 9") + text(320, 258, "reject if depth or", "mut s", "middle") + text(320, 274, "normal differ; cap 8", "mut s", "middle");
  o += rect(426, 70, 190, 220, "fl", 10) + text(521, 92, "3. neighbours", "ink", "middle");
  o += circle(521, 190, 64, "a3") + circle(521, 190, 5, "fa1"); const nb: [number, number, boolean][] = [[480, 150, false], [560, 160, false], [500, 230, true], [470, 205, false], [555, 228, false]];
  nb.forEach(([x, y, ok]) => { o += circle(x, y, 5, ok ? "fa2" : "fa3") + line(521, 190, x, y, ok ? "a2" : "ln", ok ? 2 : 0.8); });
  o += text(521, 274, "5 tries within 30 px", "mut s", "middle");
  o += text(24, 330, "colour = kept light's contribution x (weight sum / its own target value)", "mut s");
  return svg("ReSTIR", "Per pixel: pick one light from eight candidates, merge last frame's pick, then merge a similar neighbour's pick, and shade.", o);
} };

D["rendering.gpu-driven-indirect-draws"] = { alt: "A pipeline from left to right. The CPU uploads one list of all mesh instances with their bounds and transforms. A compute pass runs one thread per instance: instances outside the view frustum are crossed out, and each survivor does an atomic add on its batch's instance counter and writes its transform into the next slot. A second compute pass runs one thread per batch and writes the five numbers of an indexed indirect draw (index count, instance count, first index, base vertex, first instance). The render pass then reads that buffer with drawIndexedIndirect, with no readback to the CPU.", svg: () => {
  let o = title("GPU-driven indirect drawing", "The GPU culls and writes its own draw arguments");
  o += box(24, 76, 120, 54, "CPU", "fl", "upload all instances");
  o += line(144, 103, 168, 103, "sk", 1.5, "ah");
  o += rect(170, 70, 200, 170, "fl", 10) + text(270, 90, "pass 1: per instance", "ink", "middle");
  for (let i = 0; i < 8; i++) { const x = 186 + i * 22, culled = [1, 4, 6].includes(i); o += rect(x, 102, 16, 16, culled ? "fl" : "sl", 3) + rect(x, 102, 16, 16, "ln", 3, ' stroke-width="1"'); if (culled) o += line(x, 102, x + 16, 118, "a2", 1.5) + line(x + 16, 102, x, 118, "a2", 1.5); }
  o += text(270, 140, "frustum test on bounds", "mut s", "middle") + text(270, 160, "slot = atomicAdd(count, 1)", "m mut", "middle");
  for (let i = 0; i < 5; i++) o += rect(196 + i * 30, 176, 24, 20, "sl3", 3);
  o += text(270, 218, "compacted instance data", "mut s", "middle");
  o += line(370, 155, 392, 155, "sk", 1.5, "ah");
  o += rect(394, 70, 222, 170, "fl", 10) + text(505, 90, "pass 2: per batch", "ink", "middle");
  ["index count 36", "instance count 5", "first index 120", "base vertex 40", "first instance 500"].forEach((s, i) => { o += rect(410, 104 + i * 24, 190, 20, i === 1 ? "sl2" : "sl", 3) + text(418, 118 + i * 24, s, "m ink"); });
  o += line(505, 240, 505, 262, "sk", 1.5, "ah");
  o += box(380, 264, 250, 48, "drawIndexedIndirect", "sl2", "reads the 20-byte arguments");
  o += box(24, 264, 330, 48, "no readback", "fl", "the CPU never learns the counts");
  return svg("GPU-driven indirect drawing", "A compute pass culls instances and compacts survivors with atomic adds; a second pass writes indexed indirect draw arguments that the render pass consumes.", o);
} };
