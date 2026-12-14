import { define, backdrop, tag, pal, pixels, clamp } from "../../../packages/visuals/src/kit.ts";
// Parallax occlusion mapping on a flat stone-tile patch, per pixel. The view direction (tangent space) swings slowly;
// the left third samples the textures with no offset, the rest runs the Godot-style loop: layer count from 32 down to
// 8 as the view faces the surface, step the texture coordinate until the layer depth reaches 1 - height, then blend
// the last two steps. Lighting comes from the height map's slope at the offset coordinate.
const N = 256;
export default define({ domain: "rendering", seed: 9, params: { heightmap: N, minLayers: 8, maxLayers: 32, scale: 0.07 }, illustrative: true, animated: true, seconds: 14, stillAt: 0.2,
  alt: "A flat wall of rounded stone tiles lit from the upper left, seen at a slant. On the left third the tiles look painted on, with no depth. To the right of a glowing divider the same texture is offset per pixel by parallax occlusion mapping, so the tiles appear to stand out from deep mortar grooves and hide the mortar behind them on the far side. Labels name both halves and give the layer counts.",
  setup(rand) { const h = new Float32Array(N * N), col = new Float32Array(N * N); const seeds = Array.from({ length: 64 }, () => rand());
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const row = Math.floor(y / 32), bx = (x + (row % 2) * 24) % N, c = Math.floor(bx / 48) % 8; const lx = (bx % 48) / 48 - 0.5, ly = (y % 32) / 32 - 0.5; const e = Math.max(Math.abs(lx) * 48 / 44, Math.abs(ly) * 32 / 28); const r = seeds[(row * 8 + c) % 64];
      const dome = clamp((1 - e) * 6) * (0.75 + 0.2 * r) * (1 - 0.35 * (lx * lx + ly * ly)); h[y * N + x] = dome; col[y * N + x] = dome > 0.01 ? 0.55 + 0.4 * r : 0.25; } return { h, col }; },
  draw(g, s) { backdrop(g, "rendering", false); const { ctx } = g; const p = pal("rendering"); const H = s.h as Float32Array, CO = s.col as Float32Array;
    const S = (u: number, v: number) => { const x = (((u * N) % N) + N) % N, y = (((v * N) % N) + N) % N; const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, x1 = (x0 + 1) % N, y1 = (y0 + 1) % N; return (H[y0 * N + x0] * (1 - fx) + H[y0 * N + x1] * fx) * (1 - fy) + (H[y1 * N + x0] * (1 - fx) + H[y1 * N + x1] * fx) * fy; };
    const a = g.t * 6.283, tilt = 0.95 + 0.2 * Math.sin(a); const vx = Math.cos(a * 0.5 + 0.6) * Math.sin(tilt), vy = Math.sin(a * 0.5 + 0.6) * Math.sin(tilt) * 0.5, vz = Math.cos(tilt); const layers = 32 + (8 - 32) * Math.abs(vz), ld = 1 / layers, du = (vx * 0.07) / layers, dv = (vy * 0.07) / layers;
    const split = 0.33, L = [-0.55, -0.6, 0.58];
    pixels(g, 16, 16, 608, 328, (u, v, out) => { let su = u * 2.4, sv = v * 1.3; if (u > split) { let ou = su, ov = sv, depth = 1 - S(ou, ov), cur = 0, n = 0; while (cur < depth && n++ < 64) { ou -= du; ov -= dv; depth = 1 - S(ou, ov); cur += ld; } const pu = ou + du, pv = ov + dv, after = depth - cur, before = 1 - S(pu, pv) - cur + ld, w = after / (after - before || 1e-6); su = ou + (pu - ou) * w; sv = ov + (pv - ov) * w; }
      const e = 1 / N, gx = S(su + e, sv) - S(su - e, sv), gy = S(su, sv + e) - S(su, sv - e), nx = -gx * 7, ny = -gy * 7, nl = Math.hypot(nx, ny, 1); const lam = Math.max(0, (nx * L[0] + ny * L[1] + L[2]) / nl) * 0.9 + 0.12; const tx = ((Math.floor(su * N) % N) + N) % N, ty = ((Math.floor(sv * N) % N) + N) % N; const c = CO[ty * N + tx] * lam;
      out[0] = c * (p.A[0] * 0.35 + 0.65); out[1] = c * (p.A[1] * 0.35 + 0.55); out[2] = c * (p.A[2] * 0.35 + 0.5); }, 0.5);
    ctx.save(); ctx.shadowColor = p.glow; ctx.shadowBlur = 12; ctx.fillStyle = p.glow; ctx.fillRect(16 + 608 * split - 1, 16, 2, 328); ctx.restore();
    tag(g, "no parallax", 24, 30, { maxW: 160 }); tag(g, "parallax occlusion mapping", 616, 30, { align: "right", maxW: 260 }); tag(g, Math.round(layers) + " layers at this angle (8 to 32)", 616, 330, { align: "right", maxW: 300 }); } });
