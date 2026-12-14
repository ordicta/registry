import { run, C, text, btn, slider, type Demo } from "./kit.ts";
// Inertialization, following Daniel Holden's Spring-It-On demo (MIT): when the animation switches, store the
// difference between where the old animation was (position and velocity) and where the new one starts as an offset,
// then let that offset decay to zero with a critically damped spring each frame and add it to the new animation.
// The raw source jumps at every switch (dashed line); the inertialized output (solid) carries on smoothly.
export const negexp = (x: number) => 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
export function decay(o: { x: number; v: number }, halflife: number, dt: number) { const y = (4 * 0.69314718056) / (halflife + 1e-5) / 2; const j1 = o.v + o.x * y; const e = negexp(y * dt);
  o.x = e * (o.x + j1 * dt); o.v = e * (o.v - j1 * y * dt); }
type Src = (t: number) => [number, number];
const SRC: Src[] = [(t) => [0.55 * Math.sin(2 * Math.PI * 0.45 * t) + 0.25, 0.55 * 2 * Math.PI * 0.45 * Math.cos(2 * Math.PI * 0.45 * t)],
  (t) => [0.3 * Math.sin(2 * Math.PI * 1.2 * t + 1) - 0.35, 0.3 * 2 * Math.PI * 1.2 * Math.cos(2 * Math.PI * 1.2 * t + 1)]];
export function simulate(frames: number, dt: number, halflife: number, switches: number[]) {
  const off = { x: 0, v: 0 }; let which = 0; const raw: number[] = [], out: number[] = [], offs: number[] = []; let lastX = SRC[0](0)[0], lastV = SRC[0](0)[1];
  for (let k = 0; k < frames; k++) { const t = k * dt;
    if (switches.includes(k)) { which = 1 - which; const [dx, dv] = SRC[which](t); off.x = lastX - dx; off.v = lastV - dv; }
    const [x, v] = SRC[which](t); decay(off, halflife, dt); lastX = x + off.x; lastV = v + off.v; raw.push(x); out.push(lastX); offs.push(off.x); }
  return { raw, out, offs };
}
export default (el: HTMLElement, animated: boolean) => {
  const F = 360, dt = 1 / 60; let hl = 0.12, show = true; const base = [70, 150, 215, 290]; let extra: number[] = []; let lastK = 0;
  const d: Demo = { frames: F, fps: 30, aspect: 0.72, caption: "A value following one animation, then another: the raw source jumps at each switch, while the inertialized output carries its old position and speed into the new animation and eases in", render(ctx, w, h, k) {
      lastK = k; const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const sw = [...base, ...extra].sort((a, b) => a - b); const sim = simulate(k + 1, dt, hl, sw);
      const top = 40, ph = (h - 120) * 0.72, oy = top + ph / 2, sy = ph / 2.4, X = (i: number) => 12 + (i / (F - 1)) * (w - 24);
      ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(12, oy); ctx.lineTo(w - 12, oy); ctx.stroke();
      for (const s of sw) if (s <= k) { ctx.setLineDash([2, 4]); ctx.strokeStyle = c.a3; ctx.beginPath(); ctx.moveTo(X(s), top - 6); ctx.lineTo(X(s), h - 46); ctx.stroke(); ctx.setLineDash([]); }
      const plot = (arr: number[], col: string, wd: number, dash: number[], y0: number, s: number) => { ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.beginPath(); arr.forEach((v, i) => (i ? ctx.lineTo(X(i), y0 - v * s) : ctx.moveTo(X(i), y0 - v * s))); ctx.stroke(); ctx.setLineDash([]); };
      if (show) plot(sim.raw, c.mut, 1.5, [5, 4], oy, sy); plot(sim.out, c.a1, 2.5, [], oy, sy);
      ctx.fillStyle = c.a1; ctx.beginPath(); ctx.arc(X(k), oy - sim.out[k] * sy, 5, 0, 6.283); ctx.fill();
      const oy2 = top + ph + 34, s2 = 22; ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(12, oy2); ctx.lineTo(w - 12, oy2); ctx.stroke(); plot(sim.offs, c.a2, 1.8, [], oy2, s2);
      text(ctx, "offset (decays to zero, half-life " + hl.toFixed(2) + " s)", 12, oy2 - 26, c.a2, 10);
      text(ctx, w < 520 ? "solid: output   dashed: raw   purple: switch" : "solid: inertialized output   dashed: raw animation   purple: switch", 10, 16, c.ink, 11);
      text(ctx, "offset now " + sim.offs[k].toFixed(3) + ", output = animation + offset", 10, 30, c.mut, 10);
      text(ctx, "tap the plot to switch animation at the current frame", 10, h - 8, c.mut, 10); },
    pointer(_x, _y, kind) { if (kind === "down") { const at = Math.max(1, lastK); if (!extra.includes(at)) extra.push(at); return true; } return false; },
    extra(bar, refresh) { slider(bar, "half-life", 0.02, 0.4, 0.01, hl, (v) => { hl = v; refresh(); }); btn(bar, "Raw on/off", () => { show = !show; refresh(); }); btn(bar, "Clear taps", () => { extra = []; refresh(); }); } };
  return run(el, d, animated);
};
