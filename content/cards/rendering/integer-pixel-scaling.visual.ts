import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// A small pixel sprite shown at 1x, and scaled by whole numbers as the window grows; fractional for comparison.
const SPR = ["....rrrr....", "...rrrrrr...", "..rryyrryy..", "..rykyryky..", "..ryyyyyyy..", "...yyyyyy...", "..ggyyyygg..", ".ggggyygggg.", ".g.gggggg.g.", "...gg..gg...", "...bb..bb...", "..bbb..bbb.."];
const COL: Record<string, string> = { r: "#d9483b", y: "#f2c98a", k: "#1a1a22", g: "#3f9e5a", b: "#3b5bbd" };
function sprite(ctx: any, x: number, y: number, s: number, smooth: boolean) { ctx.imageSmoothingEnabled = smooth; for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) { const c = SPR[j][i]; if (c === ".") continue; ctx.fillStyle = COL[c]; ctx.fillRect(x + i * s, y + j * s, s, s); } }
export default define<null>({ domain: "rendering", seed: 1, params: { native: 12 }, illustrative: true, animated: true, seconds: 12, stillAt: 0.45,
  alt: "A small pixel-art character shown at native size on the left. On the right, a window outline grows and shrinks, and the character inside is scaled by the largest whole number that fits: 2, 3, 4 and 5 times, always centred, so every pixel stays a square of the same size. A small inset shows fractional scaling, where some pixel rows look thicker than others.",
  setup: () => null,
  draw(g) { const T = g.t * 12.0; backdrop(g, "rendering", false); const { ctx } = g; const t = T % 12;
    ctx.fillStyle = "#141a26"; rrect(ctx, 24, 70, 150, 220, 8); ctx.fill(); sprite(ctx, 24 + 75 - 24, 150, 4, false);
    tag(g, "native 12 x 12 (x4 view)", 36, 300, { size: 10, color: MUTED });
    const grow = 0.5 - 0.5 * Math.cos(t / 12 * Math.PI * 2); const ww = 180 + grow * 250, wh = 150 + grow * 150;
    const wx = 210 + (280 - ww) / 2 + 60, wy = 60 + (260 - wh) / 2;
    ctx.strokeStyle = "#6b7c99"; ctx.lineWidth = 2; ctx.strokeRect(wx, wy, ww, wh);
    const s = Math.max(1, Math.floor(Math.min(ww / 12, wh / 12) * 0.8));
    sprite(ctx, Math.round(wx + ww / 2 - 6 * s), Math.round(wy + wh / 2 - 6 * s), s, false);
    tag(g, "window " + Math.round(ww) + " x " + Math.round(wh) + ": scale x" + s, wx, wy + wh + 18, { size: 11, color: INK });
    // fractional inset
    ctx.fillStyle = "#141a26"; rrect(ctx, 545, 230, 84, 100, 6); ctx.fill();
    const fs = 5.5; sprite(ctx, 545 + 9, 240, fs, false);
    tag(g, "fractional:", 548, 318, { size: 9, color: "#ff9a8a" }); tag(g, "uneven pixels", 548, 330, { size: 9, color: "#ff9a8a" });
    vignette(g, 0.25); tag(g, "Integer scaling: largest whole-number scale that fits", 16, 24, { maxW: 610, color: INK }); } });
