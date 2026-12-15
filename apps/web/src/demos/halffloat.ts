import { run, C, text, btn, type Demo } from "./kit.ts";
// Float to half and back as meshoptimizer does it (src/quantization.cpp, MIT): sign to bit 15, exponent re-biased by 112, mantissa rounded by adding
// 1 << 12 and shifting right 13; tiny values flush to zero, exponent 16 or more becomes infinity, NaN becomes 0x7e00. A value sweeps over a
// log scale; its float32 and half bit patterns and the round-trip error are shown, plus a plot of the step size between neighbouring halves.
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
export function toHalf(v: number) { f32[0] = v; const ui = u32[0]; const s = (ui >>> 16) & 0x8000, em = ui & 0x7fffffff; let h = (em - (112 << 23) + (1 << 12)) >> 13; h = em < 113 << 23 ? 0 : h; h = em >= 143 << 23 ? 0x7c00 : h; h = em > 255 << 23 ? 0x7e00 : h; return s | h; }
export function fromHalf(h: number) { const s = (h & 0x8000) << 16, em = h & 0x7fff; let r = (em + (112 << 10)) << 13; r = em < 1 << 10 ? 0 : r; r += em >= 31 << 10 ? 112 << 23 : 0; u32[0] = (s | r) >>> 0; return f32[0]; }
export default (el: HTMLElement, animated: boolean) => {
  const N = 480; let neg = false;
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "A value sweeps from 0.00003 up past 65504 on a log scale. Top: its 32-bit float bits (sign, 8 exponent bits, 23 mantissa bits) and the 16-bit half meshoptimizer makes from them (sign, 5 exponent bits, 10 mantissa bits), with the value read back and the relative error. Below the value falls to zero, and above 65504 it becomes infinity. Bottom: the gap between neighbouring halves grows with the value, so precision is relative.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const lo = Math.log10(3e-5), hi = Math.log10(9e4); const v = (neg ? -1 : 1) * Math.pow(10, lo + (hi - lo) * (0.5 - 0.5 * Math.cos((k / N) * Math.PI * 2)));
      const hb = toHalf(v), back = fromHalf(hb); f32[0] = v; const fb = u32[0];
      const bitRow = (bits: number, n: number, y: number, parts: number[], label: string) => { const bw = Math.min(14, (w - 16) / 32); let x = 8; text(ctx, label, 8, y - 4, c.mut, 10); const cols = [c.a2, c.a1, c.a3]; let pi = 0, left = parts[0];
        for (let i = n - 1; i >= 0; i--) { const on = (bits >>> i) & 1; ctx.fillStyle = cols[pi]; ctx.globalAlpha = on ? 0.9 : 0.18; ctx.fillRect(x, y, bw - 1.5, 16); ctx.globalAlpha = 1; x += bw; if (--left === 0 && pi < parts.length - 1) { pi++; left = parts[pi]; x += 3; } } };
      bitRow(fb, 32, 44, [1, 8, 23], "float32"); bitRow(hb, 16, 84, [1, 5, 10], "half 0x" + hb.toString(16).padStart(4, "0"));
      const err = isFinite(back) && v !== 0 ? Math.abs(back - v) / Math.abs(v) : NaN;
      text(ctx, "value " + v.toPrecision(6) + "  ->  read back " + (isFinite(back) ? back.toPrecision(6) : String(back)), 8, 124, c.ink, 11);
      text(ctx, back === 0 ? "below the smallest normal half: flushed to zero" : !isFinite(back) ? "too big: infinity" : "relative error " + (err * 100).toFixed(4) + "%", 8, 140, back === 0 || !isFinite(back) ? c.a2 : c.mut, 11);
      const gx = 8, gy = 156, gw = w - 16, gh = h - gy - 18; ctx.strokeStyle = c.line; ctx.strokeRect(gx, gy, gw, gh); ctx.strokeStyle = c.a1; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let i = 0; i <= 120; i++) { const lv = lo + ((hi - lo) * i) / 120, x = Math.pow(10, lv); const hh = toHalf(x); const st = fromHalf(hh + 1) - fromHalf(hh); const ly = hh === 0 || !isFinite(st) ? null : Math.log10(st); if (ly === null) continue; const py = gy + gh - ((ly + 8) / 10) * gh; const px = gx + (i / 120) * gw; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); } ctx.stroke();
      const mx = gx + ((Math.log10(Math.abs(v)) - lo) / (hi - lo)) * gw; ctx.strokeStyle = c.a2; ctx.beginPath(); ctx.moveTo(mx, gy); ctx.lineTo(mx, gy + gh); ctx.stroke();
      text(ctx, "gap between neighbouring halves (log scale) vs value", gx + 4, gy + 12, c.mut, 10); },
    extra(bar, refresh) { const b = btn(bar, "Sign: +", () => { neg = !neg; b.textContent = "Sign: " + (neg ? "-" : "+"); refresh(); }); } };
  return run(el, d, animated);
};
