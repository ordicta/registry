import { run, C, text, slider, type Demo } from "./kit.ts";
// XPBD chain: a swinging anchor, 14 links, a heavy end weight. Each frame runs n substeps of predict, one constraint pass, velocity update.
export default (el: HTMLElement, animated: boolean) => {
  const N = 15, L = 2, rest = L / (N - 1), FR = 480, dt = 1 / 60; let subs = 8, soft = 0;
  const comp = () => [0, 1e-6, 1e-5, 1e-4, 1e-3][soft];
  const wOf = (i: number) => (i === 0 ? 0 : i === N - 1 ? 0.25 : 1);
  let x: Float64Array, y: Float64Array, px: Float64Array, py: Float64Array, vx: Float64Array, vy: Float64Array, at = -1;
  const anchor = (f: number) => Math.sin(f * dt * 1.6) * 0.9 * Math.min(1, f / 60);
  const reset = () => { x = new Float64Array(N); y = new Float64Array(N); px = new Float64Array(N); py = new Float64Array(N); vx = new Float64Array(N); vy = new Float64Array(N); for (let i = 0; i < N; i++) { x[i] = i * rest * 0.7; y[i] = i * rest * 0.7; } at = -1; };
  const frame = (f: number) => { const h = dt / subs, a = comp() / (h * h), ax = anchor(f);
    for (let s = 0; s < subs; s++) {
      for (let i = 0; i < N; i++) { const w = wOf(i); if (w > 0) { vy[i] += 9.81 * h; vx[i] *= 0.9995; vy[i] *= 0.9995; } px[i] = x[i]; py[i] = y[i]; x[i] += vx[i] * h; y[i] += vy[i] * h; }
      x[0] = ax; y[0] = 0;
      for (let i = 0; i < N - 1; i++) { const dx = x[i + 1] - x[i], dy = y[i + 1] - y[i], len = Math.hypot(dx, dy), w0 = wOf(i), w1 = wOf(i + 1); const den = len * (w0 + w1 + a); if (den < 1e-12) continue; const k = (len - rest) / den; x[i] += w0 * dx * k; y[i] += w0 * dy * k; x[i + 1] -= w1 * dx * k; y[i + 1] -= w1 * dy * k; }
      for (let i = 0; i < N; i++) { vx[i] = (x[i] - px[i]) / h; vy[i] = (y[i] - py[i]) / h; }
    } };
  const goTo = (k: number) => { if (k < at) reset(); while (at < k) frame(++at); };
  reset();
  const d: Demo = { frames: FR, fps: 60, aspect: 0.75, caption: "XPBD chain swinging from a moving anchor", render(ctx, w, h, k) {
    goTo(k); const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const sc = Math.min(w / 4.4, (h - 40) / 2.9), ox = w / 2, oy = 22;
    let total = 0; for (let i = 0; i < N - 1; i++) { const len = Math.hypot(x[i + 1] - x[i], y[i + 1] - y[i]); total += len; const strain = Math.min(1, Math.max(0, (len / rest - 1) * 8)); ctx.strokeStyle = strain > 0.05 ? c.a2 : c.a1; ctx.globalAlpha = 0.5 + strain * 0.5; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ox + x[i] * sc, oy + y[i] * sc); ctx.lineTo(ox + x[i + 1] * sc, oy + y[i + 1] * sc); ctx.stroke(); }
    ctx.globalAlpha = 1; for (let i = 0; i < N; i++) { ctx.fillStyle = i === 0 ? c.ink : i === N - 1 ? c.a3 : c.a1; ctx.beginPath(); ctx.arc(ox + x[i] * sc, oy + y[i] * sc, i === N - 1 ? 9 : i === 0 ? 5 : 3, 0, 7); ctx.fill(); }
    ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ox - 0.9 * sc - 10, oy); ctx.lineTo(ox + 0.9 * sc + 10, oy); ctx.stroke();
    text(ctx, "stretch " + ((total / L - 1) * 100).toFixed(1) + "%   compliance " + (comp() ? comp().toExponential(0) : "0") + "   substeps " + subs, 10, h - 10, c.ink, 12);
    text(ctx, "orange = stretched link, purple = heavy weight", 10, h - 28, c.mut, 11); },
    extra(bar, refresh) { slider(bar, "substeps", 1, 20, 1, subs, (v) => { subs = v; at = Number.MAX_SAFE_INTEGER; refresh(); }); slider(bar, "softness", 0, 4, 1, soft, (v) => { soft = v; at = Number.MAX_SAFE_INTEGER; refresh(); }); } };
  return run(el, d, animated);
};
