import { define, backdrop, tag, vignette, pal, pixels, W, H, type RGB } from "../../../packages/visuals/src/kit.ts";
// Geometric specular anti-aliasing as in Filament's surface_lighting.fs: per 2 x 2 pixel group, du and dv are the
// geometric normal's change to the next pixel across and down, kernel = min(2 x 0.15 x (du.du + dv.dv), 0.2), added to
// GGX roughness squared. A small glossy ball with fine ripples is shaded at 48 x 48 pixels in four consecutive frames
// as it turns. Top row: plain shading, where highlights jump from frame to frame. Bottom row: with the filtered roughness.
type V = [number, number, number];
const nz3 = (a: V): V => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };
const RES = 48;
function normal(x: number, y: number, rot: number): V | null { const r = RES * 0.45, dx = (x + 0.5 - RES / 2) / r, dy = (y + 0.5 - RES / 2) / r, q = dx * dx + dy * dy; if (q >= 1) return null; const nz = Math.sqrt(1 - q);
  const th = Math.acos(Math.max(-1, Math.min(1, -dy))), ph0 = Math.atan2(dx, nz), ph = ph0 + rot; const a = 0.45, gp = Math.cos(23 * ph) * Math.sin(17 * th), gt = Math.sin(23 * ph) * Math.cos(17 * th);
  return nz3([dx + a * Math.cos(ph0) * gp, -dy + a * gt, nz - a * Math.sin(ph0) * gp]); }
function frame(rot: number, aa: boolean, rough: number) { const N: (V | null)[] = []; for (let y = 0; y < RES; y++) for (let x = 0; x < RES; x++) N.push(normal(x, y, rot)); const out = new Float32Array(RES * RES * 3); const L = nz3([0.5, 0.6, 0.75]), Hh = nz3([L[0], L[1], L[2] + 1]);
  for (let y = 0; y < RES; y++) for (let x = 0; x < RES; x++) { const i = y * RES + x, n = N[i]; if (!n) { out[i * 3] = 0.03; out[i * 3 + 1] = 0.04; out[i * 3 + 2] = 0.06; continue; } let p = rough;
    if (aa) { const x0 = x & ~1, y0 = y & ~1, a = N[y0 * RES + x0], b = N[y0 * RES + Math.min(RES - 1, x0 + 1)], c = N[Math.min(RES - 1, y0 + 1) * RES + x0]; if (a && b && c) { const g = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 + (b[2] - a[2]) ** 2 + (c[0] - a[0]) ** 2 + (c[1] - a[1]) ** 2 + (c[2] - a[2]) ** 2; const k = Math.min(2 * 0.15 * g, 0.2), al = p * p; p = Math.sqrt(Math.sqrt(Math.min(1, al * al + k))); } }
    const a2 = (p * p) ** 2, nh = Math.max(0, n[0] * Hh[0] + n[1] * Hh[1] + n[2] * Hh[2]), nl = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]), dd = nh * nh * (a2 - 1) + 1, sp = (a2 / (Math.PI * dd * dd)) * nl * 0.06, l = sp / (1 + sp), base = 0.1 + 0.2 * nl;
    out[i * 3] = base * 0.55 + l; out[i * 3 + 1] = base * 0.7 + l; out[i * 3 + 2] = base + l; }
  return out; }
export default define<null>({ domain: "rendering", seed: 63, params: { roughness: 0.12, variance: 0.15, threshold: 0.2, pixels: 48 }, illustrative: true, animated: false,
  alt: "Two rows of four small pixelated renders of the same glossy, finely rippled blue ball turning slightly between frames. In the top row, without specular anti-aliasing, the white highlight breaks into scattered bright pixels that change pattern from frame to frame. In the bottom row, with the roughness widened by the normal's spread, the highlight becomes a dimmer, wider patch that sits in the same place and looks almost the same in every frame.",
  setup: () => null,
  draw(g) { backdrop(g, "rendering", false); const p = pal("rendering"); const sz = 118, gap = 14, x0 = (W - (4 * sz + 3 * gap)) / 2;
    for (let row = 0; row < 2; row++) for (let f = 0; f < 4; f++) { const img = frame(0.6 + f * 0.035, row === 1, 0.12); const px = x0 + f * (sz + gap), py = 52 + row * (sz + 40);
      pixels(g, px, py, sz, sz, (u, v, o: RGB) => { const i = Math.min(RES - 1, Math.floor(v * RES)) * RES + Math.min(RES - 1, Math.floor(u * RES)); o[0] = img[i * 3]; o[1] = img[i * 3 + 1]; o[2] = img[i * 3 + 2]; });
      tag(g, "frame " + (f + 1), px + sz / 2, py + sz + 10, { align: "center", size: 9, maxW: 100 }); }
    tag(g, "plain shading: the highlight sparkles and jumps", 16, 40, { size: 10, maxW: 330 }); tag(g, "with specular anti-aliasing: wider, steady highlight", 16, 40 + sz + 40, { size: 10, maxW: 330 });
    vignette(g, 0.15); tag(g, "Geometric specular anti-aliasing: four frames of a turning glossy ball", 16, 16, { maxW: 600, color: p.glow }); } });
