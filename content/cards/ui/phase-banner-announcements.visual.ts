import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Queued banners slide in, hold and slide out, with a gap; the band moves when a window opens over it.
type B = { text: string; sub: string; col: string; sticky?: boolean };
const Q: B[] = [{ text: "WAVE 3", sub: "incoming", col: "#ffb35c" }, { text: "VICTORY", sub: "all waves cleared", col: "#ffd95c" }, { text: "BOSS", sub: "hold until next", col: "#ff7a7a", sticky: true }, { text: "LEVEL UP", sub: "", col: "#8ad0ff" }];
export default define<null>({ domain: "ui", seed: 6, params: { queue: 4 }, illustrative: true, animated: true, seconds: 16, stillAt: 0.12,
  alt: "A game scene with a character and a health bar. Large outlined banner text slides in from the left across a shaded band, holds, then slides out to the right, with a short gap before the next banner. One banner stays until the next arrives. When a menu window opens over the band, the band moves down to avoid it.",
  setup: () => null,
  draw(g) { const T = g.t * 16.0; backdrop(g, "ui", false); const { ctx } = g; const t = T % 16;
    ctx.fillStyle = "#1e2a22"; ctx.fillRect(0, 230, 640, 130); ctx.fillStyle = "#6fae6a"; ctx.beginPath(); ctx.arc(320, 250, 12, 0, 7); ctx.fill(); ctx.fillRect(312, 250, 16, 26);
    ctx.fillStyle = "#2a3550"; rrect(ctx, 16, 44, 130, 16, 4); ctx.fill(); ctx.fillStyle = "#d95757"; rrect(ctx, 18, 46, 100, 12, 3); ctx.fill();
    const win = t > 11.2 && t < 15.4; if (win) { ctx.fillStyle = "#222c40"; rrect(ctx, 200, 110, 240, 90, 8); ctx.fill(); ctx.strokeStyle = "#5b6b8a"; ctx.stroke(); ctx.fillStyle = "#8fa3c4"; ctx.fillRect(216, 128, 120, 8); ctx.fillRect(216, 148, 180, 8); ctx.fillRect(216, 168, 90, 8); tag(g, "menu window", 330, 190, { size: 10, color: MUTED }); }
    // timeline: each banner enter 0.5, hold, exit 0.5, gap 0.6
    let start = 0.3; let cur: B | null = null, phase = "", f = 0, idx = -1;
    const durs = [1.8, 1.8, 3.2, 1.6];
    for (let i = 0; i < 4; i++) { const len = 0.5 + durs[i] + 0.5; if (t >= start && t < start + len) { cur = Q[i]; idx = i; const lt = t - start; if (lt < 0.5) { phase = "enter"; f = lt / 0.5; } else if (lt < 0.5 + durs[i]) { phase = "hold"; f = 1; } else { phase = "exit"; f = (lt - 0.5 - durs[i]) / 0.5; } break; } start += len + 0.6; }
    const bandY = win ? 236 : 150;
    if (cur) { const e = f * f * (3 - 2 * f); let x = 320; if (phase === "enter") x = -300 + 620 * e; if (phase === "exit") x = 320 + 700 * e;
      ctx.fillStyle = "rgba(8,10,16,0.62)"; ctx.fillRect(0, bandY - 40, 640, 80);
      ctx.fillStyle = cur.col; ctx.fillRect(0, bandY - 40, 640, 3); ctx.fillRect(0, bandY + 37, 640, 3);
      ctx.save(); ctx.font = "bold 46px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 7; ctx.strokeStyle = "#141018"; ctx.strokeText(cur.text, x, bandY - 4); ctx.fillStyle = cur.col; ctx.fillText(cur.text, x, bandY - 4);
      if (cur.sub) { ctx.font = "14px sans-serif"; ctx.fillStyle = "#f1f1f1"; ctx.fillText(cur.sub, x, bandY + 26); } ctx.restore();
      tag(g, phase + (cur.sticky ? " (sticky)" : ""), 16, 340, { size: 10, color: MUTED }); }
    else tag(g, "gap before next banner", 16, 340, { size: 10, color: MUTED });
    tag(g, "queue: " + Q.map((q, i) => i > idx ? q.text : "").filter(Boolean).join("  "), 400, 340, { size: 10, color: MUTED });
    vignette(g, 0.25); tag(g, "Phase banners: queued, slide in, hold, slide out, avoid windows", 16, 24, { maxW: 610, color: INK }); } });
