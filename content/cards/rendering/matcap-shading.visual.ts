import { define, backdrop, tag, vignette, pal, pixels, type RGB } from "../../../packages/visuals/src/kit.ts";
// Matcap shading with three.js's lookup (src/renderers/shaders/ShaderLib/meshmatcap.glsl.js, MIT): x = normalize(view.z, 0,
// -view.x), y = cross(view, x), uv = (dot(x, n), dot(y, n)) * 0.495 + 0.5. Three ray-traced shapes (two balls and a face-on ring)
// are shaded only by three procedural matcaps, shown as discs at the top: clay, toon bands and a bright chrome-like ball.
type S = Record<string, never>;
const L1 = [-0.5, 0.6, 0.62];
function cap(kind: number, u: number, v: number): RGB { const x = u * 2 - 1, y = v * 2 - 1, r2 = x * x + y * y; if (r2 > 1) return [0.1, 0.1, 0.12]; const z = Math.sqrt(1 - r2);
  const d1 = Math.max(0, x * L1[0] + y * L1[1] + z * L1[2]); const hl = Math.hypot(L1[0], L1[1], L1[2] + 1); const h1 = Math.pow(Math.max(0, (x * L1[0] + y * L1[1] + z * (L1[2] + 1)) / hl), 40);
  if (kind === 0) return [0.75 * d1 + 0.1 + 0.5 * h1, 0.55 * d1 + 0.08 + 0.45 * h1, 0.42 * d1 + 0.09 + 0.4 * h1];
  if (kind === 1) { if (z < 0.28) return [0.05, 0.08, 0.1]; const b = d1 > 0.75 ? 1 : d1 > 0.35 ? 0.62 : 0.3; return [0.35 * b + 0.05, 0.75 * b + 0.05, 0.6 * b + 0.08]; }
  const ry = y * 0.5 + 0.5, rim = 0.3 * Math.pow(1 - z, 3); return [0.15 + 0.6 * ry + 0.9 * h1 + rim, 0.18 + 0.6 * ry + 0.9 * h1 + rim, 0.25 + 0.65 * ry + 0.9 * h1 + rim]; }
function lookup(vp: number[], n: number[]) { const l = Math.hypot(vp[0], vp[1], vp[2]); const v = [vp[0] / l, vp[1] / l, vp[2] / l]; const xl = Math.hypot(v[2], v[0]) || 1; const x = [v[2] / xl, 0, -v[0] / xl];
  const y = [v[1] * x[2] - v[2] * x[1], v[2] * x[0] - v[0] * x[2], v[0] * x[1] - v[1] * x[0]]; return [(x[0] * n[0] + x[2] * n[2]) * 0.495 + 0.5, (y[0] * n[0] + y[1] * n[1] + y[2] * n[2]) * 0.495 + 0.5]; }
export default define<S>({ domain: "rendering", seed: 1, params: { matcaps: 3, width: 640, height: 360 }, illustrative: true, animated: false,
  alt: "Three small discs along the top show three matcap pictures: a warm clay ball, a green ball shaded in three flat bands with a dark rim, and a bright silvery ball. Below, three shapes on a dark background are shaded only by those pictures: a clay-coloured ball on the left with a soft highlight, a ring in the middle drawn in flat green toon bands with dark outlines at its edges, and a shiny silver ball on the right.",
  setup: () => ({}),
  draw(g) { backdrop(g, "rendering", false); const p = pal("rendering");
    const shapes = [{ k: 0, cx: -1.9 }, { k: 1, cx: 0 }, { k: 2, cx: 1.9 }];
    pixels(g, 0, 70, 640, 290, (u, v, out) => { const asp = 640 / 290, sx = (u * 2 - 1) * asp * 0.75, sy = (1 - v * 2) * 0.75; const dl = Math.hypot(sx, sy, 1); const dx = sx / dl, dy = sy / dl, dz = -1 / dl; let best = 1e9, n: number[] | null = null, kk = 0;
      for (const s of shapes) { if (s.k === 1) { for (let it = 0, t = 3; it < 48; it++) { const X = dx * t - s.cx, Y = dy * t + 0.05, Z = dz * t + 4.2; const qx = Math.hypot(X, Y), q = qx - 0.62, dd = Math.hypot(q, Z) - 0.26; if (dd < 0.002) { if (t < best) { best = t; kk = 1; const nx = (q * X) / (qx || 1), ny = (q * Y) / (qx || 1), nl = Math.hypot(nx, ny, Z); n = [nx / nl, ny / nl, Z / nl]; } break; } t += dd; if (t > 9) break; } continue; }
        const cx = s.cx, cy = -0.05, cz = -4.2, r = 0.78; const b = dx * cx + dy * cy + dz * cz, cc = cx * cx + cy * cy + cz * cz - r * r, hh = b * b - cc; if (hh > 0) { const t = b - Math.sqrt(hh); if (t > 0 && t < best) { best = t; kk = s.k; n = [(dx * t - cx) / r, (dy * t - cy) / r, (dz * t - cz) / r]; } } }
      if (!n) { out[0] = -1; return; } const uv = lookup([-dx * best, -dy * best, -dz * best], n); const c = cap(kk, uv[0], uv[1]); out[0] = c[0]; out[1] = c[1]; out[2] = c[2]; });
    for (let i = 0; i < 3; i++) pixels(g, 228 + i * 70, 22, 44, 44, (u, v, out) => { const c = cap(i, u, 1 - v); const x = u * 2 - 1, y = v * 2 - 1; if (x * x + y * y > 1) { out[0] = -1; return; } out[0] = c[0]; out[1] = c[1]; out[2] = c[2]; });
    vignette(g, 0.2); tag(g, "Matcap: no lights, just a lit-ball picture", 16, 18, { maxW: 200, color: p.glow }); tag(g, "looked up by view-space normal", 624, 344, { align: "right", size: 10 }); } });
