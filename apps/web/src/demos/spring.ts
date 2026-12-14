import { run, C, text, slider, type Demo } from "./kit.ts";
// Critically damped spring (Holden's exact form): a target jumps between positions; the dot follows with x, v updated by the closed-form step. A plain per-frame lerp at 15 fps and the spring at 15 fps are shown too, to show frame-rate independence.
export default (el: HTMLElement, animated: boolean) => {
  let hl = 0.2; const LN2 = Math.log(2);
  const step = (x: number, v: number, g: number, dt: number) => { const y = (4 * LN2) / (hl + 1e-5) / 2, j0 = x - g, j1 = v + j0 * y, e = Math.exp(-y * dt); return [e * (j0 + j1 * dt) + g, e * (v - j1 * y * dt)]; };
  const goal = (t: number) => [0.15, 0.85, 0.4, 0.7][Math.floor(t / 1.5) % 4];
  let cache: Record<number, number[]> = {}; const sim = (k: number, dt: number) => { const a = (cache[dt] ??= (() => { const out: number[] = []; let x = 0.15, v = 0, t = 0; for (let f = 0; f < 360; f++) { const T = f / 30; while (t < T - 1e-9) { const s = Math.min(dt, T - t); [x, v] = step(x, v, goal(t), s); t += s; } out.push(x); } return out; })()); return a[Math.min(359, k)]; };
  const d: Demo = { frames: 360, fps: 30, aspect: 0.62, caption: "The dot chases a jumping target quickly and never overshoots; the same at 60 and 15 updates a second", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const T = k / 30, g = goal(T);
    const row = (y: number, x: number, col: string, label: string) => { ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(w - 10, y); ctx.stroke(); ctx.strokeStyle = c.a3; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10 + g * (w - 20), y - 14); ctx.lineTo(10 + g * (w - 20), y + 14); ctx.stroke(); ctx.lineWidth = 1; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(10 + x * (w - 20), y, 9, 0, 7); ctx.fill(); text(ctx, label, 10, y - 18, c.mut, 12); };
    row(h * 0.2, sim(k, 1 / 60), c.a1, "spring, 60 updates/s"); row(h * 0.42, sim(k, 1 / 15), c.a2, "spring, 15 updates/s (same path)");
    const H0 = h * 0.58, H1 = h - 30; ctx.strokeStyle = c.a1; ctx.beginPath(); for (let i = 0; i <= k; i += 2) { const px = 10 + (i / 360) * (w - 20), py = H1 - sim(i, 1 / 60) * (H1 - H0); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    ctx.strokeStyle = c.a3; ctx.beginPath(); for (let i = 0; i <= k; i += 2) { const px = 10 + (i / 360) * (w - 20), py = H1 - goal(i / 30) * (H1 - H0); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    text(ctx, "half-life " + hl.toFixed(2) + " s: purple target, blue position over time", 10, h - 10, c.mut, 12); },
    extra(bar, refresh) { slider(bar, "half-life", 0.05, 0.6, 0.05, hl, (v) => { hl = v; cache = {}; refresh(); }); } };
  return run(el, d, animated);
};
