import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "gameplay", seed: 30, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.55,
  alt: "A cut-away tower of chambers. Sand sits above a brass pin, water above another, and lava in a side chamber. A pin slides out, the sand falls into the chamber below, then the water pin is pulled and water flows down and meets the lava, turning into steam. A small hero moves toward treasure while avoiding the lava.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 10; const u = T % 10;
    ctx.fillStyle = "#4a3a30"; ctx.fillRect(140, 44, 360, 296); ctx.fillStyle = "#2a221c"; ctx.fillRect(150, 54, 160, 80); ctx.fillRect(330, 54, 160, 80); ctx.fillRect(150, 180, 160, 150); ctx.fillRect(330, 180, 160, 150);
    const p1 = clamp((u - 1) / 0.8), p2 = clamp((u - 4.5) / 0.8);
    ctx.fillStyle = "#d9a441"; ctx.fillRect(150 - p1 * 120, 134, 160, 8); ctx.fillRect(330 + p2 * 120, 134, 160, 8);
    ctx.beginPath(); ctx.arc(150 - p1 * 120 - 4, 138, 8, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(490 + p2 * 120 + 4, 138, 8, 0, 7); ctx.fill();
    const sandFall = clamp((u - 1.8) / 2);
    ctx.fillStyle = "#e0c070"; if (sandFall < 1) ctx.fillRect(160, 70 + sandFall * 40, 140, 60 * (1 - sandFall * 0.5)); 
    ctx.fillRect(160, 330 - 50 * sandFall, 140, 50 * sandFall + (sandFall >= 1 ? 0 : 0));
    const waterFall = clamp((u - 5.3) / 2);
    ctx.fillStyle = "#4a8fd9"; if (waterFall < 1) ctx.fillRect(340, 70 + waterFall * 40, 140, 60 * (1 - waterFall * 0.5));
    ctx.fillStyle = "#d9532a"; ctx.fillRect(400, 290, 90, 40);
    if (waterFall > 0) { ctx.fillStyle = "#4a8fd9"; ctx.fillRect(340, 180, 140 * 1, 0); ctx.fillRect(345, 300 - 20 * (1 - waterFall), 50, 30 * waterFall); }
    if (u > 7) { ctx.fillStyle = "rgba(230,230,230,0.7)"; for (let i = 0; i < 6; i++) { const f = ((u - 7) / 3 + i / 6) % 1; ctx.beginPath(); ctx.arc(410 + i * 12, 290 - f * 80, 8 + f * 8, 0, 7); ctx.fill(); } tag(g, "steam", 420, 200, { size: 12, color: "#fff" }); }
    const hx = 170 + clamp((u - 2) / 6) * 60; ctx.fillStyle = "#3f6fb5"; rrect(ctx, hx, 290, 14, 26, 4); ctx.fill();
    ctx.fillStyle = "#f2c14e"; ctx.fillRect(270, 300, 14, 12);
    vignette(g, 0.2); tag(g, "Pull the pin: materials fall, flow and react", 16, 24, { maxW: 610, color: INK }); } });
