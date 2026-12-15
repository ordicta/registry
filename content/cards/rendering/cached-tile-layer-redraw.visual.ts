import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
const R0 = rng(8); const tiles = Array.from({ length: 12 * 7 }, () => Math.floor(R0() * 4));
export default define<null>({ domain: "rendering", seed: 42, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.5,
  alt: "On the left, a tile layer drawn tile by tile into its own cached texture, shown filling in. On the right, the screen view shows the cached layer scrolling as the camera moves, with a label saying one textured draw per frame. When a tile changes, the layer flashes and only that part is redrawn into the cache.",
  setup: () => null,
  draw(g) { backdrop(g, "rendering", false); const { ctx } = g; const T = g.t * 10; const u = T % 10; const s = 20;
    const cols = ["#5f9a4a", "#4a7fb5", "#b59a5a", "#7a6a8a"];
    const fill = clamp(u / 2.5); const total = 84;
    for (let i = 0; i < total; i++) { const x = i % 12, y = Math.floor(i / 12); ctx.fillStyle = i < fill * total ? cols[tiles[i]] : "#222"; ctx.fillRect(20 + x * s, 70 + y * s, s - 1, s - 1); }
    if (u > 7 && u < 8) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.strokeRect(20 + 5 * s, 70 + 3 * s, s - 1, s - 1); }
    tag(g, u < 2.5 ? "draw tiles into cache once" : u > 7 && u < 8 ? "tile changed: redraw" : "cached layer texture", 20, 240, { size: 12, color: INK });
    ctx.save(); ctx.beginPath(); ctx.rect(330, 70, 290, 180); ctx.clip();
    const cam = u * 14; for (let y = 0; y < 12; y++) for (let x = -1; x < 20; x++) { const wx = x + Math.floor(cam / s); ctx.fillStyle = cols[tiles[((y % 7) * 12 + ((wx % 12) + 12) % 12)]]; ctx.fillRect(330 + x * s - (cam % s), 70 + y * s, s - 1, s - 1); }
    ctx.restore(); ctx.strokeStyle = "#fff"; ctx.strokeRect(330, 70, 290, 180);
    tag(g, "screen: camera scrolls cached layer", 330, 270, { size: 12, color: INK }); tag(g, "1 draw per frame", 330, 290, { size: 12, color: "#f2c14e" });
    vignette(g, 0.2); tag(g, "Tile layers cached and redrawn only on change", 16, 24, { maxW: 610, color: INK }); } });
