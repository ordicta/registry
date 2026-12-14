import { run, C, text, type Demo } from "./kit.ts";
// Spherical-harmonics irradiance, following three.js SphericalHarmonics3 (MIT) and Ramamoorthi & Hanrahan (2001): the
// light arriving from every direction is projected onto the 9 basis functions of bands 0-2 (sum of radiance x basis x
// solid angle, as three.js LightProbeGrid does per cube texel), and the diffuse light for a normal is then a quadratic
// polynomial in the normal (getIrradianceAt). Here a sun circles a simple sky; the left ball is lit by summing all 400
// sample directions for every pixel, the right ball by the 9 numbers only.
type V = [number, number, number];
export const basis = (x: number, y: number, z: number) => [0.282095, 0.488603 * y, 0.488603 * z, 0.488603 * x, 1.092548 * x * y, 1.092548 * y * z, 0.315392 * (3 * z * z - 1), 1.092548 * x * z, 0.546274 * (x * x - y * y)];
/** three.js getIrradianceAt: irradiance (cosine-weighted, includes the factor pi) for a unit normal. */
export function irradiance(c: V[], x: number, y: number, z: number): V { const k = [0.886227, 2 * 0.511664 * y, 2 * 0.511664 * z, 2 * 0.511664 * x, 2 * 0.429043 * x * y, 2 * 0.429043 * y * z, 0.743125 * z * z - 0.247708, 2 * 0.429043 * x * z, 0.429043 * (x * x - y * y)]; const o: V = [0, 0, 0]; for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) o[j] += c[i][j] * k[i]; return o; }
export function dirs(n: number): V[] { const out: V[] = []; const ga = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * ga; out.push([Math.cos(a) * r, y, Math.sin(a) * r]); } return out; }
/** Project radiance samples (equal solid angle 4 pi / n each) onto 9 RGB coefficients. */
export function project(ds: V[], L: (d: V) => V): V[] { const c: V[] = Array.from({ length: 9 }, () => [0, 0, 0] as V); const w = (4 * Math.PI) / ds.length; for (const d of ds) { const l = L(d), b = basis(d[0], d[1], d[2]); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) c[i][j] += l[j] * b[i] * w; } return c; }
export function sky(sun: V, sharp = 24): (d: V) => V { return (d) => { const up = Math.max(0, d[1]), s = Math.pow(Math.max(0, d[0] * sun[0] + d[1] * sun[1] + d[2] * sun[2]), sharp) * 9;
  return d[1] >= 0 ? [0.18 + 0.12 * up + s, 0.26 + 0.2 * up + s * 0.85, 0.42 + 0.35 * up + s * 0.6] : [0.16 + s, 0.12 + s * 0.85, 0.08 + s * 0.6]; }; }
export default (el: HTMLElement, animated: boolean) => {
  const F = 240, N = 400, ds = dirs(N), R = 34; const off = document.createElement("canvas"); off.width = R * 4 + 8; off.height = R * 2; const octx = off.getContext("2d")!; const img = octx.createImageData(off.width, off.height);
  const tm = (v: number) => Math.round(255 * Math.pow(Math.min(1, v / (1 + v) * 1.6), 1 / 2.2));
  const d: Demo = { frames: F, fps: 24, aspect: 0.8, caption: "A sun circles a simple sky. The left ball is lit by adding up light from 400 directions for every pixel; the right ball uses only 9 spherical-harmonic numbers, and looks almost the same", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const a = (k / F) * Math.PI * 2, el2 = 0.35 + 0.3 * Math.sin(a * 2); const sun: V = [Math.cos(a) * Math.cos(el2), Math.sin(el2), Math.sin(a) * Math.cos(el2)]; const L = sky(sun); const co = project(ds, L); const Ls = ds.map(L);
      let maxErr = 0, maxE = 0;
      for (let py = 0; py < R * 2; py++) for (let px = 0; px < R * 2; px++) { const x = (px + 0.5) / R - 1, y = 1 - (py + 0.5) / R, rr = x * x + y * y; const i1 = (py * off.width + px) * 4, i2 = (py * off.width + px + R * 2 + 8) * 4;
        if (rr > 1) { img.data[i1 + 3] = img.data[i2 + 3] = 0; continue; } const z = Math.sqrt(1 - rr); // view along -z: normal (x, y, z)
        const E: V = [0, 0, 0]; for (let s = 0; s < N; s++) { const q = ds[s], cd = x * q[0] + y * q[1] + z * q[2]; if (cd > 0) { const l = Ls[s]; E[0] += l[0] * cd; E[1] += l[1] * cd; E[2] += l[2] * cd; } } const wgt = (4 * Math.PI) / N; E[0] *= wgt; E[1] *= wgt; E[2] *= wgt;
        const S = irradiance(co, x, y, z); for (let j = 0; j < 3; j++) { img.data[i1 + j] = tm((0.8 * E[j]) / Math.PI); img.data[i2 + j] = tm((0.8 * Math.max(0, S[j])) / Math.PI); maxErr = Math.max(maxErr, Math.abs(S[j] - E[j])); maxE = Math.max(maxE, E[j]); } img.data[i1 + 3] = img.data[i2 + 3] = 255; }
      octx.putImageData(img, 0, 0); const sc = Math.min((w - 30) / (off.width), (h - 150) / off.height), dw = off.width * sc, dh = off.height * sc, dx = (w - dw) / 2, dy = 44; ctx.imageSmoothingEnabled = true; ctx.drawImage(off, dx, dy, dw, dh);
      text(ctx, "every direction (400 samples)", dx + (R * sc), dy + dh + 16, c.mut, 10, "center"); text(ctx, "9 SH numbers", dx + dw - R * sc, dy + dh + 16, c.mut, 10, "center");
      // coefficient bars (luminance)
      const bx = 14, bw = (w - 28) / 9, by = h - 22, bh = Math.min(60, h - dy - dh - 60); text(ctx, "the 9 coefficients (bands 0, 1, 2), green channel", 10, by - bh - 8, c.mut, 10);
      co.forEach((q, i) => { const v = q[1] / 3; ctx.fillStyle = i === 0 ? c.a1 : i < 4 ? c.a3 : c.a2; const hh = Math.max(-1, Math.min(1, v)) * bh * 0.5; ctx.fillRect(bx + i * bw + 3, by - bh / 2 - Math.max(0, hh), bw - 6, Math.abs(hh)); }); ctx.fillStyle = c.line; ctx.fillRect(bx, by - bh / 2, w - 28, 1);
      text(ctx, "sun circling; largest difference " + Math.round((100 * maxErr) / maxE) + "% of the brightest irradiance", 10, 16, c.ink, 11); text(ctx, "irradiance = quadratic in the normal: no loop over the sky per pixel", 10, 30, c.mut, 10); } };
  return run(el, d, animated);
};
