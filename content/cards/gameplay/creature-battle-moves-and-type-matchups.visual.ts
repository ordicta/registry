import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "gameplay", seed: 26, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.6,
  alt: "A turn-based creature battle with two creatures facing each other on a field. A command menu lists four moves with uses left, each tagged with a type. The cursor picks a water move against a fire creature, a label reads super effective, the damage number appears and the foe's health bar drains; a turn order note shows the faster creature acting first.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 10; const u = T % 10;
    ctx.fillStyle = "#8fbf7a"; ctx.fillRect(0, 40, 640, 200); ctx.fillStyle = "#1f2740"; ctx.fillRect(0, 240, 640, 110);
    ctx.fillStyle = "#5f8fd9"; ctx.beginPath(); ctx.ellipse(170, 190, 40, 30, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#d9683a"; ctx.beginPath(); ctx.ellipse(470, 120, 44, 34, 0, 0, 7); ctx.fill();
    const moves = [["Splash jet", "Water", 12], ["Tackle", "Normal", 20], ["Bubble", "Water", 8], ["Growl", "Normal", 15]] as const;
    moves.forEach(([n, t, u2], i) => { const x = 20 + (i % 2) * 200, y = 252 + Math.floor(i / 2) * 44; ctx.fillStyle = i === 0 && u > 1 ? "#33406a" : "#2a3350"; rrect(ctx, x, y, 190, 38, 5); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "13px sans-serif"; ctx.fillText(n, x + 10, y + 24); ctx.fillStyle = t === "Water" ? "#5fb3e0" : "#bbb"; ctx.fillText(t, x + 100, y + 24); ctx.fillStyle = "#f2c14e"; ctx.fillText(u2 + "", x + 160, y + 24); });
    const hp = u < 3 ? 1 : u < 5 ? 1 - (u - 3) * 0.3 : 0.4;
    ctx.fillStyle = "#333"; ctx.fillRect(420, 60, 160, 10); ctx.fillStyle = "#7fcf7a"; ctx.fillRect(420, 60, 160 * hp, 10); tag(g, "fire type", 420, 52, { size: 11, color: "#222" });
    ctx.fillStyle = "#333"; ctx.fillRect(60, 130, 160, 10); ctx.fillStyle = "#7fcf7a"; ctx.fillRect(60, 130, 140, 10);
    if (u > 2 && u < 3) { ctx.fillStyle = "#5fb3e0"; for (let i = 0; i < 6; i++) { const f = (u - 2) + i * 0.05; ctx.beginPath(); ctx.arc(mix(200, 450, clamp(f)), mix(180, 125, clamp(f)) - Math.sin(clamp(f) * Math.PI) * 30, 6, 0, 7); ctx.fill(); } }
    if (u >= 3) { tag(g, "Super effective!", 400, 180, { size: 16, color: "#f2c14e" }); tag(g, "-38", 520, 105, { size: 16, color: "#fff" }); }
    tag(g, "faster creature acts first", 440, 270, { size: 12, color: MUTED });
    vignette(g, 0.2); tag(g, "Creature battle: four moves, type matchups, turn order", 16, 24, { maxW: 610, color: INK }); } });
