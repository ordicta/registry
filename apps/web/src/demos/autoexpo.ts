import { run, C, text, slider, type Demo } from "./kit.ts";
// Histogram auto exposure as in Bevy's auto_exposure.wesl (MIT OR Apache-2.0): each frame, bin every pixel's scene
// luminance in EV100 (log2(L) + 3) into 128 bins over -8..20, average the bins between the 10th and 90th percentiles, and
// move the adapted exposure towards the target by at most speed x frame time (3 stops/s brightening, 1 stop/s
// darkening), easing exponentially within 1.5 stops. The camera pans from a dark cave out to a sunny valley and back.
// The slider sets the darkening speed. The view is a small procedural luminance image, tone mapped with a simple curve.
const BIN = 128, MIN = -8, RANGE = 28, LOG2S = Math.log2(1.2), PW = 64, PH = 30, FR = 360;
const toBin = (ev: number) => Math.trunc(Math.min(Math.max(((ev - MIN) / RANGE) * (BIN - 2) + 1, 0), BIN - 1));
const binPos = (i: number) => Math.min(Math.max((i - 0.5) / (BIN - 2), 0), 1);
export function meter(hist: number[], low = 0.1, high = 0.9) { const sum = hist.reduce((a, b) => a + b, 0); const fi = Math.trunc(sum * low), li = Math.trunc(sum * high); let prev = fi, run = 0, n = 0, s = 0; for (let i = 0; i < BIN; i++) { run += hist[i]; const c = Math.min(Math.max(run, fi), li); s += (c - prev) * binPos(i); n += c - prev; prev = c; } return n ? (s / n) * RANGE + MIN : MIN; }
function scene(pan: number, x: number, y: number) { const u = x / PW + pan; const out = Math.min(1, Math.max(0, (u - 0.9) * 3)); const sky = y < PH * (0.42 + 0.08 * Math.sin(u * 9)); const cave = 0.08 + 0.25 * Math.max(0, Math.sin(u * 23 + y * 0.4)) * (y > PH * 0.6 ? 1 : 0.4); const valley = sky ? 6000 + 30000 * Math.exp(-(((u - 1.45) * 14) ** 2) - ((y - 5) / 3) ** 2) : 400 + 900 * Math.abs(Math.sin(u * 17 + y * 0.3)); return cave * (1 - out) + valley * out; }
const panAt = (k: number) => 0.5 - 0.5 * Math.cos((k / FR) * Math.PI * 2);
export default (el: HTMLElement, animated: boolean) => {
  let darken = 1; let plan: { target: number[]; ev: number[]; hist: number[][] } = { target: [], ev: [], hist: [] };
  const build = () => { const target: number[] = [], evs: number[] = [], hists: number[][] = []; let ev = 0, init = false; const dt = 1 / 30;
    for (let k = 0; k < FR; k++) { const h = new Array(BIN).fill(0); const pan = panAt(k); for (let y = 0; y < PH; y += 2) for (let x = 0; x < PW; x += 2) h[toBin(Math.log2(scene(pan, x, y)) + 3)]++;
      const t = meter(h) - 3 - LOG2S; if (!init) { ev = t; init = true; } else { const d = t - ev; const sp = (d > 0 ? 3 : darken) * dt; ev += Math.max(-sp, Math.min(sp, d * Math.min(sp / 1.5, 1))); } target.push(t); evs.push(ev); hists.push(h); }
    plan = { target, ev: evs, hist: hists }; };
  build(); let img: ImageData | null = null; const off = document.createElement("canvas"); off.width = PW; off.height = PH; const octx = off.getContext("2d")!;
  const d: Demo = { frames: FR, fps: 30, aspect: 0.78, caption: "Histogram auto exposure: the camera pans from a dark cave to a sunny valley; the histogram is metered every frame and the exposure eases towards its target",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const ev = plan.ev[k], expo = Math.pow(2, -ev) / 1.2, pan = panAt(k);
      img ??= octx.createImageData(PW, PH); for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const L = scene(pan, x, y) * expo; const v = L / (1 + L); const g = Math.pow(v, 1 / 2.2) * 255, i = (y * PW + x) * 4; img.data[i] = g; img.data[i + 1] = g * 0.97; img.data[i + 2] = g * 0.92; img.data[i + 3] = 255; }
      octx.putImageData(img, 0, 0); const vh = h * 0.42; ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 8, 24, w - 16, vh);
      const hy = 24 + vh + 12, hh = h * 0.2, hist = plan.hist[k], mx = Math.max(...hist); const bw = (w - 16) / BIN;
      for (let i = 0; i < BIN; i++) { const bh = (hist[i] / mx) * hh; ctx.fillStyle = c.a1; ctx.fillRect(8 + i * bw, hy + hh - bh, Math.max(1, bw - 0.5), bh); }
      const X = (e: number) => 8 + ((e - MIN) / RANGE) * (w - 16); const avg = plan.target[k] + 3 + LOG2S; ctx.fillStyle = c.a2; ctx.fillRect(X(avg) - 1, hy, 2, hh);
      text(ctx, "-8", 8, hy + hh + 12, c.mut, 10); text(ctx, "20 EV100", w - 8, hy + hh + 12, c.mut, 10, "right");
      const gy = hy + hh + 22, gh = h - gy - 8; ctx.strokeStyle = c.line; ctx.strokeRect(8, gy, w - 16, gh); const lo = Math.min(...plan.target) - 1, hi = Math.max(...plan.target) + 1; const GY = (e: number) => gy + gh - ((e - lo) / (hi - lo)) * gh;
      ctx.strokeStyle = c.mut; ctx.setLineDash([4, 3]); ctx.beginPath(); plan.target.forEach((e, i) => { const x = 8 + (i / (FR - 1)) * (w - 16); if (i) ctx.lineTo(x, GY(e)); else ctx.moveTo(x, GY(e)); }); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = c.a2; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= k; i++) { const x = 8 + (i / (FR - 1)) * (w - 16); if (i) ctx.lineTo(x, GY(plan.ev[i])); else ctx.moveTo(x, GY(plan.ev[i])); } ctx.stroke(); ctx.lineWidth = 1;
      text(ctx, "metered " + avg.toFixed(1) + " EV100, exposure " + ev.toFixed(2) + (w < 420 ? "" : " (dashed: target)"), 8, 16, c.ink, 11); },
    extra(bar, refresh) { slider(bar, "darken stops/s", 0.25, 4, 0.25, darken, (x) => { darken = x; build(); refresh(); }); } };
  return run(el, d, animated);
};
