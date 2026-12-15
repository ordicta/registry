import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Toasts slide in from the right, stack, move below a HUD panel, hold and leave.
type T = { at: number; title: string; sub: string; c: string };
const TS: T[] = [{ at: 0.4, title: "Achievement", sub: "First steps", c: "#f2c744" }, { at: 1.6, title: "Quest updated", sub: "Find the key 1/3", c: "#6fd48a" }, { at: 2.8, title: "Item gained", sub: "Iron sword", c: "#7fb3ff" }, { at: 4.2, title: "Achievement", sub: "Treasure hunter", c: "#f2c744" }, { at: 6.0, title: "Level up", sub: "Now level 5", c: "#c79bff" }];
export default define<null>({ domain: "ui", seed: 2, params: { toasts: 5 }, illustrative: true, animated: true, seconds: 11, stillAt: 0.42,
  alt: "A game view with a minimap panel in the top-right corner. Notification cards slide in from the right edge below the minimap, stack downward in a column, stay for a while and slide back out. When a card leaves, the cards below move up to close the gap.",
  setup: () => null,
  draw(g) { const T = g.t * 11.0; backdrop(g, "ui", false); const { ctx } = g; const t = T % 11;
    ctx.fillStyle = "#23301f"; ctx.fillRect(0, 40, 640, 320);
    ctx.fillStyle = "#1b2433"; ctx.beginPath(); ctx.arc(556, 96, 44, 0, 7); ctx.fill(); ctx.strokeStyle = "#6b7c99"; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "#6fae6a"; ctx.fillRect(540, 84, 30, 22);
    tag(g, "minimap", 532, 156, { size: 10, color: MUTED });
    const cw = 190, ch = 44, life = 4.2;
    const live = TS.map((s, i) => ({ s, i, age: t - s.at })).filter(o => o.age > 0 && o.age < life);
    live.sort((a, b) => a.s.at - b.s.at);
    live.forEach((o, k) => { const targetY = 156 + k * (ch + 8);
      const inF = clamp(o.age / 0.4), outF = clamp((o.age - (life - 0.4)) / 0.4); const e = inF * inF * (3 - 2 * inF);
      const x = 640 - (cw + 16) * e + (cw + 16) * outF * outF;
      ctx.globalAlpha = 1 - outF * 0.5; ctx.fillStyle = "#1a2030"; rrect(ctx, x, targetY, cw, ch, 7); ctx.fill(); ctx.fillStyle = o.s.c; rrect(ctx, x, targetY, 5, ch, 2); ctx.fill();
      ctx.fillStyle = o.s.c; ctx.font = "bold 12px sans-serif"; ctx.fillText(o.s.title, x + 16, targetY + 18); ctx.fillStyle = "#d6deea"; ctx.font = "11px sans-serif"; ctx.fillText(o.s.sub, x + 16, targetY + 34); ctx.globalAlpha = 1; });
    tag(g, "cards stack below the minimap", 330, 348, { size: 10, color: MUTED });
    vignette(g, 0.25); tag(g, "Toasts: slide in, stack, avoid HUD, hold, slide out", 16, 24, { maxW: 610, color: INK }); } });
