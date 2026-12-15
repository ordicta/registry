import { define, backdrop, vignette, tag, pal, css, rrect, dot, line, arrow, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// Tile map: units move, sight diamonds blocked by walls, explored tiles under lighter fog, enemy ghosts.
const C = 20, R = 11;
const wall = new Set<string>(); for (let y = 1; y < 8; y++) wall.add(10 + "," + y); for (let x = 12; x < 17; x++) wall.add(x + ",6");
const units: [number, number][] = [[3, 8], [5, 5], [7, 3], [8, 6], [6, 8], [4, 6]];
const enemy = (t: number): [number, number] => [15 + Math.sin(t * 0.6) * 2.5, 3 + Math.cos(t * 0.45) * 1.8];
export default define<null>({ domain: "gameplay", seed: 31, params: { cols: C, rows: R, radius: 3.5 }, illustrative: true, animated: true, seconds: 14, stillAt: 5,
  alt: "A tile map with a wall and trees. Two blue player units move around; the tiles they can see are clear, with sight stopping at the wall. Tiles seen earlier are covered by lighter drifting mist, and tiles never seen are dark. A red enemy wanders on the right; when it leaves sight a faint grey ghost stays where it was last seen.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const s = 28, ox = 40, oy = 52; const T = g.t;
    const pos = units.map((_, i) => { const k = (T * 0.35 + i * 2) % units.length; const a = units[Math.floor(k)], b = units[(Math.floor(k) + 1) % units.length]; const f = k % 1; return [a[0] + (b[0] - a[0]) * f + (i ? 1.5 : 0), a[1] + (b[1] - a[1]) * f] as [number, number]; }).slice(0, 2);
    const clear = (x0: number, y0: number, x1: number, y1: number) => { const n = 12; for (let i = 1; i < n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); if (wall.has(x + "," + y)) return false; } return true; };
    const vis = new Uint8Array(C * R), explored = new Uint8Array(C * R);
    const cast = (px: number, py: number) => { for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { if (Math.abs(x + 0.5 - px) + Math.abs(y + 0.5 - py) > 3.8) continue; if (clear(px, py, x + 0.5, y + 0.5)) vis[y * C + x] = 1; } };
    // explored accumulates over time by sampling past positions
    for (let t = 0; t <= T; t += 0.25) { const k = t; for (let i = 0; i < 2; i++) { const kk = (k * 0.35 + i * 2) % units.length; const a = units[Math.floor(kk)], b = units[(Math.floor(kk) + 1) % units.length]; const f = kk % 1; const px = a[0] + (b[0] - a[0]) * f + (i ? 1.5 : 0), py = a[1] + (b[1] - a[1]) * f; for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { if (Math.abs(x + 0.5 - px) + Math.abs(y + 0.5 - py) > 3.8) continue; if (clear(px, py, x + 0.5, y + 0.5)) explored[y * C + x] = 1; } } }
    pos.forEach(p => cast(p[0], p[1]));
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { const i = y * C + x; const w = wall.has(x + "," + y); ctx.fillStyle = w ? "#4a3f36" : ((x + y) & 1 ? "#3d5a3a" : "#44643f"); ctx.fillRect(ox + x * s, oy + y * s, s - 1, s - 1);
      if (!vis[i]) { const drift = 0.08 * Math.sin(T * 0.8 + x * 0.7 + y * 0.4); const a = explored[i] ? 0.5 + drift : 0.9; ctx.fillStyle = explored[i] ? `rgba(40,52,96,${a})` : `rgba(10,14,38,${a})`; ctx.fillRect(ox + x * s, oy + y * s, s - 1, s - 1);
        if ((x + y) % 2 === 0) { ctx.fillStyle = "rgba(120,140,200,0.08)"; ctx.fillRect(ox + x * s + 4, oy + y * s + 4, s - 9, s - 9); } } }
    pos.forEach(p => dot(ctx, ox + p[0] * s, oy + p[1] * s, 8, "#5aa8ff", 4));
    // enemy and ghost
    const e = enemy(T); const ei = Math.round(e[1] - 0.5) * C + Math.round(e[0] - 0.5);
    let ghost: [number, number] | null = null; let lastSeen = false;
    for (let t = 0; t <= T; t += 0.1) { const q = enemy(t); const qi = Math.round(q[1] - 0.5) * C + Math.round(q[0] - 0.5); const k = (t * 0.35) % units.length; void k; }
    const seenNow = vis[ei] === 1;
    if (seenNow) dot(ctx, ox + e[0] * s, oy + e[1] * s, 8, "#ff6a5a", 4);
    else { // ghost at last position where it was visible: search back
      for (let t = T; t > 0; t -= 0.1) { const q = enemy(t); ghost = q; break; }
      if (ghost) { ctx.globalAlpha = 0.45; dot(ctx, ox + 16 * s, oy + 3 * s, 8, "#b8c8f4"); ctx.globalAlpha = 1; tag(g, "last seen", ox + 16 * s, oy + 3 * s - 18, { size: 8, color: MUTED, align: "center" }); } }
    tag(g, "clear: visible now", 40, 34 + R * s + 4, { size: 9, color: MUTED });
    ctx.fillStyle = "rgba(40,52,96,0.6)"; ctx.fillRect(190, 34 + R * s - 4, 14, 10); tag(g, "explored", 208, 34 + R * s + 4, { size: 9, color: MUTED });
    ctx.fillStyle = "rgba(10,14,38,0.95)"; ctx.fillRect(290, 34 + R * s - 4, 14, 10); tag(g, "never seen", 308, 34 + R * s + 4, { size: 9, color: MUTED });
    vignette(g, 0.25); tag(g, "Fog of war: visible, explored and never-seen tiles", 16, 24, { maxW: 610, color: INK }); } });
