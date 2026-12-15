import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
const R0 = rng(5); const objs = Array.from({ length: 70 }, () => [R0() * 1100, R0() * 700]);
export default define<null>({ domain: "rendering", seed: 41, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.5,
  alt: "A large 2D world filled with small sprites, with a rectangular view window moving across it. Sprites inside the view are drawn in bright colours, while sprites outside it are drawn faint and marked as culled. A counter shows how many sprites are drawn and how many are culled as the view moves.",
  setup: () => null,
  draw(g) { backdrop(g, "rendering", false); const { ctx } = g; const T = g.t * 10; const vx = 60 + (Math.sin(T / 10 * Math.PI * 2) * 0.5 + 0.5) * 300, vy = 70 + (Math.cos(T / 10 * Math.PI * 2) * 0.5 + 0.5) * 80;
    const vw = 260, vh = 190; let drawn = 0;
    objs.forEach(([x, y], i) => { const sx = 20 + x * 0.55, sy = 45 + y * 0.4; const inside = sx >= vx && sx <= vx + vw && sy >= vy && sy <= vy + vh; if (inside) drawn++;
      ctx.fillStyle = inside ? ["#f2c14e", "#5fb3e0", "#e07a5f"][i % 3] : "rgba(160,160,180,0.18)"; ctx.fillRect(sx - 6, sy - 6, 12, 12); });
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.strokeRect(vx, vy, vw, vh); tag(g, "view", vx + 6, vy + 14, { size: 11, color: "#fff" });
    tag(g, "drawn " + drawn + "   culled " + (objs.length - drawn), 20, 335, { size: 12, color: INK });
    vignette(g, 0.2); tag(g, "Culling: only objects inside the view are drawn", 16, 24, { maxW: 610, color: INK }); } });
