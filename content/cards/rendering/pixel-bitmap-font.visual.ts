import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Pixel text typing with colour codes; zoom inset shows crisp pixels vs blurred vector text.
const GL: Record<string, string[]> = { A: [".##.", "#..#", "####", "#..#", "#..#"], B: ["###.", "#..#", "###.", "#..#", "###."], C: [".###", "#...", "#...", "#...", ".###"], E: ["####", "#...", "###.", "#...", "####"], G: [".###", "#...", "#.##", "#..#", ".###"], H: ["#..#", "#..#", "####", "#..#", "#..#"], I: ["###", ".#.", ".#.", ".#.", "###"], L: ["#...", "#...", "#...", "#...", "####"], M: ["#...#", "##.##", "#.#.#", "#...#", "#...#"], N: ["#..#", "##.#", "#.##", "#..#", "#..#"], O: [".##.", "#..#", "#..#", "#..#", ".##."], P: ["###.", "#..#", "###.", "#...", "#..."], R: ["###.", "#..#", "###.", "#.#.", "#..#"], S: [".###", "#...", ".##.", "...#", "###."], T: ["#####", "..#..", "..#..", "..#..", "..#.."], U: ["#..#", "#..#", "#..#", "#..#", ".##."], V: ["#...#", "#...#", "#...#", ".#.#.", "..#.."], W: ["#...#", "#...#", "#.#.#", "##.##", "#...#"], " ": ["..", "..", "..", "..", ".."], "!": ["#", "#", "#", ".", "#"], "3": ["###.", "...#", ".##.", "...#", "###."], "0": [".##.", "#..#", "#..#", "#..#", ".##."], "+": ["...", ".#.", "###", ".#.", "..."] };
function text(ctx: any, s: string, x: number, y: number, sc: number, cols: string[]) { let cx = x; for (let i = 0; i < s.length; i++) { const gph = GL[s[i]] ?? GL[" "]; ctx.fillStyle = cols[i] ?? "#f4f4f4"; for (let j = 0; j < 5; j++) for (let k = 0; k < gph[j].length; k++) if (gph[j][k] === "#") ctx.fillRect(cx + k * sc, y + j * sc, sc, sc); cx += (gph[0].length + 1) * sc; } return cx; }
export default define<null>({ domain: "rendering", seed: 1, params: { scale: 6 }, illustrative: true, animated: true, seconds: 10, stillAt: 0.7,
  alt: "Large pixel-art text reading LEVEL CLEAR! types out letter by letter, with LEVEL in white and CLEAR in gold from an inline colour code, and +300 below. On the right, a magnified inset compares the bitmap letters, whose edges are crisp square pixels, with ordinary scaled text whose edges are blurry.",
  setup: () => null,
  draw(g) { backdrop(g, "rendering", false); const { ctx } = g; const T = g.t * 10; const u = T % 10;
    const s1 = "LEVEL CLEAR!", n = Math.floor(clamp(u / 4) * s1.length); const cols = s1.split("").map((_, i) => i >= 6 ? "#f2c744" : "#f4f4f4");
    text(ctx, s1.slice(0, n), 40, 90, 7, cols);
    if (u > 4.5) { const s2 = "+300"; const m = Math.floor(clamp((u - 4.5) / 1) * 4); text(ctx, s2.slice(0, m), 40, 160, 7, ["#9be28a", "#9be28a", "#9be28a", "#9be28a"]); }
    tag(g, "bitmap glyphs, whole-pixel positions", 40, 230, { size: 11, color: MUTED });
    // inset
    ctx.fillStyle = "#10151f"; rrect(ctx, 360, 200, 260, 130, 8); ctx.fill(); ctx.strokeStyle = "#3a4664"; ctx.stroke();
    text(ctx, "BE", 380, 225, 12, ["#f4f4f4", "#f4f4f4"]);
    ctx.save(); ctx.filter = "blur(2.2px)"; ctx.fillStyle = "#f4f4f4"; ctx.font = "bold 62px sans-serif"; ctx.fillText("BE", 510, 288); ctx.restore();
    tag(g, "bitmap", 385, 318, { size: 10, color: "#9be28a" }); tag(g, "blurred", 520, 318, { size: 10, color: "#ff9a8a" });
    vignette(g, 0.25); tag(g, "Pixel bitmap font: crisp letters, colour codes, typewriter", 16, 24, { maxW: 610, color: INK }); } });
