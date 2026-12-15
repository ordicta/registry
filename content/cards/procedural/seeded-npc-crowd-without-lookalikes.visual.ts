import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
const R0 = rng(12);
const people = Array.from({ length: 24 }, () => ({ skin: ["#f1c9a5", "#c68a5a", "#8a5a3a", "#e0b090"][Math.floor(R0() * 4)], hair: ["#2b1b12", "#8a5a2a", "#d9b44a", "#777"][Math.floor(R0() * 4)], top: ["#b3403a", "#3f6fb5", "#4f8a4a", "#8a6fd6", "#d9a441"][Math.floor(R0() * 5)], hs: Math.floor(R0() * 3) }));
export default define<null>({ domain: "procedural", seed: 62, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.6,
  alt: "A row of candidate townsfolk appears one at a time on top, each built from skin, hair and clothing parts. Below, the accepted crowd fills up. A candidate that looks too much like someone already accepted is marked rejected with a cross and skipped, and accepted candidates drop into the crowd, so everyone in the crowd looks different.",
  setup: () => null,
  draw(g) { backdrop(g, "procedural", false); const { ctx } = g; const T = g.t * 10; const u = T % 10;
    function p(x: number, y: number, q: typeof people[0], a = 1) { ctx.globalAlpha = a; ctx.fillStyle = q.top; rrect(ctx, x - 14, y, 28, 36, 5); ctx.fill(); ctx.fillStyle = q.skin; ctx.beginPath(); ctx.arc(x, y - 12, 13, 0, 7); ctx.fill(); ctx.fillStyle = q.hair; if (q.hs === 0) ctx.fillRect(x - 13, y - 26, 26, 8); else if (q.hs === 1) { ctx.beginPath(); ctx.arc(x, y - 15, 14, Math.PI, 0); ctx.fill(); } else ctx.fillRect(x - 15, y - 24, 30, 5); ctx.globalAlpha = 1; }
    const accepted: number[] = []; const k = Math.floor(u / 0.8);
    for (let i = 0; i < Math.min(k, 20); i++) { const q = people[i]; const dup = accepted.some(j => people[j].top === q.top && people[j].hair === q.hair && people[j].hs === q.hs); if (!dup && accepted.length < 8) accepted.push(i); }
    const cur = Math.min(k, 19); p(320, 80, people[cur]); tag(g, "candidate", 290, 140, { size: 11, color: MUTED });
    const q = people[cur]; const dup = accepted.includes(cur) === false && accepted.some(j => people[j].top === q.top && people[j].hair === q.hair && people[j].hs === q.hs);
    if (dup) tag(g, "too similar: rejected", 370, 100, { size: 12, color: "#d9534f" }); else if (accepted.includes(cur)) tag(g, "accepted", 370, 100, { size: 12, color: "#7fcf7a" });
    ctx.strokeStyle = "#444"; ctx.beginPath(); ctx.moveTo(20, 170); ctx.lineTo(620, 170); ctx.stroke();
    accepted.forEach((j, i) => p(60 + i * 74, 240, people[j]));
    tag(g, "crowd " + accepted.length + "/8, minimum look distance kept", 20, 330, { size: 12, color: INK });
    vignette(g, 0.2); tag(g, "Seeded townsfolk without look-alikes", 16, 24, { maxW: 610, color: INK }); } });
