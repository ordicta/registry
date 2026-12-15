import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Hub tree of permanent upgrades; nodes locked, affordable, owned; wallet spends.
type N = { x: number; y: number; cost: number; req: number[]; name: string };
const NODES: N[] = [{ x: 120, y: 250, cost: 20, req: [], name: "Vigour" }, { x: 220, y: 180, cost: 35, req: [0], name: "Edge" }, { x: 220, y: 310, cost: 35, req: [0], name: "Guard" }, { x: 320, y: 130, cost: 60, req: [1], name: "Fury" }, { x: 320, y: 230, cost: 50, req: [1, 2], name: "Focus" }, { x: 320, y: 320, cost: 60, req: [2], name: "Aegis" }];
const BUYS = [{ at: 2.0, i: 0 }, { at: 4.0, i: 1 }, { at: 6.0, i: 2 }, { at: 8.0, i: 4 }];
export default define<null>({ domain: "gameplay", seed: 8, params: { nodes: 6 }, illustrative: true, animated: true, seconds: 11, stillAt: 0.6,
  alt: "A between-runs hub with a tree of six upgrade nodes linked by lines. Owned nodes glow gold, nodes whose prerequisites are owned are lit and show a cost, and locked nodes are dark with a padlock. A wallet counter at the top drops as nodes are bought, and links light up when a node is owned. A note shows the bonuses that the next run will receive.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 11; const u = T % 11;
    let wallet = 150; const owned = new Set<number>(); for (const b of BUYS) if (u > b.at) { owned.add(b.i); wallet -= NODES[b.i].cost; }
    ctx.fillStyle = "#171426"; ctx.fillRect(0, 40, 640, 320);
    ctx.fillStyle = "#f2c744"; ctx.font = "bold 14px sans-serif"; ctx.fillText("Shards: " + wallet, 30, 70); ctx.fillStyle = INK; ctx.fillText("Between runs", 30, 95);
    // links
    NODES.forEach((n, i) => n.req.forEach(r => { const a = NODES[r]; ctx.strokeStyle = owned.has(r) ? "#f2c744" : "#3a3550"; ctx.lineWidth = owned.has(r) ? 3 : 2; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(n.x, n.y); ctx.stroke(); }));
    NODES.forEach((n, i) => { const isOwned = owned.has(i); const locked = n.req.some(r => !owned.has(r)); const afford = !locked && wallet >= n.cost;
      ctx.save(); if (isOwned) { ctx.shadowColor = "#f2c744"; ctx.shadowBlur = 16; } ctx.fillStyle = isOwned ? "#f2c744" : locked ? "#2a2740" : afford ? "#4f8cff" : "#3b4a6b"; ctx.beginPath(); ctx.arc(n.x, n.y, 24, 0, 7); ctx.fill(); ctx.restore();
      ctx.strokeStyle = "#0d0b18"; ctx.lineWidth = 2; ctx.stroke();
      if (locked) { ctx.fillStyle = "#8b9bb0"; ctx.fillRect(n.x - 6, n.y - 2, 12, 10); ctx.strokeStyle = "#8b9bb0"; ctx.beginPath(); ctx.arc(n.x, n.y - 3, 4, Math.PI, 0); ctx.stroke(); }
      ctx.fillStyle = INK; ctx.font = "11px sans-serif"; ctx.textAlign = "center"; ctx.fillText(n.name, n.x, n.y + 40); ctx.fillStyle = isOwned ? "#9be28a" : MUTED; ctx.fillText(isOwned ? "owned" : String(n.cost), n.x, n.y + 53); ctx.textAlign = "left"; });
    // next run bonus
    ctx.fillStyle = "rgba(14,18,28,0.85)"; rrect(ctx, 420, 110, 190, 170, 8); ctx.fill(); ctx.strokeStyle = "#4a5878"; ctx.stroke();
    ctx.fillStyle = INK; ctx.font = "bold 13px sans-serif"; ctx.fillText("Next run starts with", 434, 134);
    const names = [...owned].map(i => NODES[i].name); names.forEach((nm, k) => { ctx.fillStyle = "#9be28a"; ctx.font = "12px sans-serif"; ctx.fillText("+ " + nm, 434, 160 + k * 22); });
    if (u > 9.5) tag(g, "applied once at run start", 434, 265, { size: 10, color: "#ffe08a" });
    tag(g, "gold owned   blue affordable   dark locked", 30, 345, { size: 10, color: MUTED });
    vignette(g, 0.25); tag(g, "Meta-progression: permanent unlock tree bought between runs", 16, 24, { maxW: 610, color: INK }); } });
