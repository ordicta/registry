import { run, C, text, btn, type Demo } from "./kit.ts";
// De Casteljau's algorithm as paper.js unrolls it in subdivideCurve (src/values/curve.ts, MIT): from four control points take
// three blends u*a + t*b, then two, then one, which is the point on the curve at t; the in-between points are the control points
// of the two halves. t sweeps 0..1; drag a control point to reshape; the button shows the split halves.
type P = [number, number];
export function split(v: P[], t: number): [P[], P[]] { const u = 1 - t, l = (a: P, b: P): P => [u * a[0] + t * b[0], u * a[1] + t * b[1]]; const a = l(v[0], v[1]), b = l(v[1], v[2]), c = l(v[2], v[3]), d = l(a, b), e = l(b, c), p = l(d, e); return [[v[0], a, d, p], [p, e, c, v[3]]]; }
export default (el: HTMLElement, animated: boolean) => {
  const V: P[] = [[0.08, 0.85], [0.2, 0.15], [0.75, 0.1], [0.92, 0.8]]; let halves = false, drag = -1, W = 1, H = 1; const N = 180;
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "De Casteljau's algorithm on a cubic curve. The grey lines join the four control points. At the current t, each control edge is cut at the fraction t (orange points), the two orange segments are cut again (purple), and the last cut gives the point on the curve (large dot). The orange and purple points are also the control points of the curve's two halves; the button colours them in. Drag any control point to reshape the curve.",
    render(ctx, w, h, k) { W = w; H = h; const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const t = 0.5 - 0.5 * Math.cos((k / N) * Math.PI * 2); const X = (p: P) => p[0] * w, Y = (p: P) => 20 + p[1] * (h - 30);
      const poly = (pts: P[], col: string, lw: number) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)))); ctx.stroke(); };
      const dotp = (p: P, col: string, r: number) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X(p), Y(p), r, 0, Math.PI * 2); ctx.fill(); };
      const curve = (v: P[]) => { const pts: P[] = []; for (let i = 0; i <= 60; i++) pts.push(split(v, i / 60)[0][3]); return pts; };
      const [L, R] = split(V, t);
      if (halves) { poly(curve(L), c.a2, 3); poly(curve(R), c.a3, 3); } else poly(curve(V), c.a1, 2.4);
      const mid: P = [(1 - t) * V[1][0] + t * V[2][0], (1 - t) * V[1][1] + t * V[2][1]];
      poly(V, c.line, 1.2); poly([L[1], mid, R[2]], c.a2, 1.2); poly([L[2], R[1]], c.a3, 1.2);
      for (const p of V) dotp(p, c.ink, 5); dotp(L[1], c.a2, 3.5); dotp(mid, c.a2, 3.5); dotp(R[2], c.a2, 3.5); dotp(L[2], c.a3, 3.5); dotp(R[1], c.a3, 3.5); dotp(L[3], c.a1, 6);
      text(ctx, "t = " + t.toFixed(2) + "   curve point (" + (L[3][0] * 100).toFixed(1) + ", " + (L[3][1] * 100).toFixed(1) + ")", 8, 14, c.ink, 11); },
    pointer(x, y, kind) { const u = x / W, v = (y - 20) / (H - 30); if (kind === "down") { drag = V.findIndex((p) => Math.hypot((p[0] - u) * W, (p[1] - v) * (H - 30)) < 22); return drag >= 0; } if (kind === "move" && drag >= 0) { V[drag] = [Math.min(1, Math.max(0, u)), Math.min(1, Math.max(0, v))]; return true; } if (kind === "up") drag = -1; return false; },
    extra(bar, refresh) { const b = btn(bar, "Halves: off", () => { halves = !halves; b.textContent = "Halves: " + (halves ? "on" : "off"); refresh(); }); } };
  return run(el, d, animated);
};
