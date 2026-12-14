import { run, C, text, slider, type Demo } from "./kit.ts";
// Geometric specular anti-aliasing as in Filament's surface_lighting.fs (Apache-2.0): per 2 x 2 pixel group, the change of
// the geometric normal across (du) and down (dv) gives kernel = min(2 x variance x (du.du + dv.dv), threshold), which is
// added to GGX roughness squared. A small glossy ball covered in fine ripples turns under a moving light at low
// resolution. Left: plain shading, whose highlights sparkle and crawl. Right: the same with the filtered roughness.
// The readouts show flicker: the total frame-to-frame brightness change in each half divided by that half's total
// brightness (smoothed over time), so a dim half that sparkles is not mistaken for a steady one.
type V = [number, number, number];
const norm = (a: V): V => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };
export function filtered(p: number, g: number, v = 0.15, th = 0.2) { const k = Math.min(2 * v * g, th), a = p * p; return Math.sqrt(Math.sqrt(Math.min(1, a * a + k))); }
export default (el: HTMLElement, animated: boolean) => {
  const F = 600, RW = 72, RH = 48; let rough = 0.12, variance = 0.15;
  const off = document.createElement("canvas"); off.width = RW; off.height = RH; const octx = off.getContext("2d")!; const img = octx.createImageData(RW, RH);
  const prevL = new Float32Array(RW * RH); let prevK = -2; const fs = [0, 0];
  const normalAt = (x: number, y: number, cx: number, cy: number, r: number, rot: number): V | null => { const dx = (x + 0.5 - cx) / r, dy = (y + 0.5 - cy) / r, q = dx * dx + dy * dy; if (q >= 1) return null; const nz = Math.sqrt(1 - q); const ns: V = [dx, -dy, nz];
    const th = Math.acos(Math.max(-1, Math.min(1, -dy))), ph = Math.atan2(dx, nz) + rot; const a = 0.45, f1 = 23, f2 = 17; const tp: V = [Math.cos(ph - rot), 0, -Math.sin(ph - rot)], tt: V = [0, 1, 0];
    const gp = Math.cos(f1 * ph) * Math.sin(f2 * th), gt = Math.sin(f1 * ph) * Math.cos(f2 * th); return norm([ns[0] + a * (tp[0] * gp + tt[0] * gt), ns[1] + a * (tp[1] * gp + tt[1] * gt), ns[2] + a * (tp[2] * gp + tt[2] * gt)]); };
  const d: Demo = { frames: F, fps: 30, aspect: 0.72, caption: "Specular anti-aliasing on a small glossy ball covered in fine ripples, shown at low resolution. As the ball turns, the left half's highlights sparkle and crawl because one normal per pixel catches the light in one frame and misses it in the next. The right half adds the normal's spread within each 2 x 2 pixel group to the roughness, so the highlight stays steady. The readouts show flicker: how much the brightness changes from frame to frame compared with how bright that half is", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const rot = (k / F) * Math.PI * 2 * 0.5; const L = norm([Math.cos(k * 0.02) * 0.6, 0.6, 0.7]), Vv: V = [0, 0, 1]; const H = norm([L[0] + Vv[0], L[1] + Vv[1], L[2] + Vv[2]]);
      const cx = RW / 2, cy = RH / 2, r = RH * 0.44; const N: (V | null)[] = []; for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) N.push(normalAt(x, y, cx, cy, r, rot));
      const dl = [0, 0], sl = [0, 0]; const D = img.data;
      for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { const i = y * RW + x, o = i * 4, n = N[i]; if (!n) { D[o] = 18; D[o + 1] = 24; D[o + 2] = 32; D[o + 3] = 255; continue; }
        let p = rough; const side = x >= RW / 2 ? 1 : 0;
        if (side) { const x0 = x & ~1, y0 = y & ~1; const n00 = N[y0 * RW + x0], n10 = N[y0 * RW + Math.min(RW - 1, x0 + 1)], n01 = N[Math.min(RH - 1, y0 + 1) * RW + x0]; if (n00 && n10 && n01) { const du = [n10[0] - n00[0], n10[1] - n00[1], n10[2] - n00[2]], dv = [n01[0] - n00[0], n01[1] - n00[1], n01[2] - n00[2]]; p = filtered(rough, du[0] ** 2 + du[1] ** 2 + du[2] ** 2 + dv[0] ** 2 + dv[1] ** 2 + dv[2] ** 2, variance); } }
        const a2 = (p * p) ** 2, nh = Math.max(0, n[0] * H[0] + n[1] * H[1] + n[2] * H[2]), nl = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]); const dd = nh * nh * (a2 - 1) + 1; const spec = (a2 / (Math.PI * dd * dd)) * nl * 0.3;
        const lum = spec / (1 + spec); const base = 0.12 + 0.18 * nl; if (prevK === k - 1) { dl[side] += Math.abs(lum - prevL[i]); sl[side] += lum; } prevL[i] = lum;
        D[o] = Math.min(255, (base * 0.5 + lum) * 255); D[o + 1] = Math.min(255, (base * 0.6 + lum) * 255); D[o + 2] = Math.min(255, (base * 0.9 + lum) * 255); D[o + 3] = 255; }
      for (let s = 0; s < 2; s++) if (sl[s] > 0) fs[s] += (dl[s] / sl[s] - fs[s]) * 0.1; prevK = k; octx.putImageData(img, 0, 0); const ih = h - 40, iw = Math.min(w - 16, ih * (RW / RH)), ix = (w - iw) / 2; ctx.imageSmoothingEnabled = false; ctx.drawImage(off, ix, 22, iw, iw * (RH / RW));
      ctx.strokeStyle = c.ink; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(ix + iw / 2, 22); ctx.lineTo(ix + iw / 2, 22 + iw * (RH / RW)); ctx.stroke(); ctx.setLineDash([]);
      text(ctx, "plain: flicker " + Math.round(fs[0] * 100) + "%", ix + 4, 15, c.mut, 10); text(ctx, "spec AA: flicker " + Math.round(fs[1] * 100) + "%", ix + iw - 4, 15, c.ink, 10, "right");
      text(ctx, "roughness " + rough.toFixed(2) + ", variance " + variance.toFixed(2) + ", threshold 0.2, 72 x 48 pixels", 8, h - 6, c.mut, 10);
    }, extra(bar, refresh) { slider(bar, "roughness", 0.04, 0.5, 0.02, rough, (v) => { rough = v; refresh(); }); slider(bar, "variance", 0, 0.5, 0.05, variance, (v) => { variance = v; refresh(); }); } };
  return run(el, d, animated);
};
