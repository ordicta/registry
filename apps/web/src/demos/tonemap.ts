import { run, C, text, slider, type Demo } from "./kit.ts";
// Tone mapping: an HDR strip from very dark to very bright, shown with a hard clamp and with the Narkowicz ACES fit; exposure sweeps over time.
export default (el: HTMLElement, animated: boolean) => {
  let ev = 0; const aces = (x: number) => Math.min(1, Math.max(0, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)));
  const srgb = (x: number) => (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);
  const d: Demo = { frames: 360, fps: 30, aspect: 0.62, caption: "A bright-to-dark strip with a hard clamp and with ACES tone mapping", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const exp = Math.pow(2, ev + 1.5 * Math.sin((k / 360) * Math.PI * 2)); const x0 = 10, ww = w - 20, bh = (h - 70) / 3;
    const col = [1, 0.55, 0.25]; const rows: [string, (x: number) => number][] = [["hard clamp", (x) => Math.min(1, x)], ["ACES fit", aces]];
    rows.forEach(([name, f], r) => { const y = 8 + r * (bh + 18); for (let i = 0; i < ww; i += 2) { const L = Math.pow(2, -6 + (12 * i) / ww) * exp; ctx.fillStyle = "rgb(" + col.map((ch) => Math.round(srgb(f(L * ch)) * 255)).join(",") + ")"; ctx.fillRect(x0 + i, y, 2, bh); } text(ctx, name, x0 + 4, y + bh + 13, c.ink, 12); });
    const gy = 8 + 2 * (bh + 18), gh = bh; ctx.strokeStyle = c.line; ctx.strokeRect(x0, gy, ww, gh); for (const [f, s] of [[(x: number) => Math.min(1, x), c.mut], [aces, c.a2]] as [(x: number) => number, string][]) { ctx.strokeStyle = s; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= ww; i += 3) { const L = Math.pow(2, -6 + (12 * i) / ww) * exp; const yy = gy + gh - f(L) * gh; i ? ctx.lineTo(x0 + i, yy) : ctx.moveTo(x0 + i, yy); } ctx.stroke(); } ctx.lineWidth = 1;
    text(ctx, "exposure x" + exp.toFixed(2) + "; scene brightness 1/64 to 64 left to right", 10, h - 8, c.mut, 12); },
    extra(bar, refresh) { slider(bar, "exposure (stops)", -3, 3, 0.5, ev, (v) => { ev = v; refresh(); }); } };
  return run(el, d, animated);
};
