import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
const E = [[1,1,0,0],[1,0,1,0],[1,1,1,0],[0,1,1,0],[1,1,0,1],[1,0,0,0],[1,1,1,1],[0,0,1,0]];
const TN = ["Position", "Velocity", "Sprite", "Dead"];
export default define<null>({ domain: "ecs", seed: 51, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.5,
  alt: "A table of eight entities with four trait columns: Position, Velocity, Sprite and Dead, shown as bits. A query asks for Position and Velocity but not Dead, and its bitmask is shown. As the query is evaluated, rows that match light up green and are collected into a result list on the right; rows missing a required trait or carrying Dead stay dim.",
  setup: () => null,
  draw(g) { backdrop(g, "ecs", false); const { ctx } = g; const T = g.t * 10; const u = T % 10; const row = Math.floor(u / 1.0);
    const req = [1, 1, 0, 0], forb = [0, 0, 0, 1];
    ctx.font = "12px monospace"; TN.forEach((n, i) => tag(g, n, 90 + i * 70, 70, { size: 11, color: req[i] ? "#7fcf7a" : forb[i] ? "#d9534f" : MUTED }));
    tag(g, "entity", 30, 70, { size: 11, color: MUTED });
    const res: number[] = [];
    E.forEach((e, r) => { const ok = req.every((q, i) => !q || e[i]) && !forb.some((q, i) => q && e[i]); const tested = r <= row; if (ok && tested) res.push(r);
      ctx.fillStyle = tested && ok ? "rgba(127,207,122,0.25)" : "rgba(255,255,255,0.04)"; ctx.fillRect(24, 80 + r * 30, 340, 26);
      ctx.fillStyle = "#cfd6e6"; ctx.fillText("e" + r, 36, 98 + r * 30);
      e.forEach((b, i) => { ctx.fillStyle = b ? (req[i] ? "#7fcf7a" : forb[i] ? "#d9534f" : "#9ab") : "#444"; ctx.fillText(String(b), 110 + i * 70, 98 + r * 30); }); });
    ctx.fillStyle = "#1f2433"; rrect(ctx, 400, 80, 210, 240, 8); ctx.fill(); tag(g, "query: Position + Velocity, not Dead", 400, 70, { size: 11, color: INK });
    tag(g, "mask 1100  exclude 0001", 414, 104, { size: 12, color: "#f2c14e" });
    res.forEach((r, i) => { ctx.fillStyle = "#7fcf7a"; ctx.font = "13px monospace"; ctx.fillText("e" + r, 420 + (i % 4) * 44, 140 + Math.floor(i / 4) * 26); });
    tag(g, "matches: " + res.length, 414, 300, { size: 12, color: INK });
    vignette(g, 0.2); tag(g, "Trait bitmask queries over entity masks", 16, 24, { maxW: 610, color: INK }); } });
