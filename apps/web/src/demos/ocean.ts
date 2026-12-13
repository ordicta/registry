import { run, C, rng, text, type Demo } from "./kit.ts";
// Sum of wind-aligned waves with phases advanced by the deep-water dispersion relation omega = sqrt(g k). A 1D slice, not a full FFT.
export default (el: HTMLElement, animated: boolean) => {
  const R = rng(9), g = 9.81; const waves = Array.from({ length: 48 }, (_, i) => { const k = 0.05 + i * 0.012; const amp = Math.exp(-((k - 0.18) ** 2) / 0.006) * (0.4 + R()) * 1.2 / (1 + i * .05); return { k, amp, ph: R() * 6.283, w: Math.sqrt(g * k) }; });
  const d: Demo = { frames: 600, fps: 30, aspect: 0.5, caption: "Ocean height slice; each wave moves at its own speed", render(ctx, w, h, f) {
    const t = f / 30, c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h);
    const gr = ctx.createLinearGradient(0, h * .3, 0, h); gr.addColorStop(0, c.a1); gr.addColorStop(1, c.bg); ctx.beginPath(); ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 3) { const X = x / w * 300; let y = 0, dxs = 0; for (const wv of waves) { y += wv.amp * Math.cos(wv.k * X - wv.w * t + wv.ph); dxs += wv.amp * Math.sin(wv.k * X - wv.w * t + wv.ph) * 0.6; } ctx.lineTo(x - dxs * 2, h * .5 - y * h * .09); }
    ctx.lineTo(w, h); ctx.closePath(); ctx.globalAlpha = .5; ctx.fillStyle = gr; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = c.a1; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, "t = " + t.toFixed(1) + " s   48 waves, omega = sqrt(g k)", 10, h - 8, c.ink, 13); } };
  return run(el, d, animated);
};