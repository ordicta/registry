import { define, backdrop, vignette, tag, pal, css, rrect, dot, line, arrow, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// Sprite recoloured by ramps: original plus team variants, ramp strips shown.
const RAMPS: Record<string, string[]> = {
  red: ["#5a1a22", "#8e2a32", "#c4443e", "#e8705a", "#f7a888"], blue: ["#162a5a", "#23448e", "#3464c4", "#5a8ee8", "#8ab4f7"], green: ["#1a4a22", "#2a7a32", "#3ea444", "#6ad05a", "#a0e888"], purple: ["#3a1a5a", "#5a2a8e", "#7e44c4", "#a070e8", "#c4a0f7"] };
const SKIN = ["#8a5a3a", "#c48a5a", "#e8b88a"], OUT = "#1a1420";
function hero(ctx: any, ox: number, oy: number, k: number, ramp: string[]) { const P = (x: number, y: number, w: number, h: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(ox + x * k, oy + y * k, w * k, h * k); };
  P(4, 0, 6, 1, OUT); P(3, 1, 8, 1, OUT); P(4, 1, 6, 1, SKIN[2]); P(3, 2, 1, 3, OUT); P(10, 2, 1, 3, OUT); P(4, 2, 6, 3, SKIN[1]); P(5, 3, 1, 1, OUT); P(8, 3, 1, 1, OUT); P(4, 5, 6, 1, SKIN[0]);
  P(2, 6, 10, 1, OUT); P(3, 6, 8, 5, ramp[2]); P(2, 7, 1, 4, OUT); P(11, 7, 1, 4, OUT); P(4, 7, 2, 3, ramp[3]); P(8, 6, 2, 5, ramp[1]); P(3, 10, 8, 1, ramp[0]);
  P(1, 7, 1, 3, SKIN[1]); P(12, 7, 1, 3, SKIN[1]); P(3, 11, 3, 3, "#3a3a4a"); P(8, 11, 3, 3, "#3a3a4a"); P(3, 14, 3, 1, OUT); P(8, 14, 3, 1, OUT); }
export default define<null>({ domain: "rendering", seed: 49, params: { ramps: 4 }, illustrative: true, animated: true, seconds: 8, stillAt: 1,
  alt: "One pixel hero sprite on the left, with its detected colour ramps shown as strips: a five-step clothing ramp, a skin ramp and an outline colour. To the right, three copies of the same sprite where only the clothing ramp has been swapped to blue, green and purple team colours, while skin and outline stay the same. A highlight cycles through the variants.",
  setup: () => null,
  draw(g) { backdrop(g, "rendering", false); const { ctx } = g; const names = ["red", "blue", "green", "purple"]; const active = Math.floor(g.t / 2) % 3 + 1;
    hero(ctx, 40, 70, 10, RAMPS.red); tag(g, "original", 60, 240, { size: 9, color: MUTED });
    // ramps
    const rx = 40, ry = 262; const strips: [string, string[]][] = [["clothing", RAMPS.red], ["skin", SKIN], ["outline", [OUT]]];
    strips.forEach(([nm, r], i) => { r.forEach((c, j) => { ctx.fillStyle = c; ctx.fillRect(rx + j * 18, ry + i * 22, 16, 16); }); tag(g, nm, rx + r.length * 18 + 4, ry + i * 22 + 9, { size: 8, color: MUTED }); });
    names.slice(1).forEach((nm, i) => { const x = 250 + i * 130; hero(ctx, x, 70, 10, RAMPS[nm]); if (i + 1 === active) { ctx.strokeStyle = "#ffd25a"; ctx.lineWidth = 2; ctx.strokeRect(x - 8, 60, 156, 170); }
      RAMPS[nm].forEach((c, j) => { ctx.fillStyle = c; ctx.fillRect(x + 10 + j * 18, 262, 16, 16); }); tag(g, nm + " team", x + 30, 240, { size: 9, color: MUTED }); });
    tag(g, "skin and outline unchanged", 400, 320, { size: 9, color: MUTED });
    vignette(g, 0.25); tag(g, "Palette swap: recolour one ramp, keep the rest", 16, 24, { maxW: 610, color: INK }); } });
