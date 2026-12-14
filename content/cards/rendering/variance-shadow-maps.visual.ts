import { define, backdrop, tag, vignette, pal, pixels, type RGB } from "../../../packages/visuals/src/kit.ts";
// Variance shadow maps as in three.js VSMShadowMap. A slanted light shines down and to the right over a scene of
// boxes seen from above: a low platform, a short post standing on it and a tall wall beside it. The shadow map
// (160 x 160) is made by marching each light ray down to the first box it hits; depth = 1 - height. It is blurred as
// mean and standard deviation with a separable 13-tap box. Left: percentage-closer filtering over the same 13 x 13
// taps (reference). Middle: the Chebyshev bound alone, which washes out shadows where wall and platform depths mix
// in the filter. Right: with three.js's remap from 0.3..0.95 to 0..1.
const N = 160, R = 6, K = 0.55;
const H = (x: number, y: number) => { let h = 0; if (x > 0.36 && x < 0.86 && y > 0.22 && y < 0.8) h = 0.22; if (Math.abs(x - 0.5) < 0.035 && Math.abs(y - 0.5) < 0.035) h = 0.5;
  if (Math.abs(x - 0.3) < 0.03 && y > 0.12 && y < 0.62) h = 0.85; if (Math.hypot(x - 0.62, y - 0.66) < 0.04) h = 0.42; return h; };
// a world point (x, y, z) lies on the light ray with shadow-map coordinate s = x + K z
const depthAt = (s: number, y: number) => { for (let i = 0; i <= 96; i++) { const z = 1 - i / 96, x = s - K * z; if (x >= 0 && x <= 1 && z <= H(x, y)) return 1 - z; } return 1; };
type S = { mean: Float32Array; sd: Float32Array; D: Float32Array };
const toMap = (s: number) => (s + 0.05) / 1.6; // shadow map covers s in -0.05..1.55
export default define<S>({ domain: "rendering", seed: 32, params: { map: N, blur_taps: 2 * R + 1, light_slant: K, cutoff: "0.3..0.95" }, illustrative: false, animated: false,
  alt: "Three top-down views of the same small scene lit by a slanted light from the left: a tall thin wall, a low blue platform with a short post and a round stub on it, all casting long soft shadows to the right over a chequered floor. Left, percentage-closer filtering. Middle, the plain variance bound gives similar shadows but paler, more washed-out edges, most visibly where the wall's shadow falls across the edge of the platform, which is light bleeding. Right, with three.js's cut-off the shadows are darker again and their soft edges a little tighter.",
  setup: () => { const D = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) D[j * N + i] = depthAt(-0.05 + ((i + 0.5) / N) * 1.6, (j + 0.5) / N);
    const at = (a: Float32Array, x: number, y: number) => a[Math.min(N - 1, Math.max(0, y)) * N + Math.min(N - 1, Math.max(0, x))];
    const t1 = new Float32Array(N * N), t2 = new Float32Array(N * N), m1 = new Float32Array(N * N), m2 = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let a = 0, b = 0; for (let o = -R; o <= R; o++) { const d = at(D, x, y + o); a += d; b += d * d; } t1[y * N + x] = a / (2 * R + 1); t2[y * N + x] = b / (2 * R + 1); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let a = 0, b = 0; for (let o = -R; o <= R; o++) { a += at(t1, x + o, y); b += at(t2, x + o, y); } m1[y * N + x] = a / (2 * R + 1); m2[y * N + x] = b / (2 * R + 1); }
    const sd = new Float32Array(N * N); for (let i = 0; i < N * N; i++) sd[i] = Math.sqrt(Math.max(0, m2[i] - m1[i] * m1[i])); return { mean: m1, sd, D }; },
  draw(g, s) { backdrop(g, "rendering", false); const p = pal("rendering");
    const px = (u: number, v: number, o: RGB, mode: number) => { const h = H(u, v); const t = 1 - h, sx = toMap(u + K * h) * N - 0.5, sy = v * N - 0.5; const ix = Math.max(0, Math.min(N - 1, Math.round(sx))), iy = Math.max(0, Math.min(N - 1, Math.round(sy)));
      let vis = 1; const bias = 0.012;
      if (mode === 0) { let lit = 0, n = 0; for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const x = Math.min(N - 1, Math.max(0, ix + a)), y = Math.min(N - 1, Math.max(0, iy + b)); if (t <= s.D[y * N + x] + bias) lit++; n++; } vis = lit / n; }
      else { const m = s.mean[iy * N + ix], sd = s.sd[iy * N + ix]; const tt = t - bias; if (tt > m) { const va = Math.max(sd * sd, 1e-7), d = tt - m; let pm = va / (va + d * d); if (mode === 2) pm = Math.min(1, Math.max(0, (pm - 0.3) / 0.65)); vis = pm; } }
      const base: RGB = h > 0.8 ? [0.85, 0.6, 0.5] : h > 0.45 ? [0.95, 0.8, 0.45] : h > 0.3 ? [0.75, 0.65, 0.9] : h > 0.1 ? [0.6, 0.7, 0.8] : (Math.floor(u * 12) + Math.floor(v * 12)) % 2 ? [0.82, 0.82, 0.78] : [0.72, 0.73, 0.7];
      const k = 0.16 + 0.84 * vis; o[0] = base[0] * k; o[1] = base[1] * k; o[2] = base[2] * k; };
    const labels = ["PCF reference", "VSM, plain bound", "VSM + three.js cut-off"]; for (let m = 0; m < 3; m++) { pixels(g, 14 + m * 208, 56, 196, 196, (u, v, o) => px(u, v, o, m), 1); tag(g, labels[m], 112 + m * 208, 272, { align: "center", size: 10, maxW: 196 }); }
    tag(g, "light from the left; shadow map " + N + " x " + N + ", blur " + (2 * R + 1) + " taps per axis", 320, 304, { align: "center", size: 9, maxW: 600 });
    vignette(g, 0.2); tag(g, "Variance shadow maps: soft shadows from blurred depth statistics", 16, 24, { maxW: 610, color: p.glow }); } });
