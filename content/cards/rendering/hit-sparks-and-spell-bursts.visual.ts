import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Attacker strikes a dummy; slash, star and ring impacts in element colours, sparks along the hit direction, bigger critical.
const HITS = [{ kind: "slash", el: "fire", crit: false }, { kind: "star", el: "ice", crit: false }, { kind: "ring", el: "lightning", crit: true }, { kind: "slash", el: "ice", crit: false }];
const EL: Record<string, string[]> = { fire: ["#fff2b0", "#ff9a3c", "#e0462a"], ice: ["#f0fbff", "#8fd8ff", "#3f7fd6"], lightning: ["#ffffff", "#fff27a", "#b58cff"] };
function spark(ctx: any, x: number, y: number, s: number, col: string) { ctx.fillStyle = col; ctx.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s); }
export default define<null>({ domain: "rendering", seed: 2, params: { hits: 4 }, illustrative: true, animated: true, seconds: 8, stillAt: 0.37,
  alt: "A pixel swordsman swings at a training dummy on the right. At the contact point a short pixel impact appears: a slash streak, a star or a ring, coloured for fire, ice or lightning, with square sparks flying off in the hit direction. One hit is marked critical and shows a larger impact, more sparks and a brief white flash.",
  setup: () => null,
  draw(g) { const T = g.t * 8.0; backdrop(g, "rendering", false); const { ctx } = g; const cyc = (T % 8) / 2; const i = Math.floor(cyc), f = cyc - i; const h = HITS[i]; const cols = EL[h.el];
    ctx.fillStyle = "#23283a"; ctx.fillRect(0, 280, 640, 80);
    const swing = f < 0.3 ? f / 0.3 : f < 0.45 ? 1 : 1 - clamp((f - 0.45) / 0.3);
    const ax = 200 + swing * 30; ctx.fillStyle = "#6fb3ff"; ctx.fillRect(ax - 12, 200, 24, 50); ctx.fillRect(ax - 10, 250, 8, 30); ctx.fillRect(ax + 2, 250, 8, 30); ctx.fillStyle = "#f1d2b0"; ctx.fillRect(ax - 9, 176, 18, 22);
    ctx.save(); ctx.translate(ax + 12, 215); ctx.rotate(-1.2 + swing * 1.6); ctx.fillStyle = "#d9dee8"; ctx.fillRect(-3, -60, 6, 60); ctx.fillStyle = "#8a6a3a"; ctx.fillRect(-8, -4, 16, 4); ctx.restore();
    const flash = h.crit && f > 0.3 && f < 0.38; ctx.fillStyle = flash ? "#ffffff" : "#b08a5a"; ctx.fillRect(380, 150, 40, 130); ctx.fillStyle = flash ? "#ffffff" : "#8a6a42"; ctx.fillRect(350, 180, 100, 16);
    ctx.fillStyle = "#5a4630"; ctx.fillRect(392, 280, 16, 20);
    if (f > 0.3 && f < 0.75) { const e = (f - 0.3) / 0.45; const cx = 378, cy = 205; const R = (h.crit ? 46 : 30) * (0.5 + 0.5 * Math.min(1, e * 3)); const a = 1 - e;
      ctx.globalAlpha = a; ctx.fillStyle = cols[0];
      if (h.kind === "slash") { ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.7); for (let k = -5; k <= 5; k++) { const w = 6 - Math.abs(k); ctx.fillStyle = Math.abs(k) < 2 ? cols[0] : cols[1]; ctx.fillRect(k * 7, -w, 7, w * 2); } ctx.restore(); }
      if (h.kind === "star") { for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4; const L = k % 2 ? R * 0.6 : R; for (let s = 0; s < L; s += 5) spark(ctx, cx + Math.cos(an) * s, cy + Math.sin(an) * s, 5, s < L * 0.5 ? cols[0] : cols[1]); } }
      if (h.kind === "ring") { for (let k = 0; k < 28; k++) { const an = k / 28 * Math.PI * 2; spark(ctx, cx + Math.cos(an) * R, cy + Math.sin(an) * R * 0.8, 5, k % 3 ? cols[1] : cols[0]); } spark(ctx, cx, cy, 10, cols[0]); }
      const n = h.crit ? 16 : 8; const r = rng(i + 1); for (let k = 0; k < n; k++) { const an = -0.6 + (r() - 0.3) * 1.4; const sp = 90 + r() * 120; const sx = cx + Math.cos(an) * sp * e, sy = cy + Math.sin(an) * sp * e + 120 * e * e; spark(ctx, sx, sy, 4 + Math.round(r() * 2), k % 2 ? cols[1] : cols[2]); }
      ctx.globalAlpha = 1;
      if (h.crit && e < 0.6) tag(g, "CRITICAL", cx - 20, cy - 70, { size: 14, color: "#ffd95c" }); }
    tag(g, h.kind + " / " + h.el, 30, 330, { size: 11, color: MUTED });
    vignette(g, 0.25); tag(g, "Hit sparks: impact shape, element colours, sparks along the hit", 16, 24, { maxW: 610, color: INK }); } });
