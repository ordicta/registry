import { run, C, text, btn, type Demo } from "./kit.ts";
// glTF CUBICSPLINE sampling as in the glTF 2.0 specification and three.js GLTFCubicSplineInterpolant (MIT): per key an in-tangent, a value and an
// out-tangent; between keys k and k+1, v = (2t^3-3t^2+1) v_k + (t^3-2t^2+t) b_k td + (-2t^3+3t^2) v_k+1 + (t^3-t^2) a_k+1 td.
// A playhead runs over four keys with uneven spacing; the ball on the right follows the value. Buttons show the effect of forgetting td or of
// matching in and out tangents.
type Key = { t: number; v: number; a: number; b: number };
export function sample(K: Key[], time: number, scaleTd = true) { let k = 0; while (k < K.length - 2 && time > K[k + 1].t) k++; const k0 = K[k], k1 = K[k + 1]; const td = k1.t - k0.t; const t = Math.max(0, Math.min(1, (time - k0.t) / td)); const t2 = t * t, t3 = t2 * t; const s = scaleTd ? td : 1;
  return (2 * t3 - 3 * t2 + 1) * k0.v + (t3 - 2 * t2 + t) * k0.b * s + (-2 * t3 + 3 * t2) * k1.v + (t3 - t2) * k1.a * s; }
export default (el: HTMLElement, animated: boolean) => {
  const N = 360; let forget = false, smooth = false;
  const base: Key[] = [{ t: 0, v: 0, a: 0, b: 1.5 }, { t: 0.6, v: 1, a: 1.2, b: -2.5 }, { t: 2.2, v: 0.2, a: -0.2, b: 0.8 }, { t: 3, v: 0.6, a: 0, b: 0 }];
  const keys = () => base.map((q) => (smooth ? { ...q, b: q.a === 0 && q.t === 0 ? q.b : q.a } : q));
  const d: Demo = { frames: N, fps: 30, aspect: 0.58, caption: "Four keys at uneven times, each with an incoming tangent (purple handle) and an outgoing tangent (orange handle). The blue curve is the glTF cubic spline: the Hermite polynomial with the tangents multiplied by the time between the keys. The middle key's in and out tangents differ, so the curve turns sharply there while staying continuous. The ball on the right plays the value back. 'Forget td' leaves the tangents unscaled, which bends the long and short segments wrongly; 'Match tangents' sets each out-tangent equal to the in-tangent.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const K = keys(); const gw = w - 70, X = (t: number) => 12 + (t / 3) * gw, Y = (v: number) => h - 26 - v * (h - 70);
      ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(12, Y(0)); ctx.lineTo(12 + gw, Y(0)); ctx.stroke();
      ctx.setLineDash([3, 4]); ctx.strokeStyle = c.mut; ctx.beginPath(); K.forEach((q, i) => { if (i === 0) ctx.moveTo(X(q.t), Y(q.v)); else ctx.lineTo(X(q.t), Y(q.v)); }); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = c.a1; ctx.lineWidth = 2.2; ctx.beginPath(); for (let i = 0; i <= 240; i++) { const t = (3 * i) / 240; const v = sample(K, t, !forget); if (i === 0) ctx.moveTo(X(t), Y(v)); else ctx.lineTo(X(t), Y(v)); } ctx.stroke(); ctx.lineWidth = 1;
      const hl = 0.25; K.forEach((q, i) => { const x = X(q.t), y = Y(q.v); const sx = (X(hl) - X(0)); if (i > 0) { ctx.strokeStyle = c.a3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - sx, Y(q.v - q.a * hl)); ctx.stroke(); ctx.fillStyle = c.a3; ctx.beginPath(); ctx.arc(x - sx, Y(q.v - q.a * hl), 3, 0, Math.PI * 2); ctx.fill(); }
        if (i < K.length - 1) { ctx.strokeStyle = c.a2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sx, Y(q.v + q.b * hl)); ctx.stroke(); ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(x + sx, Y(q.v + q.b * hl), 3, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); text(ctx, "t=" + q.t, x, h - 8, c.mut, 10, "center"); });
      const time = (3 * k) / (N - 1); const v = sample(K, time, !forget); ctx.strokeStyle = c.ink; ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.moveTo(X(time), 30); ctx.lineTo(X(time), h - 20); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.fillStyle = c.a1; ctx.beginPath(); ctx.arc(w - 30, Y(v), 9, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(w - 30, Y(0)); ctx.lineTo(w - 30, Y(1)); ctx.stroke();
      text(ctx, "time " + time.toFixed(2) + " s   value " + v.toFixed(3) + (forget ? "   (tangents not scaled by td)" : ""), 8, 16, c.ink, 11); },
    extra(bar, refresh) { const b1 = btn(bar, "Forget td: off", () => { forget = !forget; b1.textContent = "Forget td: " + (forget ? "on" : "off"); refresh(); }); const b2 = btn(bar, "Match tangents: off", () => { smooth = !smooth; b2.textContent = "Match tangents: " + (smooth ? "on" : "off"); refresh(); }); } };
  return run(el, d, animated);
};
