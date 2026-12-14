import { run, C, text, btn, rng, type Demo } from "./kit.ts";
// Quickhull in 2D, following Box2D's b2ComputeHull and b2RecurseHull (MIT): start from two extreme points, split the
// rest by the line between them, and for each side find the point furthest from the line. That point is on the hull;
// everything inside the triangle it makes is discarded, and the two new edges are solved the same way. The 3D version
// (quickhull3d) does the same with faces, outside sets and a horizon. Each frame of the loop shows one step.
type P = [number, number];
export interface Step { a: P; b: P; far: P | null; pts: P[]; kept: P[] }
const cross = (o: P, a: P, b: P) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
export function quickhull2(pts: P[], slop = 1e-6) {
  const steps: Step[] = []; const d2 = (a: P, b: P) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
  let mn: P = [Infinity, Infinity], mx: P = [-Infinity, -Infinity]; for (const p of pts) { mn = [Math.min(mn[0], p[0]), Math.min(mn[1], p[1])]; mx = [Math.max(mx[0], p[0]), Math.max(mx[1], p[1])]; }
  const c: P = [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2]; const ps = pts.slice(); let f1 = 0; ps.forEach((p, i) => { if (d2(c, p) > d2(c, ps[f1])) f1 = i; }); const p1 = ps.splice(f1, 1)[0];
  let f2 = 0; ps.forEach((p, i) => { if (d2(p1, p) > d2(p1, ps[f2])) f2 = i; }); const p2 = ps.splice(f2, 1)[0];
  // "right of" here means the side where cross(a, b, p) < 0 (y up); the recursion keeps the same orientation as Box2D
  const side = (a: P, b: P, p: P) => -cross(a, b, p) / Math.hypot(b[0] - a[0], b[1] - a[1]);
  const rec = (a: P, b: P, set: P[]): P[] => { if (!set.length) { steps.push({ a, b, far: null, pts: [], kept: [] }); return []; }
    let best = set[0], bd = side(a, b, best); const right: P[] = []; for (const p of set) { const s = side(a, b, p); if (s > bd) { bd = s; best = p; } if (s > 0) right.push(p); }
    if (bd < 2 * slop) { steps.push({ a, b, far: null, pts: set, kept: [] }); return []; }
    steps.push({ a, b, far: best, pts: set, kept: right.filter((p) => p !== best && (side(a, best, p) > 0 || side(best, b, p) > 0)) });
    return [...rec(a, best, right), best, ...rec(best, b, right)]; };
  const R = ps.filter((p) => side(p1, p2, p) >= 2 * slop), L = ps.filter((p) => side(p1, p2, p) <= -2 * slop);
  const h1 = rec(p1, p2, R), h2 = rec(p2, p1, L); return { hull: [p1, ...h1, p2, ...h2], steps };
}
export default (el: HTMLElement, animated: boolean) => {
  let seed = 5, pts: P[] = [], res = quickhull2([[0, 0], [1, 0], [0, 1]]); const F = 240; let view = { ox: 0, oy: 0, s: 1 };
  const make = () => { const r = rng(seed); pts = []; for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, rad = Math.sqrt(r()) * (0.75 + 0.25 * Math.cos(3 * a)); pts.push([rad * Math.cos(a) * 1.25, rad * Math.sin(a)]); } res = quickhull2(pts); };
  make();
  const d: Demo = { frames: F, fps: 20, aspect: 0.72, caption: "Quickhull finding the outline of a cloud of points: each step takes an edge, finds the furthest point beyond it, and throws away every point inside the new triangle", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const s = Math.min((w - 30) / 2.9, (h - 90) / 2.2); view = { ox: w / 2, oy: 34 + (h - 90) / 2 + 6, s };
      const X = (p: P): [number, number] => [view.ox + p[0] * s, view.oy - p[1] * s]; const n = res.steps.length; const si = Math.min(n - 1, Math.floor((k / (F * 0.8)) * n)); const done = k >= F * 0.8;
      const seen = new Set<P>(); for (let i = 0; i <= si; i++) { const st = res.steps[i]; for (const p of st.pts) if (!st.kept.includes(p) && p !== st.far) seen.add(p); }
      for (const p of pts) { ctx.fillStyle = seen.has(p) && !res.hull.includes(p) ? c.line : c.mut; ctx.beginPath(); ctx.arc(...X(p), 3, 0, 6.283); ctx.fill(); }
      const st = res.steps[si];
      if (!done && st.far) { ctx.fillStyle = c.a3; ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.moveTo(...X(st.a)); ctx.lineTo(...X(st.far)); ctx.lineTo(...X(st.b)); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
        ctx.setLineDash([4, 4]); ctx.strokeStyle = c.a3; ctx.beginPath(); ctx.moveTo(...X(st.a)); ctx.lineTo(...X(st.far)); ctx.lineTo(...X(st.b)); ctx.stroke(); ctx.setLineDash([]);
        for (const p of st.kept) { ctx.strokeStyle = c.a2; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(...X(p), 5, 0, 6.283); ctx.stroke(); } }
      // edges confirmed so far: steps with no far point are final hull edges
      ctx.strokeStyle = c.a1; ctx.lineWidth = 2.5; for (let i = 0; i <= si; i++) { const q = res.steps[i]; if (!q.far || done) { ctx.beginPath(); ctx.moveTo(...X(q.a)); ctx.lineTo(...X(q.b)); ctx.stroke(); } }
      if (!done) { ctx.strokeStyle = c.a2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(...X(st.a)); ctx.lineTo(...X(st.b)); ctx.stroke(); if (st.far) { ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(...X(st.far), 6, 0, 6.283); ctx.fill(); } }
      for (const p of res.hull) { if (!done && !res.steps.slice(0, si + 1).some((q) => q.far === p || q.a === p || q.b === p)) continue; ctx.fillStyle = c.a1; ctx.beginPath(); ctx.arc(...X(p), 4, 0, 6.283); ctx.fill(); }
      text(ctx, done ? "hull: " + res.hull.length + " of " + pts.length + " points, " + n + " edge steps" : "step " + (si + 1) + " of " + n + (st.far ? ": furthest point beyond the orange edge" : ": nothing beyond this edge, it is on the hull"), 10, 16, c.ink, 11);
      text(ctx, w < 520 ? "purple: inside, discarded   orange rings: outside" : "purple triangle: points inside are discarded   orange rings: still outside", 10, 30, c.mut, 10);
      text(ctx, "tap to add a point", 10, h - 8, c.mut, 10); },
    pointer(x, y, kind) { if (kind !== "down") return false; pts.push([(x - view.ox) / view.s, -(y - view.oy) / view.s]); res = quickhull2(pts); return true; },
    extra(bar, refresh) { btn(bar, "New points", () => { seed += 1; make(); refresh(); }); } };
  return run(el, d, animated);
};
