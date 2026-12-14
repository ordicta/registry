import { run, C, text, btn, type Demo } from "./kit.ts";
// Catmull-Rom splines through the same control points, built the way three.js CatmullRomCurve3.getPoint does it.
// Each piece between points p1 and p2 uses its neighbours p0 and p3 (the ends are extended by mirroring) to set
// tangents. Uniform: tangents are half the chord p2 - p0 (tension 0.5). Centripetal and chordal: the knot spacing
// is |pi - pj| to the power 0.5 or 1 (three.js uses squared distance to the power 0.25 or 0.5), tiny spacings
// fall back to 1. Drag a point. In the loop the third point slides towards the second so the gap shrinks: the
// uniform curve then forms a small loop or cusp, the centripetal one does not. The dots ride the centripetal curve:
// orange at even parameter steps (getPoint), white at even distance along the curve (getPointAt, via a length table).
type P = [number, number];
const cubic = (x0: number, x1: number, t0: number, t1: number) => { const c2 = -3 * x0 + 3 * x1 - 2 * t0 - t1, c3 = 2 * x0 - 2 * x1 + t0 + t1; return (t: number) => x0 + t0 * t + c2 * t * t + c3 * t * t * t; };
export function crPoint(pts: P[], t: number, type: "uniform" | "centripetal" | "chordal"): P {
  const l = pts.length; const p = (l - 1) * t; let ip = Math.floor(p), wt = p - ip; if (wt === 0 && ip === l - 1) { ip = l - 2; wt = 1; }
  const p1 = pts[ip], p2 = pts[ip + 1]; const p0: P = ip > 0 ? pts[ip - 1] : [2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]]; const p3: P = ip + 2 < l ? pts[ip + 2] : [2 * pts[l - 1][0] - pts[l - 2][0], 2 * pts[l - 1][1] - pts[l - 2][1]];
  const out: P = [0, 0];
  if (type === "uniform") { for (let a = 0; a < 2; a++) out[a] = cubic(p1[a], p2[a], 0.5 * (p2[a] - p0[a]), 0.5 * (p3[a] - p1[a]))(wt); return out; }
  const pw = type === "chordal" ? 0.5 : 0.25; const d2 = (a: P, b: P) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
  let dt0 = Math.pow(d2(p0, p1), pw), dt1 = Math.pow(d2(p1, p2), pw), dt2 = Math.pow(d2(p2, p3), pw); if (dt1 < 1e-4) dt1 = 1; if (dt0 < 1e-4) dt0 = dt1; if (dt2 < 1e-4) dt2 = dt1;
  for (let a = 0; a < 2; a++) { const x0 = p0[a], x1 = p1[a], x2 = p2[a], x3 = p3[a]; const t1 = ((x1 - x0) / dt0 - (x2 - x0) / (dt0 + dt1) + (x2 - x1) / dt1) * dt1, t2 = ((x2 - x1) / dt1 - (x3 - x1) / (dt1 + dt2) + (x3 - x2) / dt2) * dt1; out[a] = cubic(x1, x2, t1, t2)(wt); }
  return out;
}
// arc-length table like three.js Curve.getLengths (200 divisions), then getUtoTmapping by binary search
export function lengths(pts: P[], type: "uniform" | "centripetal" | "chordal", div = 200) { const L = [0]; let last = crPoint(pts, 0, type); for (let i = 1; i <= div; i++) { const c = crPoint(pts, i / div, type); L.push(L[i - 1] + Math.hypot(c[0] - last[0], c[1] - last[1])); last = c; } return L; }
export function uToT(L: number[], u: number) { const n = L.length, target = u * L[n - 1]; let lo = 0, hi = n - 1; while (lo <= hi) { const i = Math.floor(lo + (hi - lo) / 2), cmp = L[i] - target; if (cmp < 0) lo = i + 1; else if (cmp > 0) hi = i - 1; else { hi = i; break; } } const i = hi; if (i < 0) return 0; if (L[i] === target) return i / (n - 1); const a = L[i], b = L[i + 1]; return (i + (target - a) / (b - a)) / (n - 1); }
export default (el: HTMLElement, animated: boolean) => {
  const base: P[] = [[0.06, 0.72], [0.26, 0.3], [0.5, 0.36], [0.58, 0.78], [0.82, 0.62], [0.95, 0.22]];
  let pts: P[] = base.map((p) => [p[0], p[1]] as P); let drag = -1, dragged = false; const show = { uniform: true, centripetal: true, chordal: true }; let box = { x: 0, y: 0, w: 1, h: 1 };
  const F = 300; const live = (k: number): P[] => { if (dragged) return pts; const s = 0.5 - 0.5 * Math.cos((k / F) * Math.PI * 2); const q = pts.map((p) => [p[0], p[1]] as P); q[2] = [base[2][0] + (base[1][0] + 0.012 - base[2][0]) * s, base[2][1] + (base[1][1] + 0.02 - base[2][1]) * s]; return q; };
  let cur: P[] = pts;
  const d: Demo = { frames: F, fps: 30, aspect: 0.7, caption: "Three Catmull-Rom curves through the same draggable points: uniform, centripetal and chordal, with dots riding the centripetal curve by parameter and by distance", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); cur = live(k); box = { x: 14, y: 30, w: w - 28, h: h - 76 }; const X = (p: P) => box.x + p[0] * box.w, Y = (p: P) => box.y + p[1] * box.h;
      ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.setLineDash([3, 4]); ctx.beginPath(); cur.forEach((p, i) => (i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)))); ctx.stroke(); ctx.setLineDash([]);
      const cols = { uniform: c.a2, centripetal: c.a1, chordal: c.a3 } as const; const N = 240;
      for (const t of ["chordal", "uniform", "centripetal"] as const) { if (!show[t]) continue; ctx.strokeStyle = cols[t]; ctx.lineWidth = t === "centripetal" ? 2.6 : 1.6; ctx.beginPath(); for (let i = 0; i <= N; i++) { const p = crPoint(cur, i / N, t); i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)); } ctx.stroke(); }
      cur.forEach((p, i) => { ctx.fillStyle = i === drag ? c.ink : c.bg; ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(X(p), Y(p), 6, 0, 6.283); ctx.fill(); ctx.stroke(); });
      if (show.centripetal) { const L = lengths(cur, "centripetal"); const u = ((k * 2) % F) / F; const a = crPoint(cur, u, "centripetal"), b = crPoint(cur, uToT(L, u), "centripetal");
        ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(X(a), Y(a), 5, 0, 6.283); ctx.fill(); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(X(b), Y(b), 5, 0, 6.283); ctx.fill(); }
      const gap = Math.hypot(cur[2][0] - cur[1][0], cur[2][1] - cur[1][1]);
      text(ctx, "orange: uniform   blue: centripetal   purple: chordal", 14, 18, c.ink, 11);
      text(ctx, "gap between points 2 and 3: " + gap.toFixed(3) + (dragged ? " (your points)" : " (closing and opening)"), 14, h - 30, c.mut, 10);
      text(ctx, "riding dots, centripetal: orange by parameter, white by distance", 14, h - 15, c.mut, 10); },
    pointer(x, y, kind) { const near = () => { let bi = -1, bd = 22 * 22; cur.forEach((p, i) => { const dd = (box.x + p[0] * box.w - x) ** 2 + (box.y + p[1] * box.h - y) ** 2; if (dd < bd) { bd = dd; bi = i; } }); return bi; };
      if (kind === "down") { drag = near(); if (drag >= 0 && !dragged) { pts = cur.map((p) => [p[0], p[1]] as P); dragged = true; } return drag >= 0; }
      if (kind === "move" && drag >= 0) { pts[drag] = [Math.min(1, Math.max(0, (x - box.x) / box.w)), Math.min(1, Math.max(0, (y - box.y) / box.h))]; cur = pts; return true; }
      if (kind === "up") { const was = drag >= 0; drag = -1; return was; } return false; },
    extra(bar, refresh) { btn(bar, "Uniform", () => { show.uniform = !show.uniform; refresh(); }); btn(bar, "Chordal", () => { show.chordal = !show.chordal; refresh(); }); btn(bar, "Reset", () => { pts = base.map((p) => [p[0], p[1]] as P); dragged = false; refresh(); }); } };
  return run(el, d, animated);
};
