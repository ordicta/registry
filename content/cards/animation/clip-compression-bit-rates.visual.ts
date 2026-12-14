import { define, backdrop, tag, pal, dot, glowLine, rrect, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Clip compression, run for real: a three-bone arm is animated for 240 samples. The clip is cut into segments with the split
// rule (ideal 32, max 40, short last segment dealt out to the others), each bone's angle is rescaled to 0..1 inside its own
// segment range, and every bone's bit count is lowered from 16 while the tip error stays under a limit. Bone order is root first.
const N = 240, IDEAL = 32, MAXS = 40, LEN = [1, 0.8, 0.6], LIMIT = 0.012;
function split(n: number) { const est = Math.ceil(n / IDEAL), cap = est * IDEAL; const seg = new Array(est).fill(IDEAL); const last = est - 1; seg[last] = IDEAL - (cap - n);
  if (last * (MAXS - IDEAL) >= seg[last]) { let i = 0; while (seg[last] > 0) { seg[i % last]++; seg[last]--; i++; } seg.pop(); } return seg; }
function angles(i: number) { const t = i / 30; return [0.9 * Math.sin(t * 0.9) + 0.25 * Math.sin(t * 3.1), 1.1 * Math.sin(t * 1.7 + 1) * (0.4 + 0.6 * Math.sin(t * 0.35) ** 2), 1.3 * Math.sin(t * 2.6 + 2) + 0.4 * Math.sin(t * 7.1)]; }
function tip(a: number[]) { let x = 0, y = 0, c = 0; for (let b = 0; b < 3; b++) { c += a[b]; x += Math.cos(c) * LEN[b]; y += Math.sin(c) * LEN[b]; } return [x, y]; }
function pts(a: number[]) { let x = 0, y = 0, c = 0; const o = [[0, 0]]; for (let b = 0; b < 3; b++) { c += a[b]; x += Math.cos(c) * LEN[b]; y += Math.sin(c) * LEN[b]; o.push([x, y]); } return o; }
const quant = (v: number, mn: number, ex: number, bits: number) => { if (ex < 1e-9) return mn; const n = Math.min(1, (v - mn) / ex); const q = Math.round(n * (2 ** bits - 1)) / (2 ** bits - 1); return mn + q * ex; };
export default define<any>({ domain: "animation", seed: 3, params: { samples: N, idealSegment: IDEAL, maxSegment: MAXS, limit: LIMIT, startBits: 16 }, illustrative: true, animated: true, seconds: 8, stillAt: 0.45,
  alt: "A three-bone arm swings through a recorded clip. The raw pose is drawn in white and the compressed pose in colour, with the tip's raw and compressed paths overlaid so they are almost indistinguishable. On the right a small chart shows, for each of seven segments, the bit count chosen for each of the three bones, with the size saved against storing three full floats per sample.",
  setup() { const seg = split(N); const raw: number[][] = Array.from({ length: N }, (_, i) => angles(i)); const lossy: number[][] = raw.map((r) => r.slice()); const bits: number[][] = []; let start = 0, total = 0;
    for (const len of seg) { const idx = Array.from({ length: len }, (_, k) => start + k); const rg = [0, 1, 2].map((b) => { const v = idx.map((i) => raw[i][b]); const mn = Math.min(...v), mx = Math.max(...v); return { mn, ex: mx - mn }; }); const bb = [16, 16, 16];
      const err = () => { let m = 0; for (const i of idx) { const a = [0, 1, 2].map((b) => quant(raw[i][b], rg[b].mn, rg[b].ex, bb[b])); const t0 = tip(raw[i]), t1 = tip(a); m = Math.max(m, Math.hypot(t0[0] - t1[0], t0[1] - t1[1])); } return m; };
      for (let b = 0; b < 3; b++) { while (bb[b] > 2) { bb[b]--; if (err() > LIMIT) { bb[b]++; break; } } }
      for (const i of idx) for (let b = 0; b < 3; b++) lossy[i][b] = quant(raw[i][b], rg[b].mn, rg[b].ex, bb[b]);
      bits.push(bb.slice()); total += bb.reduce((s, x) => s + x * len, 0) + 3 * 64; start += len; }
    const rawBits = N * 3 * 32; return { seg, raw, lossy, bits, total, rawBits }; },
  draw(g, S) { backdrop(g, "animation"); const { ctx } = g; const p = pal("animation"); const ph = clamp(g.t, 0, 0.999); const cur = Math.floor(ph * N); const cx = 160, cy = 190, sc = 62;
    const T = (q: number[]): [number, number] => [cx + q[0] * sc, cy - q[1] * sc];
    glowLine(ctx, S.raw.map((a: number[]) => T(tip(a))), "rgba(255,255,255,0.28)", 1, 0); glowLine(ctx, S.lossy.slice(0, cur + 1).map((a: number[]) => T(tip(a))), p.glow, 1.6, 6);
    const pr = pts(S.raw[cur]).map(T), pl = pts(S.lossy[cur]).map(T); glowLine(ctx, pr, "rgba(255,255,255,0.8)", 5, 0); glowLine(ctx, pl, p.a, 2.5, 8); for (const q of pl) dot(ctx, q[0], q[1], 3.5, p.glow);
    const bx = 335, by = 70, bw = 280, bh = 190; ctx.fillStyle = "rgba(6,9,14,0.55)"; rrect(ctx, bx, by, bw, bh, 8); ctx.fill(); const n = S.seg.length; const cw = (bw - 20) / n; const cols = [p.a, p.b, p.glow];
    S.bits.forEach((bb: number[], i: number) => { for (let b = 0; b < 3; b++) { const h = (bb[b] / 16) * (bh - 40); ctx.fillStyle = cols[b]; ctx.globalAlpha = 0.85; ctx.fillRect(bx + 10 + i * cw + b * (cw / 3.4), by + bh - 18 - h, cw / 3.8, h); ctx.globalAlpha = 1; } });
    let acc = 0, seg = 0; for (let i = 0; i < n; i++) { if (cur >= acc && cur < acc + S.seg[i]) seg = i; acc += S.seg[i]; } ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 1.5; ctx.strokeRect(bx + 8 + seg * cw, by + 6, cw, bh - 22);
    tag(g, "bits per bone, 7 segments (34-35 samples)", bx + bw / 2, by + bh + 14, { size: 9.5, align: "center", maxW: 280 }); tag(g, "raw pose white, compressed pose coloured", 20, 24, { maxW: 300 });
    tag(g, "size " + Math.round((S.total / S.rawBits) * 100) + "% of 3 floats per sample", bx + bw / 2, 46, { size: 10, align: "center", maxW: 280 }); tag(g, "tip error limit " + LIMIT + " arm lengths", 20, 335, { size: 9.5, maxW: 300 }); } });
