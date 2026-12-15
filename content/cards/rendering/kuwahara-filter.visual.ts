import { define, backdrop, tag, vignette, pal, rng, pixels, type RGB } from "../../../packages/visuals/src/kit.ts";
// Classic Kuwahara filter following the idea in Blender's compositor shader (compositor_kuwahara_classic.glsl, GPL; described,
// not copied): four corner windows per pixel, output the mean of the one with the least variance (summed over r, g, b). A noisy
// procedural scene is shown on the left and filtered at radius 4 on the right.
type S = { src: Float32Array; out: Float32Array };
const GW = 150, GH = 140;
function scene(): Float32Array { const r = rng(9); const img = new Float32Array(GW * GH * 3); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { let c: number[]; const hill = 92 + Math.sin(x / 15) * 9 + Math.sin(x / 6) * 3; const sun = Math.hypot(x - 110, y - 30) < 14; const tree = Math.hypot(x - 40, y - 70) < 18 || (Math.abs(x - 40) < 3 && y > 80 && y < 104);
  if (tree) c = y > 86 && Math.abs(x - 40) < 3 ? [0.35, 0.22, 0.12] : [0.15, 0.45 + 0.1 * Math.sin(x * 0.7 + y), 0.2]; else if (sun) c = [1, 0.8, 0.35]; else if (y > hill) c = [0.55 + 0.1 * Math.sin(x / 4), 0.45, 0.25]; else c = [0.95 - y / 300, 0.55 + y / 400, 0.6];
  const n = (r() - 0.5) * 0.3; const i = (y * GW + x) * 3; img[i] = c[0] + n; img[i + 1] = c[1] + n; img[i + 2] = c[2] + n; } return img; }
function kuw(img: Float32Array, R: number) { const out = new Float32Array(img.length); const at = (x: number, y: number, ch: number) => img[(Math.max(0, Math.min(GH - 1, y)) * GW + Math.max(0, Math.min(GW - 1, x))) * 3 + ch];
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { let best = Infinity, bm = [0, 0, 0]; for (let q = 0; q < 4; q++) { const sx = (q % 2) * 2 - 1, sy = Math.floor(q / 2) * 2 - 1, s = [0, 0, 0], s2 = [0, 0, 0]; let n = 0; for (let j = 0; j <= R; j++) for (let i = 0; i <= R; i++) { n++; for (let ch = 0; ch < 3; ch++) { const v = at(x + i * sx, y + j * sy, ch); s[ch] += v; s2[ch] += v * v; } } const m = s.map((v) => v / n); const vr = s2.reduce((a, v, ch) => a + v / n - m[ch] * m[ch], 0); if (vr < best) { best = vr; bm = m; } }
    const o = (y * GW + x) * 3; out[o] = bm[0]; out[o + 1] = bm[1]; out[o + 2] = bm[2]; } return out; }
export default define<S>({ domain: "rendering", seed: 9, params: { radius: 4, width: GW, height: GH }, illustrative: false, animated: false,
  alt: "Two copies of a small painted scene side by side: a sunset sky, a round orange sun, a green tree and brown hills. The left copy is speckled with grain. The right copy, after a Kuwahara filter of radius 4, is made of flat smooth patches of colour like brush strokes, yet the outlines of the sun, the tree and the hills are still crisp rather than blurred.",
  setup: () => { const src = scene(); return { src, out: kuw(src, 4) }; },
  draw(g, s) { backdrop(g, "rendering", false); const p = pal("rendering");
    const show = (img: Float32Array, x0: number) => pixels(g, x0, 60, 280, 262, (u, v, out: RGB) => { const x = Math.min(GW - 1, Math.floor(u * GW)), y = Math.min(GH - 1, Math.floor(v * GH)), i = (y * GW + x) * 3; out[0] = img[i]; out[1] = img[i + 1]; out[2] = img[i + 2]; });
    show(s.src, 30); show(s.out, 330); tag(g, "noisy input", 170, 340, { align: "center", size: 11 }); tag(g, "Kuwahara, radius 4", 470, 340, { align: "center", size: 11 });
    vignette(g, 0.15); tag(g, "Kuwahara filter: smooth the flats, keep the edges", 16, 18, { maxW: 440, color: p.glow }); } });
