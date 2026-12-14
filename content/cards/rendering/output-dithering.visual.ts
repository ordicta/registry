import { define, backdrop, tag, vignette, pal, pixels, W, H, type RGB } from "../../../packages/visuals/src/kit.ts";
// Output dithering with Filament's triangle noise (inline_dithering.fs): a hash of the pixel's normalised position gives
// noise in [-1, 1), which is added as noise / levels before rounding. A dusk sky with hills is rounded to 5 bits per
// channel (32 levels) so the effect is easy to see at this size; 8 bits behaves the same way with finer steps.
// Left: plain rounding, with hard bands in the sky. Right: dithered first, so the bands become even grain.
const fract = (x: number) => x - Math.floor(x);
const tri = (x: number, y: number) => { let nx = fract(x * 5.3987), ny = fract(y * 5.4421); const d = ny * (nx + 21.5351) + nx * (ny + 14.3137); nx += d; ny += d; const xy = nx * ny; return fract(xy * 95.4307) + fract(xy * 75.04961) - 1; };
const hills = (u: number) => 0.72 + 0.06 * Math.sin(u * 7 + 1) + 0.035 * Math.sin(u * 19 + 2);
export default define<null>({ domain: "rendering", seed: 71, params: { bits: 5, noise: "triangle, one level either way" }, illustrative: true, animated: false,
  alt: "The same dusk scene twice, side by side: a sky fading from deep blue at the top to warm orange near the horizon, above dark hills. Both are reduced to 32 levels per colour. On the left the sky shows hard curved bands of flat colour. On the right, with triangular noise added before rounding, the bands are gone and the sky is a smooth gradient made of fine, even grain.",
  setup: () => null,
  draw(g) { backdrop(g, "rendering", false); const p = pal("rendering"); const lv = 31;
    const sky = (u: number, v: number): RGB => { const t = Math.min(1, v / 0.78), glow = Math.exp(-((u - 0.62) ** 2) * 6) * t * t; return [0.1 + 0.55 * t * t + 0.25 * glow, 0.14 + 0.28 * t * t + 0.1 * glow, 0.32 + 0.05 * t - 0.12 * t * t]; };
    const panel = (x0: number, dith: boolean) => { const pw = 300, ph = 290; pixels(g, x0, 36, pw, ph, (u, v, o: RGB) => { const c: RGB = v > hills(u) ? [0.05, 0.06, 0.07] : sky(u, v); const n = dith ? tri(u, v) : 0; for (let k = 0; k < 3; k++) { const nk = dith ? tri(u + 0.1337 * k, v + 0.3141 * k) : 0; o[k] = Math.round(Math.min(1, Math.max(0, c[k] + (k === 0 ? n : nk) / lv)) * lv) / lv; } }); };
    panel(12, false); panel(328, true);
    tag(g, "plain rounding to 32 levels: bands", 162, 340, { align: "center", size: 10, maxW: 300 }); tag(g, "triangular dither first: smooth grain", 478, 340, { align: "center", size: 10, maxW: 300 });
    vignette(g, 0.12); tag(g, "Output dithering: the same sky rounded to 5 bits, without and with noise", 16, 16, { maxW: 600, color: p.glow }); } });
