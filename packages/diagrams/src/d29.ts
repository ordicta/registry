import { svg, rect, line, circle, text, title, path, pline, poly } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
type P = [number, number];
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); rows.forEach((t, i) => { o += text(410, 116 + i * 19, t, "mut s"); }); return o; };

// three.js Water2 (examples/jsm/objects/Water2.js, MIT): two offsets half a cycle apart, blend weight |half - offset0| / half.
export const flowPhase = (t: number, speed = 0.03, cycle = 0.15) => { const half = cycle / 2; const o0 = (t * speed) % cycle; const o1 = (o0 + half) % cycle; return { o0, o1, w: Math.abs(half - o0) / half }; };

D["water.flow-maps"] = { alt: "Left top, a river bend seen from above with small arrows showing the flow map: the arrows follow the bend and swing around a rock in the middle. Left bottom, a graph over one five-second cycle. Two sawtooth lines show the texture offsets of layer A and layer B, each rising from 0 to 0.15 and dropping back, half a cycle apart. A triangle-shaped line shows the blend weight of layer B: 1 when layer A restarts, 0 when layer B restarts, so each drop happens while that layer is invisible. Right, the steps of the three.js Water2 flow.", svg: () => {
  let o = title("Flow maps for moving water", "Two copies of the ripples, half a cycle apart, faded so each restarts unseen");
  o += rect(24, 70, 360, 270, "fl", 10);
  // river bend with flow arrows
  const bx = 36, by = 80, bw = 336, bh = 118;
  o += path("M " + bx + " " + (by + 20) + " Q " + (bx + 170) + " " + (by + 10) + " " + (bx + bw) + " " + (by + 70) + " L " + (bx + bw) + " " + (by + 112) + " Q " + (bx + 160) + " " + (by + 60) + " " + bx + " " + (by + 72) + " Z", "sl", 0);
  const rock: P = [bx + 170, by + 46];
  o += circle(rock[0], rock[1], 9, "fl") + circle(rock[0], rock[1], 9, "sk") + text(rock[0], rock[1] - 13, "rock", "mut s", "middle");
  for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) {
    const u = (i + 0.5) / 9, x = bx + u * bw; const yc = by + 20 + (j ? 30 : 12) + u * u * 40; const tx = 1, ty = 0.15 + u * 0.7;
    const dx = x - rock[0], dy = yc - rock[1], r2 = dx * dx + dy * dy; const push = r2 < 900 ? 0.9 : 0; let vx = tx, vy = ty + (push * dy) / Math.sqrt(r2 + 1);
    const l = Math.hypot(vx, vy); vx /= l; vy /= l; o += line(x - vx * 9, yc - vy * 9, x + vx * 9, yc + vy * 9, "a1", 1.3, "ah1"); }
  o += text(bx + 4, by + 112, "flow map: one 2D direction per texel, about 4 per metre", "mut s");
  // phase graph
  const gx = 56, gy = 222, gw = 312, gh = 96; const T = 5; const X = (t: number) => gx + (t / T) * gw, Y = (v: number) => gy + gh - v * gh;
  o += line(gx, gy + gh, gx + gw, gy + gh, "ln", 1) + line(gx, gy, gx, gy + gh, "ln", 1);
  const a: P[] = [], b: P[] = [], w: P[] = []; let pa = 0, pb = 0;
  for (let k = 0; k <= 200; k++) { const t = (k / 200) * T; const f = flowPhase(t); if (f.o0 < pa) a.push([NaN, NaN]); if (f.o1 < pb) b.push([NaN, NaN]); pa = f.o0; pb = f.o1; a.push([X(t), Y(f.o0 / 0.15)]); b.push([X(t), Y(f.o1 / 0.15)]); w.push([X(t), Y(f.w)]); }
  const seg = (pts: P[]) => { const out: P[][] = [[]]; for (const p of pts) { if (isNaN(p[0])) out.push([]); else out[out.length - 1].push(p); } return out.filter((s) => s.length > 1); };
  for (const s of seg(a)) o += pline(s, "a1", 1.6); for (const s of seg(b)) o += pline(s, "a3", 1.6); o += pline(w, "a2", 2);
  o += text(gx - 4, gy + 4, "0.15", "mut s", "end") + text(gx - 4, gy + gh, "0", "mut s", "end") + text(gx + gw, gy + gh + 13, "5 s", "mut s", "end") + text(gx, gy + gh + 13, "0", "mut s", "middle");
  o += rect(gx + 4, gy - 9, 10, 3, "fa1") + text(gx + 18, gy - 4, "offset A", "ink s") + rect(gx + 76, gy - 9, 10, 3, "fa3") + text(gx + 90, gy - 4, "offset B", "ink s") + rect(gx + 148, gy - 9, 10, 3, "fa2") + text(gx + 162, gy - 4, "weight w of B (A gets 1 - w)", "ink s");
  o += steps("three.js Water2 flow", ["1 cycle 0.15, half 0.075", "2 per frame: A += speed x dt", "3 B = A + half", "4 A at cycle: A = 0, B = half", "   else B past cycle: B -= cycle", "5 pixel: flow = map.rg x 2 - 1", "6 N_A at uv + flow x A", "   N_B at uv + flow x B", "7 w = |half - A| / half", "8 normal = mix(N_A, N_B, w)", "9 then Fresnel reflect/refract"]);
  return svg("Flow maps for moving water", "A river bend with flow arrows around a rock, and a graph of the two layer offsets and the blend weight over one cycle, beside the steps of three.js Water2.", o, 352);
} };

// Curl of a 2D potential (Bridson et al. 2007): v = (dpsi/dy, -dpsi/dx), shown against the gradient of the same field.
const psi = (x: number, y: number) => Math.sin(x * 1.3 + 0.4) * Math.cos(y * 1.1 - 0.3) + 0.5 * Math.sin(x * 0.7 + y * 0.9);
export const curl2 = (x: number, y: number, e = 1e-3): P => [(psi(x, y + e) - psi(x, y - e)) / (2 * e), -(psi(x + e, y) - psi(x - e, y)) / (2 * e)];
const grad2 = (x: number, y: number, e = 1e-3): P => [(psi(x + e, y) - psi(x - e, y)) / (2 * e), (psi(x, y + e) - psi(x, y - e)) / (2 * e)];

D["procedural.curl-noise"] = { alt: "Two square panels of the same smooth potential field, drawn as faint contour shading. Left, arrows follow the gradient of the field and point downhill towards a few spots, and orange particle dots that started on an even grid have bunched together where the arrows converge. Right, arrows follow the curl of the same field: they run along the contour lines, circling the highs and lows, and the particle dots that started on the same grid stay spread out. Below, the 3D curl formula. Right, the steps of Godot's turbulence code.", svg: () => {
  let o = title("Curl noise", "Use noise as a potential and move along its curl: no sources, no sinks");
  o += rect(24, 70, 360, 270, "fl", 10);
  const S = 160, Y0 = 82;
  const panel = (x0: number, f: (x: number, y: number) => P, label: string, cls: string, ah: string) => { let s = rect(x0, Y0, S, S, "bg", 4);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const u = (i + 0.5) / 8, v = (j + 0.5) / 8; const wx = u * 6, wy = v * 6; if (psi(wx, wy) > 0.6) s += rect(x0 + i * S / 8, Y0 + j * S / 8, S / 8, S / 8, "sl", 0); }
    for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const u = (i + 0.5) / 9, v = (j + 0.5) / 9; const [vx, vy] = f(u * 6, v * 6); const l = Math.hypot(vx, vy) || 1; const cx = x0 + u * S, cy = Y0 + v * S; s += line(cx - (vx / l) * 6, cy - (vy / l) * 6, cx + (vx / l) * 6, cy + (vy / l) * 6, cls, 1.2, ah); }
    s += text(x0 + S / 2, Y0 + S + 16, label, "ink s", "middle"); return s; };
  o += panel(36, (x, y) => { const g = grad2(x, y); return [-g[0], -g[1]]; }, "downhill along the gradient", "sk", "ah");
  o += panel(212, curl2, "along the curl (contour lines)", "a1", "ah1");
  // particles advected for a while in each field
  const adv = (f: (x: number, y: number) => P, x0: number) => { let s = ""; for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { let x = (i + 0.5) * 6 / 7, y = (j + 0.5) * 6 / 7, out = false; for (let k = 0; k < 40; k++) { const v = f(x, y); x += v[0] * 0.05; y += v[1] * 0.05; if (x < 0 || y < 0 || x > 6 || y > 6) { out = true; break; } } if (!out) s += circle(x0 + (x / 6) * S, Y0 + (y / 6) * S, 2.2, "fa2"); } return s; };
  o += adv((x, y) => { const g = grad2(x, y); return [-g[0], -g[1]]; }, 36) + adv(curl2, 212);
  o += text(36, Y0 + S + 34, "orange: particles from an even 7 x 7 start, same time", "mut s");
  o += text(36, 300, "3D: three noise potentials Nx, Ny, Nz", "mut s");
  o += text(36, 318, "v = (dNz/dy - dNy/dz, dNx/dz - dNz/dx,", "mut s");
  o += text(36, 336, "     dNy/dx - dNx/dy);  div v = 0", "mut s");
  o += steps("Godot turbulence", ["1 4D gradient noise", "2 three values: w offset", "   by 0, +K and -K", "3 six samples at +/- e on", "   x, y and z", "4 curl from the differences", "5 normalise to a direction", "6 pos x scale + time x speed", "7 turn velocity towards it,", "   keep the speed, by a", "   per-particle influence"]);
  return svg("Curl noise", "The same smooth field moved along its gradient, where particles pile into sinks, and along its curl, where they circulate evenly, beside the 3D curl formula and Godot's turbulence steps.", o, 352);
} };

// rand_distr WeightedAliasIndex (MIT OR Apache-2.0), ported: weights scaled by n against the sum, Vose pairing with stacks.
export function aliasTable(w: number[]) { const n = w.length, S = w.reduce((a, b) => a + b, 0); const odds = w.map((v) => v * n); const al = new Array(n).fill(-1); const sm: number[] = [], bg: number[] = [];
  odds.forEach((v, i) => (v < S ? sm : bg).push(i)); while (sm.length && bg.length) { const s = sm.pop()!, b = bg.pop()!; al[s] = b; odds[b] = odds[b] - S + odds[s]; (odds[b] < S ? sm : bg).push(b); } for (const i of [...sm, ...bg]) odds[i] = S; return { S, odds, al }; }

D["procedural.alias-method-sampling"] = { alt: "Left top, four bars for weights 1, 2, 3 and 4 scaled so their average is one unit, with a dashed line at height one: items 0 and 1 are below it, items 2 and 3 above. Left bottom, the finished alias table: four columns each exactly one unit tall, each split into its own item's share at the bottom and its alias's share on top. Column 0 is 0.4 item 0 and 0.6 item 3; column 1 is 0.8 item 1 and 0.2 item 3; column 2 is all item 2; column 3 is 0.8 item 3 and 0.2 item 2. An arrow shows a roll landing in column 1 above the split, giving item 3. Right, the steps of rand_distr's WeightedAliasIndex.", svg: () => {
  let o = title("Alias method", "Rearrange weights into equal columns of at most two items; then one roll, one coin");
  o += rect(24, 70, 360, 270, "fl", 10);
  const w = [1, 2, 3, 4]; const n = w.length; const S = w.reduce((a, b) => a + b, 0); const cls = ["fa1", "fa2", "fa3", "sl2"]; const H = 46;
  const bx = 60, by = 172, cw = 44, gap = 30;
  o += text(36, 90, "weights x n / sum (average = 1)", "mut s");
  w.forEach((v, i) => { const h = (v * n / S) * H; o += rect(bx + i * (cw + gap), by - h, cw, h, cls[i], 2) + text(bx + i * (cw + gap) + cw / 2, by + 13, "item " + i + ": " + (v * n / S).toFixed(1), "mut s", "middle"); });
  o += line(bx - 10, by - H, bx + 4 * (cw + gap) - gap + 10, by - H, "sk", 1, "", "4 3") + text(bx + 4 * (cw + gap) - gap + 12, by - H + 4, "1", "mut s");
  const t = aliasTable(w); const ty = 310, TH = 84;
  o += text(36, 200, "alias table: each column 1 tall", "mut s");
  for (let i = 0; i < n; i++) { const keep = t.odds[i] / t.S; const x = bx + i * (cw + gap); o += rect(x, ty - keep * TH, cw, keep * TH, cls[i], 2);
    if (keep < 1) { o += rect(x, ty - TH, cw, (1 - keep) * TH, cls[t.al[i]], 2) + line(x, ty - keep * TH, x + cw, ty - keep * TH, "sk", 1.5); o += text(x + cw / 2, ty - TH + 12, "alias " + t.al[i], "ink s", "middle"); }
    o += text(x + cw / 2, ty - 6, keep.toFixed(1), "ink s", "middle") + text(x + cw / 2, ty + 13, "col " + i, "mut s", "middle"); }
  const rx = bx + 1 * (cw + gap) + cw / 2, ry = ty - 0.9 * TH; o += circle(rx, ry, 4, "fa2") + line(rx + 46, ry - 18, rx + 6, ry - 2, "a2", 1.5, "ah2") + text(rx + 48, ry - 20, "roll: col 1, coin 0.9 > 0.8 -> item 3", "ink s");
  o += steps("rand_distr alias index", ["1 check weights; sum S", "2 odds[i] = w[i] x n", "3 odds < S -> small stack,", "   else big stack", "4 pop small s and big b:", "   alias[s] = b", "   odds[b] -= S - odds[s]", "   push b where it now fits", "5 leftovers: odds = S", "6 sample: i = uniform(n);", "   uniform(S) < odds[i] ? i : alias[i]"]);
  return svg("Alias method", "Weight bars scaled to an average of one and the finished alias table of equal columns with kept and alias shares, with one example roll, beside the steps of rand_distr's WeightedAliasIndex.", o, 352);
} };

// three.js LineMaterial (MIT), screen-space branch: perpendicular offset in pixels, caps along the direction.
D["rendering.screen-space-wide-lines"] = { alt: "Left top, the shared instance mesh: eight vertices in three stacked quads labelled start cap, body and end cap, x -1 and 1 for the sides, y -1 to 2 along the segment. Left bottom, one projected segment from A to B with a screen direction arrow along it and a perpendicular arrow across it. The body is offset by half the width on each side, the caps extend half a width past each end and are cut to half-discs. A note gives the offset as side times width over viewport height times w. Right, the steps of three.js LineMaterial.", svg: () => {
  let o = title("Wide lines in screen space", "One small mesh per segment, corners pushed sideways by the pixel width");
  o += rect(24, 70, 360, 270, "fl", 10);
  // instance mesh
  const mx = 60, my = 92, s = 26; const V: P[] = [[-1, 2], [1, 2], [-1, 1], [1, 1], [-1, 0], [1, 0], [-1, -1], [1, -1]]; const XY = (p: P): P => [mx + (p[0] + 1) * s, my + (2 - p[1]) * s];
  const idx = [0, 2, 1, 2, 3, 1, 2, 4, 3, 4, 5, 3, 4, 6, 5, 6, 7, 5];
  for (let k = 0; k < idx.length; k += 3) { const tri = [V[idx[k]], V[idx[k + 1]], V[idx[k + 2]]].map(XY); o += poly(tri, k < 6 || k >= 12 ? "sl2" : "sl", 1); o += pline([...tri, tri[0]], "ln", 1); }
  V.forEach((p) => { const [x, y] = XY(p); o += circle(x, y, 2.5, "fa1"); });
  o += text(mx + 2 * s + 10, my + 0.5 * s + 4, "end cap  (y 1..2)", "mut s") + text(mx + 2 * s + 10, my + 1.5 * s + 4, "body  (y 0..1)", "mut s") + text(mx + 2 * s + 10, my + 2.5 * s + 4, "start cap  (y -1..0)", "mut s");
  o += text(mx - 6, my + 3 * s + 16, "x = -1", "mut s") + text(mx + 2 * s - 18, my + 3 * s + 16, "x = 1", "mut s");
  // projected segment
  const A: P = [200, 300], B: P = [350, 214]; const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy); const d: P = [dx / L, dy / L], nrm: P = [d[1], -d[0]]; const hw = 18;
  const off = (p: P, a: number, b: number): P => [p[0] + nrm[0] * a + d[0] * b, p[1] + nrm[1] * a + d[1] * b];
  o += poly([off(A, hw, 0), off(B, hw, 0), off(B, -hw, 0), off(A, -hw, 0)], "sl", 1);
  const cap = (p: P, sg: number) => { const pts: P[] = []; for (let k = 0; k <= 16; k++) { const t = -Math.PI / 2 + (k / 16) * Math.PI; pts.push(off(p, Math.sin(t) * hw, sg * Math.cos(t) * hw)); } return pts; };
  o += poly(cap(B, 1), "sl", 1) + poly(cap(A, -1), "sl", 1);
  o += poly([off(B, hw, 0), off(B, hw, hw), off(B, -hw, hw), off(B, -hw, 0)], "ln", 1) + poly([off(A, hw, 0), off(A, hw, -hw), off(A, -hw, -hw), off(A, -hw, 0)], "ln", 1);
  o += line(A[0], A[1], B[0], B[1], "sk", 1.2) + circle(A[0], A[1], 3, "fa2") + circle(B[0], B[1], 3, "fa2") + text(A[0] - 8, A[1] + 4, "A", "ink s", "end") + text(B[0] + 8, B[1] + 18, "B", "ink s");
  const m: P = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; o += line(m[0], m[1], m[0] + d[0] * 34, m[1] + d[1] * 34, "a2", 1.6, "ah2") + line(m[0], m[1], m[0] + nrm[0] * hw, m[1] + nrm[1] * hw, "a1", 1.6, "ah1");
  o += text(m[0] - 60, m[1] - 34, "perpendicular x width/2", "ink s", "middle") + text(m[0] + 40, m[1] + 26, "screen direction", "ink s");
  o += text(36, 336, "offset = side x width / height_px x w", "mut s");
  o += steps("three.js LineMaterial", ["1 instance attributes:", "   segment start and end", "2 both ends to camera space", "3 perspective: cut a segment", "   crossing the camera plane", "4 project, divide by w", "5 dir = end - start, x by", "   aspect, normalise", "6 offset = perpendicular", "   (+/- dir in caps) x width", "   / height, x w; add to clip"]);
  return svg("Wide lines in screen space", "The eight-vertex instance mesh of three quads, and one projected segment widened by its perpendicular with round caps, beside the steps of three.js LineMaterial.", o, 352);
} };

// bumpalo (MIT OR Apache-2.0) fast path, ported: bump down from the chunk end, align down, check room.
export function bumpDown(sizes: [number, number][], end = 448) { let ptr = end; const out: { size: number; align: number; at: number | null; pad: number }[] = [];
  for (const [size, align] of sizes) { const sz = Math.ceil(size / align) * align; const ap = Math.floor(ptr / align) * align; if (ap - sz < 0) { out.push({ size, align, at: null, pad: 0 }); continue; } out.push({ size, align, at: ap - sz, pad: ptr - ap }); ptr = ap - sz; } return { out, ptr }; }

D["engine.bump-arena-allocator"] = { alt: "Left top, a 448-byte chunk as a long bar with its footer at the right end. Allocations of 10, 8, 4 and 100 bytes fill it from the right, with small padding gaps where the pointer was rounded down to an alignment. The bump pointer sits at offset 304 with free space to its left, and a 400-byte request does not fit. Left bottom, a new chunk twice the size linked in front of the old one, then after reset only the newest chunk, with its pointer back at the end. Right, the steps of bumpalo.", svg: () => {
  let o = title("Bump arena allocator", "Hand out memory by moving one pointer down; free everything by moving it back");
  o += rect(24, 70, 360, 270, "fl", 10);
  const x0 = 40, y0 = 104, W = 300, H = 30, N = 448; const X = (b: number) => x0 + (b / N) * W;
  o += text(x0, 94, "chunk: 448 usable bytes", "mut s") + rect(x0, y0, W, H, "bg", 3) + rect(x0, y0, W, H, "ln", 3, ' stroke-width="1"');
  o += rect(X(N), y0, 24, H, "sl3", 3) + text(X(N) + 12, y0 + H + 13, "footer", "mut s", "middle");
  const r = bumpDown([[10, 1], [8, 8], [4, 4], [100, 16], [400, 8]]); const cls = ["sl2", "sl", "sl2", "sl"]; let prev = N;
  r.out.forEach((a, i) => { if (a.at == null) return; o += rect(X(a.at), y0 + 3, X(a.at + Math.ceil(a.size / a.align) * a.align) - X(a.at), H - 6, cls[i], 2); if (a.pad) o += rect(X(prev - a.pad), y0 + 3, X(prev) - X(prev - a.pad), H - 6, "ln", 0, ' stroke-dasharray="2 2"'); prev = a.at; });
  o += text(X(N), y0 - 4, "10, 8 (+6 pad), 4", "ink s", "end") + line(X(420), y0 - 2, X(440), y0 - 2, "sk", 1) + text(X(360), y0 + 19, "100 -> 112", "ink s", "middle");
  o += line(X(r.ptr), y0 + H + 22, X(r.ptr), y0 + H + 2, "a2", 1.8, "ah2") + text(X(r.ptr), y0 + H + 34, "bump pointer at " + r.ptr, "ink s", "middle");
  o += text(x0 + 4, y0 + 19, "free: " + r.ptr + " bytes", "mut s") + text(x0, y0 + H + 52, "400-byte request > 304 left: slow path", "ink s");
  // growth and reset
  const gy = 236; o += text(x0, gy - 6, "grow: new chunk about 2x, linked in front", "mut s");
  o += rect(x0, gy, 200, 22, "sl", 3) + text(x0 + 100, gy + 15, "new chunk (896)", "ink s", "middle") + rect(x0 + 230, gy, 100, 22, "sl2", 3) + text(x0 + 280, gy + 15, "old (448)", "ink s", "middle") + line(x0 + 202, gy + 11, x0 + 228, gy + 11, "sk", 1.2, "ah");
  o += text(x0, gy + 46, "reset: free older chunks, pointer back to end", "mut s") + rect(x0, gy + 52, 200, 22, "bg", 3) + rect(x0, gy + 52, 200, 22, "ln", 3, ' stroke-width="1"') + line(x0 + 200, gy + 90, x0 + 200, gy + 76, "a2", 1.8, "ah2") + text(x0 + 206, gy + 92, "pointer", "ink s");
  o += steps("bumpalo", ["1 chunk = data + footer;", "   pointer starts at the end", "2 alloc: size up, pointer", "   down to alignment", "3 room = pointer - start;", "   too small: slow path", "4 slow (cold): new chunk", "   ~2x, halve on failure", "5 link in front, retry", "6 reset: keep newest chunk,", "   pointer back; no Drop"]);
  return svg("Bump arena allocator", "A chunk filled from its end by four allocations with alignment padding and the bump pointer, then chunk growth and reset, beside the steps of bumpalo.", o, 352);
} };
