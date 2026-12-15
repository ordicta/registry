import { run, C, text, slider, type Demo } from "./kit.ts";
// Explicit versus semi-implicit (symplectic) Euler on a unit spring (omega = 1), the update order Box2D v3 uses in
// solver.c (MIT): velocity from force first, then position with the new velocity. Left: the two masses side by side.
// Right: the phase plot (position across, velocity up) with the exact circle dashed. Both runs are precomputed, so scrubbing is exact.
export function integrate(h: number, n: number, semi: boolean) { let x = 1, v = 0; const xs = [x], vs = [v]; for (let i = 0; i < n; i++) { if (semi) { v -= x * h; x += v * h; } else { const a = -x; x += v * h; v += a * h; } xs.push(x); vs.push(v); } return { xs, vs }; }
export default (el: HTMLElement, animated: boolean) => {
  let hstep = 0.2; const N = 240; let A = integrate(hstep, N, false), B = integrate(hstep, N, true);
  const d: Demo = { frames: N, fps: 24, aspect: 0.66, caption: "A mass on a spring integrated two ways with the same step. Orange, explicit Euler: move with the old velocity, then update the velocity; the swing grows every cycle. Blue, semi-implicit Euler: update the velocity first, then move with the new one; the swing stays the same size. The phase plot on the right shows explicit Euler spiralling outwards while semi-implicit stays on a closed loop over the exact dashed circle. The slider sets the time step; semi-implicit stays bounded up to 2 (for this spring), explicit grows at any step.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const lw = w * 0.38, cx = w * 0.69, cy = h * 0.5, s = Math.min(w * 0.28, h * 0.42) / 2.2;
      [[A, c.a2, "explicit"], [B, c.a1, "semi-implicit"]].forEach(([r, col, lab], i) => { const R = r as typeof A; const y = h * (0.3 + 0.4 * i), x = lw / 2 + Math.max(-1.6, Math.min(1.6, R.xs[k])) * (lw * 0.28);
        ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(8, y); for (let j = 0; j <= 16; j++) ctx.lineTo(8 + ((x - 8) * j) / 16, y + (j % 2 ? -6 : 6) * (j > 0 && j < 16 ? 1 : 0)); ctx.stroke();
        ctx.fillStyle = col as string; ctx.fillRect(x - 10, y - 10, 20, 20); text(ctx, lab as string + "  E = " + (0.5 * (R.xs[k] ** 2 + R.vs[k] ** 2)).toFixed(2), 8, y - 18, c.ink, 11); });
      ctx.strokeStyle = c.line; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.arc(cx, cy, s, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(cx - s * 2.1, cy); ctx.lineTo(cx + s * 2.1, cy); ctx.moveTo(cx, cy - s * 2.1); ctx.lineTo(cx, cy + s * 2.1); ctx.stroke();
      for (const [r, col] of [[A, c.a2], [B, c.a1]] as [typeof A, string][]) { ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.beginPath(); for (let j = 0; j <= k; j++) { const px = cx + Math.max(-2.1, Math.min(2.1, r.xs[j])) * s, py = cy - Math.max(-2.1, Math.min(2.1, r.vs[j])) * s; j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
      text(ctx, "phase: x across, v up; t = " + (k * hstep).toFixed(1), cx, 14, c.mut, 11, "center"); text(ctx, "start energy 0.50", 8, h - 8, c.mut, 11); },
    extra(bar, refresh) { slider(bar, "time step h", 0.05, 1.95, 0.05, hstep, (v) => { hstep = v; A = integrate(hstep, N, false); B = integrate(hstep, N, true); refresh(); }); } };
  return run(el, d, animated);
};
