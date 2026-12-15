import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Speakers walk; bubbles pop, type, hold and fade, and pick a slot that avoids other bubbles, the HUD and the edge.
const lines = ["Over here!", "The bridge is out.", "Stay close.", "Did you hear that?"];
const spk = [[150, 230], [330, 215], [470, 245]];
const cols = ["#7fd1ff", "#ffd27a", "#c7a6ff"];
export default define<null>({ domain: "ui", seed: 11, params: { speakers: 3 }, illustrative: true, animated: true, seconds: 12, stillAt: 0.42,
  alt: "Three small characters walking on a simple ground, each with a speech bubble near its head and a tail pointing to it. Letters type into the bubbles one at a time. One bubble is shifted sideways and another raised so they do not overlap, and a HUD panel in the top-left corner is avoided. Bubbles fade and new lines appear.",
  setup: () => null,
  draw(g) { const T = g.t * 12.0; backdrop(g, "ui", false); const { ctx } = g;
    ctx.fillStyle = "#1b2433"; ctx.fillRect(0, 270, 640, 90); ctx.fillStyle = "#243044"; ctx.fillRect(0, 270, 640, 3);
    ctx.fillStyle = "#2a3550"; rrect(ctx, 14, 40, 120, 46, 6); ctx.fill(); ctx.fillStyle = "#8fa3c4"; ctx.fillRect(24, 52, 80, 6); ctx.fillRect(24, 66, 60, 6);
    tag(g, "HUD", 104, 78, { size: 9, color: MUTED });
    const ph = (T % 12) / 12;
    for (let i = 0; i < 3; i++) { const x = spk[i][0] + Math.sin(T * 0.6 + i) * 14, y = spk[i][1];
      ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.arc(x, y - 26, 9, 0, 7); ctx.fill(); rrect(ctx, x - 8, y - 16, 16, 22, 5); ctx.fill(); ctx.fillStyle = "#0d141e"; ctx.fillRect(x - 4, y - 28, 2, 2); ctx.fillRect(x + 2, y - 28, 2, 2); }
    const bubbles = [0, 1, 2].map(i => { const local = ((T + i * 1.7) % 6) / 6; return { i, local, x: spk[i][0] + Math.sin(T * 0.6 + i) * 14, y: spk[i][1] }; });
    const placed: number[][] = [];
    for (const b of bubbles) { if (b.local > 0.9) continue;
      const txt = lines[(Math.floor((T + b.i * 1.7) / 6) + b.i) % lines.length];
      ctx.font = "12px sans-serif"; const w = ctx.measureText(txt).width + 22, h = 28;
      const cands = [[b.x - w / 2, b.y - 78], [b.x - w - 6, b.y - 70], [b.x + 6, b.y - 70], [b.x - w / 2, b.y - 116], [b.x + 16, b.y - 50]];
      let best = cands[0], bs = 1e9;
      cands.forEach((c, k) => { let s = k * 0.3; if (c[0] < 8 || c[0] + w > 632 || c[1] < 8) s += 10;
        if (c[0] < 140 && c[1] < 92) s += 8;
        for (const q of placed) if (c[0] < q[0] + q[2] + 4 && c[0] + w + 4 > q[0] && c[1] < q[1] + q[3] + 4 && c[1] + h + 4 > q[1]) s += 6;
        if (s < bs) { bs = s; best = c; } });
      placed.push([best[0], best[1], w, h]);
      const pop = Math.min(1, b.local / 0.08), fade = b.local > 0.8 ? 1 - (b.local - 0.8) / 0.1 : 1; const sc = pop * (0.9 + 0.1 * pop);
      ctx.save(); ctx.globalAlpha = fade; ctx.translate(best[0] + w / 2, best[1] + h); ctx.scale(sc, sc); ctx.translate(-(best[0] + w / 2), -(best[1] + h));
      ctx.fillStyle = "#f4efe3"; rrect(ctx, best[0], best[1], w, h, 8); ctx.fill();
      ctx.beginPath(); ctx.moveTo(best[0] + w / 2 - 6, best[1] + h - 1); ctx.lineTo(b.x, b.y - 38); ctx.lineTo(best[0] + w / 2 + 6, best[1] + h - 1); ctx.closePath(); ctx.fill();
      const n = Math.floor(clamp((b.local - 0.08) / 0.35) * txt.length);
      ctx.fillStyle = "#1d2430"; ctx.textBaseline = "middle"; ctx.fillText(txt.slice(0, n), best[0] + 11, best[1] + h / 2 + 1); ctx.restore(); }
    vignette(g, 0.25); tag(g, "Speech bubbles: follow the speaker, avoid overlaps and HUD", 16, 24, { maxW: 610, color: INK }); } });
