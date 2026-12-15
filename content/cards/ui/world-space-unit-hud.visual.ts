import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Units with foot rings and health arcs; name plates above heads move to avoid overlap with leader lines.
type U = { x: number; y: number; name: string; c: string; hp: number };
export default define<null>({ domain: "ui", seed: 5, params: { units: 4 }, illustrative: true, animated: true, seconds: 12, stillAt: 0.55,
  alt: "An angled top-down view of four characters on a field. Each stands inside an ellipse ring on the ground with a coloured health arc, and a pale segment shows health lost that drains after a moment. Name plates with level and a small health bar float above their heads; when two characters stand close, one plate moves up and a thin leader line joins it to its owner.",
  setup: () => null,
  draw(g) { const T = g.t * 12.0; backdrop(g, "ui", false); const { ctx } = g; const t = T % 12;
    ctx.fillStyle = "#2d3a28"; ctx.fillRect(0, 40, 640, 320);
    const close = 0.5 - 0.5 * Math.cos(t / 12 * Math.PI * 2);
    const U: U[] = [{ x: 140, y: 250, name: "Bram", c: "#5aa0ff", hp: 0.9 }, { x: 300 - close * 0, y: 200, name: "Lysa", c: "#5aa0ff", hp: 0.7 }, { x: 330 + (1 - close) * 110, y: 215, name: "Orrin", c: "#e0605a", hp: 0.55 }, { x: 520, y: 280, name: "Vex", c: "#e0605a", hp: 0.8 }];
    const hit = t > 3 && t < 9; if (hit) U[3].hp = 0.45;
    const plates: number[][] = [];
    U.forEach((u, i) => { // ring
      ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(u.x, u.y + 6, 26, 10, 0, 0, 7); ctx.stroke();
      ctx.strokeStyle = u.c; ctx.beginPath(); ctx.ellipse(u.x, u.y + 6, 26, 10, 0, Math.PI * 0.5, Math.PI * 0.5 + Math.PI * 2 * u.hp); ctx.stroke();
      if (i === 3 && t > 3 && t < 5.5) { const d = clamp((t - 3.8) / 1.7); ctx.strokeStyle = "rgba(255,230,200,0.8)"; ctx.beginPath(); ctx.ellipse(u.x, u.y + 6, 26, 10, 0, Math.PI * 0.5 + Math.PI * 2 * u.hp, Math.PI * 0.5 + Math.PI * 2 * mix(0.8, u.hp, d)); ctx.stroke(); }
      ctx.fillStyle = u.c; rrect(ctx, u.x - 9, u.y - 30, 18, 32, 5); ctx.fill(); ctx.fillStyle = "#f1d2b0"; ctx.beginPath(); ctx.arc(u.x, u.y - 38, 9, 0, 7); ctx.fill(); });
    U.forEach((u, i) => { const w = 74, h = 26; let px = u.x - w / 2, py = u.y - 84; let moved = false;
      for (let tries = 0; tries < 4; tries++) { const clash = plates.some(q => px < q[0] + q[2] + 4 && px + w + 4 > q[0] && py < q[1] + q[3] + 3 && py + h + 3 > q[1]); if (!clash) break; py -= 30; moved = true; }
      plates.push([px, py, w, h]);
      if (moved) { ctx.strokeStyle = "rgba(230,235,245,0.7)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px + w / 2, py + h); ctx.lineTo(u.x, u.y - 48); ctx.stroke(); }
      ctx.fillStyle = "rgba(14,18,28,0.85)"; rrect(ctx, px, py, w, h, 5); ctx.fill(); ctx.strokeStyle = u.c; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = INK; ctx.font = "11px sans-serif"; ctx.fillText(u.name, px + 6, py + 12); ctx.fillStyle = MUTED; ctx.fillText("Lv" + (3 + i), px + w - 24, py + 12);
      ctx.fillStyle = "#333c50"; ctx.fillRect(px + 6, py + 17, w - 12, 5); ctx.fillStyle = i === 3 && hit ? "#e0b070" : "#5fd07a"; ctx.fillRect(px + 6, py + 17, (w - 12) * u.hp, 5);
      if (i === 3 && t > 3 && t < 5.5) { const d = clamp((t - 3.8) / 1.7); ctx.fillStyle = "rgba(255,230,200,0.8)"; ctx.fillRect(px + 6 + (w - 12) * u.hp, py + 17, (w - 12) * (0.8 - u.hp) * (1 - d), 5); } });
    tag(g, "pale segment: recently lost health, draining", 16, 346, { size: 10, color: MUTED });
    vignette(g, 0.25); tag(g, "World-space unit HUD: foot rings, name plates, leader lines", 16, 24, { maxW: 610, color: INK }); } });
