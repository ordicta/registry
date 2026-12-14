import { define, backdrop, tag, pal, dot, glowLine, rrect, pixels, noise2, fbm, clamp, mix, rng, ease, smooth } from "../../../packages/visuals/src/kit.ts";
// Radiance cascades, run for real on a 128x72 scene: a distance field from emitters and walls, five cascades (probe
// spacing 1,2,4,8,16 px; 4,16,64,256,1024 rays; interval 2 px times 4^c starting at the sum of earlier ones, lengthened
// by the probe diagonal), sphere-traced, then merged top-down with bilinear lookups of the next cascade. The loop adds
// cascades one at a time, so light reaches further and shadows soften as each band is merged in.
const W = 128, H = 72, NC = 5, I0 = 2;
type Sc = { occ: Float32Array; col: Float32Array; sdf: Float32Array; finals: Float32Array[] };
function build(): Sc {
  const occ = new Float32Array(W * H), col = new Float32Array(W * H * 3);
  const circ = (cx: number, cy: number, r: number, c: number[]) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) < r) { occ[y * W + x] = 1; col.set(c, (y * W + x) * 3); } };
  const rect = (x0: number, y0: number, x1: number, y1: number) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { occ[y * W + x] = 1; col.set([0, 0, 0], (y * W + x) * 3); } };
  circ(22, 20, 5, [3.2, 2.2, 0.9]); circ(104, 54, 4, [0.6, 1.6, 3.4]); circ(80, 14, 3, [3, 0.7, 1.4]);
  rect(44, 8, 48, 44); rect(60, 40, 96, 44); rect(30, 54, 54, 58); rect(88, 22, 92, 34);
  const sdf = new Float32Array(W * H).fill(1e9); const pts: number[] = []; for (let i = 0; i < W * H; i++) if (occ[i]) pts.push(i % W, (i / W) | 0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let m = 1e9; for (let k = 0; k < pts.length; k += 2) { const d = Math.hypot(pts[k] - x, pts[k + 1] - y); if (d < m) m = d; } sdf[y * W + x] = occ[y * W + x] ? 0 : Math.max(0.5, m - 0.5); }
  const sample = (x: number, y: number) => sdf[clamp(Math.floor(y), 0, H - 1) * W + clamp(Math.floor(x), 0, W - 1)];
  const march = (ox: number, oy: number, dx: number, dy: number, t0: number, len: number, out: number[]) => { let t = t0; while (t < t0 + len) { const x = ox + dx * t, y = oy + dy * t; if (x < 0 || y < 0 || x >= W || y >= H) break; const d = sample(x, y); if (d <= 0.01) { const i = (Math.floor(y) * W + Math.floor(x)) * 3; out[0] = col[i]; out[1] = col[i + 1]; out[2] = col[i + 2]; out[3] = 0; return; } t += Math.max(0.5, d); } out[0] = out[1] = out[2] = 0; out[3] = 1; };
  const cas: Float32Array[] = []; const dims: [number, number, number][] = [];
  for (let c = 0; c < NC; c++) { const s = 1 << c, pw = Math.ceil(W / s), ph = Math.ceil(H / s), n = 4 * Math.pow(4, c); dims.push([pw, ph, n]); const a = new Float32Array(pw * ph * n * 4); const start = c === 0 ? 0 : (I0 * (Math.pow(4, c) - 1)) / 3; const len = I0 * Math.pow(4, c) + (c === 0 ? 0 : Math.SQRT2 * s * 2); const o = [0, 0, 0, 0];
    for (let py = 0; py < ph; py++) for (let px = 0; px < pw; px++) for (let d = 0; d < n; d++) { const th = ((d + 0.5) / n) * Math.PI * 2; march((px + 0.5) * s, (py + 0.5) * s, Math.cos(th), Math.sin(th), start, len, o); a.set(o, ((py * pw + px) * n + d) * 4); } cas.push(a); }
  const finals: Float32Array[] = [];
  for (let used = 1; used <= NC; used++) { const m = cas.map((x) => x.slice());
    for (let c = used - 2; c >= 0; c--) { const [pw, ph, n] = dims[c], [qw, qh, qn] = dims[c + 1]; const s = 1 << c, S2 = s * 2; const up = m[c + 1];
      for (let py = 0; py < ph; py++) for (let px = 0; px < pw; px++) { const fx = ((px + 0.5) * s) / S2 - 0.5, fy = ((py + 0.5) * s) / S2 - 0.5; const x0 = clamp(Math.floor(fx), 0, qw - 1), y0 = clamp(Math.floor(fy), 0, qh - 1), x1 = Math.min(qw - 1, x0 + 1), y1 = Math.min(qh - 1, y0 + 1); const ux = clamp(fx - x0), uy = clamp(fy - y0);
        for (let d = 0; d < n; d++) { const bi = ((py * pw + px) * n + d) * 4; if (m[c][bi + 3] === 0) continue; for (let ch = 0; ch < 3; ch++) { let acc = 0; for (let k = 0; k < 4; k++) { const dd = d * 4 + k; const g = (X: number, Y: number) => up[((Y * qw + X) * qn + dd) * 4 + ch]; acc += mix(mix(g(x0, y0), g(x1, y0), ux), mix(g(x0, y1), g(x1, y1), ux), uy); } m[c][bi + ch] += acc / 4; } } } }
    const f = new Float32Array(W * H * 3); const n0 = dims[0][2]; for (let i = 0; i < W * H; i++) { if (occ[i]) { f[i * 3] = col[i * 3]; f[i * 3 + 1] = col[i * 3 + 1]; f[i * 3 + 2] = col[i * 3 + 2]; continue; } for (let d = 0; d < n0; d++) for (let ch = 0; ch < 3; ch++) f[i * 3 + ch] += m[0][(i * n0 + d) * 4 + ch] / n0; } finals.push(f); }
  return { occ, col, sdf, finals };
}
export default define<Sc>({ domain: "lighting", seed: 1, params: { width: W, height: H, cascades: NC, baseRays: 4, baseInterval: I0 }, illustrative: false, animated: true, seconds: 10, stillAt: 0.95,
  alt: "A dark 2D room with three glowing coloured discs and several black wall segments. At first only a thin halo of light surrounds each disc; as more cascades are merged in, the light spreads across the whole room, walls cast long soft-edged shadows, and the colours of the three lights blend where they overlap.",
  setup() { return build(); },
  draw(g, S) { backdrop(g, "lighting", false); const k = Math.min(NC - 1, Math.floor(g.t * NC * 1.1)); const F = S.finals[k];
    pixels(g, 32, 40, 576, 324 * 0.84, (u, v, out) => { const x = Math.min(W - 1, Math.floor(u * W)), y = Math.min(H - 1, Math.floor(v * H)); const i = (y * W + x) * 3; for (let c = 0; c < 3; c++) out[c] = 1 - Math.exp(-F[i + c] * 1.6); if (S.occ[y * W + x] && S.col[i] + S.col[i + 1] + S.col[i + 2] === 0) { out[0] = 0.02; out[1] = 0.02; out[2] = 0.03; } }, 0.5);
    tag(g, "cascades merged: " + (k + 1) + " of " + NC + " (light reaches " + Math.round((I0 * (Math.pow(4, k + 1) - 1)) / 3) + " px)", 18, 22, { maxW: 400 }); tag(g, "128x72, real distance-field march", 622, 22, { align: "right", size: 10, maxW: 220 }); } });
