import { define, backdrop, tag, vignette, pal, pixels, rng, type RGB } from "../../../packages/visuals/src/kit.ts";
// Hex-tiling after Mikkelsen's hextiling.h: triangle grid (uv x 2 sqrt 3, skewed), three hex centres with barycentric
// weights, per-centre rotation from the integer id and a hash offset, weights lerp(1, luminance, 0.6) x w^7, normalised.
// A small generated pebble-and-moss texture covers a wide floor. Left: plain tiling, where the repeat grid shows.
// Right: hex-tiling of the same texture at the same scale.
const TS = 96; const fr = (x: number) => x - Math.floor(x); const S3 = 2 * Math.sqrt(3);
const sample = (t: Float32Array, u: number, v: number, out: number[]) => { const x = fr(u) * TS - 0.5, y = fr(v) * TS - 0.5, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0; out[0] = out[1] = out[2] = 0;
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const w = (i ? fx : 1 - fx) * (j ? fy : 1 - fy), o = (((y0 + j + TS) % TS) * TS + ((x0 + i + TS) % TS)) * 3; out[0] += t[o] * w; out[1] += t[o + 1] * w; out[2] += t[o + 2] * w; } };
const hexAngle = (x: number, y: number) => { let a = (Math.abs(x * y) + Math.abs(x + y) + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; if (a > Math.PI) a -= 2 * Math.PI; return a; };
const hash = (x: number, y: number) => [fr(Math.sin(127.1 * x + 311.7 * y) * 43758.5453), fr(Math.sin(269.5 * x + 183.3 * y) * 43758.5453)];
export default define<Float32Array>({ domain: "rendering", seed: 41, params: { textureSize: 96, repeats: 4, rotation: 1, weightPower: 7, lumContrast: 0.6 }, illustrative: true, animated: false,
  alt: "Two views of the same wide floor covered by one small generated texture of pale pebbles and dark green moss on brown soil. On the left the texture simply repeats, and a regular grid of identical pebble clusters is easy to see. On the right the same texture is hex-tiled: each spot blends three shifted and rotated copies, the pebbles scatter irregularly and no repeating grid can be found.",
  setup: (rand) => { const r = rng(Math.floor(rand() * 1e9)), t = new Float32Array(TS * TS * 3); for (let i = 0; i < TS * TS; i++) { const n = 0.26 + 0.05 * r(); t[i * 3] = n * 1.05; t[i * 3 + 1] = n * 0.82; t[i * 3 + 2] = n * 0.6; }
    const blob = (cx: number, cy: number, rad: number, col: RGB, soft: boolean) => { for (let y = -14; y <= 14; y++) for (let x = -14; x <= 14; x++) { const d = Math.hypot(x, y) / rad; if (d > 1) continue; const o = ((((Math.floor(cy + y) % TS) + TS) % TS) * TS + (((Math.floor(cx + x) % TS) + TS) % TS)) * 3; const sh = soft ? 0.6 + 0.4 * (1 - d) : (1 - 0.55 * d * d) * (1 - 0.3 * Math.max(0, (x + y) / (rad * 1.4))); const a = soft ? 0.7 * (1 - d) : 1; for (let k = 0; k < 3; k++) t[o + k] = t[o + k] * (1 - a) + col[k] * sh * a; } };
    for (let k = 0; k < 10; k++) blob(r() * TS, r() * TS, 7 + r() * 7, [0.16, 0.3, 0.12], true);
    for (let k = 0; k < 34; k++) { const b = 0.55 + r() * 0.4; blob(r() * TS, r() * TS, 2.5 + r() * 6, [b, b * 0.92, b * 0.82], false); } return t; },
  draw(g, tex) { backdrop(g, "rendering", false); const p = pal("rendering"); const rep = 4, s = [0, 0, 0], cs = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    const panel = (x0: number, hex: boolean) => pixels(g, x0, 36, 300, 290, (u0, v0, o: RGB) => { const u = u0 * rep * (300 / 290), v = v0 * rep;
      if (!hex) { sample(tex, u, v, s); o[0] = s[0]; o[1] = s[1]; o[2] = s[2]; return; }
      const su = u * S3, sv = v * S3, kx = su - 0.57735027 * sv, ky = 1.15470054 * sv, bx = Math.floor(kx), by = Math.floor(ky), tx = kx - bx, ty = ky - by, tz = 1 - tx - ty, sg = -tz >= 0 ? 1 : 0, s2 = 2 * sg - 1;
      const w = [-tz * s2, sg - ty * s2, sg - tx * s2], V = [[bx + sg, by + sg], [bx + sg, by + 1 - sg], [bx + 1 - sg, by + sg]]; const W = [0, 0, 0]; let sum = 0;
      for (let i = 0; i < 3; i++) { const [vx, vy] = V[i]; const cu = (vx + 0.5 * vy) / S3, cv = vy / 1.15470054 / S3, a = hexAngle(vx, vy), ca = Math.cos(a), sa = Math.sin(a), du = u - cu, dv = v - cv, hh = hash(vx, vy);
        sample(tex, du * ca + dv * sa + cu + hh[0], -du * sa + dv * ca + cv + hh[1], cs[i]); const lum = 0.299 * cs[i][0] + 0.587 * cs[i][1] + 0.114 * cs[i][2]; W[i] = (1 + (lum - 1) * 0.6) * Math.pow(Math.max(0, w[i]), 7); sum += W[i]; }
      for (let k = 0; k < 3; k++) o[k] = (W[0] * cs[0][k] + W[1] * cs[1][k] + W[2] * cs[2][k]) / (sum || 1); });
    panel(12, false); panel(328, true);
    tag(g, "plain tiling: the repeat grid shows", 162, 340, { align: "center", size: 10, maxW: 300 }); tag(g, "hex-tiling: same texture, no visible grid", 478, 340, { align: "center", size: 10, maxW: 300 });
    vignette(g, 0.12); tag(g, "Hex-tiling: one small texture over a wide floor, plain and hex-tiled", 16, 16, { maxW: 600, color: p.glow }); } });
