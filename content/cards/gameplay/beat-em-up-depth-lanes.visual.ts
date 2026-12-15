import { define, backdrop, vignette, tag, pal, css, rrect, dot, line, arrow, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// Side view floor band, characters at depths, one jumping, shadows, depth tolerance.
export default define<null>({ domain: "gameplay", seed: 51, params: { tolerance: 14 }, illustrative: true, animated: true, seconds: 10, stillAt: 3,
  alt: "A side-view street with a floor band drawn in perspective lines. Four brawler characters stand at different depths on the floor, drawn back to front so nearer ones overlap those behind, each with a contact shadow on the floor. One character jumps: its sprite rises but its shadow stays on the floor and shrinks. A depth ruler on the right shows each character's depth, and a bracket marks the depth tolerance within which an attack can hit.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t;
    const top = 150, bot = 310; ctx.fillStyle = "#3a3448"; ctx.fillRect(20, top, 520, bot - top + 20); ctx.fillStyle = "#2a2636"; ctx.fillRect(20, 60, 520, top - 60);
    ctx.strokeStyle = "rgba(255,255,255,0.08)"; for (let i = 0; i < 8; i++) { const y = top + i * 22; ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(540, y); ctx.stroke(); }
    const chars = [ { x: 120, z: 0.25, c: "#4f86d6", jump: 0 }, { x: 230 + Math.sin(T * 0.5) * 30, z: 0.7, c: "#d8a04f", jump: Math.max(0, Math.sin(T * 1.3)) * 60 }, { x: 330, z: 0.45, c: "#c0525e", jump: 0 }, { x: 430, z: 0.85, c: "#7a4fc0", jump: 0 } ];
    const fy = (z: number) => top + 20 + z * 130;
    chars.forEach(ch => { const y = fy(ch.z); const k = Math.min(1, ch.jump / 60); ctx.fillStyle = `rgba(0,0,0,${0.45 - 0.25 * k})`; ctx.beginPath(); ctx.ellipse(ch.x, y, 22 * (1 - 0.4 * k), 7 * (1 - 0.4 * k), 0, 0, 7); ctx.fill(); });
    [...chars].sort((a, b) => a.z - b.z).forEach(ch => { const y = fy(ch.z) - ch.jump; ctx.fillStyle = ch.c; rrect(ctx, ch.x - 12, y - 50, 24, 36, 5); ctx.fill(); ctx.fillStyle = "#e8c8a0"; ctx.beginPath(); ctx.arc(ch.x, y - 60, 10, 0, 7); ctx.fill(); ctx.fillStyle = ch.c; ctx.fillRect(ch.x - 10, y - 14, 8, 14); ctx.fillRect(ch.x + 2, y - 14, 8, 14); });
    // depth ruler
    const rx = 580; ctx.strokeStyle = "rgba(255,255,255,0.3)"; ctx.beginPath(); ctx.moveTo(rx, fy(0)); ctx.lineTo(rx, fy(1)); ctx.stroke();
    chars.forEach(ch => { ctx.fillStyle = ch.c; ctx.fillRect(rx - 8, fy(ch.z) - 3, 16, 6); });
    const p = chars[1]; ctx.strokeStyle = "#ffd25a"; ctx.strokeRect(rx - 14, fy(p.z) - 16, 28, 32);
    tag(g, "depth", rx, fy(0) - 16, { size: 9, color: MUTED, align: "center" });
    tag(g, "floor band: depth runs up and down", 30, 345, { size: 9, color: MUTED });
    tag(g, "jump lifts sprite, shadow stays", 250, 80, { size: 9, color: MUTED });
    vignette(g, 0.25); tag(g, "Beat-'em-up lanes: depth, jump height and shadows", 16, 24, { maxW: 610, color: INK }); } });
