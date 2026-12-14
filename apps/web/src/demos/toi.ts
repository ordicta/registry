import { run, C, text, slider, type Demo } from "./kit.ts";
// Time of impact by conservative advancement on a separating axis, following Box2D's b2ComputeTimeOfImpact (MIT):
// at time t1 find the closest features of the two shapes, turn them into a separation function along one axis,
// look for the deepest point at the end of the step, and root-find (alternating bisection and false position) the
// time when that point reaches the target distance. Advance t1 there and repeat until the shapes touch or are
// proven to stay apart. A fast spinning box crosses a thin wall in one step; plain stepping would miss the hit.
export type V = [number, number];
export interface Sweep { c1: V; c2: V; a1: number; a2: number }
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]], dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1], nrm = (a: V): V => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
export function xf(s: Sweep, t: number) { const p: V = [s.c1[0] + (s.c2[0] - s.c1[0]) * t, s.c1[1] + (s.c2[1] - s.c1[1]) * t]; const q = nrm([(1 - t) * Math.cos(s.a1) + t * Math.cos(s.a2), (1 - t) * Math.sin(s.a1) + t * Math.sin(s.a2)]); return { p, c: q[0], s: q[1] }; }
type X = ReturnType<typeof xf>;
const rot = (x: X, v: V): V => [x.c * v[0] - x.s * v[1], x.s * v[0] + x.c * v[1]], irot = (x: X, v: V): V => [x.c * v[0] + x.s * v[1], -x.s * v[0] + x.c * v[1]], tp = (x: X, v: V): V => { const r = rot(x, v); return [r[0] + x.p[0], r[1] + x.p[1]]; };
const support = (pts: V[], d: V) => { let bi = 0, bv = -Infinity; pts.forEach((p, i) => { const v = dot(p, d); if (v > bv) { bv = v; bi = i; } }); return bi; };
function overlap(A: V[], B: V[]) { for (const [P, Q] of [[A, B], [B, A]]) for (let i = 0; i < P.length; i++) { const e = sub(P[(i + 1) % P.length], P[i]); const n: V = [e[1], -e[0]]; if (Math.min(...Q.map((q) => dot(sub(q, P[i]), n))) > 0) return false; } return true; }
// closest features of two separated convex polygons (world space), standing in for the GJK simplex cache
export function closest(A: V[], B: V[]) { if (overlap(A, B)) return { dist: 0, type: "points" as const, ia: [0], ib: [0], pa: A[0], pb: B[0] };
  let best = { dist: Infinity, type: "points" as "points" | "faceA" | "faceB", ia: [0], ib: [0], pa: A[0], pb: B[0] };
  const test = (P: V[], Q: V[], owner: "A" | "B") => { for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], e = sub(b, a), ee = dot(e, e); for (let j = 0; j < Q.length; j++) { const u = Math.max(0, Math.min(1, dot(sub(Q[j], a), e) / ee)); const cp: V = [a[0] + e[0] * u, a[1] + e[1] * u]; const d = Math.hypot(Q[j][0] - cp[0], Q[j][1] - cp[1]);
    if (d < best.dist - 1e-9) { const edge = u > 1e-6 && u < 1 - 1e-6; const iEdge = edge ? [i, (i + 1) % P.length] : [u < 0.5 ? i : (i + 1) % P.length];
      best = owner === "A" ? { dist: d, type: edge ? "faceA" : "points", ia: iEdge, ib: [j], pa: cp, pb: Q[j] } : { dist: d, type: edge ? "faceB" : "points", ia: [j], ib: iEdge, pa: Q[j], pb: cp }; } } } };
  test(A, B, "A"); test(B, A, "B"); return best; }
export interface Iter { t1: number; axis: V; type: string; dist: number; probes: number[] }
export function toi(pa: V[], sa: Sweep, pb: V[], sb: Sweep, slop = 0.005) {
  const target = slop, tol = 0.25 * slop; let t1 = 0; const iters: Iter[] = []; const W = (pts: V[], x: X) => pts.map((p) => tp(x, p));
  for (let it = 0; it < 20; it++) { const xa = xf(sa, t1), xb = xf(sb, t1); const cl = closest(W(pa, xa), W(pb, xb));
    if (cl.dist <= 0) return { state: "overlapped", t: 0, iters }; if (cl.dist <= target + tol) return { state: "hit", t: t1, iters, cl };
    // separation function at t1
    let type = cl.type, axis: V, lp: V = [0, 0];
    if (type === "points") axis = nrm(sub(tp(xb, pb[cl.ib[0]]), tp(xa, pa[cl.ia[0]])));
    else { const P = type === "faceA" ? pa : pb, xs = type === "faceA" ? xa : xb, ox = type === "faceA" ? xb : xa, i = type === "faceA" ? cl.ia : cl.ib, oth = type === "faceA" ? pb[cl.ib[0]] : pa[cl.ia[0]];
      const e = sub(P[i[1]], P[i[0]]); axis = nrm([e[1], -e[0]]); lp = [(P[i[0]][0] + P[i[1]][0]) / 2, (P[i[0]][1] + P[i[1]][1]) / 2]; if (dot(sub(tp(ox, oth), tp(xs, lp)), rot(xs, axis)) < 0) axis = [-axis[0], -axis[1]]; }
    const find = (t: number): [number, number, number] => { const A = xf(sa, t), B = xf(sb, t);
      if (type === "points") { const ia = support(pa, irot(A, axis)), ib = support(pb, irot(B, [-axis[0], -axis[1]])); return [dot(sub(tp(B, pb[ib]), tp(A, pa[ia])), axis), ia, ib]; }
      if (type === "faceA") { const n = rot(A, axis), p0 = tp(A, lp), ib = support(pb, irot(B, [-n[0], -n[1]])); return [dot(sub(tp(B, pb[ib]), p0), n), -1, ib]; }
      const n = rot(B, axis), p0 = tp(B, lp), ia = support(pa, irot(A, [-n[0], -n[1]])); return [dot(sub(tp(A, pa[ia]), p0), n), ia, -1]; };
    const evalAt = (ia: number, ib: number, t: number) => { const A = xf(sa, t), B = xf(sb, t);
      if (type === "points") return dot(sub(tp(B, pb[ib]), tp(A, pa[ia])), axis);
      if (type === "faceA") { const n = rot(A, axis); return dot(sub(tp(B, pb[ib]), tp(A, lp)), n); } const n = rot(B, axis); return dot(sub(tp(A, pa[ia]), tp(B, lp)), n); };
    const rec: Iter = { t1, axis: type === "points" ? axis : type === "faceA" ? rot(xa, axis) : rot(xb, axis), type, dist: cl.dist, probes: [] }; iters.push(rec);
    let t2 = 1; let done: null | { state: string; t: number } = null;
    for (let push = 0; push < 8; push++) { const [s2, ia, ib] = find(t2);
      if (s2 > target + tol) { done = { state: "separated", t: 1 }; break; } if (s2 > target - tol) { t1 = t2; break; }
      let s1 = evalAt(ia, ib, t1); if (s1 < target - tol) { done = { state: "failed", t: t1 }; break; } if (s1 <= target + tol) { done = { state: "hit", t: t1 }; break; }
      let a1 = t1, a2 = t2, sB = s2; for (let r = 0; r < 50; r++) { const t = r & 1 ? a1 + ((target - s1) * (a2 - a1)) / (sB - s1) : 0.5 * (a1 + a2); rec.probes.push(t); const s = evalAt(ia, ib, t);
        if (Math.abs(s - target) < tol) { t2 = t; break; } if (s > target) { a1 = t; s1 = s; } else { a2 = t; sB = s; } } }
    if (done) return { ...done, iters }; }
  return { state: "failed", t: t1, iters };
}
export const boxPts = (hx: number, hy: number): V[] => [[-hx, -hy], [hx, -hy], [hx, hy], [-hx, hy]];
export const distAt = (pa: V[], sa: Sweep, pb: V[], sb: Sweep, t: number) => { const A = xf(sa, t), B = xf(sb, t); return closest(pa.map((p) => tp(A, p)), pb.map((p) => tp(B, p))).dist; };
export default (el: HTMLElement, animated: boolean) => {
  const F = 300; let spin = 8, y0 = 1.1, drag = false; let view = { ox: 0, oy: 0, s: 1 };
  const wall = boxPts(0.06, 1.1), wallS: Sweep = { c1: [0, 0], c2: [0, 0], a1: 0, a2: 0 }, body = boxPts(0.42, 0.06);
  const d: Demo = { frames: F, fps: 30, aspect: 0.86, caption: "A fast spinning box crossing a thin wall in one physics step: plain stepping misses the wall, while the time-of-impact search walks forward in safe steps until the box just touches it", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const sw: Sweep = { c1: [-2.2, y0], c2: [2.2, y0 - 0.5], a1: 0.3, a2: 0.3 + spin }; const r = toi(wall, wallS, body, sw);
      const gh = h * 0.36, s = Math.min((w - 20) / 5.2, (h - gh - 70) / 2.6); view = { ox: w / 2, oy: 30 + (h - gh - 60) / 2, s }; const P = (p: V): [number, number] => [view.ox + p[0] * s, view.oy - p[1] * s];
      const poly = (pts: V[], x: X, fill: string, stroke: string, a = 1) => { ctx.globalAlpha = a; ctx.beginPath(); pts.forEach((p, i) => { const q = P(tp(x, p)); i ? ctx.lineTo(...q) : ctx.moveTo(...q); }); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); } ctx.globalAlpha = 1; };
      for (let i = 0; i <= 12; i++) poly(body, xf(sw, i / 12), "", c.line, 0.6);
      poly(wall, xf(wallS, 0), c.mut, "", 0.9); poly(body, xf(sw, 0), "", c.mut); poly(body, xf(sw, 1), "", c.mut);
      const n = r.iters.length, phase = Math.min(1, k / (F * 0.75)), shown = Math.min(n, Math.floor(phase * (n + 1))); const fin = shown >= n;
      for (let i = 0; i < shown; i++) { const it = r.iters[i]; poly(body, xf(sw, it.t1), "", c.a3, 0.5 + 0.5 * (i / Math.max(1, n))); }
      const cur = fin ? null : r.iters[Math.min(shown, n - 1)];
      if (cur) { const x = xf(sw, cur.t1); poly(body, x, "", c.a3); const cp = tp(x, [0, 0]); ctx.strokeStyle = c.a3; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(...P(cp)); ctx.lineTo(...P([cp[0] - cur.axis[0] * 0.8, cp[1] - cur.axis[1] * 0.8])); ctx.stroke(); ctx.setLineDash([]); }
      if (fin && r.state === "hit") poly(body, xf(sw, r.t), c.a1, c.a1, 0.85);
      // graph of distance over the step
      const gx = 12, gw = w - 24, gy = h - 28, gs = (gh - 30) / 2.2; ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + gw, gy); ctx.stroke();
      ctx.strokeStyle = c.a2; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 120; i++) { const t = i / 120, dd = distAt(wall, wallS, body, sw, t); const X0 = gx + t * gw, Y0 = gy - Math.min(2.2, dd) * gs; i ? ctx.lineTo(X0, Y0) : ctx.moveTo(X0, Y0); } ctx.stroke();
      for (let i = 0; i < shown; i++) { const it = r.iters[i]; const X0 = gx + it.t1 * gw; ctx.fillStyle = c.a3; ctx.beginPath(); ctx.arc(X0, gy - Math.min(2.2, it.dist) * gs, 4, 0, 6.283); ctx.fill(); for (const pr of it.probes) { ctx.fillStyle = c.mut; ctx.fillRect(gx + pr * gw - 1, gy + 3, 2, 6); } }
      if (fin) { const X0 = gx + r.t * gw; ctx.strokeStyle = c.a1; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X0, gy - gh + 30); ctx.lineTo(X0, gy + 8); ctx.stroke(); }
      text(ctx, w < 520 ? "gap to the wall over the step; dots: advances" : "distance to the wall during the step (orange), t = 0 to 1; purple dots: advance points", gx, gy - gh + 22, c.mut, 10);
      text(ctx, fin ? (r.state === "hit" ? "hit at t = " + r.t.toFixed(3) + " after " + n + " advances" : "result: " + r.state) : "advance " + (shown + 1) + " of " + n + ": t1 = " + (cur ? cur.t1.toFixed(3) : "") + ", axis from " + (cur ? cur.type : ""), 10, 16, c.ink, 11);
      text(ctx, w < 520 ? "grey: start and end (the box jumps the wall)" : "grey: start and end of the step (the box jumps past the wall)", 10, 30, c.mut, 10); text(ctx, "drag up or down to move the path", 10, h - 8, c.mut, 10); },
    pointer(_x, y, kind) { if (kind === "down") drag = true; if (kind === "up") { drag = false; return true; } if (drag) { y0 = Math.max(-0.9, Math.min(1.3, -(y - view.oy) / view.s + 0.25)); return true; } return false; },
    extra(bar, refresh) { slider(bar, "spin", 0, 12, 0.5, spin, (v) => { spin = v; refresh(); }); } };
  return run(el, d, animated);
};
