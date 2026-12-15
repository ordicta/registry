import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Screen-space subsurface scattering run for real in the shape of Godot's subsurface_scattering.glsl (MIT): a ray-traced
// sphere lit by one light with a hard shadow edge cast by a bar, diffuse only; then a horizontal and a vertical 1D pass with
// 25 samples at offsets 3 (i/12)^2 on both sides, per-channel weights (illustrative falloff: red widest), stopping at pixels
// without scattering (the background) and dividing by the weights used. Left half before, right half after.
const GW = 320, GH = 180;
type S = { before: Float32Array; after: Float32Array };
const RC = [1.0, 0.42, 0.22];
const KER = Array.from({ length: 13 }, (_, i) => { const o = 3 * (i / 12) ** 2, a = i ? 3 * ((i - 0.5) / 12) ** 2 : 0, b = 3 * ((i + 0.5) / 12) ** 2; return { o, w: RC.map((r) => Math.exp(-o / r) * (b - a)) }; });
function pass(src: Float32Array, str: Uint8Array, step: number, vert: boolean) { const out = src.slice();
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x; if (!str[i]) continue; const acc = [0, 1, 2].map((c) => src[i * 3 + c] * KER[0].w[c]), div = [...KER[0].w];
    for (const sg of [1, -1]) for (let k = 1; k < 13; k++) { const off = Math.round(sg * KER[k].o * step), sx = vert ? x : x + off, sy = vert ? y + off : y; if (sx < 0 || sy < 0 || sx >= GW || sy >= GH) break; const j = sy * GW + sx; if (!str[j]) break; for (let c = 0; c < 3; c++) { acc[c] += src[j * 3 + c] * KER[k].w[c]; div[c] += KER[k].w[c]; } }
    for (let c = 0; c < 3; c++) out[i * 3 + c] = acc[c] / div[c]; } return out; }
export default define<S>({ domain: "rendering", seed: 11, params: { samples: 25, stepPx: 9, passes: 2, falloffRGB: "1.0, 0.42, 0.22" }, illustrative: true, animated: false,
  alt: "A skin-toned sphere on a dark background, lit from the upper left, with a sharp diagonal shadow cast across it by a bar. The image is split down the middle. On the left, the original diffuse lighting: the shadow edge is hard and grey. On the right, after the two blur passes: the shadow edge is soft and glows red-orange where light has spread under the surface, while the sphere's outline against the background stays sharp. Labels give the sample count and the order of the passes.",
  setup: () => { const col = new Float32Array(GW * GH * 3), str = new Uint8Array(GW * GH);
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x, dx = (x - 160) / 78, dy = (y - 92) / 78, r2 = dx * dx + dy * dy;
      if (r2 < 1) { const nz = Math.sqrt(1 - r2), lam = Math.max(0, -0.5 * dx - 0.5 * dy + 0.71 * nz), sh = Math.abs((x - 160) * 0.8 + (y - 92) * 0.6 - 4) < 13 ? 0.06 : 1, l = lam * sh * 1.1 + 0.05; col[i * 3] = 0.92 * l; col[i * 3 + 1] = 0.6 * l; col[i * 3 + 2] = 0.47 * l; str[i] = 1; }
      else { col[i * 3] = 0.03; col[i * 3 + 1] = 0.035; col[i * 3 + 2] = 0.05; } }
    const h1 = pass(col, str, 9, false); return { before: col, after: pass(h1, str, 9, true) }; },
  draw(g, s) { backdrop(g, "rendering", false); const p = pal("rendering"); const { ctx } = g; const img = new ImageData(GW, GH); const gm = (v: number) => Math.round(255 * Math.pow(Math.min(1, v), 1 / 2.2));
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x, src = x < GW / 2 ? s.before : s.after; img.data[i * 4] = gm(src[i * 3]); img.data[i * 4 + 1] = gm(src[i * 3 + 1]); img.data[i * 4 + 2] = gm(src[i * 3 + 2]); img.data[i * 4 + 3] = 255; }
    const cv = new OffscreenCanvas(GW, GH); cv.getContext("2d")!.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(cv, 0, 0, 640, 360);
    ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(320, 40); ctx.lineTo(320, 330); ctx.stroke();
    tag(g, "before: diffuse light only", 160, 344, { align: "center", size: 11 }); tag(g, "after: horizontal + vertical pass", 480, 344, { align: "center", size: 11 });
    vignette(g, 0.2); tag(g, "Screen-space subsurface scattering: 25 samples, red spreads widest", 16, 16, { maxW: 560, color: p.glow }); } });
