import { svg, rect, line, circle, text, pline, title, poly, grid } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
type P = [number, number];

// Sutherland-Hodgman clip of a convex polygon to the half-plane (p - q) . n >= 0
const clipHalf = (pts: P[], q: P, n: P): P[] => { const o: P[] = []; const s = (p: P) => (p[0] - q[0]) * n[0] + (p[1] - q[1]) * n[1];
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], sa = s(a), sb = s(b); if (sa >= 0) o.push(a); if ((sa >= 0) !== (sb >= 0)) { const t = sa / (sa - sb); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return o; };

D["ai.orca-collision-avoidance"] = { alt: "Left, agents A and B on a collision course. Right, a velocity plot for A. A grey cone holds the relative velocities that would make them touch within the time horizon, with a rounded tip at the combined radius divided by the horizon. The current relative velocity is inside it, and an arrow u runs to the nearest point on its edge. A line through A's velocity plus half of u, at right angles to u, bounds the shaded half-plane A may use; a max-speed circle and A's preferred velocity show the new velocity as the nearest allowed point.", svg: () => {
  let o = title("ORCA reciprocal collision avoidance", "Each neighbour becomes a half-plane of allowed velocities; each agent takes half the avoiding");
  // world panel: A at the origin, B ahead and slightly up; both radius 0.5, time horizon 2 (all values in world units)
  const pA: P = [0, 0], pB: P = [4, 1.5], r = 0.5, tau = 2, vA: P = [1.4, 0.6], vB: P = [-1.2, -0.4], vmax = 1.6, vPref: P = [1.55, 0.05];
  const wx = (p: P): P => [44 + p[0] * 38, 216 - p[1] * 38];
  o += rect(24, 76, 200, 250, "fl", 10) + text(36, 98, "world", "ink s");
  o += circle(...wx(pA), r * 38, "fa1") + circle(...wx(pB), r * 38, "fa2") + text(wx(pA)[0], wx(pA)[1] + 34, "A", "ink s", "middle") + text(wx(pB)[0], wx(pB)[1] + 34, "B", "ink s", "middle");
  o += line(...wx(pA), ...wx([pA[0] + vA[0] * 1.2, pA[1] + vA[1] * 1.2]), "sk", 1.5, "ah") + line(...wx(pB), ...wx([pB[0] + vB[0] * 1.2, pB[1] + vB[1] * 1.2]), "sk", 1.5, "ah");
  o += text(36, 290, "radius 0.5 each, horizon 2", "mut s") + text(36, 306, "neither knows the other's plan", "mut s");
  // velocity panel, computed with the RVO2 rule for agents that are apart
  const O: P = [306, 250], k = 40; const vx = (v: P): P => [O[0] + v[0] * k, O[1] - v[1] * k];
  o += rect(236, 76, 236, 250, "fl", 10) + text(248, 98, "velocity space", "ink s");
  const rel: P = [pB[0] - pA[0], pB[1] - pA[1]], vrel: P = [vA[0] - vB[0], vA[1] - vB[1]], R = 2 * r, d2 = rel[0] ** 2 + rel[1] ** 2;
  const w: P = [vrel[0] - rel[0] / tau, vrel[1] - rel[1] / tau], wl2 = w[0] ** 2 + w[1] ** 2, dot = w[0] * rel[0] + w[1] * rel[1]; let u: P, dir: P;
  if (dot < 0 && dot * dot > R * R * wl2) { const wl = Math.sqrt(wl2), uw: P = [w[0] / wl, w[1] / wl]; dir = [uw[1], -uw[0]]; u = [(R / tau - wl) * uw[0], (R / tau - wl) * uw[1]]; }
  else { const leg = Math.sqrt(d2 - R * R); if (rel[0] * w[1] - rel[1] * w[0] > 0) dir = [(rel[0] * leg - rel[1] * R) / d2, (rel[0] * R + rel[1] * leg) / d2]; else dir = [-(rel[0] * leg + rel[1] * R) / d2, -(-rel[0] * R + rel[1] * leg) / d2]; const s = vrel[0] * dir[0] + vrel[1] * dir[1]; u = [s * dir[0] - vrel[0], s * dir[1] - vrel[1]]; }
  const q: P = [vA[0] + u[0] / 2, vA[1] + u[1] / 2];
  // allowed side is to the left of dir (RVO2 lines keep velocities with det(dir, q - v) <= 0)
  const nrm: P = [-dir[1], dir[0]]; const box: P[] = [[-1.6, -1.4], [3.9, -1.4], [3.9, 3.5], [-1.6, 3.5]]; const hp = clipHalf(box, q, nrm);
  o += poly(hp.map(vx), "sl", 0);
  // truncated cone: tangent legs from the origin to the cut-off circle at rel / tau with radius R / tau
  const c: P = [rel[0] / tau, rel[1] / tau], cr = R / tau, cl = Math.hypot(c[0], c[1]), ang = Math.atan2(c[1], c[0]), half = Math.asin(cr / cl), tl = Math.sqrt(cl * cl - cr * cr);
  for (const sgn of [1, -1]) { const a = ang + sgn * half; const t0: P = [Math.cos(a) * tl, Math.sin(a) * tl], t1: P = [Math.cos(a) * 3.8, Math.sin(a) * 3.8]; o += line(...vx(t0), ...vx(t1), "ln", 1.5); }
  o += circle(...vx(c), cr * k, "ln", ' stroke-width="1.5" fill="none"') + text(...vx([c[0] + 0.7, c[1] + 1.45]), "cone: would touch", "mut s", "middle") + text(...vx([c[0] + 0.7, c[1] + 1.15]), "within 2 s", "mut s", "middle");
  o += circle(...O, vmax * k, "a3", ' stroke-width="1" stroke-dasharray="4 4"') + text(O[0] - 10, O[1] + 30, "max speed", "mut s", "middle");
  const L = 3.2; o += line(...vx([q[0] - dir[0] * L, q[1] - dir[1] * L]), ...vx([q[0] + dir[0] * L, q[1] + dir[1] * L]), "a1", 2);
  o += line(...vx(vrel), ...vx([vrel[0] + u[0], vrel[1] + u[1]]), "a2", 2, "ah2") + text(...vx([vrel[0] + u[0] / 2 + 0.25, vrel[1] + u[1] / 2 + 0.1]), "u", "ink s");
  o += circle(...vx(vrel), 3.5, "fa2");
  o += circle(...vx(vA), 3.5, "fa1");
  // new velocity: closest allowed point to vPref (project onto the line if it breaks it; inside the speed circle here)
  // as RVO2's linearProgram1: if the preferred velocity breaks the line, take the nearest point on the line inside the speed circle
  const side = (vPref[0] - q[0]) * nrm[0] + (vPref[1] - q[1]) * nrm[1]; let vNew: P = vPref;
  if (side < 0) { const dp = q[0] * dir[0] + q[1] * dir[1], disc = dp * dp + vmax * vmax - (q[0] ** 2 + q[1] ** 2), sq = Math.sqrt(Math.max(0, disc)); const t = Math.max(-dp - sq, Math.min(-dp + sq, dir[0] * (vPref[0] - q[0]) + dir[1] * (vPref[1] - q[1]))); vNew = [q[0] + t * dir[0], q[1] + t * dir[1]]; }
  o += circle(...vx(vPref), 3.5, "fa3") + circle(...vx(vNew), 5, "a1", ' stroke-width="2"') + line(...vx(vPref), ...vx(vNew), "sk", 1, "", "3 3");
  o += rect(244, 284, 220, 38, "bg", 6) + circle(252, 296, 3.5, "fa1") + text(259, 300, "vA", "mut s") + circle(286, 296, 3.5, "fa2") + text(293, 300, "vA - vB", "mut s") + circle(346, 296, 3.5, "fa3") + text(353, 300, "preferred", "mut s") + circle(420, 296, 4.5, "a1", ' stroke-width="2"') + text(428, 300, "new", "mut s");
  o += rect(248, 308, 10, 9, "sl", 0) + text(262, 316, "allowed for A: beyond vA + u/2", "mut s");
  o += rect(484, 76, 132, 250, "fl", 10) + text(496, 98, "per agent", "ink");
  ["1 find neighbours", "2 per neighbour:", "  u = shortest exit", "  from the cone", "  line at vA + u/2,", "  square to u", "3 velocity closest", "  to preferred, in", "  all half-planes and", "  the speed circle", "4 none fits: break", "  the worst one least"].forEach((t, i) => { o += text(496, 122 + i * 16.5, t, "mut s"); });
  return svg("ORCA reciprocal collision avoidance", "Velocity obstacle cone, the shortest way out of it, and the half-plane each agent accepts so that two agents share the avoiding.", o);
} };

D["rendering.sdf-text"] = { alt: "Three panels for a letter A on a 14 by 14 grid. Left, the letter as filled and empty cells. Middle, the same letter as a distance field, brightest deep inside, mid tone on the outline, dark outside. Right, the field's outline traced at the edge value as a smooth curve, with a second curve further out as an outline effect. Below, one row of the transform: each seed cell is a parabola and the bold lower envelope of the parabolas is the squared distance; a side panel lists tiny-sdf's steps.", svg: () => {
  let o = title("Signed distance field text", "Store distance to the outline, not coverage; threshold it when drawing");
  // a letter A as two thick strokes and a bar, rasterised on a 14 x 14 grid by testing cell centres
  const N = 14; const seg = (px: number, py: number, ax: number, ay: number, bx: number, by: number) => { const dx = bx - ax, dy = by - ay; const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
  const shape = (x: number, y: number) => Math.min(seg(x, y, 2.5, 12.5, 7, 1.6), seg(x, y, 11.5, 12.5, 7, 1.6), seg(x, y, 4.6, 8.6, 9.4, 8.6)) - 1.15;
  const inside = Array.from({ length: N * N }, (_, i) => shape((i % N) + 0.5, Math.floor(i / N) + 0.5) < 0);
  // exact squared EDT (Felzenszwalb-Huttenlocher), columns then rows, as tiny-sdf does
  const INF = 1e20; const e1 = (g: Float64Array, off: number, st: number, n: number) => { const f = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1); v[0] = 0; z[0] = -INF; z[1] = INF; f[0] = g[off];
    for (let q = 1, k = 0; q < n; q++) { const fq = (f[q] = g[off + q * st]); let s; do { const r = v[k]; s = (fq - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
    for (let q = 0, k = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; g[off + q * st] = f[r] + (q - r) * (q - r); } };
  const edt = (seedInside: boolean) => { const g = Float64Array.from(inside, (b) => (b === seedInside ? 0 : INF)); for (let x = 0; x < N; x++) e1(g, x, N, N); for (let y = 0; y < N; y++) e1(g, y * N, 1, N); return g; };
  const go = edt(true), gi = edt(false); const sd = Array.from({ length: N * N }, (_, i) => Math.sqrt(go[i]) - Math.sqrt(gi[i])); // positive outside
  const s = 9, Y0 = 84;
  const runs = (x0: number, cls: (i: number) => string) => { let p = ""; for (let y = 0; y < N; y++) { let x = 0; while (x < N) { const c = cls(y * N + x); let e = x + 1; while (e < N && cls(y * N + e) === c) e++; if (c) p += rect(x0 + x * s, Y0 + y * s, (e - x) * s, s, "fa1", 0, ' fill-opacity="' + c + '"'); x = e; } } return p; };
  o += runs(24, (i) => (inside[i] ? "0.9" : "")) + grid(24, Y0, N, N, s) + text(24 + N * s / 2, Y0 + N * s + 16, "coverage, 14 x 14", "mut s", "middle");
  const lv = (d: number) => String(Math.round(Math.max(0.05, Math.min(1, 0.55 - d * 0.14)) * 10) / 10);
  o += runs(188, (i) => lv(sd[i])) + grid(188, Y0, N, N, s) + text(188 + N * s / 2, Y0 + N * s + 16, "distance (bright inside)", "mut s", "middle");
  // contour of the stored field at 0 and at +1.5 by marching squares over cell centres, drawn 1.75x larger
  const X3 = 348, sc = 9; const contour = (iso: number, cls: string, wdt: number) => { let p = ""; const at = (x: number, y: number) => sd[Math.min(N - 1, Math.max(0, y)) * N + Math.min(N - 1, Math.max(0, x))] - iso;
    for (let y = 0; y < N - 1; y++) for (let x = 0; x < N - 1; x++) { const a = at(x, y), b = at(x + 1, y), c = at(x + 1, y + 1), d = at(x, y + 1); const pts: P[] = []; const ed = (p0: P, p1: P, v0: number, v1: number) => { if ((v0 < 0) !== (v1 < 0)) { const t = v0 / (v0 - v1); pts.push([p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t]); } };
      ed([x, y], [x + 1, y], a, b); ed([x + 1, y], [x + 1, y + 1], b, c); ed([x + 1, y + 1], [x, y + 1], c, d); ed([x, y + 1], [x, y], d, a);
      for (let j = 0; j + 1 < pts.length; j += 2) p += line(X3 + (pts[j][0] + 0.5) * sc, Y0 + (pts[j][1] + 0.5) * sc, X3 + (pts[j + 1][0] + 0.5) * sc, Y0 + (pts[j + 1][1] + 0.5) * sc, cls, wdt); } return p; };
  o += contour(1.5, "a2", 1.5) + contour(0, "sk", 2.2) + text(X3 + N * sc * 0.5, Y0 + N * s + 16, "edge at 0, outline at +1.5", "mut s", "middle");
  o += rect(504, 76, 112, 196, "fl", 10) + text(514, 98, "tiny-sdf", "ink"); ["seed inside and", "outside grids", "1D pass down", "every column,", "then every row", "d = sqrt(out)", "  - sqrt(in)", "byte: edge at", "255 x (1 - cutoff)"].forEach((t, i) => { o += text(514, 120 + i * 16, t, "mut s"); });
  // lower envelope of parabolas for one row: cost f(q) at seeds, (p - q)^2 + f(q)
  const seeds: [number, number][] = [[1, 0], [4, 1.2], [8, 0]]; const bx = 24, by = 344, ux = 26, uy = 9; o += line(bx, by, bx + 12 * ux, by, "ln", 1);
  for (const [q, fq] of seeds) { const pts: P[] = []; for (let x = -0.2; x <= 11.2; x += 0.2) { const yv = (x - q) ** 2 + fq; if (yv < 5.2) pts.push([bx + x * ux, by - yv * uy]); } o += pline(pts, "ln", 1); o += circle(bx + q * ux, by - fq * uy, 3, "fa2"); }
  const env: P[] = []; for (let x = 0; x <= 11; x += 0.1) { const yv = Math.min(...seeds.map(([q, fq]) => (x - q) ** 2 + fq)); if (yv < 5.2) env.push([bx + x * ux, by - yv * uy]); else if (env.length) { o += pline(env.splice(0), "a1", 2.2); } } if (env.length) o += pline(env, "a1", 2.2);
  o += text(bx + 12 * ux + 12, by - 38, "one row, three seeds:", "ink s") + text(bx + 12 * ux + 12, by - 22, "each cell is a parabola; the bold", "mut s") + text(bx + 12 * ux + 12, by - 6, "lower envelope is the distance", "mut s");
  return svg("Signed distance field text", "A glyph rasterised, turned into an exact signed distance field with a two-pass distance transform, and drawn crisply by thresholding.", o, 360);
} };

D["ai.shadowcasting-fov"] = { alt: "A grid with a viewer near the bottom middle and the eight 45-degree wedge borders drawn as dashed lines from it. Cells the viewer can see are shaded blue, walls purple, and cells in shadow are dark. A pair of wall cells four rows above the viewer casts a widening shadow, and two orange lines from the viewer brush past its corners, the slopes the sweep uses. Rows of one wedge are numbered outwards. A side panel lists the rules for starting, narrowing and stopping a sweep.", svg: () => {
  let o = title("Recursive shadowcasting", "Sweep each 45-degree wedge row by row; walls narrow the light or split it");
  const GW = 21, GH = 13, s = 18, x0 = 24, y0 = 72, vx = 10, vy = 10;
  const walls = new Set(["10,6", "11,6", "6,7", "14,3", "15,3", "4,3", "17,8", "3,9"]); const pass = (x: number, y: number) => x >= 0 && y >= 0 && x < GW && y < GH && !walls.has(x + "," + y);
  const vis = new Set<string>([vx + "," + vy]); const R = 13; // rot.js scans to radius + 1 (radius 12 here)
  const OCT = [[-1, 0, 0, 1], [0, -1, 1, 0], [0, -1, -1, 0], [-1, 0, 0, -1], [1, 0, 0, -1], [0, 1, -1, 0], [0, 1, 1, 0], [1, 0, 0, 1]];
  const cast = (row: number, a: number, b: number, xx: number, xy: number, yx: number, yy: number) => { if (a < b) return; for (let i = row; i <= R; i++) { let dx = -i - 1; const dy = -i; let blocked = false, ns = 0; while (dx <= 0) { dx++; const mx = vx + dx * xx + dy * xy, my = vy + dx * yx + dy * yy; const ss = (dx - 0.5) / (dy + 0.5), se = (dx + 0.5) / (dy - 0.5); if (se > a) continue; if (ss < b) break; if (dx * dx + dy * dy < R * R) vis.add(mx + "," + my);
    if (!blocked) { if (!pass(mx, my) && i < R) { blocked = true; cast(i + 1, a, ss, xx, xy, yx, yy); ns = se; } } else { if (!pass(mx, my)) { ns = se; continue; } blocked = false; a = ns; } } if (blocked) break; } };
  for (const q of OCT) cast(1, 1, 0, q[0], q[1], q[2], q[3]);
  for (let y = 0; y < GH; y++) { let x = 0; while (x < GW) { const k = (xx: number) => (walls.has(xx + "," + y) ? "w" : vis.has(xx + "," + y) ? "v" : "h"); const c = k(x); let e = x + 1; while (e < GW && k(e) === c) e++; o += rect(x0 + x * s, y0 + y * s, (e - x) * s, s, c === "w" ? "fa3" : c === "v" ? "sl" : "fl", 0); x = e; } }
  o += grid(x0, y0, GW, GH, s);
  const cx = x0 + (vx + 0.5) * s, cy = y0 + (vy + 0.5) * s;
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, dx = Math.cos(a), dy = -Math.sin(a); const tx = dx > 1e-6 ? (x0 + GW * s - cx) / dx : dx < -1e-6 ? (x0 - cx) / dx : 1e9, ty = dy > 1e-6 ? (y0 + GH * s - cy) / dy : dy < -1e-6 ? (y0 - cy) / dy : 1e9; const t = Math.min(tx, ty); o += line(cx, cy, cx + dx * t, cy + dy * t, "ln", 1, "", "3 4"); }
  // the two slope lines that brush past the wall pair at (10,6)-(11,6)
  const ray = (px: number, py: number) => { const dx = px - cx, dy = py - cy, t = (y0 - cy) / dy; return line(cx, cy, cx + dx * t, y0, "a2", 1.4); };
  o += ray(x0 + 10 * s, y0 + 7 * s) + ray(x0 + 12 * s, y0 + 7 * s);
  o += circle(cx, cy, 6, "fa2") + text(cx, cy + 22, "viewer", "ink s", "middle");
  for (let r = 1; r <= 4; r++) o += text(x0 + (vx + 0.5) * s + 0, y0 + (vy - r + 0.5) * s + 4, String(r), "mut s", "middle");
  o += rect(410, 72, 206, 234, "fl", 10) + text(422, 94, "per wedge (octant)", "ink");
  ["scan rows nearest first", "light = start..end slope", "hit a wall: start a new", "  scan one row further,", "  ending at this wall", "leave a wall: move the", "  start past it", "row ends on a wall: stop", "  (the new scans go on)", "shaded: visible, here from", "  rot.js's rule run on", "  this grid, radius 12"].forEach((t, i) => { o += text(422, 116 + i * 15.5, t, "mut s"); });
  o += text(24, 320, "blue: visible; purple: walls; dark: in shadow or past radius 12; orange: lines past the wall pair", "mut s");
  return svg("Recursive shadowcasting", "Field of view on a grid by sweeping eight octants outwards with start and end slopes, recursing around walls.", o, 336);
} };

D["rendering.fxaa"] = { alt: "Four copies of a 12 by 6 pixel staircase edge. First, pixels that pass the contrast test are orange and flat areas are untouched. Second, each edge pixel is coloured by which side of the horizontal edge it blends towards. Third, an orange bar on one pixel's row shows how far the search along the edge went in each direction. Fourth, the result: each stair step has become a ramp of in-between shades. A panel below lists the steps and thresholds and notes the pass runs after tone mapping, before the HUD.", svg: () => {
  let o = title("FXAA", "Find high-contrast pixels, find the edge's direction and ends, then shift the sample across it");
  const W = 12, H = 6, s = 11; const img = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) img[y * W + x] = y + 0.5 >= (x + 0.5) / 4 + 1.5 ? 1 : 0; // y up
  const at = (x: number, y: number) => img[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))];
  const S = (u: number, v: number) => { const x = u - 0.5, y = v - 0.5, xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi; return (at(xi, yi) * (1 - fx) + at(xi + 1, yi) * fx) * (1 - fy) + (at(xi, yi + 1) * (1 - fx) + at(xi + 1, yi + 1) * fx) * fy; };
  const steps = [1, 1.5, 2, 2, 2, 4]; const res: { skip: boolean; h?: boolean; st?: number; out: number; pe?: number; ne?: number }[] = [];
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) { let u = px + 0.5, v = py + 0.5; const L = (a: number, b: number) => S(u + a, v + b); const m = L(0, 0), n = L(0, 1), e = L(1, 0), so = L(0, -1), w = L(-1, 0), ne = L(1, 1), nw = L(-1, 1), se = L(1, -1), sw = L(-1, -1);
    const hi = Math.max(n, e, so, w, m), lo = Math.min(n, e, so, w, m), con = hi - lo; if (con < Math.max(0.0312, 0.063 * hi)) { res.push({ skip: true, out: m }); continue; }
    let f = (2 * (n + e + so + w) + ne + nw + se + sw) / 12; f = Math.min(1, Math.abs(f - m) / con); const sm = f * f * (3 - 2 * f), pb = sm * sm;
    const hor = Math.abs(n + so - 2 * m) * 2 + Math.abs(ne + se - 2 * e) + Math.abs(nw + sw - 2 * w), ver = Math.abs(e + w - 2 * m) * 2 + Math.abs(ne + nw - 2 * n) + Math.abs(se + sw - 2 * so); const h = hor >= ver;
    const pL = h ? n : e, nL = h ? so : w; let st = 1, opp = pL, gr = Math.abs(pL - m); if (Math.abs(pL - m) < Math.abs(nL - m)) { st = -1; opp = nL; gr = Math.abs(nL - m); }
    const eu = h ? u : u + st * 0.5, ev = h ? v + st * 0.5 : v, du = h ? 1 : 0, dv = h ? 0 : 1, el = (m + opp) / 2, gt = gr / 4;
    const walk = (sg: number) => { let a = eu + sg * du, b = ev + sg * dv, d = S(a, b) - el, end = Math.abs(d) >= gt; for (let i = 1; i < 6 && !end; i++) { a += sg * du * steps[i]; b += sg * dv * steps[i]; d = S(a, b) - el; end = Math.abs(d) >= gt; } if (!end) { a += sg * du * 8; b += sg * dv * 8; } return { a, b, d }; };
    const P1 = walk(1), N1 = walk(-1); const pd = h ? P1.a - u : P1.b - v, nd = h ? u - N1.a : v - N1.b; const sd = Math.min(pd, nd), sign = pd <= nd ? P1.d >= 0 : N1.d >= 0;
    const eb = sign === (m - el >= 0) ? 0 : 0.5 - sd / (pd + nd); const fb = Math.max(pb, eb); if (h) v += st * fb; else u += st * fb; res.push({ skip: false, h, st, out: S(u, v), pe: h ? P1.a : P1.b, ne: h ? N1.a : N1.b }); }
  const panel = (px: number, label: string, cls: (i: number) => [string, string]) => { let p = text(px, 84, label, "ink s"); for (let y = 0; y < H; y++) { let x = 0; while (x < W) { const i = (H - 1 - y) * W + x; const c = cls(i).join("|"); let e2 = x + 1; while (e2 < W && cls((H - 1 - y) * W + e2).join("|") === c) e2++; const [k, op] = c.split("|"); if (k) p += rect(px + x * s, 94 + y * s, (e2 - x) * s, s, k, 0, op ? ' fill-opacity="' + op + '"' : ""); x = e2; } } return p + grid(px, 94, W, H, s); };
  const base = (i: number): [string, string] => (img[i] ? ["fa1", "0.85"] : ["", ""]);
  o += panel(24, "1 contrast test", (i) => (res[i].skip ? base(i) : ["fa2", img[i] ? "0.9" : "0.45"]));
  o += panel(176, "2 horizontal edge, side", (i) => (res[i].skip ? base(i) : [res[i].st! > 0 ? "fa3" : "fa2", "0.7"]));
  o += panel(328, "3 search along the edge", base);
  // search ends for one processed pixel in the middle row of the stair
  const pick = res.findIndex((r, i) => !r.skip && i % W === 5); if (pick >= 0) { const r = res[pick], py = Math.floor(pick / W); const yy = 94 + (H - 1 - py) * s + s / 2; o += line(328 + Math.max(0, Math.min(W, r.ne!)) * s, yy, 328 + Math.max(0, Math.min(W, r.pe!)) * s, yy, "a2", 2) + circle(328 + 5.5 * s, yy, 3, "fa2"); }
  o += panel(480, "4 shifted samples", (i) => { const v = Math.round(res[i].out * 8) / 8; return v > 0 ? ["fa1", String(Math.round(v * 0.85 * 100) / 100)] : ["", ""]; });
  const cnt = res.filter((r) => !r.skip).length; o += text(24, 184, "orange: " + cnt + " of " + W * H + " pixels pass max(0.0312, 0.063 x brightest); the rest are left alone", "mut s");
  o += rect(24, 200, 592, 128, "fl", 10) + text(36, 222, "per pixel (three.js FXAAShader, run on this 12 x 6 staircase)", "ink");
  ["luminance of the 3 x 3 block; contrast = range of the centre and its 4 neighbours", "sub-pixel blend = smoothstep(|weighted average - centre| / contrast), squared", "edge is horizontal if row second-differences beat column ones; pick the steeper side", "walk both ways in steps 1, 1.5, 2, 2, 2, 4 until the average changes by a quarter", "shift = max(sub-pixel blend, 0.5 - distance to nearer end / edge length); sample again", "run after tone mapping, before the HUD"].forEach((t, i) => { o += text(36, 244 + i * 15, t, "mut s"); });
  return svg("FXAA", "Post-process anti-aliasing on a staircase edge: contrast test, edge direction, end search and a sub-pixel shift.", o, 344);
} };

D["animation.catmull-rom-splines"] = { alt: "A close-up of the piece of curve between two very close points P1 and P2, with dashed arrows towards P0 far below and P3 far to the right. The uniform curve, dashed orange, overshoots and loops back on itself. The centripetal curve, bold blue, and the chordal curve, purple, go from P1 to P2 without a loop. A side panel gives the knot spacing rule, distance to the power alpha with alpha 0, one half or 1. A strip below compares nine dots spaced evenly by curve parameter with nine spaced evenly by length.", svg: () => {
  let o = title("Centripetal Catmull-Rom splines", "Pass through every point; space knots by distance to the power one half");
  // the three.js non-uniform Catmull-Rom piece between p1 and p2, per axis
  const piece = (p0: P, p1: P, p2: P, p3: P, alpha: number, t: number): P => { if (alpha === 0) { return [0, 1].map((k) => { const x0 = p0[k], x1 = p1[k], x2 = p2[k], x3 = p3[k], t0 = 0.5 * (x2 - x0), t1 = 0.5 * (x3 - x1); return x1 + t0 * t + (-3 * x1 + 3 * x2 - 2 * t0 - t1) * t * t + (2 * x1 - 2 * x2 + t0 + t1) * t * t * t; }) as P; }
    const d = (a: P, b: P) => Math.pow((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2, alpha / 2); let d0 = d(p0, p1), d1 = d(p1, p2), d2 = d(p2, p3); if (d1 < 1e-4) d1 = 1; if (d0 < 1e-4) d0 = d1; if (d2 < 1e-4) d2 = d1;
    return [0, 1].map((k) => { const x0 = p0[k], x1 = p1[k], x2 = p2[k], x3 = p3[k]; let t1 = (x1 - x0) / d0 - (x2 - x0) / (d0 + d1) + (x2 - x1) / d1, t2 = (x2 - x1) / d1 - (x3 - x1) / (d1 + d2) + (x3 - x2) / d2; t1 *= d1; t2 *= d1; return x1 + t1 * t + (-3 * x1 + 3 * x2 - 2 * t1 - t2) * t * t + (2 * x1 - 2 * x2 + t1 + t2) * t * t * t; }) as P; };
  const Q: P[] = [[0, 0], [0, 1], [0.1, 1.05], [3, 1]]; const sx = (p: P): P => [200 + p[0] * 700, 250 - (p[1] - 1) * 700];
  const curve = (alpha: number) => { const pts: P[] = []; for (let i = 0; i <= 120; i++) pts.push(sx(piece(Q[0], Q[1], Q[2], Q[3], alpha, i / 120))); return pts; };
  o += rect(24, 70, 360, 250, "fl", 10) + text(36, 92, "close-up of the piece between P1 and P2", "ink s") + text(36, 108, "P0 = (0, 0) is far below, P3 = (3, 1) far to the right", "mut s");
  o += line(...sx(Q[1]), 200, 292, "ln", 1, "ah", "3 4") + text(208, 290, "to P0", "mut s") + line(...sx(Q[2]), 372, 216, "ln", 1, "ah", "3 4") + text(372, 206, "to P3", "mut s", "end");
  o += pline(curve(2), "a3", 1.8) + pline(curve(1), "a1", 3) + pline(curve(0), "a2", 1.8, "", "5 4");
  o += circle(...sx(Q[1]), 4.5, "fa2") + text(sx(Q[1])[0] + 10, sx(Q[1])[1] + 16, "P1", "ink s") + circle(...sx(Q[2]), 4.5, "fa2") + text(sx(Q[2])[0] + 6, sx(Q[2])[1] - 10, "P2", "ink s");
  o += line(40, 252, 64, 252, "a2", 1.8, "", "5 4") + text(70, 256, "uniform: loops back", "mut s") + line(40, 272, 64, 272, "a1", 3) + text(70, 276, "centripetal: no loop", "mut s") + line(40, 292, 64, 292, "a3", 1.8) + text(70, 296, "chordal: no loop", "mut s");
  o += text(36, 312, "computed with three.js's CatmullRomCurve3 formulas", "mut s");
  o += rect(398, 70, 218, 132, "fl", 10) + text(410, 92, "knot spacing", "ink"); ["gap = |P(i+1) - P(i)| ^ alpha", "alpha 0: uniform", "alpha 1/2: centripetal", "alpha 1: chordal", "each piece uses 4 points", "and is one cubic per axis"].forEach((t, i) => { o += text(410, 114 + i * 15, t, "mut s"); });
  // arc-length spacing on a simple wave: equal t steps versus equal distance steps
  o += rect(398, 212, 218, 108, "fl", 10) + text(410, 232, "9 dots: orange by t, blue by length", "ink s");
  const W2: P[] = [[0, 0], [0.4, 1], [2, 1], [2.3, 0]]; const sw = (p: P, yo: number): P => [414 + p[0] * 80, yo - p[1] * 24];
  const along: P[] = []; for (let s3 = 1; s3 <= 3; s3++) for (let i = 0; i <= 60; i++) along.push(piece(s3 === 1 ? [-0.4, -1] : W2[s3 - 2], W2[s3 - 1], W2[s3], s3 === 3 ? [2.6, -1] : W2[s3 + 1], 1, i / 60));
  const cum = [0]; for (let i = 1; i < along.length; i++) cum.push(cum[i - 1] + Math.hypot(along[i][0] - along[i - 1][0], along[i][1] - along[i - 1][1]));
  o += pline(along.map((p) => sw(p, 272)), "ln", 1) + pline(along.map((p) => sw(p, 310)), "ln", 1);
  for (let k = 0; k <= 8; k++) { const byT = along[Math.round((k / 8) * (along.length - 1))]; o += circle(...sw(byT, 272), 2.6, "fa2"); const target = (k / 8) * cum[cum.length - 1]; let j = 0; while (j < cum.length - 1 && cum[j + 1] < target) j++; const f2 = (target - cum[j]) / ((cum[j + 1] ?? cum[j]) - cum[j] || 1); const a = along[j], b = along[Math.min(along.length - 1, j + 1)]; o += circle(...sw([a[0] + (b[0] - a[0]) * f2, a[1] + (b[1] - a[1]) * f2], 310), 2.6, "fa1"); }
  return svg("Centripetal Catmull-Rom splines", "Uniform, centripetal and chordal Catmull-Rom curves through the same points, and evenly spaced samples by arc length.", o, 336);
} };
