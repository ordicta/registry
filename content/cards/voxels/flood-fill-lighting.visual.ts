import { define, backdrop, tag, vignette, dot, noise2 } from "../../../packages/visuals/src/kit.ts";
// Flood-fill block lighting run for real with the same port of Craft's light_fill as the demo, on an 80 x 45 side-on
// slice of a block world: a noise cave under a grassy surface. Five lamps (level 15, and two at 12) are filled from
// zero; each step out loses one level, solid blocks stop it. Air cells are drawn with their light level as a warm
// glow; the faces of solid blocks take the brightest light of the air next to them, as block faces do in Craft.
const W = 80, H = 45;
function fill(op: Uint8Array, L: Uint8Array, x: number, y: number, w: number, force: boolean): void { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; if (L[i] >= w) return; if (!force && op[i]) return; L[i] = w--;
  fill(op, L, x - 1, y, w, false); fill(op, L, x + 1, y, w, false); fill(op, L, x, y - 1, w, false); fill(op, L, x, y + 1, w, false); }
interface S { op: Uint8Array; L: Uint8Array; lamps: [number, number, number][]; lit: number; surf: Int16Array }
export default define<S>({ domain: "voxels", seed: 5, params: { grid: "80x45", lamps: 5, max_level: 15 }, illustrative: true, animated: false,
  alt: "A side-on slice through a blocky underground cave beneath a strip of grass. Five glowing lamps sit inside the cave; around each, the air glows warm yellow and fades step by step into darkness in a diamond-like pattern, bending round rock corners into side passages but stopping at solid rock. Rock faces next to lit air catch the light, and passages far from any lamp stay black. Labels give the grid size and how many cells are lit.",
  setup: () => { const n = noise2(5), n2 = noise2(9); const op = new Uint8Array(W * H); const surf = new Int16Array(W);
    for (let x = 0; x < W; x++) { surf[x] = Math.round(6 + 2.5 * n(x * 0.05, 0.5)); for (let y = 0; y < H; y++) { const cave = n(x * 0.07, y * 0.11) + 0.5 * n2(x * 0.15, y * 0.2); const solid = y < surf[x] ? 0 : y >= H - 2 ? 1 : y < surf[x] + 3 ? 1 : cave < 0.05 ? 1 : 0; op[y * W + x] = solid; } }
    const lamps: [number, number, number][] = []; const want: [number, number, number][] = [[12, 20, 15], [30, 30, 12], [46, 18, 15], [60, 34, 12], [70, 22, 15]];
    for (const [x, y, v] of want) { let best: [number, number] | null = null, bd = 1e9; for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) { if (op[yy * W + xx] || yy < surf[xx] + 3) continue; const d = (xx - x) ** 2 + (yy - y) ** 2; if (d < bd) { bd = d; best = [xx, yy]; } } if (best) lamps.push([best[0], best[1], v]); }
    const L = new Uint8Array(W * H); for (const [x, y, v] of lamps) fill(op, L, x, y, v, true); let lit = 0; for (let i = 0; i < W * H; i++) if (!op[i] && L[i] > 0 && Math.floor(i / W) >= surf[i % W]) lit++;
    return { op, L, lamps, lit, surf }; },
  draw(g, s) { backdrop(g, "voxels", false); const { ctx } = g; const cs = 8;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, X = x * cs, Y = y * cs;
      if (y < s.surf[x]) { ctx.fillStyle = "rgb(10,16,32)"; ctx.fillRect(X, Y, cs, cs); continue; }
      if (s.op[i]) { let m = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && !s.op[yy * W + xx]) m = Math.max(m, s.L[yy * W + xx]); }
        const b = Math.pow(m / 15, 1.5), grass = y === s.surf[x]; const base = grass ? [40, 90, 40] : [34, 38, 52]; ctx.fillStyle = "rgb(" + Math.round(base[0] + 200 * b) + "," + Math.round(base[1] + 150 * b) + "," + Math.round(base[2] + 60 * b) + ")"; ctx.fillRect(X, Y, cs, cs); ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 1; ctx.strokeRect(X + 0.5, Y + 0.5, cs - 1, cs - 1); }
      else { const b = Math.pow(s.L[i] / 15, 1.8); ctx.fillStyle = "rgb(" + Math.round(6 + 249 * b) + "," + Math.round(8 + 190 * b) + "," + Math.round(14 + 80 * b) + ")"; ctx.fillRect(X, Y, cs, cs); } }
    for (const [x, y, v] of s.lamps) dot(ctx, x * cs + cs / 2, y * cs + cs / 2, v === 15 ? 4 : 3.2, "#fff6c8", 14);
    vignette(g, 0.3); tag(g, "block light: one level lost per step, stopped by rock", 16, 22, { maxW: 400 }); tag(g, s.lit + " lit air cells from " + s.lamps.length + " lamps on an " + W + " x " + H + " slice", 624, 342, { align: "right", size: 10, maxW: 380 }); } });
