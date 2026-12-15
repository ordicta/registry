import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Grid bag with polyomino items; a held L item rotates and is placed; invalid cells shown red.
type It = { cells: [number, number][]; c: string; name: string };
const base: Record<string, [number, number][]> = { staff: [[0, 0], [0, 1], [0, 2]], L: [[0, 0], [0, 1], [0, 2], [1, 2]], sq: [[0, 0], [1, 0], [0, 1], [1, 1]], T: [[0, 0], [1, 0], [2, 0], [1, 1]], dot: [[0, 0]] };
function rot(c: [number, number][], r: number) { let o = c; for (let i = 0; i < r % 4; i++) o = o.map(([x, y]) => [-y, x] as [number, number]); const mx = Math.min(...o.map(p => p[0])), my = Math.min(...o.map(p => p[1])); return o.map(([x, y]) => [x - mx, y - my] as [number, number]); }
const placed: { k: string; x: number; y: number; r: number; c: string }[] = [{ k: "staff", x: 0, y: 0, r: 0, c: "#b07a3c" }, { k: "sq", x: 2, y: 0, r: 0, c: "#6f8fd6" }, { k: "T", x: 4, y: 1, r: 0, c: "#9b6fd6" }, { k: "dot", x: 6, y: 0, r: 0, c: "#d66f6f" }, { k: "dot", x: 6, y: 2, r: 0, c: "#6fd48a" }];
export default define<null>({ domain: "gameplay", seed: 2, params: { cols: 7, rows: 5 }, illustrative: true, animated: true, seconds: 10, stillAt: 0.55,
  alt: "A 7 by 5 grid bag holding shaped items: a vertical brown staff, a blue square, a purple T and two single-cell items. A green L-shaped item is carried by the cursor, turns a quarter turn, hovers over cells that glow green where it fits and red where it would overlap, and is dropped into a free spot.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 10; const u = T % 10; const cs = 44, gx = 60, gy = 70;
    ctx.fillStyle = "#1b2030"; rrect(ctx, gx - 10, gy - 10, 7 * cs + 20, 5 * cs + 20, 8); ctx.fill();
    for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) { ctx.fillStyle = "#252c40"; ctx.fillRect(gx + x * cs + 2, gy + y * cs + 2, cs - 4, cs - 4); }
    const draw = (cells: [number, number][], x: number, y: number, col: string, alpha = 1) => { ctx.globalAlpha = alpha; for (const [cx, cy] of cells) { ctx.fillStyle = col; rrect(ctx, gx + (x + cx) * cs + 4, gy + (y + cy) * cs + 4, cs - 8, cs - 8, 5); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(gx + (x + cx) * cs + 8, gy + (y + cy) * cs + 8, cs - 16, 4); } ctx.globalAlpha = 1; };
    for (const p of placed) draw(rot(base[p.k], p.r), p.x, p.y, p.c);
    const r = u > 3 && u < 8.5 ? 1 : 0; const cells = rot(base.L, r);
    const placedL = u >= 8.5; if (placedL) draw(cells, 4, 3 - (r ? 0 : 0) + 0, "#6fd48a");
    // held item path
    if (!placedL) { let hx: number, hy: number, tx = 2, ty = 3; if (u < 2) { hx = 8.2; hy = 1; } else if (u < 5) { const f = (u - 2) / 3; hx = mix(8.2, tx, f); hy = mix(1, ty, f); } else { hx = tx; hy = ty; }
      if (u > 4.2) { const bad = u < 5.6 && r === 0; for (const [cx, cy] of cells) { ctx.fillStyle = "rgba(111,212,138,0.35)"; ctx.fillRect(gx + (tx + cx) * cs + 2, gy + (ty + cy) * cs + 2, cs - 4, cs - 4); } }
      if (u > 2.8 && u < 3.2) tag(g, "rotate", gx + 8.2 * cs - 70, gy - 16, { size: 11, color: "#ffe08a" });
      draw(cells, hx, hy, "#6fd48a", 0.9);
      const lx = gx + (hx + 0.6) * cs, ly = gy + (hy + 0.6) * cs; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly + 18); ctx.lineTo(lx + 5, ly + 13); ctx.lineTo(lx + 12, ly + 13); ctx.closePath(); ctx.fill(); }
    // side list
    ctx.fillStyle = INK; ctx.font = "12px sans-serif"; ctx.fillText("shapes: staff 1x3, square, T, L, 1x1", 400, 320);
    vignette(g, 0.25); tag(g, "Shaped inventory: items occupy their own cells and rotate", 16, 24, { maxW: 610, color: INK }); } });
