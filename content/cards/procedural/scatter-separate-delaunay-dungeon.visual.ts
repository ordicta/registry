import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
const R0 = rng(6); const rooms = Array.from({ length: 9 }, (_, i) => { const a = R0() * 6.28, r = Math.sqrt(R0()) * 60; return { x: 170 + Math.cos(a) * r, y: 190 + Math.sin(a) * r * 0.8, w: 30 + R0() * 40, h: 26 + R0() * 30 }; });
export default define<null>({ domain: "procedural", seed: 53, params: {}, illustrative: true, animated: true, seconds: 12, stillAt: 0.7,
  alt: "Three panels show dungeon generation stages. In the first, rooms of different sizes are scattered and overlap. In the second, the rooms have been pushed apart so none overlap. In the third, lines join room centres into a triangulation, thicker lines show the spanning tree of corridors, and a dashed line shows a loop added back. The highlight moves through the stages.",
  setup: () => null,
  draw(g) { backdrop(g, "procedural", false); const { ctx } = g; const T = g.t * 12; const u = T % 12;
    const sep = rooms.map(r => ({ ...r }));
    for (let it = 0; it < 60; it++) for (let i = 0; i < sep.length; i++) for (let j = i + 1; j < sep.length; j++) { const a = sep[i], b = sep[j]; const ox = (a.w + b.w) / 2 + 6 - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 + 6 - Math.abs(a.y - b.y); if (ox <= 0 || oy <= 0) continue; if (ox < oy) { const s = a.x <= b.x ? -1 : 1; a.x += s * ox / 2; b.x -= s * ox / 2; } else { const s = a.y <= b.y ? -1 : 1; a.y += s * oy / 2; b.y -= s * oy / 2; } }
    const f = clamp((u - 2) / 2);
    function panel(ox: number, list: { x: number; y: number; w: number; h: number }[], graph: number) {
      ctx.fillStyle = "#1b1f2b"; ctx.fillRect(ox, 50, 200, 270);
      if (graph) { const c = list; const edges: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [6, 7], [7, 8], [8, 2], [1, 7], [3, 8], [4, 6], [5, 7]];
        edges.forEach(([a, b], k) => { if (a >= c.length || b >= c.length) return; ctx.strokeStyle = "rgba(150,160,190,0.35)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ox + c[a].x - 70, c[a].y); ctx.lineTo(ox + c[b].x - 70, c[b].y); ctx.stroke(); });
        [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [0, 6], [6, 7], [7, 8]].forEach(([a, b]) => { ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ox + c[a].x - 70, c[a].y); ctx.lineTo(ox + c[b].x - 70, c[b].y); ctx.stroke(); });
        ctx.setLineDash([4, 3]); ctx.strokeStyle = "#7fcf7a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox + c[5].x - 70, c[5].y); ctx.lineTo(ox + c[0].x - 70, c[0].y); ctx.stroke(); ctx.setLineDash([]); }
      list.forEach(r => { ctx.fillStyle = graph ? "rgba(90,120,170,0.8)" : "#5a78aa"; ctx.fillRect(ox + r.x - 70 - r.w / 2, r.y - r.h / 2, r.w, r.h); ctx.strokeStyle = "#cfe"; ctx.strokeRect(ox + r.x - 70 - r.w / 2, r.y - r.h / 2, r.w, r.h); }); }
    const mid = rooms.map((r, i) => ({ ...r, x: mix(r.x, sep[i].x, f), y: mix(r.y, sep[i].y, f) }));
    panel(10, rooms, 0); panel(220, mid, 0); panel(430, sep, u > 6 ? 1 : 0);
    tag(g, "1 scatter", 20, 340, { size: 12, color: INK }); tag(g, "2 separate", 230, 340, { size: 12, color: INK }); tag(g, "3 graph and corridors", 440, 340, { size: 12, color: INK });
    vignette(g, 0.2); tag(g, "Dungeon layout: scatter, separate, triangulate, connect", 16, 24, { maxW: 610, color: INK }); } });
