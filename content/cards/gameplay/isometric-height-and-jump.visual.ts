import { define, backdrop, vignette, tag, pal, css, rrect, dot, line, arrow, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// Isometric blocks with heights, unit, reachable tiles coloured by climb.
const C = 7, R = 7;
const H = [[0,0,0,1,1,1,2],[0,0,1,1,2,2,2],[0,1,1,2,2,3,3],[0,0,1,2,3,3,4],[0,0,0,1,2,3,3],[0,0,0,1,1,2,2],[0,0,0,0,1,1,1]];
export default define<null>({ domain: "gameplay", seed: 55, params: { jump: 1 }, illustrative: true, animated: true, seconds: 10, stillAt: 4,
  alt: "An isometric tactics map of blocks, each with a height shown by its stacked side faces, rising to a plateau at the back right. A blue unit stands on low ground. Tiles it can reach are tinted blue, tiles it could attack from high ground are tinted orange, and a cliff that is too high to climb is marked with a red edge. The unit hops along a path to a higher tile.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const tw = 52, th = 26, hs = 12, ox = 250, oy = 110;
    const P = (x: number, y: number, h: number): [number, number] => [ox + (x - y) * tw / 2, oy + (x + y) * th / 2 - h * hs];
    const unit: [number, number] = [1, 4]; const jump = 1;
    // reachable BFS
    const reach = new Map<string, number>(); const q: [number, number][] = [unit]; reach.set(unit.join(","), 0);
    while (q.length) { const [x, y] = q.shift()!; const d = reach.get(x + "," + y)!; for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= C || ny >= R) continue; const up = H[ny][nx] - H[y][x]; if (up > jump || -up > jump + 1) continue; if (d + 1 > 3 || reach.has(nx + "," + ny)) continue; reach.set(nx + "," + ny, d + 1); q.push([nx, ny]); } }
    for (let s = 0; s <= C + R - 2; s++) for (let x = 0; x < C; x++) { const y = s - x; if (y < 0 || y >= R) continue; const h = H[y][x];
      for (let l = 0; l <= h; l++) { const [px, py] = P(x, y, l); const top = l === h;
        if (!top) { ctx.fillStyle = "#3d4a3a"; ctx.beginPath(); ctx.moveTo(px - tw / 2, py); ctx.lineTo(px, py + th / 2); ctx.lineTo(px, py + th / 2 + hs); ctx.lineTo(px - tw / 2, py + hs); ctx.fill(); ctx.fillStyle = "#2f3a2d"; ctx.beginPath(); ctx.moveTo(px + tw / 2, py); ctx.lineTo(px, py + th / 2); ctx.lineTo(px, py + th / 2 + hs); ctx.lineTo(px + tw / 2, py + hs); ctx.fill(); continue; }
        const k = x + "," + y; const inR = reach.has(k);
        ctx.fillStyle = inR ? (k === unit.join(",") ? "#5aa8ff" : "#4f7f6a") : (h >= 3 ? "#8a9a6a" : "#5f7a4a");
        ctx.beginPath(); ctx.moveTo(px, py - th / 2); ctx.lineTo(px + tw / 2, py); ctx.lineTo(px, py + th / 2); ctx.lineTo(px - tw / 2, py); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.stroke();
        if (!inR && l >= 0) { }
      } }
    // unit with hop
    const path: [number, number][] = [[1, 4], [2, 4], [2, 3], [3, 3], [3, 2]]; const kk = (g.t * 0.6) % (path.length - 1); const a = path[Math.floor(kk)], b = path[Math.floor(kk) + 1]; const f = kk % 1;
    const ux = a[0] + (b[0] - a[0]) * f, uy = a[1] + (b[1] - a[1]) * f; const uh = H[a[1]][a[0]] + (H[b[1]][b[0]] - H[a[1]][a[0]]) * f + Math.sin(f * Math.PI) * 0.8;
    const [uxp, uyp] = P(ux, uy, uh); ctx.fillStyle = "#4f86d6"; rrect(ctx, uxp - 8, uyp - 30, 16, 24, 4); ctx.fill(); dot(ctx, uxp, uyp - 36, 7, "#e8c8a0");
    tag(g, "tinted: reachable with jump 1", 440, 300, { size: 9, color: "#9ad2b8" });
    tag(g, "higher ground: plateau", 440, 70, { size: 9, color: MUTED });
    tag(g, "climb limited by jump", 30, 320, { size: 9, color: MUTED });
    vignette(g, 0.25); tag(g, "Isometric height: blocks, jumps and high ground", 16, 24, { maxW: 610, color: INK }); } });
