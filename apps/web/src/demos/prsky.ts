import { run, C, text, slider, type Demo } from "./kit.ts";
const aces = (x: number) => Math.min(1, Math.max(0, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)));
const srgb = (x: number) => (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);
// Analytic daylight sky, ported from three.js examples/jsm/objects/Sky.js (MIT): per-frame Rayleigh and Mie coefficients
// from the sun height, then per pixel an air-mass fit, extinction, and in-scattering weighted by the Rayleigh and
// Henyey-Greenstein phase functions. The sun travels from below one horizon, over the top and down the other side.
// The sky is computed on a small image (fisheye-free panorama: azimuth across, elevation up) and scaled up, so it stays
// cheap on phones. Settings follow the three.js example's Earth preset (rayleigh 3, Mie 0.025, g 0.7) with an ACES-style curve.
const TR = [5.804542996261093e-6, 1.3562911419845635e-5, 3.0265902468824876e-5], MC = [0.451084, 0.681483, 1.0];
const cutoff = 1.6110731556870734;
const sunE = (c: number) => 1000 * Math.max(0, 1 - Math.exp(-((cutoff - Math.acos(Math.max(-1, Math.min(1, c)))) / 1.5)));
export function sky(dir: number[], sun: number[], turb: number, mieK = 0.025, g = 0.7, ray = 3): number[] {
  const sunfade = 1 - Math.min(1, Math.max(0, 1 - Math.exp(sun[1]))); const rk = Math.max(0, ray - (1 - sunfade));
  const bR = TR.map((b) => b * rk); const mie = 0.434 * (0.2 * turb * 10e-18) * 4.0790479543861094e14 * mieK; const bM = MC.map((m) => mie * m);
  const sc = Math.max(0, sun[1]); const E = sunE(sun[1]) * Math.exp(-0.016 * 1 / Math.sqrt(sc * sc + 0.004));
  const cz = Math.max(0, dir[1]); const inv = 1 / (cz + 0.02739 / (1 + cz * (18.6 + 26 * cz)));
  const ct = dir[0] * sun[0] + dir[1] * sun[1] + dir[2] * sun[2]; const hm = Math.min(1, Math.max(0, (dir[1] + 0.15) / 0.15));
  const cr = ct * hm * 0.5 + 0.5; const rP = 0.05968310365946075 * (1 + cr * cr); const mP = (0.07957747154594767 * (1 - g * g)) / Math.pow(Math.max(1e-4, 1 - 2 * g * ct + g * g), 1.5);
  return [0, 1, 2].map((i) => { const fex = Math.exp(-(bR[i] * 8.4e3 + bM[i] * 1.25e3) * inv); const lin = Math.max(0, E * ((bR[i] * rP + bM[i] * mP) / (bR[i] + bM[i])) * (1 - fex)); const L = lin * Math.sqrt(lin);
    return L * 0.04 + 0.1 * fex * 0.04 + (i === 1 ? 0.0003 : i === 2 ? 0.00075 : 0); });
}
export default (el: HTMLElement, animated: boolean) => {
  let turb = 2; const N = 240, IW = 72, IH = 36; const img = new ImageData(IW, IH); const off = document.createElement("canvas"); off.width = IW; off.height = IH; const octx = off.getContext("2d")!;
  const d: Demo = { frames: N, fps: 30, aspect: 0.55, caption: "Analytic daylight sky: the sun crosses the sky from one horizon to the other and the sky colour is recomputed from the scattering formulas each frame, blue overhead at noon and orange near the horizon at sunrise and sunset",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h);
      const az = ((2 * k) / N - 1) * 1.1, el0 = -0.1 + Math.sin((k / N) * Math.PI) * 1.35; const sun = [Math.sin(az) * Math.cos(el0), Math.sin(el0), -Math.cos(az) * Math.cos(el0)];
      for (let y = 0; y < IH; y++) { const e = (1 - (y + 0.5) / IH) * (Math.PI / 2) * 1.02 - 0.02; for (let x = 0; x < IW; x++) { const a = ((x + 0.5) / IW - 0.5) * Math.PI * 1.6; const dir = [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)];
        const L = sky(dir, sun, turb); const o = (y * IW + x) * 4; for (let i = 0; i < 3; i++) { img.data[o + i] = Math.round(255 * srgb(aces(L[i] * 0.08))); } img.data[o + 3] = 255; } }
      octx.putImageData(img, 0, 0); const top = 22, sh = h - top - 26; ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, top, w, sh);
      const sa = Math.atan2(sun[0], -sun[2]); const sx = (sa / (Math.PI * 1.6) + 0.5) * w, sy = top + (1 - (Math.asin(sun[1]) + 0.02) / ((Math.PI / 2) * 1.02)) * sh;
      if (sun[1] > -0.02) { ctx.fillStyle = "rgba(255,250,235,0.95)"; ctx.beginPath(); ctx.arc(sx, sy, 5, 0, 7); ctx.fill(); }
      ctx.fillStyle = c.line; ctx.fillRect(0, top + sh, w, 26); const deg = (Math.asin(sun[1]) * 180) / Math.PI;
      text(ctx, "sun elevation " + deg.toFixed(1) + " deg, sun energy " + sunE(sun[1]).toFixed(0), 8, 15, c.ink, 11); text(ctx, "horizon", 8, top + sh + 17, c.mut, 10); },
    extra(bar, refresh) { slider(bar, "turbidity", 1, 10, 0.5, turb, (x) => { turb = x; refresh(); }); } };
  return run(el, d, animated);
};
