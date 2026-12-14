import { define, backdrop, tag, pal, dot, glowLine, rrect, pixels, noise2, fbm, clamp, mix, rng } from "../../../packages/visuals/src/kit.ts";
// Rule-based autotiling, run for real on a 40 x 20 IntGrid from seeded noise (1 = ground, 2 = water). Rules run in
// order on the grid: (1) ground with empty above -> grass cap (break on match), (2) ground with empty to the left ->
// left edge, flipX also matches right edges, (3) any other ground -> dirt fill, (4) water -> water, (5) empty above
// ground, chance 0.35 from a seeded coordinate hash -> flower. The loop adds one rule at a time.
const GW = 40, GH = 20;
type Tile = { k: string; flip?: boolean };
export default define<{ grid: Uint8Array; layers: (Tile | null)[][] }>({ domain: "procedural", seed: 12, params: { grid: GW + " x " + GH, rules: 5, chance: 0.35, hash: "seed + coords" }, illustrative: false, animated: true, seconds: 12, stillAt: 0.97,
  alt: "A side-on tile map. It starts as a plain grid of numbered cells, 1 for ground and 2 for water. One rule at a time, the cells turn into tiles: grass caps appear on every ground cell with air above, edge tiles on the sides of each ledge, dirt fills the insides, water turns blue, and finally small flowers sprout on some of the grass, the same ones every rebuild.",
  setup(rand) { const n = noise2(12); const grid = new Uint8Array(GW * GH); const h: number[] = []; for (let x = 0; x < GW; x++) h.push(Math.round(11 + n(x * 0.13, 0.5) * 6)); for (let x = 0; x < GW; x++) for (let y = 0; y < GH; y++) grid[y * GW + x] = y >= h[x] ? 1 : y >= 14 ? 2 : 0;
    for (let x = 6; x < 13; x++) grid[7 * GW + x] = 1; for (let x = 26; x < 31; x++) grid[5 * GW + x] = 1;
    const at = (x: number, y: number) => x < 0 || x >= GW ? 1 : y < 0 ? 0 : y >= GH ? 1 : grid[y * GW + x];
    const hash = (x: number, y: number, r: number) => { let s = (x * 374761393 + y * 668265263 + r * 2147483647 + 12) | 0; s = Math.imul(s ^ (s >>> 13), 1274126177); return ((s ^ (s >>> 16)) >>> 0) / 4294967296; };
    const lock = new Uint8Array(GW * GH); const layers: (Tile | null)[][] = []; const add = (f: (x: number, y: number) => Tile | null, brk = false) => { const L: (Tile | null)[] = new Array(GW * GH).fill(null); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x; if (lock[i]) continue; const t = f(x, y); if (t) { L[i] = t; if (brk) lock[i] = 1; } } layers.push(L); };
    add((x, y) => at(x, y) === 1 && at(x, y - 1) === 0 ? { k: "grass" } : null, true);
    add((x, y) => at(x, y) === 1 && at(x - 1, y) === 0 ? { k: "edge" } : at(x, y) === 1 && at(x + 1, y) === 0 ? { k: "edge", flip: true } : null, true);
    add((x, y) => at(x, y) === 1 ? { k: "dirt" } : null);
    add((x, y) => at(x, y) === 2 ? { k: at(x, y - 1) === 0 ? "waterTop" : "water" } : null);
    add((x, y) => at(x, y) === 0 && at(x, y + 1) === 1 && hash(x, y, 5) < 0.35 ? { k: "flower" } : null);
    return { grid, layers }; },
  draw(g, S) { backdrop(g, "procedural", false); const { ctx } = g; const cs = 14.5, x0 = (640 - GW * cs) / 2, y0 = 42; const nRules = Math.min(5, Math.floor(g.t * 6.2)); const names = ["IntGrid only", "rule 1: grass cap, break on match", "rule 2: side edges, flipX", "rule 3: dirt fill", "rule 4: water", "rule 5: flowers, chance 0.35"];
    ctx.fillStyle = "#9fd3ff22"; ctx.fillRect(x0, y0, GW * cs, GH * cs);
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x, X = x0 + x * cs, Y = y0 + y * cs; let drawn = false;
      for (let r = 0; r < nRules; r++) { const t = S.layers[r][i]; if (!t) continue; drawn = true; const k = t.k;
        if (k === "dirt") { ctx.fillStyle = "#7a5236"; ctx.fillRect(X, Y, cs, cs); ctx.fillStyle = "#8d6142"; ctx.fillRect(X + 3, Y + 4, 3, 2); ctx.fillRect(X + 9, Y + 9, 2, 2); }
        if (k === "grass") { ctx.fillStyle = "#7a5236"; ctx.fillRect(X, Y, cs, cs); ctx.fillStyle = "#4fbf4a"; ctx.fillRect(X, Y, cs, 5); ctx.fillStyle = "#78e06a"; ctx.fillRect(X, Y, cs, 2); }
        if (k === "edge") { ctx.fillStyle = "#7a5236"; ctx.fillRect(X, Y, cs, cs); ctx.fillStyle = "#5b3b26"; ctx.fillRect(t.flip ? X + cs - 3 : X, Y, 3, cs); }
        if (k === "water" || k === "waterTop") { ctx.fillStyle = "#2f7fd8"; ctx.fillRect(X, Y, cs, cs); if (k === "waterTop") { ctx.fillStyle = "#9ad0ff"; ctx.fillRect(X, Y + 2 + Math.sin(g.t * 12 + x) * 1, cs, 2); } }
        if (k === "flower") { ctx.fillStyle = "#3fa040"; ctx.fillRect(X + cs / 2 - 0.5, Y + 6, 1.5, cs - 6); dot(ctx, X + cs / 2, Y + 6, 2.6, ["#ff6fa8", "#facc15", "#ffffff"][(x * 7 + y) % 3]); }
        if (r <= 1 && k !== "flower") break; }
      if (!drawn && S.grid[i] && nRules < 5) { ctx.fillStyle = "#ffffff55"; ctx.font = "8px ui-monospace, monospace"; ctx.fillText(String(S.grid[i]), X + 4, Y + 10); } }
    tag(g, names[nRules], x0, 24, { maxW: 300 }); tag(g, "later rules skip cells locked by break-on-match", x0 + GW * cs, 24, { align: "right", size: 10, maxW: 280 }); tag(g, "40 x 20 IntGrid, seed 12; tile choice from a hash of seed and cell, so rebuilds match", 320, y0 + GH * cs + 13, { align: "center", size: 10, maxW: 600 }); } });
