import { define, backdrop, vignette, tag, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
const ROOMS = [[3,5,2],[4,"+2",6],[1,8,"x2"]];
export default define<null>({ domain: "gameplay", seed: 77, params: {}, illustrative: true, animated: true, seconds: 12, stillAt: 0.6,
  alt: "A cut-away tower of three floors with two or three rooms each, holding foes shown in red with power numbers or pick-ups shown in green such as plus two and times two. A hero with a gold badge starts at three and visits rooms in an order that lets it win: it beats a foe with two and becomes five, takes plus two to become seven, and so on up the tower, with the badge counting up after each win.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const u = (g.t * 12) % 12;
    const order: [number, number][] = [[0,2],[0,0],[1,1],[1,0],[2,0],[2,2],[1,2]];
    const tx = 200, tw = 260, fh = 90; ctx.fillStyle = "#3a3146"; ctx.fillRect(tx, 40, tw, 3 * fh); ctx.strokeStyle = "#6a5f7a"; ctx.strokeRect(tx, 40, tw, 3 * fh);
    const done = Math.min(order.length, Math.floor(u / 1.5));
    let hero = 3; const cleared = new Set<string>();
    for (let k = 0; k < done; k++) { const [f, r] = order[k]; const v = ROOMS[f][r]; cleared.add(f + "," + r); if (typeof v === "number") hero += v; else if (v[0] === "+") hero += +v.slice(1); else hero *= +v.slice(1); }
    for (let f = 0; f < 3; f++) { const y = 40 + (2 - f) * fh; ctx.strokeStyle = "#6a5f7a"; ctx.beginPath(); ctx.moveTo(tx, y + fh); ctx.lineTo(tx + tw, y + fh); ctx.stroke();
      for (let r = 0; r < 3; r++) { const v = ROOMS[f][r]; const x = tx + 20 + r * 82; const c = cleared.has(f + "," + r);
        ctx.fillStyle = c ? "#2a2636" : typeof v === "number" ? "#7a3030" : "#2f6a3a"; rrect(ctx, x, y + 18, 62, 56, 6); ctx.fill();
        ctx.fillStyle = c ? "#555" : "#fff"; ctx.font = "bold 18px monospace"; ctx.fillText(String(v), x + 18, y + 52); } }
    const cur = order[Math.min(done, order.length - 1)]; const hy = 40 + (2 - cur[0]) * fh + 50, hxx = tx + 50 + cur[1] * 82;
    ctx.fillStyle = "#5fa8d3"; ctx.beginPath(); ctx.arc(hxx, hy + 22, 10, 0, 7); ctx.fill();
    ctx.fillStyle = "#f2c14e"; ctx.beginPath(); ctx.arc(120, 150, 34, 0, 7); ctx.fill(); ctx.fillStyle = "#3a2a00"; ctx.font = "bold 26px monospace"; ctx.fillText(String(hero), 120 - (hero > 9 ? 15 : 8), 160);
    tag(g, "hero power", 88, 205, { size: 12, color: MUTED });
    tag(g, "red: foes, green: pick-ups", 480, 120, { size: 11, color: MUTED }); tag(g, "smaller foe: add its number", 480, 140, { size: 11, color: MUTED });
    vignette(g, 0.2); tag(g, "Climb the tower by choosing the right order", 16, 24, { maxW: 610, color: INK }); } });
