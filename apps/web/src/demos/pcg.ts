import { run, C, text, btn, type Demo } from "./kit.ts";
// PCG32 (XSH-RR), as in imneme/pcg-c-basic pcg_basic.c (Apache-2.0): state = old * 6364136223846793005 + inc (mod 2^64);
// output = rotr32(((old >> 18) ^ old) >> 27, old >> 59). Seeding: inc = (seq << 1) | 1, state = 0, step, state += seed,
// step. The comparison LCG uses the same multiplier with an arbitrary odd increment (109). BigInt keeps the 64-bit maths exact. Seed 42, stream 54 reproduces the first outputs of pcg32-demo.
const M = (1n << 64n) - 1n, MUL = 6364136223846793005n;
export interface Pcg { state: bigint; inc: bigint }
export function next(r: Pcg): number {
  const old = r.state; r.state = (old * MUL + r.inc) & M;
  const xs = Number((((old >> 18n) ^ old) >> 27n) & 0xffffffffn) >>> 0, rot = Number(old >> 59n);
  return ((xs >>> rot) | (xs << ((32 - rot) & 31))) >>> 0;
}
export function seed(initstate: bigint, initseq: bigint): Pcg { const r = { state: 0n, inc: ((initseq << 1n) | 1n) & M }; next(r); r.state = (r.state + initstate) & M; next(r); return r; }
export function bounded(r: Pcg, bound: number) { const threshold = (0x100000000 - bound) % bound; for (;;) { const x = next(r); if (x >= threshold) return x % bound; } }
const hex = (n: number) => "0x" + n.toString(16).padStart(8, "0");
export default (el: HTMLElement, animated: boolean) => {
  const F = 600; let s = 42n; const N = 3000;
  // precompute: PCG pairs, and the low byte of a bare LCG (same multiplier) for comparison
  let pts: [number, number][] = [], lcg: [number, number][] = [], outs: { old: bigint; xs: number; rot: number; out: number }[] = [];
  const build = () => { const r = seed(s, 54n); pts = []; outs = []; let prev = next(r);
    for (let i = 0; i < N; i++) { const old = r.state; const o = next(r); if (i < F) outs.push({ old, xs: Number((((old >> 18n) ^ old) >> 27n) & 0xffffffffn) >>> 0, rot: Number(old >> 59n), out: o }); pts.push([prev / 4294967296, o / 4294967296]); prev = o; }
    let st = s; lcg = []; let p = 0; for (let i = 0; i < N; i++) { st = (st * MUL + 109n) & M; const lo = Number(st & 0xffn); if (i) lcg.push([p / 256, lo / 256]); p = lo; } };
  build();
  const d: Demo = { frames: F, fps: 30, aspect: 0.86, caption: "PCG32 step by step. Each output scrambles the old 64-bit state with a shift, an xor and a rotation chosen by its top 5 bits. Right: pairs of successive outputs fill the square evenly, while the low 8 bits of a bare LCG fall on a few lines", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const o = outs[k];
      text(ctx, "seed " + s + ", stream 54   draw #" + (k + 1), 10, 18, c.ink, 12);
      const bits = (v: bigint | number, n: number, y: number, label: string, hiTop = 0) => { const bw = (w - 20) / 64; text(ctx, label, 10, y - 3, c.mut, 10); for (let i = 0; i < n; i++) { const b = Number((BigInt(v) >> BigInt(n - 1 - i)) & 1n); ctx.fillStyle = i < hiTop ? (b ? c.a2 : c.a2 + "44") : b ? c.a1 : c.line; ctx.fillRect(10 + (64 - n + i) * bw, y, Math.max(1, bw - 1), 8); } };
      bits(o.old, 64, 36, "old state (top 5 bits pick the rotation)", 5);
      bits(o.xs, 32, 62, "((old >> 18) ^ old) >> 27   kept 32 bits");
      bits(o.out, 32, 88, "rotate right by " + o.rot + "  = output " + hex(o.out));
      const top = 108, sz = Math.min((w - 30) / 2, h - top - 30); const plot = (p: [number, number][], x0: number, col: string, label: string) => { ctx.strokeStyle = c.line; ctx.strokeRect(x0, top, sz, sz); ctx.fillStyle = col; const n = Math.floor(((k + 1) / F) * p.length), ds = col === c.a2 ? 2.6 : 1.4; for (let i = 0; i < n; i++) ctx.fillRect(x0 + p[i][0] * sz, top + (1 - p[i][1]) * sz, ds, ds); text(ctx, label, x0, top + sz + 14, c.mut, 10); };
      plot(lcg, 10, c.a2, "bare LCG, low 8 bits: lines"); plot(pts, 20 + sz, c.a1, "PCG32 output pairs: even");
    }, extra(bar, refresh) { btn(bar, "New seed", () => { s = s === 42n ? 2026n : s === 2026n ? 7n : 42n; build(); refresh(); }); } };
  return run(el, d, animated);
};
