import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "gameplay", seed: 27, params: {}, illustrative: true, animated: true, seconds: 8, stillAt: 0.4,
  alt: "A tactics map of square tiles with two small units on neighbouring tiles. The exchange begins: the two units ease apart so their sprites do not overlap, the left unit lunges toward the right one and stops short, the right unit flashes white and shows a damage number, then lunges back as a counterattack, and both return to the centres of their tiles.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 8; const u = T % 8;
    const s = 56; for (let y = 0; y < 5; y++) for (let x = 0; x < 11; x++) { ctx.fillStyle = (x + y) % 2 ? "#6f9a55" : "#679150"; ctx.fillRect(12 + x * s, 44 + y * s, s - 1, s - 1); }
    const ax = 12 + 4.5 * s, bx = 12 + 5.5 * s, y = 44 + 2.5 * s;
    const sep = u < 1 ? u * 10 : u > 6.5 ? (8 - u) / 1.5 * 10 : 10;
    const lunge = u > 1.5 && u < 3 ? Math.sin((u - 1.5) / 1.5 * Math.PI) * 22 : 0;
    const counter = u > 4 && u < 5.5 ? Math.sin((u - 4) / 1.5 * Math.PI) * 22 : 0;
    const hit = u > 2.1 && u < 2.8, chit = u > 4.6 && u < 5.3;
    function unit(x: number, c: string, flash: boolean) { ctx.fillStyle = flash ? "#fff" : c; rrect(ctx, x - 16, y - 18, 32, 36, 6); ctx.fill(); ctx.fillStyle = "#f1d2b0"; ctx.beginPath(); ctx.arc(x, y - 26, 9, 0, 7); ctx.fill(); }
    unit(ax - sep + lunge - counter * 0.3, "#3f6fb5", chit); unit(bx + sep - counter + lunge * 0.3, "#b34a3f", hit);
    if (u > 2.1 && u < 3.6) tag(g, "-9", bx + 24, y - 40 - (u - 2.1) * 10, { size: 15, color: "#fff" });
    if (u > 4.6 && u < 6) tag(g, "-4", ax - 40, y - 40 - (u - 4.6) * 10, { size: 15, color: "#fff" });
    const label = u < 1 ? "step apart" : u < 3 ? "attacker lunges" : u < 4 ? "hit" : u < 5.5 ? "counterattack" : "return to tiles";
    tag(g, label, 250, 330, { size: 14, color: "#fff" });
    vignette(g, 0.2); tag(g, "On-map exchange: stand-off, lunge, hit, counter, return", 16, 24, { maxW: 610, color: INK }); } });
