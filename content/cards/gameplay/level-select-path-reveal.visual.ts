import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Overworld nodes and paths; clearing opens paths dot by dot; secret path stays closed.
type Nd = { x: number; y: number; k: string };
const ND: Nd[] = [{ x: 60, y: 220, k: "start" }, { x: 160, y: 200, k: "1" }, { x: 260, y: 150, k: "2" }, { x: 260, y: 260, k: "3" }, { x: 370, y: 200, k: "shop" }, { x: 470, y: 140, k: "4" }, { x: 470, y: 270, k: "secret" }, { x: 570, y: 200, k: "castle" }];
const ED: [number, number, boolean][] = [[0, 1, false], [1, 2, false], [1, 3, false], [2, 4, false], [3, 4, false], [4, 5, false], [3, 6, true], [5, 7, false], [6, 7, true]];
export default define<null>({ domain: "gameplay", seed: 7, params: { nodes: 8 }, illustrative: true, animated: true, seconds: 14, stillAt: 0.55,
  alt: "An overworld map on grass with level nodes, a shop and a castle joined by dotted paths. The hero walks from node to node. When a level is cleared it gains a star and the paths leaving it appear dot by dot. A secret path below stays hidden because the secret exit was not found, and the castle remains locked until the path to it opens.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 14; const u = T % 14;
    ctx.fillStyle = "#6aa04f"; ctx.fillRect(0, 40, 640, 320); ctx.fillStyle = "#5f9447"; for (let i = 0; i < 30; i++) ctx.fillRect((i * 97) % 640, 50 + (i * 53) % 300, 6, 3);
    // progress by time: clear node1 at 3, node2 at 6, shop reached 8, node4 10.5
    const openAt = [0, 3, 3, 6, 6.2, 8.5, 99, 10.8, 99];
    ED.forEach(([a, b, secret], i) => { const A = ND[a], B = ND[b]; const o = openAt[i]; const prog = clamp((u - o) / 1.0); if (prog <= 0) return; const n = 9; const shown = Math.floor(prog * n);
      for (let k = 1; k < n; k++) { if (k > shown) break; const f = k / n; ctx.fillStyle = secret ? "#f2c744" : "#f4ecd0"; ctx.beginPath(); ctx.arc(mix(A.x, B.x, f), mix(A.y, B.y, f), 3.5, 0, 7); ctx.fill(); } });
    const cleared = [false, u > 3, u > 6, false, false, u > 10.5, false, false];
    ND.forEach((n, i) => { const locked = i === 7 && u < 10.8;
      ctx.fillStyle = n.k === "shop" ? "#d9a441" : n.k === "castle" ? "#9aa3b2" : n.k === "secret" ? "#8a6fd6" : n.k === "start" ? "#c9b27a" : "#e8d9a8";
      ctx.beginPath(); ctx.arc(n.x, n.y, 18, 0, 7); ctx.fill(); ctx.strokeStyle = "#3b3322"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#2b2418"; ctx.font = "bold 12px sans-serif"; ctx.textAlign = "center"; ctx.fillText(n.k === "start" ? "S" : n.k === "shop" ? "$" : n.k === "castle" ? "C" : n.k === "secret" ? "?" : n.k, n.x, n.y + 4); ctx.textAlign = "left";
      if (cleared[i]) { ctx.fillStyle = "#ffd23c"; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 4 : 9; ctx.lineTo(n.x + 12 + Math.cos(a) * r, n.y - 14 + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); }
      if (locked) { ctx.fillStyle = "#333"; ctx.fillRect(n.x - 6, n.y + 22, 12, 9); } });
    // hero walks 0 -> 1 -> 2 -> 4 -> 5
    const route = [0, 1, 2, 4, 5]; const times = [0.5, 2.2, 5.2, 7.8, 10];
    let hx = ND[0].x, hy = ND[0].y - 26; for (let s = 0; s < route.length - 1; s++) { const t0 = times[s] + 0.6, t1 = times[s + 1]; if (u >= t1) { hx = ND[route[s + 1]].x; hy = ND[route[s + 1]].y - 26; } else if (u > t0) { const f = (u - t0) / (t1 - t0); hx = mix(ND[route[s]].x, ND[route[s + 1]].x, f); hy = mix(ND[route[s]].y, ND[route[s + 1]].y, f) - 26 - Math.abs(Math.sin(f * 12)) * 4; break; } }
    ctx.fillStyle = "#d9483b"; rrect(ctx, hx - 7, hy - 6, 14, 16, 4); ctx.fill(); ctx.fillStyle = "#f1d2b0"; ctx.beginPath(); ctx.arc(hx, hy - 11, 6, 0, 7); ctx.fill();
    tag(g, "secret path stays hidden", 400, 330, { size: 10, color: "#efe6cf" });
    vignette(g, 0.2); tag(g, "Level-select map: cleared levels reveal paths dot by dot", 16, 24, { maxW: 610, color: INK }); } });
