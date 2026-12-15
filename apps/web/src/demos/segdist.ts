import { run, C, text, btn, type Demo } from "./kit.ts";
// Closest points between two segments as Box2D's b2ComputeSegmentDistance does it (src/distance.c, MIT, after Ericson 5.1.9):
// solve for the fraction on segment 1, clamp, compute the fraction on segment 2, and if that is clamped recompute segment 1.
// Two capsules (segment plus radius) rotate; they turn orange when the distance is below the sum of the radii. Drag to move one.
type V = [number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]], dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1], cl = (x: number) => Math.max(0, Math.min(1, x));
export function segDist(p1: V, q1: V, p2: V, q2: V) { const d1 = sub(q1, p1), d2 = sub(q2, p2), r = sub(p1, p2); const a = dot(d1, d1), e = dot(d2, d2), c = dot(r, d1), f = dot(r, d2); const eps = 1.4e-14; let s = 0, t = 0, clamped = false;
  if (a < eps || e < eps) { if (a >= eps) s = cl(-c / a); else if (e >= eps) t = cl(f / e); }
  else { const b = dot(d1, d2), den = a * e - b * b; if (den !== 0) s = cl((b * f - c * e) / den); t = (b * s + f) / e; if (t < 0) { t = 0; s = cl(-c / a); clamped = true; } else if (t > 1) { t = 1; s = cl((b - c) / a); clamped = true; } }
  const c1: V = [p1[0] + s * d1[0], p1[1] + s * d1[1]], c2: V = [p2[0] + t * d2[0], p2[1] + t * d2[1]]; const dd = sub(c1, c2); return { s, t, c1, c2, d2: dot(dd, dd), clamped }; }
export default (el: HTMLElement, animated: boolean) => {
  let drag: V | null = null, showCaps = true; const N = 360;
  const d: Demo = { frames: N, fps: 30, aspect: 0.6, caption: "Two capsules, each a segment with a radius. Box2D's segment distance finds the closest pair of points (joined by the dashed line) from the two fractions along the segments. When the second fraction would fall past an end it is clamped and the first is recomputed, shown by the label. The capsules overlap, and turn orange, when the distance is below the sum of the radii. Drag to move the second capsule.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const t = (k / N) * Math.PI * 2, S = Math.min(w, h) / 6;
      const A: V = [w * 0.38, h * 0.52]; const a1 = t, a2 = -t * 0.7 + 1; const B: V = drag ?? [w * 0.62 + Math.cos(t * 2) * S * 0.6, h * 0.5 + Math.sin(t) * S * 0.5];
      const p1: V = [A[0] - Math.cos(a1) * S * 1.2, A[1] - Math.sin(a1) * S * 1.2], q1: V = [A[0] + Math.cos(a1) * S * 1.2, A[1] + Math.sin(a1) * S * 1.2];
      const p2: V = [B[0] - Math.cos(a2) * S * 0.9, B[1] - Math.sin(a2) * S * 0.9], q2: V = [B[0] + Math.cos(a2) * S * 0.9, B[1] + Math.sin(a2) * S * 0.9];
      const r1 = S * 0.35, r2 = S * 0.28, R = segDist(p1, q1, p2, q2), dist = Math.sqrt(R.d2), hit = dist < r1 + r2;
      const cap = (p: V, q: V, r: number) => { ctx.lineCap = "round"; ctx.lineWidth = r * 2; ctx.strokeStyle = hit ? "rgba(255,180,84,0.28)" : "rgba(92,200,255,0.16)"; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); };
      if (showCaps) { cap(p1, q1, r1); cap(p2, q2, r2); } ctx.lineCap = "butt";
      for (const [p, q] of [[p1, q1], [p2, q2]] as [V, V][]) { ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
      ctx.setLineDash([5, 4]); ctx.strokeStyle = hit ? c.a2 : c.a1; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(R.c1[0], R.c1[1]); ctx.lineTo(R.c2[0], R.c2[1]); ctx.stroke(); ctx.setLineDash([]);
      for (const p of [R.c1, R.c2]) { ctx.fillStyle = hit ? c.a2 : c.a1; ctx.beginPath(); ctx.arc(p[0], p[1], 4, 0, Math.PI * 2); ctx.fill(); }
      text(ctx, "f1 " + R.s.toFixed(2) + "   f2 " + R.t.toFixed(2) + (R.clamped ? "   (f2 clamped, f1 recomputed)" : ""), 8, 16, c.ink, 11);
      text(ctx, "distance " + (dist / S).toFixed(2) + "   radii sum " + ((r1 + r2) / S).toFixed(2) + (hit ? "   overlapping" : ""), 8, 32, hit ? c.a2 : c.mut, 11); },
    pointer(x, y, kind) { if (kind === "up") { drag = null; return true; } drag = [x, y]; return true; },
    extra(bar, refresh) { const b = btn(bar, "Capsules: on", () => { showCaps = !showCaps; b.textContent = "Capsules: " + (showCaps ? "on" : "off"); refresh(); }); } };
  return run(el, d, animated);
};
