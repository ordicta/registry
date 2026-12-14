import { run, C, text, type Demo } from "./kit.ts";
// Hashed alpha testing (Wyman and McGuire 2017, as in three.js alphahash_pars_fragment, MIT). A chain-link fence card
// with a real mip chain of its alpha (2 x 2 averages) moves away from the camera. Left: the usual test, keep a pixel if
// its mipmapped alpha >= 0.5. Right: keep it if alpha >= the hashed threshold, using three.js's hash and its scale rule
// (grid scale = 1 / (0.05 x world size of a pixel), two power-of-two scales blended, then the uniform correction).
// The hash runs in float64 here, so the speckle differs from a GPU's, but the coverage behaves the same.
const T = 128; const mips: Float32Array[] = [];
{ let a = new Float32Array(T * T); for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const u = (x + 0.5) / T, v = (y + 0.5) / T; const p = ((u + v) * 8) % 1, q = ((u - v + 1) * 8) % 1; a[y * T + x] = p < 0.16 || q < 0.16 ? 1 : 0; }
  mips.push(a); let n = T; while (n > 1) { const m = n / 2, b = new Float32Array(m * m); for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) b[y * m + x] = (a[2 * y * n + 2 * x] + a[2 * y * n + 2 * x + 1] + a[(2 * y + 1) * n + 2 * x] + a[(2 * y + 1) * n + 2 * x + 1]) / 4; mips.push(b); a = b; n = m; } }
const fract = (x: number) => x - Math.floor(x);
const hash2 = (x: number, y: number) => fract(1e4 * Math.sin(17 * x + 0.1 * y) * (0.1 + Math.abs(Math.sin(13 * y + x))));
const hash3 = (x: number, y: number, z: number) => hash2(hash2(x, y), z);
export function alphaHashThreshold(p: [number, number, number], maxDeriv: number) { const ps = 1 / (0.05 * maxDeriv); const l = Math.log2(ps); const s0 = Math.pow(2, Math.floor(l)), s1 = Math.pow(2, Math.ceil(l));
  const a0 = hash3(Math.floor(s0 * p[0]), Math.floor(s0 * p[1]), Math.floor(s0 * p[2])), a1 = hash3(Math.floor(s1 * p[0]), Math.floor(s1 * p[1]), Math.floor(s1 * p[2])); const f = fract(l); const x = (1 - f) * a0 + f * a1; const a = Math.min(f, 1 - f);
  const t = x < 1 - a ? (x < a ? (x * x) / (2 * a * (1 - a)) : (x - 0.5 * a) / (1 - a)) : 1 - ((1 - x) * (1 - x)) / (2 * a * (1 - a)); return Math.min(1, Math.max(1e-6, Number.isFinite(t) ? t : x)); }
const sample = (u: number, v: number, texelsPerPixel: number) => { const lev = Math.max(0, Math.min(mips.length - 1, Math.round(Math.log2(Math.max(1, texelsPerPixel))))); const n = T >> lev; const x = Math.min(n - 1, Math.floor(u * n)), y = Math.min(n - 1, Math.floor(v * n)); return mips[lev][y * n + x]; };
export default (el: HTMLElement, animated: boolean) => {
  const F = 360; const buf = document.createElement("canvas");
  const d: Demo = { frames: F, fps: 30, aspect: 0.66, caption: "A chain-link fence card moving away from the camera. Left, a fixed alpha test at 0.5 on the mipmapped alpha: the fence breaks up and then vanishes. Right, hashed alpha testing: a stable random threshold per spot keeps about the right share of pixels at every distance", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const t = 0.5 - 0.5 * Math.cos((k / F) * Math.PI * 2); const gap = 10, pw = Math.floor((w - gap * 3) / 2), phh = h - 70, res = Math.max(80, Math.min(170, Math.floor(pw / 1.5)));
      const cardPx = res * Math.pow(0.03, t); if (buf.width !== res * 2) { buf.width = res * 2; buf.height = res; } const bc = buf.getContext("2d")!, img = bc.createImageData(res * 2, res);
      const cov = [0, 0], tot = [0, 0], ref = mips[mips.length - 1][0]; const o = (res - cardPx) / 2;
      for (let m = 0; m < 2; m++) for (let y = 0; y < res; y++) for (let x = 0; x < res; x++) { const idx = (y * res * 2 + m * res + x) * 4; let keep = false; const u = (x + 0.5 - o) / cardPx, v = (y + 0.5 - o) / cardPx; const inside = u >= 0 && u < 1 && v >= 0 && v < 1;
        if (inside) { const a = sample(u, v, T / cardPx); keep = m === 0 ? a >= 0.5 : a >= alphaHashThreshold([u * 2, v * 2, 0.37], 2 / cardPx); tot[m]++; if (keep) cov[m]++; }
        const g = keep ? [200, 205, 215] : inside ? [34, 44, 56] : [18, 24, 32]; img.data[idx] = g[0]; img.data[idx + 1] = g[1]; img.data[idx + 2] = g[2]; img.data[idx + 3] = 255; }
      bc.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = false; const sz = Math.min(pw, phh); ctx.drawImage(buf, 0, 0, res, res, gap, 30, sz, sz); ctx.drawImage(buf, res, 0, res, res, gap * 2 + pw, 30, sz, sz);
      text(ctx, "fixed threshold 0.5", gap, 20, c.ink, 11); text(ctx, "hashed threshold", gap * 2 + pw, 20, c.ink, 11);
      const pct = (m: number) => (tot[m] ? Math.round((100 * cov[m]) / tot[m]) : 0);
      text(ctx, "kept " + pct(0) + "% of card pixels", gap, 30 + sz + 16, pct(0) < 5 && cardPx < 40 ? c.a2 : c.mut, 10); text(ctx, "kept " + pct(1) + "% of card pixels", gap * 2 + pw, 30 + sz + 16, c.mut, 10);
      text(ctx, "fence covers " + Math.round(ref * 100) + "% of its texture   card " + cardPx.toFixed(0) + " px wide", gap, h - 10, c.mut, 10);
    } };
  return run(el, d, animated);
};
