import { define, backdrop, tag, vignette, pal, rng } from "../../../packages/visuals/src/kit.ts";
// Gray-Scott reaction-diffusion with the jsexp update (grayscott/index.html, BSD-3-Clause): 5-point Laplacian, diffusion 0.2097 and 0.105,
// reaction u*v*v, feed F*(1-u), kill (F+k)*v, wrap-around edges, time step 1. Four presets from jsexp's list are simulated from the same seed.
type S = { fields: Float32Array[] };
const G = 112, STEPS = 4000;
function simulate(F: number, K: number, seed: number) { let u = new Float32Array(G * G).fill(1), v = new Float32Array(G * G), u2 = new Float32Array(G * G), v2 = new Float32Array(G * G); const r = rng(seed);
  for (let s = 0; s < 18; s++) { const cx = Math.floor(r() * G), cy = Math.floor(r() * G); for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) v[((cy + dy + G) % G) * G + ((cx + dx + G) % G)] = 0.9; }
  for (let n = 0; n < STEPS; n++) { for (let y = 0; y < G; y++) { const ym = ((y + G - 1) % G) * G, yp = ((y + 1) % G) * G, yc = y * G; for (let x = 0; x < G; x++) { const xm = (x + G - 1) % G, xp = (x + 1) % G, i = yc + x; const a = u[i], b = v[i]; const lu = u[yc + xm] + u[yc + xp] + u[ym + x] + u[yp + x] - 4 * a, lv = v[yc + xm] + v[yc + xp] + v[ym + x] + v[yp + x] - 4 * b; const rr = a * b * b; u2[i] = a + 0.2097 * lu - rr + F * (1 - a); v2[i] = b + 0.105 * lv + rr - (F + K) * b; } } [u, u2] = [u2, u]; [v, v2] = [v2, v]; }
  return v; }
const P: [string, number, number][] = [["F 0.037 k 0.06", 0.037, 0.06], ["F 0.03 k 0.062", 0.03, 0.062], ["F 0.029 k 0.057", 0.029, 0.057], ["F 0.025 k 0.06", 0.025, 0.06]];
export default define<S>({ domain: "procedural", seed: 21, params: { grid: G, steps: STEPS, presets: 4 }, illustrative: false, animated: false,
  alt: "Four square tiles in a row, each a reaction-diffusion field grown for 4000 steps from the same scattered seed patches, shown as bright orange on deep blue. The first tile has grown into thick winding worms, the second into evenly spaced round spots, the third into a dense labyrinth of stripes, and the fourth into spots that are still spreading into a few empty patches. Each tile is labelled with its feed and kill pair.",
  setup: () => ({ fields: P.map(([, F, K]) => simulate(F, K, 21)) }),
  draw(g, s) { backdrop(g, "procedural", false); const p = pal("procedural"); const { ctx } = g; const tw = 140;
    s.fields.forEach((v, idx) => { const cv = new OffscreenCanvas(G, G); const c2 = cv.getContext("2d")!; const im = c2.createImageData(G, G);
      for (let i = 0; i < G * G; i++) { const t = Math.min(1, Math.max(0, v[i] * 2.6)); im.data[i * 4] = 18 + t * 237; im.data[i * 4 + 1] = 26 + t * 150; im.data[i * 4 + 2] = 70 - t * 40; im.data[i * 4 + 3] = 255; }
      c2.putImageData(im, 0, 0); const x = 20 + idx * (tw + 12); ctx.imageSmoothingEnabled = true; ctx.drawImage(cv, x, 92, tw, tw); ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.strokeRect(x, 92, tw, tw); tag(g, P[idx][0], x + tw / 2, 252, { align: "center", size: 10 }); });
    tag(g, "same seed, 4000 steps each, jsexp update rule", 320, 300, { align: "center", size: 11, color: p.glow });
    vignette(g, 0.12); tag(g, "Gray-Scott reaction-diffusion: feed and kill pick the pattern", 16, 18, { maxW: 600, color: p.glow }); } });
