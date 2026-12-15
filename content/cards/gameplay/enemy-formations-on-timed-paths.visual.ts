import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "gameplay", seed: 63, params: {}, illustrative: true, animated: true, seconds: 12, stillAt: 0.5,
  alt: "A vertical shooter field with the player's ship at the bottom firing upward. Groups of enemies enter from the top in formations: a line flying straight down with slight stagger, a fan spreading out, a swooping curve from the side, and a column entering one after another. Faint trails show each member's path.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 12; const u = T % 12;
    ctx.fillStyle = "#0d1430"; ctx.fillRect(140, 40, 360, 300); ctx.fillStyle = "#fff"; const R1 = rng(3); for (let i = 0; i < 40; i++) ctx.fillRect(140 + R1() * 360, 40 + ((R1() * 300 + T * 30) % 300), 1.5, 1.5);
    function enemy(x: number, y: number, c: string) { if (y < 36 || y > 344 || x < 136 || x > 504) return; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y + 10); ctx.lineTo(x - 10, y - 8); ctx.lineTo(x + 10, y - 8); ctx.fill(); }
    const phase = Math.floor(u / 3); const t = (u % 3) / 3;
    for (let i = 0; i < 5; i++) { let x = 0, y = 0; const d = [0.06, 0.05, 0.12, 0.16][phase] * i; const a = clamp((t * 1.6 - d) / 1.2);
      if (phase === 0) { x = 200 + i * 60; y = 30 + a * 300; }
      else if (phase === 1) { x = 320 + (i - 2) * 20 + (i - 2) * 40 * a; y = 30 + a * 300; }
      else if (phase === 2) { x = 150 + a * 340; y = 80 + Math.sin(a * Math.PI) * 150; }
      else { x = 320 + Math.sin(a * 6) * 40; y = 30 + a * 300; }
      if (a > 0) { ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.beginPath(); for (let k = 0; k <= 20; k++) { const b = a * k / 20; let xx = 0, yy = 0; if (phase === 0) { xx = 200 + i * 60; yy = 30 + b * 300; } else if (phase === 1) { xx = 320 + (i - 2) * 20 + (i - 2) * 40 * b; yy = 30 + b * 300; } else if (phase === 2) { xx = 150 + b * 340; yy = 80 + Math.sin(b * Math.PI) * 150; } else { xx = 320 + Math.sin(b * 6) * 40; yy = 30 + b * 300; } k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); enemy(x, y, "#e07a5f"); } }
    const sy = 310; ctx.fillStyle = "#5fb3e0"; ctx.beginPath(); ctx.moveTo(320, sy - 14); ctx.lineTo(306, sy + 10); ctx.lineTo(334, sy + 10); ctx.fill();
    ctx.fillStyle = "#f2c14e"; for (let i = 0; i < 4; i++) ctx.fillRect(318, sy - 30 - ((T * 120 + i * 40) % 200), 4, 10);
    tag(g, ["formation: line", "formation: fan", "formation: swoop", "formation: column"][phase], 20, 330, { size: 12, color: INK });
    vignette(g, 0.2); tag(g, "Enemy formations on paths driven by each member's age", 16, 24, { maxW: 610, color: INK }); } });
