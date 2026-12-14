import { define, backdrop, tag, pal, css, glowLine, W, H } from "../../../packages/visuals/src/kit.ts";
// Morton codes: a 16 x 16 grid visited in increasing Morton order (x and y bits interleaved with the magic-bits spread); cells coloured by code so 2x2, 4x4 and 8x8 blocks show as contiguous ranges; a row-major grid alongside for comparison.
const spread = (v: number) => { let x = v & 0xffff; x = (x | (x << 8)) & 0x00ff00ff; x = (x | (x << 4)) & 0x0f0f0f0f; x = (x | (x << 2)) & 0x33333333; x = (x | (x << 1)) & 0x55555555; return x; };
export default define({ domain: "voxels", seed: 1, params: { grid: "16x16", bitsPerAxis: 4 }, illustrative: false, animated: true, seconds: 8, stillAt: 1,
  alt: "Two 16 by 16 grids. On the right cells are coloured and connected in Morton order, tracing a nested Z-shaped path where every 2 by 2, 4 by 4 and 8 by 8 block forms one unbroken colour range; on the left the same cells in row-major order form long horizontal stripes, so vertical neighbours are far apart in memory.",
  setup() { const n = 16, pos: [number, number][] = new Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) pos[spread(x) | (spread(y) << 1)] = [x, y]; return { n, pos }; },
  draw(g, s) { backdrop(g, "voxels"); const { ctx } = g; const p = pal("voxels"); const n = s.n, cs = 17, oyy = 48, lx = 26, rx = 342; const shown = g.still ? n * n : Math.max(1, Math.floor(Math.min(1, g.t / 0.85) * n * n));
    const col = (m: number) => { const t = m / (n * n); return "hsl(" + Math.round(200 + 140 * t) + ",70%," + Math.round(38 + 22 * t) + "%)"; };
    for (let m = 0; m < shown; m++) { const x = m % n, y = Math.floor(m / n); ctx.fillStyle = col(m); ctx.fillRect(lx + x * cs, oyy + y * cs, cs - 1, cs - 1); }
    for (let m = 0; m < shown; m++) { const [x, y] = s.pos[m]; ctx.fillStyle = col(m); ctx.fillRect(rx + x * cs, oyy + y * cs, cs - 1, cs - 1); }
    glowLine(ctx, s.pos.slice(0, shown).map(([x, y]: [number, number]) => [rx + x * cs + cs / 2, oyy + y * cs + cs / 2] as [number, number]), p.glow, 1.4, 4);
    ctx.strokeStyle = css(p.GL, 0.5); ctx.lineWidth = 2; for (let b = 0; b < 4; b++) ctx.strokeRect(rx + (b % 2) * 8 * cs, oyy + Math.floor(b / 2) * 8 * cs, 8 * cs, 8 * cs);
    tag(g, "row-major order", lx + 136, H - 22, { align: "center" }); tag(g, "Morton (Z) order: blocks stay together", rx + 136, H - 22, { align: "center" }); tag(g, "colour = position in memory", 10, 20); void W; } });
