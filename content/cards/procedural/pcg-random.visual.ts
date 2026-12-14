import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// PCG32 run for real (imneme/pcg-c-basic: 64-bit LCG step, XSH-RR output, seeded with 42 / 54), next to the bare LCG
// it is built on. Left: the low 8 bits of successive LCG states plotted as (x, y) pairs - only a handful of lines are
// ever hit. Middle: successive PCG32 outputs as pairs - an even cloud. Right: 60,000 unbiased dice rolls from
// pcg32_boundedrand-style rejection, all six bars level.
interface S { lcg: [number, number][]; pcg: [number, number][]; dice: number[] }
const M = (1n << 64n) - 1n, MUL = 6364136223846793005n;
export default define<S>({ domain: "procedural", seed: 42, params: { initstate: 42, initseq: 54, pairs: 4000, rolls: 60000 }, illustrative: false, animated: false,
  alt: "Three panels on a dark background. Left, an orange scatter of pairs of low 8-bit values from a bare 64-bit linear congruential generator: the dots fall on a few diagonal lines with large empty gaps. Middle, a blue scatter of 4,000 pairs of successive PCG32 outputs that fills its square evenly with no visible pattern. Right, a bar chart of 60,000 dice rolls from PCG32 with rejection sampling, six bars of almost equal height.",
  setup: () => { let st = 0n; const inc = (54n << 1n) | 1n; const step = () => { const old = st; st = (old * MUL + inc) & M; const xs = Number((((old >> 18n) ^ old) >> 27n) & 0xffffffffn) >>> 0, rot = Number(old >> 59n); return ((xs >>> rot) | (xs << ((32 - rot) & 31))) >>> 0; };
    step(); st = (st + 42n) & M; step();
    const pcg: [number, number][] = []; let prev = step(); for (let i = 0; i < 4000; i++) { const o = step(); pcg.push([prev / 2 ** 32, o / 2 ** 32]); prev = o; }
    const dice = [0, 0, 0, 0, 0, 0], th = (0x100000000 - 6) % 6; for (let i = 0; i < 60000; i++) { let x = step(); while (x < th) x = step(); dice[x % 6]++; }
    let l = 42n; const lcg: [number, number][] = []; let p = -1; for (let i = 0; i < 4000; i++) { l = (l * MUL + inc) & M; const lo = Number(l & 0xffn); if (p >= 0) lcg.push([p / 256, lo / 256]); p = lo; }
    return { lcg, pcg, dice }; },
  draw(g, s) { backdrop(g, "procedural"); const { ctx } = g; const p = pal("procedural"); const sz = 176, y0 = 70;
    const box = (x: number) => { ctx.strokeStyle = "rgba(255,255,255,0.14)"; ctx.lineWidth = 1; ctx.strokeRect(x, y0, sz, sz); };
    box(24); ctx.fillStyle = "#ffb454"; for (const [a, b] of s.lcg) ctx.fillRect(24 + a * sz, y0 + (1 - b) * sz, 2.2, 2.2);
    box(232); ctx.fillStyle = p.a; for (const [a, b] of s.pcg) ctx.fillRect(232 + a * sz, y0 + (1 - b) * sz, 1.4, 1.4);
    const bx = 440, bw = 176, mx = Math.max(...s.dice); box(bx); s.dice.forEach((n, i) => { const hgt = (n / mx) * (sz - 20); ctx.fillStyle = p.glow; ctx.fillRect(bx + 10 + i * 27, y0 + sz - hgt, 20, hgt); ctx.fillStyle = "#c9d4e2"; ctx.font = "600 11px ui-sans-serif, system-ui"; ctx.textAlign = "center"; ctx.fillText(String(i + 1), bx + 20 + i * 27, y0 + sz + 14); ctx.textAlign = "left"; });
    vignette(g, 0.25); tag(g, "PCG32: an LCG step for the state, a shift-xor-rotate scramble for the output", 16, 24, { maxW: 600 });
    tag(g, "bare LCG low 8 bits", 24 + sz / 2, 268, { align: "center", size: 10, maxW: 190 }); tag(g, "PCG32 output pairs", 232 + sz / 2, 268, { align: "center", size: 10, maxW: 190 }); tag(g, "60,000 unbiased dice rolls", bx + bw / 2, 268, { align: "center", size: 10, maxW: 190 });
    tag(g, "seed 42, stream 54: first output 0xa15c02b7, as in pcg-c-basic's demo", 320, 330, { align: "center", size: 10, maxW: 560 }); } });
