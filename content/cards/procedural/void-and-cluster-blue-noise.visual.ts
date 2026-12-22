import { define, tag, pal, pixels, clamp, vignette, rng, lerpc, smooth, W, H, type RGB } from "../../../packages/visuals/src/kit.ts";
// Void-and-cluster, run for real on a 64 x 64 wrapping tile, then used as a 1-bit dither threshold. The same shaded ball is
// thresholded three times: white noise, an 8 x 8 Bayer matrix and the generated tile. Under each is the tile's measured spectrum.
const N = 64, SIGMA = 1.5, SEED_FRACTION = 0.1, CELL = 2, PW = W / 3;
function voidAndCluster(rand: () => number) {
  const M = N * N, rad = 7, order = Array.from({ length: M }, (_, i) => i); for (let i = M - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const on = new Uint8Array(M), e = new Float64Array(M), rank = new Uint32Array(M), k: [number, number, number][] = [];
  for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) k.push([x, y, Math.exp(-(x * x + y * y) / (2 * SIGMA * SIGMA))]);
  const splat = (i: number, s: number) => { const x = i % N, y = (i / N) | 0; for (const [a, b, w] of k) e[((y + b + N) % N) * N + ((x + a + N) % N)] += s * w; };
  const set = (i: number, v: 0 | 1) => { on[i] = v; splat(i, v ? 1 : -1); };
  const pick = (want: 0 | 1) => { let best = -1, val = 0; for (let i = 0; i < M; i++) if (on[i] === want && (best < 0 || (want ? e[i] > val : e[i] < val))) { best = i; val = e[i]; } return best; };
  const first = Math.floor(M * SEED_FRACTION); for (let i = 0; i < first; i++) set(order[i], 1);
  for (let n = 0; n < M; n++) { const c = pick(1); set(c, 0); const v = pick(0); set(v, 1); if (c === v) break; }
  const on0 = on.slice(), e0 = e.slice(); for (let r = first - 1; r >= 0; r--) { const c = pick(1); set(c, 0); rank[c] = r; }
  on.set(on0); e.set(e0); let r = first; for (; r < M / 2; r++) { const v = pick(0); set(v, 1); rank[v] = r; }
  e.fill(0); for (let i = 0; i < M; i++) { on[i] ^= 1; if (on[i]) splat(i, 1); }
  for (; r < M; r++) { const c = pick(1); set(c, 0); rank[c] = r; }
  return Float32Array.from(rank, (v) => (v + 0.5) / M);
}
function spectrum(t: Float32Array) { const re = new Float64Array(N * N), im = new Float64Array(N * N), out = new Float32Array(N * N), C = Array.from({ length: N }, (_, i) => Math.cos((2 * Math.PI * i) / N)), S = Array.from({ length: N }, (_, i) => Math.sin((2 * Math.PI * i) / N));
  for (let y = 0; y < N; y++) for (let u = 0; u < N; u++) for (let x = 0; x < N; x++) { const f = t[y * N + x] - 0.5, a = (u * x) % N; re[y * N + u] += f * C[a]; im[y * N + u] -= f * S[a]; }
  for (let u = 0; u < N; u++) for (let v = 0; v < N; v++) { let a = 0, b = 0; for (let y = 0; y < N; y++) { const q = (v * y) % N, p = y * N + u; a += re[p] * C[q] + im[p] * S[q]; b += im[p] * C[q] - re[p] * S[q]; } out[((v + N / 2) % N) * N + ((u + N / 2) % N)] = Math.hypot(a, b) / (N * Math.sqrt(1 / 12)); } return out; }
type S = { tiles: Float32Array[]; spec: Float32Array[] };
export default define<S>({ domain: "procedural", seed: 7, params: { tile: N, sigma: SIGMA, seedFraction: SEED_FRACTION }, illustrative: true, animated: true, seconds: 10, stillAt: 0.12,
  alt: "Three panels show the same lit ball on a table drawn with only two colours, dark violet and pale lilac, using a different threshold tile in each. With white noise the shading is blotchy and gritty. With an 8 by 8 Bayer matrix it is clean but covered in a cross-hatch grid. With the void-and-cluster tile the dots are evenly spread with no grid. Below each ball is the spectrum of its tile: an even speckle, a few isolated bright points, and a speckle with a round dark hole in the middle.",
  setup(rand) { const w = rng(8), white = Float32Array.from({ length: N * N }, () => w()), bayer = Float32Array.from({ length: N * N }, (_, i) => { const x = i % N, y = (i / N) | 0; let v = 0; for (let b = 0; b < 3; b++) v = v * 4 + (((x >> b) & 1) ^ ((y >> b) & 1)) * 2 + ((y >> b) & 1); return (v + 0.5) / 64; });
    const tiles = [white, bayer, voidAndCluster(rand)]; return { tiles, spec: tiles.map(spectrum) }; },
  draw(g, s) { const p = pal("procedural"), { ctx } = g, a = g.t * Math.PI * 2; const L = [Math.cos(a) * 0.62, 0.66, 0.5 + 0.2 * Math.sin(a)], ll = Math.hypot(L[0], L[1], L[2]); L[0] /= ll; L[1] /= ll; L[2] /= ll;
    const cx = PW / 2, cy = 128, R = 74, floorY = cy + R * 0.62, dark: RGB = [0.075, 0.05, 0.15], light: RGB = [0.9, 0.86, 1];
    // brightness of the scene at a panel position, 0..1
    const tone = (x: number, y: number) => { const dx = (x - cx) / R, dy = (cy - y) / R, r2 = dx * dx + dy * dy;
      if (r2 < 1) { const z = Math.sqrt(1 - r2), d = dx * L[0] + dy * L[1] + z * L[2], h = Math.max(0, 2 * d * z - L[2]); return clamp(0.05 + 0.72 * Math.max(0, d) + 0.5 * Math.pow(h, 40) + 0.13 * Math.max(0, -dy) * (1 - z)); }
      const back = 0.24 + 0.2 * smooth(0, floorY, y); if (y < floorY) return back;
      const f = (y - floorY) / (H - floorY), sx = (x - cx + L[0] * R * 1.1) / (R * 1.05), sy = (y - (cy + R * 0.98)) / (R * 0.27); return clamp((0.62 - 0.4 * f) * (0.12 + 0.88 * smooth(0.45, 1.5, Math.hypot(sx, sy)))); };
    const cw = Math.ceil(W / CELL), ch = H / CELL, bits = new Uint8Array(cw * ch);
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const x = (i + 0.5) * CELL, k = Math.min(2, Math.floor(x / PW)); bits[j * cw + i] = tone(x - k * PW, (j + 0.5) * CELL) > s.tiles[k][(j % N) * N + (i % N)] ? 1 : 0; }
    const ss = g.pw % cw === 0 ? 1 : 3, qx = 1 / g.pw, qy = 1 / g.ph;
    pixels(g, 0, 0, W, H, (u, v, o) => { let n = 0; for (let b = 0; b < ss; b++) for (let c = 0; c < ss; c++) n += bits[Math.floor((v + ((b + 0.5) / ss - 0.5) * qy) * ch) * cw + Math.floor((u + ((c + 0.5) / ss - 0.5) * qx) * cw)]; const c = lerpc(dark, light, n / (ss * ss)); o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; });
    const names = ["white noise", "8 x 8 Bayer matrix", "void-and-cluster"], q = 92;
    for (let k = 0; k < 3; k++) { const x = k * PW + (PW - q) / 2, y = H - q - 14; ctx.fillStyle = "#07050f"; ctx.fillRect(x - 5, y - 5, q + 10, q + 10);
      const sp = s.spec[k]; pixels(g, x, y, q, q, (u, v, o) => { const m = clamp(sp[Math.floor(v * N) * N + Math.floor(u * N)] * 0.42), c = lerpc([0.03, 0.02, 0.07], k === 2 ? p.B : p.A, m); o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; });
      ctx.strokeStyle = k === 2 ? p.b : p.a; ctx.lineWidth = 1; ctx.strokeRect(x - 5, y - 5, q + 10, q + 10); }
    vignette(g, 0.25); ctx.fillStyle = "#07050f"; ctx.fillRect(PW - 1.5, 0, 3, H); ctx.fillRect(PW * 2 - 1.5, 0, 3, H);
    for (let k = 0; k < 3; k++) { tag(g, names[k], (k + 0.5) * PW, 20, { align: "center", bg: "rgba(6,4,14,0.92)", color: k === 2 ? p.b : undefined, size: 12 }); tag(g, "spectrum", (k + 0.5) * PW, H - 118, { align: "center", bg: "rgba(6,4,14,0.92)", size: 9 }); } } });
