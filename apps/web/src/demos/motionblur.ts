import { run, C, text, btn, slider, type Demo } from "./kit.ts";
// Per-pixel motion blur as in Bevy's motion_blur.wesl (MIT OR Apache-2.0): exposure = shutter angle x motion vector;
// samples at 0.5 x exposure x (i + noise) / n for i = -n..n-1 with interleaved gradient noise; a sample in front of
// this pixel (by depth) counts only if its own motion, projected on this pixel's step, reaches the pixel; fall back
// to the sharp colour if nothing counts or the pixel moved less than one pixel. The camera pans to track a box, so
// the background streaks and the box should stay sharp; a ball also flies across. With weighting off, background
// pixels next to the box gather its colour, so the box appears to smear (the "background bleeding" Bevy describes).
const W = 160, H = 90;
export const ign = (x: number, y: number, f: number) => { const xx = x + 5.588238 * (f % 64), yy = y + 5.588238 * (f % 64); const t = 0.06711056 * xx + 0.00583715 * yy; return (52.9829189 * (t - Math.floor(t))) % 1; };
export default (el: HTMLElement, animated: boolean) => {
  const F = 300; let shutter = 0.5, n = 3, weighting = true;
  const col = new Float32Array(W * H * 3), mv = new Float32Array(W * H * 2), dep = new Float32Array(W * H), outp = new Float32Array(W * H * 3);
  const off = document.createElement("canvas"); off.width = W; off.height = H; const ox = off.getContext("2d")!; const im = ox.createImageData(W, H);
  const scene = (k: number) => { const pan = 9; const camX = k * pan; const bx = 30 + ((k * 11) % (W + 60)) - 30, by = 26 + 8 * Math.sin(k * 0.2), bvx = 11;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; let r, g, b, mx = -pan, my = 0, z = 0.1; // background: stripes moving left (camera pans right)
      const wx = x + camX; const st = Math.floor(wx / 12) % 2 === 0; const hill = y > 60 + 6 * Math.sin(wx * 0.05); r = hill ? 0.25 : st ? 0.85 : 0.35; g = hill ? 0.55 : st ? 0.75 : 0.4; b = hill ? 0.3 : st ? 0.45 : 0.75;
      if (x >= 64 && x < 96 && y >= 38 && y < 70) { r = 0.95; g = 0.95; b = 0.95; if ((x - 64) % 8 < 2 || (y - 38) % 8 < 2) { r = 0.1; g = 0.1; b = 0.12; } mx = 0; my = 0; z = 0.5; } // tracked box: no screen motion
      const dx = x - bx, dy = y - by; if (dx * dx + dy * dy < 49) { r = 1; g = 0.55; b = 0.1; mx = bvx; my = 0; z = 0.8; }
      col[i * 3] = r; col[i * 3 + 1] = g; col[i * 3 + 2] = b; mv[i * 2] = mx / W; mv[i * 2 + 1] = my / H; dep[i] = z; } };
  const blur = (k: number) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; const ex = shutter * mv[i * 2], ey = shutter * mv[i * 2 + 1]; const u = (x + 0.5) / W, v = (y + 0.5) / H; const d0 = dep[i];
      let ar = 0, ag = 0, ab = 0, wt = 0; const noise = ign(x, y, k);
      for (let s = -n; s < n; s++) { const sx = 0.5 * ex * (s + noise) / n, sy = 0.5 * ey * (s + noise) / n; const su = u + sx, sv = v + sy; if (su < 0 || su > 1 || sv < 0 || sv > 1) continue;
        const j = Math.min(H - 1, (sv * H) | 0) * W + Math.min(W - 1, (su * W) | 0); let wgt = 1;
        if (weighting && dep[j] !== 0 && !(dep[j] < d0 && dep[j] > 0)) { const fs = Math.hypot(sx, sy), smx = mv[j * 2], smy = mv[j * 2 + 1], ss = Math.hypot(smx, smy) / 2; const cosA = fs * ss > 0 ? (sx * smx + sy * smy) / (fs * ss * 2) : 0; const sim = Math.min(1, Math.abs(cosA)); if (ss * sim < fs) wgt = 0; }
        wt += wgt; ar += wgt * col[j * 3]; ag += wgt * col[j * 3 + 1]; ab += wgt * col[j * 3 + 2]; }
      const pxm = (mv[i * 2] * W) ** 2 + (mv[i * 2 + 1] * H) ** 2; if (wt <= 0 || pxm < 1) { ar = col[i * 3]; ag = col[i * 3 + 1]; ab = col[i * 3 + 2]; wt = 1; }
      outp[i * 3] = ar / wt; outp[i * 3 + 1] = ag / wt; outp[i * 3 + 2] = ab / wt; } };
  let lastK = -1, dirty = true;
  const d: Demo = { frames: F, fps: 30, aspect: 0.86, caption: "The camera pans to follow the white box, so the striped background streaks while the box stays sharp; the orange ball flies across and smears along its path. Turn weighting off and the background pixels next to the box pull its colour in, so the box looks smeared", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h);
      if (k !== lastK || dirty) { scene(k); blur(k); lastK = k; dirty = false; for (let i = 0; i < W * H; i++) { im.data[i * 4] = outp[i * 3] * 255; im.data[i * 4 + 1] = outp[i * 3 + 1] * 255; im.data[i * 4 + 2] = outp[i * 3 + 2] * 255; im.data[i * 4 + 3] = 255; } ox.putImageData(im, 0, 0); }
      const dw = w - 20, dh = dw * H / W; ctx.imageSmoothingEnabled = false; ctx.drawImage(off, 10, 26, dw, dh); ctx.imageSmoothingEnabled = true;
      text(ctx, "shutter " + shutter.toFixed(2) + ", " + 2 * n + " samples, weighting " + (weighting ? "on" : "off"), 10, 18, c.ink, 12);
      const y = 26 + dh + 20; text(ctx, "background moves 9 px a frame: exposure " + (9 * shutter).toFixed(1) + " px", 10, y, c.mut, 11);
      text(ctx, "ball moves 11 px a frame: exposure " + (11 * shutter).toFixed(1) + " px", 10, y + 18, c.mut, 11);
      text(ctx, weighting ? "background ignores the still box: it stays sharp" : "no weighting: the box smears into the background", 10, y + 36, weighting ? c.a1 : c.a2, 11);
    }, extra(bar, refresh) { slider(bar, "shutter", 0, 1.5, 0.05, shutter, (v) => { shutter = v; dirty = true; refresh(); }); slider(bar, "n", 1, 6, 1, n, (v) => { n = v; dirty = true; refresh(); }); const b = btn(bar, "Weighting off", () => { weighting = !weighting; b.textContent = weighting ? "Weighting off" : "Weighting on"; dirty = true; refresh(); }); } };
  return run(el, d, animated);
};
