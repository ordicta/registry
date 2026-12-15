import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "ui", seed: 32, params: {}, illustrative: true, animated: true, seconds: 12, stillAt: 0.3,
  alt: "A title screen over a pixel landscape backdrop, with a bold logo made of blocky letters in a vertical gradient. A menu lists Start, Options and Credits, and a cursor moves down the rows. Choosing Options opens rows for music volume, sound volume and controls, with a slider moving. Later a pause menu appears over a dimmed game scene.",
  setup: () => null,
  draw(g) { backdrop(g, "ui", false); const { ctx } = g; const T = g.t * 12; const u = T % 12;
    const sky = ctx.createLinearGradient(0, 40, 0, 340); sky.addColorStop(0, "#2a3a6a"); sky.addColorStop(1, "#c98a5a"); ctx.fillStyle = sky; ctx.fillRect(0, 40, 640, 300);
    ctx.fillStyle = "#2f4a3a"; ctx.beginPath(); ctx.moveTo(0, 300); ctx.lineTo(140, 220); ctx.lineTo(300, 290); ctx.lineTo(460, 210); ctx.lineTo(640, 300); ctx.lineTo(640, 340); ctx.lineTo(0, 340); ctx.fill();
    if (u < 8.5) {
      const letters = "ADVENTURE"; for (let i = 0; i < letters.length; i++) { const x = 170 + i * 34, y = 80; const gr = ctx.createLinearGradient(0, y, 0, y + 40); gr.addColorStop(0, "#fff4c0"); gr.addColorStop(0.5, "#f2c14e"); gr.addColorStop(1, "#c0602a");
        ctx.fillStyle = "#201008"; ctx.fillRect(x - 2, y - 2, 32, 44); ctx.fillStyle = gr; ctx.font = "bold 36px monospace"; ctx.fillText(letters[i], x, y + 34); }
      const opts = u > 4; const rows = opts ? ["Music   ====o==", "Sound   =====o=", "Controls", "Back"] : ["Start", "Options", "Credits"];
      ctx.fillStyle = "rgba(10,14,30,0.85)"; rrect(ctx, 220, 160, 200, rows.length * 34 + 16, 6); ctx.fill();
      const sel = opts ? Math.floor((u - 4) / 1.2) % 4 : Math.min(2, Math.floor(u / 1.5));
      rows.forEach((r, i) => { ctx.fillStyle = "#fff"; ctx.font = "16px monospace"; ctx.fillText(r, 262, 190 + i * 34); if (i === sel) { ctx.fillStyle = "#f2c14e"; ctx.fillText(">", 240, 190 + i * 34); } });
    } else {
      ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(0, 40, 640, 300);
      ctx.fillStyle = "#1f2740"; rrect(ctx, 220, 110, 200, 170, 8); ctx.fill(); ctx.strokeStyle = "#c8d8ff"; ctx.lineWidth = 3; ctx.stroke();
      tag(g, "PAUSED", 285, 140, { size: 16, color: "#f2c14e" });
      ["Resume", "Options", "Quit"].forEach((r, i) => { ctx.fillStyle = "#fff"; ctx.font = "15px monospace"; ctx.fillText(r, 270, 180 + i * 34); });
      ctx.fillStyle = "#f2c14e"; ctx.font = "15px monospace"; ctx.fillText(">", 250, 180 + (Math.floor(u - 8.5) % 3) * 34);
    }
    vignette(g, 0.2); tag(g, "Title screen, menus, options and pause flow", 16, 24, { maxW: 610, color: INK }); } });
