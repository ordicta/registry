import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Items arc out of a chest, bounce and settle; rarer items raise coloured beams and labels; landing spots avoid walls and each other.
const ITEMS = [{ n: "Coin", c: "#b9b9c4", rar: 0 }, { n: "Potion", c: "#6fd48a", rar: 1 }, { n: "Rare blade", c: "#4f8cff", rar: 2 }, { n: "Epic ring", c: "#b46bff", rar: 3 }, { n: "Ruby", c: "#ff8a4f", rar: 2 }, { n: "Charm", c: "#6fd48a", rar: 1 }];
const LAND = [[150, 262], [420, 270], [480, 230], [250, 200], [200, 300], [360, 310]];
export default define<null>({ domain: "gameplay", seed: 12, params: { items: 6 }, illustrative: true, animated: true, seconds: 10, stillAt: 0.7,
  alt: "Top-down view of a chest that bursts open. Items fly out along arcs, each with a shadow on the ground, bounce once and settle on spots spread around the chest, avoiding a stone wall on the right. Settled items glow in their rarity colour, and the rare blue blade and epic purple ring raise vertical light beams with labels.",
  setup: () => null,
  draw(g) { const T = g.t * 10.0; backdrop(g, "gameplay", false); const { ctx } = g; const u = (T % 10) / 10;
    ctx.fillStyle = "#2b2f26"; ctx.fillRect(0, 40, 640, 320); ctx.strokeStyle = "rgba(255,255,255,0.04)"; for (let x = 0; x < 640; x += 32) { ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x, 360); ctx.stroke(); }
    ctx.fillStyle = "#555a66"; for (let k = 0; k < 6; k++) ctx.fillRect(540, 60 + k * 40, 70, 34);
    tag(g, "wall", 560, 320, { size: 10, color: MUTED });
    const open = u > 0.08; ctx.fillStyle = "#8a5a2b"; ctx.fillRect(300, 240, 50, 36); ctx.fillStyle = open ? "#5a3a1a" : "#a06a32"; ctx.fillRect(300, open ? 222 : 232, 50, 12); ctx.fillStyle = "#e0b85a"; ctx.fillRect(321, 250, 8, 10);
    ITEMS.forEach((it, i) => { const st = 0.1 + i * 0.05; const fl = clamp((u - st) / 0.22); if (fl <= 0) return; const [lx, ly] = LAND[i]; const sx = 325, sy = 250;
      let x = mix(sx, lx, fl), y = mix(sy, ly, fl); const hgt = Math.sin(fl * Math.PI) * 70; const bounce = fl >= 1 && u < st + 0.3 ? Math.sin((u - st - 0.22) / 0.08 * Math.PI) * 10 : 0;
      ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.beginPath(); ctx.ellipse(x, y + 6, 9 - hgt * 0.05, 3.5, 0, 0, 7); ctx.fill();
      const settled = fl >= 1;
      if (settled && it.rar >= 2) { const bg = ctx.createLinearGradient(0, y - 150, 0, y); bg.addColorStop(0, "rgba(255,255,255,0)"); bg.addColorStop(1, it.c); ctx.globalAlpha = clamp((u - st - 0.24) / 0.1) * 0.85; ctx.fillStyle = bg; ctx.fillRect(x - 7, y - 150, 14, 150); ctx.globalAlpha = 1;
        tag(g, it.n, x + 12, y - 120, { size: 11, color: it.c }); }
      if (settled) { ctx.save(); ctx.shadowColor = it.c; ctx.shadowBlur = 10; ctx.fillStyle = it.c; ctx.beginPath(); ctx.arc(x, y - Math.max(0, bounce), 6, 0, 7); ctx.fill(); ctx.restore(); }
      else { ctx.fillStyle = it.c; ctx.beginPath(); ctx.arc(x, y - hgt, 6, 0, 7); ctx.fill(); } });
    tag(g, "grey common, green uncommon, blue rare, purple epic", 16, 348, { size: 10, color: MUTED });
    vignette(g, 0.25); tag(g, "Loot drops: arcs to free landing spots, beams for rare items", 16, 24, { maxW: 610, color: INK }); } });
