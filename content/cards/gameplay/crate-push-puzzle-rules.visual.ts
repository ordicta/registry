import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Crate pushing: hero pushes crates onto plates; a crate in a corner turns red as dead.
const W = 9, Hh = 6;
const WALL = ["#########", "#......T#", "#..##...#", "#T...#..#", "#......T#", "#########"];
export default define<null>({ domain: "gameplay", seed: 3, params: { width: W }, illustrative: true, animated: true, seconds: 12, stillAt: 0.5,
  alt: "A sokoban puzzle on a grid with walls, three target plates and three crates. The hero walks around and pushes crates one tile at a time onto the plates, sliding on an icy patch. When a crate reaches a plate the plate lights up. One crate is pushed into a corner without a plate and turns red because it can never be moved out, a dead state, and an undo arrow steps the board back.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 12; const u = T % 12;
    const s = 44, ox = 122, oy = 58;
    const floor = "#cbb48a", wall = "#5a4a3a";
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const c = WALL[y][x]; ctx.fillStyle = c === "#" ? wall : floor; ctx.fillRect(ox + x * s, oy + y * s, s - 2, s - 2);
      if (c === "T") { ctx.strokeStyle = "#b3352b"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ox + x * s + 21, oy + y * s + 21, 11, 0, 7); ctx.stroke(); } }
    ctx.fillStyle = "#a9d6ea"; ctx.fillRect(ox + 5 * s, oy + 1 * s, s - 2, s * 2 - 2); ctx.fillRect(ox + 6 * s, oy + 1 * s, s - 2, s - 2);
    tag(g, "ice", ox + 5 * s + 24, oy + 1 * s + 14, { size: 10, color: "#234" });
    // timeline of crate positions
    const key: [number, number, number][][] = [
      [[3, 1], [2, 2], [6, 4]], [[4, 1], [2, 2], [6, 4]], [[5, 1], [2, 2], [6, 4]], [[7, 1], [2, 2], [6, 4]],
      [[7, 1], [1, 2], [6, 4]], [[7, 1], [1, 3], [6, 4]], [[7, 1], [1, 3], [4, 4]], [[7, 1], [1, 3], [2, 4]],
    ];
    const step = Math.min(7, Math.floor(u / 1.1)); const undo = u > 9.6;
    const idx = undo ? 5 : step; const crates = key[idx];
    const heroPos: [number, number][] = [[2, 1], [3, 1], [4, 1], [5, 1], [3, 2], [1, 1], [1, 4], [5, 4]];
    const hp = heroPos[Math.min(idx, 7)];
    crates.forEach(([x, y], i) => { const on = WALL[y][x] === "T"; const dead = undo ? false : (u > 8.9 && i === 2 && y === 4 && x === 2);
      ctx.fillStyle = dead ? "#b3352b" : on ? "#4f9a4a" : "#a8703a"; rrect(ctx, ox + x * s + 6, oy + y * s + 6, s - 14, s - 14, 4); ctx.fill();
      ctx.strokeStyle = "#3a2614"; ctx.lineWidth = 2; ctx.stroke(); ctx.beginPath(); ctx.moveTo(ox + x * s + 8, oy + y * s + 8); ctx.lineTo(ox + x * s + s - 10, oy + y * s + s - 10); ctx.stroke(); });
    ctx.fillStyle = "#2f5fb3"; rrect(ctx, ox + hp[0] * s + 12, oy + hp[1] * s + 12, s - 26, s - 22, 5); ctx.fill(); ctx.fillStyle = "#f1d2b0"; ctx.beginPath(); ctx.arc(ox + hp[0] * s + 21, oy + hp[1] * s + 9, 7, 0, 7); ctx.fill();
    if (u > 8.9 && !undo) tag(g, "dead: crate in a corner", 14, 344, { size: 12, color: "#b3352b" });
    if (undo) { tag(g, "undo restores the previous board", 14, 344, { size: 12, color: INK }); }
    const on = crates.filter(([x, y]) => WALL[y][x] === "T").length;
    tag(g, "plates filled " + on + "/3   moves " + (undo ? 5 : step), 400, 344, { size: 12, color: INK });
    vignette(g, 0.2); tag(g, "Crate pushing: push one crate, slide on ice, find dead states", 16, 24, { maxW: 610, color: INK }); } });
