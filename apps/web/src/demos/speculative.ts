import { run, C, text, slider, type Demo } from "./kit.ts";
// Speculative contacts following Box2D v3 contact_solver.c (MIT), reduced to one contact point between a falling body and
// static ground, effective mass 1, one iteration. Each sub-step (h = 1/240 s): solve with bias (speculative s / h when
// separated, a soft push capped at 3 m/s when overlapped), integrate, then relax with the speculative bias only; the
// accumulated impulse never goes below zero. "Overlap only" creates the contact only once the body is inside the ground;
// "speculative" creates it within the 2 cm band. The graph records the smallest gap in each frame. Both runs are precomputed so scrubbing is exact.
export type Run = { gap: number[] };
export function simulate(v0: number, spec: number, frames: number): Run { const h = 1 / 240, sub = 4, gap: number[] = []; let y = 0.6, v = -v0;
  for (let f = 0; f < frames; f++) { let lo = Infinity; for (let s = 0; s < sub; s++) { v -= 9.8 * h; const touching = y < spec || y < 0; let acc = 0;
      if (touching) { const bias = y > 0 ? y / h : Math.max(0.2 * (y / h), -3); const imp = Math.max(-(v + bias), -acc); acc += imp; v += imp; }
      y += v * h;
      if (touching) { const bias = y > 0 ? y / h : 0; const imp = Math.max(-(v + bias), -acc); acc += imp; v += imp; } lo = Math.min(lo, y); }
    gap.push(lo); }
  return { gap }; }
export default (el: HTMLElement, animated: boolean) => {
  let v0 = 8; const N = 120; let A = simulate(v0, 0, N), B = simulate(v0, 0.02, N);
  const d: Demo = { frames: N, fps: 30, aspect: 0.7, caption: "Speculative contacts: two bodies are dropped at the same speed onto the ground, four sub-steps per 60 Hz frame. Left: the contact is only created once they overlap, so the body sinks in and is pushed back out. Right: a speculative contact is created within 2 cm, and its bias, gap divided by sub-step, lets it close the gap exactly. The graph shows the smallest gap in each frame, in centimetres. Above 4.8 m/s (2 cm x 240 sub-steps per second) a body can jump from outside the band to inside the ground in one sub-step; Box2D catches that case with its time-of-impact pass, which is not modelled here. The slider sets the drop speed.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const top = 28, gh = h * 0.42, gy = top + gh;
      const runs: [Run, string, number][] = [[A, "overlap only", w * 0.25], [B, "speculative (2 cm)", w * 0.75]]; const ys = gh / 0.7;
      ctx.strokeStyle = c.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(8, gy); ctx.lineTo(w - 8, gy); ctx.stroke();
      for (const [r, lab, x] of runs) { const g = r.gap[k]; ctx.fillStyle = lab.startsWith("spec") ? c.a1 : c.a3; const rad = Math.min(18, w * 0.05); ctx.beginPath(); ctx.arc(x, gy - g * ys - rad, rad, 0, 7); ctx.fill(); text(ctx, lab, x, top - 10, c.ink, 12, "center"); }
      // gap graph, cm
      const g0 = gy + 22, g1 = h - 22, Y = (cm: number) => g0 + ((4 - Math.max(-6, Math.min(4, cm))) / 10) * (g1 - g0), X = (i: number) => 40 + (i / (N - 1)) * (w - 52);
      ctx.strokeStyle = c.line; ctx.lineWidth = 1; for (const cm of [4, 2, 0, -2, -4, -6]) { ctx.beginPath(); ctx.moveTo(40, Y(cm)); ctx.lineTo(w - 12, Y(cm)); ctx.stroke(); text(ctx, String(cm), 34, Y(cm) + 4, c.mut, 10, "right"); }
      ctx.fillStyle = c.a1; ctx.globalAlpha = 0.12; ctx.fillRect(40, Y(2), w - 52, Y(0) - Y(2)); ctx.globalAlpha = 1;
      for (const [r, lab] of runs) { ctx.strokeStyle = lab.startsWith("spec") ? c.a1 : c.a3; ctx.lineWidth = 2; ctx.beginPath(); r.gap.forEach((g, i) => { const px = X(i), py = Y(g * 100); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }); ctx.stroke(); }
      ctx.strokeStyle = c.ink; ctx.beginPath(); ctx.moveTo(X(k), g0); ctx.lineTo(X(k), g1); ctx.stroke();
      const minA = Math.min(...A.gap), minB = Math.min(...B.gap);
      text(ctx, "gap (cm); band = 2 cm speculative distance", 40, g0 - 6, c.mut, 11); text(ctx, "deepest: overlap only " + (minA * 100).toFixed(1) + " cm, speculative " + (minB * 100).toFixed(1) + " cm", 8, 16, c.ink, 12); },
    extra(bar, refresh) { slider(bar, "drop speed m/s", 1, 20, 1, v0, (v) => { v0 = v; A = simulate(v0, 0, N); B = simulate(v0, 0.02, N); refresh(); }); } };
  return run(el, d, animated);
};
