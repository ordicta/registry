import { define, backdrop, tag, vignette, pixels, pal } from "../../../packages/visuals/src/kit.ts";
// Bevy's per-pixel motion blur (motion_blur.wesl) run on a 320 x 180 synthetic frame: the camera pans with a white
// car, so the city behind streaks left; a red ball crosses the other way; the car's wheels spin, so their own motion
// vectors (tangential) blur them in place. exposure = shutter (0.5) x motion; 2n = 8 samples at 0.5 x exposure x
// (i + noise) / n with interleaved gradient noise; samples in front of a pixel count only if their own motion reaches
// it. Top half of the image: input; bottom half: blurred. A strip at the bottom shows the same row with weighting
// switched off, where the still car bleeds into the background.
interface S { a: Float32Array; b: Float32Array; c: Float32Array }
const W = 320, H = 180, PAN = 14;
const ign = (x: number, y: number, f: number) => { const t = 0.06711056 * (x + 5.588238 * f) + 0.00583715 * (y + 5.588238 * f); return (52.9829189 * (t - Math.floor(t))) % 1; };
export default define<S>({ domain: "rendering", seed: 5, params: { shutter: 0.5, samples: 4, pan_px: PAN }, illustrative: true, animated: false,
  alt: "A synthetic street scene rendered twice. In the upper band everything is sharp: a skyline of coloured buildings with lit windows, a white car with dark wheels in the middle, and a red ball to the left. In the lower band the same frame has per-pixel motion blur: the camera is panning with the car, so the buildings and windows smear into horizontal streaks, the red ball is stretched into a streak the other way, the spinning wheels blur in a ring, and the car body stays crisp. A thin strip at the bottom repeats the blurred row with the sample weighting turned off, and there the car's white edges smear out into the street.",
  setup: () => { const col = new Float32Array(W * H * 3), mv = new Float32Array(W * H * 2), dep = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; let r = 0.1, g = 0.12, b = 0.2, mx = -PAN, my = 0, z = 0.05;
      const bx = Math.floor(x / 26), hgt = 40 + ((bx * 37) % 70); if (y > H - 50 - hgt && y < H - 40) { const hue = (bx * 0.37) % 1; r = 0.25 + 0.4 * hue; g = 0.2 + 0.3 * (1 - hue); b = 0.35; if ((x % 26) > 4 && (x % 6) < 3 && (y % 9) < 4) { r = 1; g = 0.85; b = 0.45; } }
      if (y >= H - 40) { r = 0.18; g = 0.18; b = 0.2; if ((y === H - 22 || y === H - 21) && x % 30 < 15) { r = g = b = 0.9; } }
      const cx = x - 160, cy = y - (H - 52); if (cx > -60 && cx < 60 && cy > -18 && cy < 14 && !(cy < -2 && Math.abs(cx) > 34)) { r = 0.95; g = 0.95; b = 0.97; if (cy < -6 && cy > -16 && Math.abs(cx) < 30) { r = 0.3; g = 0.45; b = 0.6; } mx = 0; z = 0.5; }
      for (const wx of [-36, 36]) { const dx = cx - wx, dy = cy - 12, rr = Math.hypot(dx, dy); if (rr < 11) { const spoke = Math.abs(Math.sin(Math.atan2(dy, dx) * 3)) > 0.8; r = g = b = spoke ? 0.7 : 0.08; const om = 0.9; mx = -dy * om; my = dx * om; z = 0.55; } }
      const rx = x - 52, ry = y - 70; if (rx * rx + ry * ry < 100) { r = 1; g = 0.2; b = 0.15; mx = 18; my = 0; z = 0.7; }
      col[i * 3] = r; col[i * 3 + 1] = g; col[i * 3 + 2] = b; mv[i * 2] = mx / W; mv[i * 2 + 1] = my / H; dep[i] = z; }
    const blur = (weighting: boolean) => { const o = new Float32Array(W * H * 3); const n = 4;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, ex = 0.5 * mv[i * 2], ey = 0.5 * mv[i * 2 + 1], u = (x + 0.5) / W, v = (y + 0.5) / H, noise = ign(x, y, 3); let ar = 0, ag = 0, ab = 0, wt = 0;
        for (let s = -n; s < n; s++) { const sx = 0.5 * ex * (s + noise) / n, sy = 0.5 * ey * (s + noise) / n, su = u + sx, sv = v + sy; if (su < 0 || su > 1 || sv < 0 || sv > 1) continue; const j = Math.min(H - 1, (sv * H) | 0) * W + Math.min(W - 1, (su * W) | 0); let wg = 1;
          if (weighting && dep[j] !== 0 && !(dep[j] < dep[i] && dep[j] > 0)) { const fs = Math.hypot(sx, sy), ss = Math.hypot(mv[j * 2], mv[j * 2 + 1]) / 2, ca = fs * ss > 0 ? (sx * mv[j * 2] + sy * mv[j * 2 + 1]) / (fs * ss * 2) : 0; if (ss * Math.min(1, Math.abs(ca)) < fs) wg = 0; }
          wt += wg; ar += wg * col[j * 3]; ag += wg * col[j * 3 + 1]; ab += wg * col[j * 3 + 2]; }
        if (wt <= 0 || (mv[i * 2] * W) ** 2 + (mv[i * 2 + 1] * H) ** 2 < 1) { ar = col[i * 3]; ag = col[i * 3 + 1]; ab = col[i * 3 + 2]; wt = 1; } o[i * 3] = ar / wt; o[i * 3 + 1] = ag / wt; o[i * 3 + 2] = ab / wt; } return o; };
    return { a: col, b: blur(true), c: blur(false) }; },
  draw(g, s) { backdrop(g, "rendering", false); const p = pal("rendering");
    const show = (buf: Float32Array, y0: number, y1: number, ry: number, rh: number) => pixels(g, 16, ry, 608, rh, (u, v, out) => { const x = Math.min(W - 1, (u * W) | 0), y = Math.min(H - 1, (y0 + v * (y1 - y0)) | 0), i = (y * W + x) * 3; out[0] = buf[i]; out[1] = buf[i + 1]; out[2] = buf[i + 2]; }, 0.75);
    show(s.a, 40, 180, 40, 124); show(s.b, 40, 180, 172, 124); show(s.c, 100, 150, 304, 30);
    vignette(g, 0.2); tag(g, "Per-pixel motion blur: input (top), blurred with Bevy's weighting (middle)", 16, 26, { maxW: 600, color: p.glow });
    tag(g, "bottom strip: weighting off, the still car smears into the street", 320, 348, { align: "center", size: 10, maxW: 600 }); } });
