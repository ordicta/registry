import { define, backdrop, vignette, tag, pal, css, rrect, dot, line, arrow, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// Turn-order strip: current actor large at left, upcoming portraits slide, one unit hops place, one dies and fades out.
const NAMES = ["A","B","C","D","E","F","G","H"];
const TEAM = [0,1,0,0,1,1,0,1];
type U = { id: string; x: number; y: number; a: number; s: number; dead: number };
function key(t: number) { const ph = Math.floor(t / 2.2); return ph % 4; }
function orderFor(k: number) { const base = [["A","B","C","D","E","F","G","H"],["B","C","D","E","F","G","H","A"],["C","F","D","E","G","H","A","B"],["C","F","E","G","H","A","B","D"]]; return base[k]; }
export default define<null>({ domain: "ui", seed: 7, params: { slots: 6 }, illustrative: true, animated: true, seconds: 8.8,
  alt: "A turn-order strip along the top: the current actor in a large gold-framed portrait at the left, followed by smaller portraits of the next units in blue for allies and red for enemies. As turns end the strip slides left. Later a unit hops over its neighbours to a new place in the order, and a killed unit tilts and fades out while the gap closes.",
  setup: () => null,
  draw(g) { backdrop(g, "ui", false); const { ctx } = g; const p = pal("ui");
    const k = key(g.t), f = (g.t % 2.2) / 2.2; const e = f < 0.35 ? 0 : Math.min(1, (f - 0.35) / 0.45); const sm = e * e * (3 - 2 * e);
    const prev = orderFor(k), next = orderFor((k + 1) % 4);
    const x0 = 30, y = 150, big = 92, small = 62, gap = 12;
    const pos = (i: number) => i === 0 ? x0 : x0 + big + gap + (i - 1) * (small + gap);
    const U: U[] = [];
    for (const id of prev) { const i = prev.indexOf(id); const j = next.indexOf(id);
      if (j < 0) { U.push({ id, x: pos(i), y, a: 1 - sm, s: i === 0 ? big : small, dead: sm }); continue; }
      const from = pos(i), to = j === 0 ? x0 : pos(j) - (k % 4 === 1 ? 0 : 0);
      const hop = (k % 4 === 1 && id === "F") || (k % 4 === 2 && id === "D") ? Math.sin(sm * Math.PI) * 46 : 0;
      U.push({ id, x: from + (to - from) * sm, y: y - hop, a: 1, s: (i === 0 ? big : small) + ((j === 0 ? big : small) - (i === 0 ? big : small)) * sm, dead: 0 }); }
    for (const id of next) if (!prev.includes(id)) { const j = next.indexOf(id); U.push({ id, x: pos(j) + 40 * (1 - sm), y, a: sm, s: small, dead: 0 }); }
    // round divider after last upcoming of the round
    for (const u of U) { const ti = TEAM[NAMES.indexOf(u.id)]; ctx.save(); ctx.globalAlpha = u.a; ctx.translate(u.x + u.s / 2, u.y + u.s / 2); if (u.dead) ctx.rotate(u.dead * 0.6);
      ctx.fillStyle = ti ? "#7a2f3a" : "#2a4f86"; rrect(ctx, -u.s / 2, -u.s / 2, u.s, u.s, 8); ctx.fill();
      ctx.strokeStyle = u.s > 75 ? "#ffd25a" : "rgba(255,255,255,0.35)"; ctx.lineWidth = u.s > 75 ? 4 : 1.5; ctx.stroke();
      ctx.fillStyle = "#f1e9dc"; ctx.font = "bold " + Math.round(u.s * 0.45) + "px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(u.id, 0, 2);
      if (u.dead > 0.3) { ctx.strokeStyle = "#ff5a5a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-u.s / 3, -u.s / 3); ctx.lineTo(u.s / 3, u.s / 3); ctx.moveTo(u.s / 3, -u.s / 3); ctx.lineTo(-u.s / 3, u.s / 3); ctx.stroke(); }
      ctx.restore(); }
    const cur = U.find(u => u.s > 75 && u.dead === 0) ?? U[0];
    tag(g, "now", x0 + 4, 86, { size: 10, color: "#ffd25a" });
    tag(g, "upcoming", x0 + big + gap, 96, { size: 10, color: MUTED });
    ctx.fillStyle = "#3a3350"; rrect(ctx, 588, y - 14, 40, 28, 6); ctx.fill(); tag(g, "+2", 598, y + 5, { size: 12, color: INK, bg: false });
    const labels = ["turns advance", "unit hops to a new place", "killed unit fades out", "turn ends, strip slides"];
    tag(g, labels[k], 30, 290, { size: 10, color: p.a });
    dot(ctx, 40, 320, 6, "#2a4f86"); tag(g, "ally", 52, 324, { size: 9, color: MUTED });
    dot(ctx, 100, 320, 6, "#7a2f3a"); tag(g, "enemy", 112, 324, { size: 9, color: MUTED });
    vignette(g, 0.25); tag(g, "Turn-order bar: who acts next, animated as the order changes", 16, 24, { maxW: 610, color: INK }); } });
