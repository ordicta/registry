import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "gameplay", seed: 29, params: {}, illustrative: true, animated: true, seconds: 12, stillAt: 0.5,
  alt: "A side-on strip of candle-lit rooms joined by a corridor, with a party of four walking right. Above, a small map shows rooms as nodes joined by passages; the current room is highlighted and the chosen passage glows. A scout reveals icons for events ahead, and the party stops in the corridor when its front hero reaches an event marker.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 12; const u = T % 12;
    ctx.fillStyle = "#1c1822"; ctx.fillRect(0, 40, 640, 300);
    ctx.fillStyle = "#3a3040"; ctx.fillRect(20, 190, 200, 140); ctx.fillRect(420, 190, 200, 140); ctx.fillStyle = "#2c2432"; ctx.fillRect(220, 230, 200, 100);
    ctx.fillStyle = "#f2c14e"; for (const x of [60, 180, 460, 580]) { ctx.fillRect(x, 200, 3, 10); }
    const px = u < 3 ? 120 : u < 8 ? mix(120, 330, clamp((u - 3) / 3.5)) : u < 9 ? 330 : mix(330, 520, clamp((u - 9) / 2.5));
    for (let i = 0; i < 4; i++) { const x = px - i * 26; ctx.fillStyle = ["#b34a3f", "#3f6fb5", "#7a9a3f", "#8a6fd6"][i]; rrect(ctx, x - 8, 280, 16, 40, 4); ctx.fill(); ctx.fillStyle = "#f1d2b0"; ctx.beginPath(); ctx.arc(x, 274, 7, 0, 7); ctx.fill(); }
    if (u > 6.5 && u < 9) { ctx.fillStyle = "#d9534f"; ctx.beginPath(); ctx.arc(370, 300, 12, 0, 7); ctx.fill(); tag(g, "corridor event", 330, 260, { size: 11, color: "#fff" }); }
    // map
    const nodes: [number, number][] = [[120, 90], [240, 70], [240, 120], [360, 60], [360, 100], [360, 140], [480, 90]];
    const edges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [4, 6]];
    edges.forEach(([a, b]) => { ctx.strokeStyle = (a === 0 && b === 1 && u > 2) ? "#f2c14e" : "#666"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(nodes[a][0], nodes[a][1]); ctx.lineTo(nodes[b][0], nodes[b][1]); ctx.stroke(); });
    nodes.forEach(([x, y], i) => { ctx.fillStyle = i === 0 ? "#f2c14e" : "#8a8f9f"; ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fill(); if (u > 1.5 && (i === 3 || i === 4)) tag(g, i === 3 ? "?" : "!", x - 3, y + 4, { size: 11, color: "#111" }); });
    if (u > 1 && u < 3) tag(g, "scout reveals what lies ahead", 300, 160, { size: 11, color: "#f2c14e" });
    vignette(g, 0.2); tag(g, "Expedition crawl: choose passages through a room graph", 16, 24, { maxW: 610, color: INK }); } });
