import { define, backdrop, vignette, tag, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "gameplay", seed: 76, params: {}, illustrative: true, animated: true, seconds: 12, stillAt: 0.75,
  alt: "A lantern-lit stone hall with three closed doors. A pointer picks the left door, which swings open to reveal spikes; the door is then boarded up with two planks. The pointer then picks the middle door, which opens to a treasure chest of gold, and a label reads that the choice is done.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const u = (g.t * 12) % 12;
    ctx.fillStyle = "#2a2d3a"; ctx.fillRect(20, 50, 600, 280); ctx.fillStyle = "#343848"; for (let y = 50; y < 330; y += 30) ctx.fillRect(20, y, 600, 2);
    const open1 = u > 2 && u < 11.5, boarded = u > 4.5 && u < 11.5, open2 = u > 7 && u < 11.5;
    for (let i = 0; i < 3; i++) { const x = 110 + i * 160, y = 110; ctx.fillStyle = "#15171f"; rrect(ctx, x, y, 100, 180, 40); ctx.fill();
      const open = (i === 0 && open1) || (i === 1 && open2);
      if (open) { ctx.fillStyle = "#0b0c12"; rrect(ctx, x + 6, y + 6, 88, 174, 36); ctx.fill();
        if (i === 0) { ctx.fillStyle = "#aab"; for (let s = 0; s < 5; s++) { ctx.beginPath(); ctx.moveTo(x + 14 + s * 16, y + 170); ctx.lineTo(x + 22 + s * 16, y + 130); ctx.lineTo(x + 30 + s * 16, y + 170); ctx.fill(); } }
        else { ctx.fillStyle = "#8a5a2a"; ctx.fillRect(x + 25, y + 120, 50, 40); ctx.fillStyle = "#f2c14e"; ctx.fillRect(x + 25, y + 112, 50, 12); } }
      else { ctx.fillStyle = ["#8a5a2a", "#8a2a3a", "#6a6f7a"][i]; rrect(ctx, x + 4, y + 4, 92, 176, 38); ctx.fill(); ctx.fillStyle = "#f2c14e"; ctx.beginPath(); ctx.arc(x + 80, y + 100, 4, 0, 7); ctx.fill(); }
      if (i === 0 && boarded) { ctx.strokeStyle = "#c8a060"; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x + 5, y + 60); ctx.lineTo(x + 95, y + 120); ctx.moveTo(x + 95, y + 60); ctx.lineTo(x + 5, y + 120); ctx.stroke(); ctx.lineWidth = 1; } }
    const sel = u < 4.5 ? 0 : 1; const px = 160 + sel * 160; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(px, 90); ctx.lineTo(px - 10, 72); ctx.lineTo(px + 10, 72); ctx.fill();
    tag(g, boarded && !open2 ? "wrong door boarded up, pick again" : open2 ? "right door: reward, choice done" : "pick a door", 200, 320, { size: 13, color: INK });
    vignette(g, 0.2); tag(g, "Doors hide rewards, traps or comic failures", 16, 24, { maxW: 610, color: INK }); } });
