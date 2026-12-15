import { define, backdrop, vignette, tag, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "ui", seed: 62, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.6,
  alt: "A panel in a 3D scene shown as a tilted card. At first its children, a title bar, a row of three buttons and a growing content area, are stacked loosely. The layout then computes: the children move into a column with padding and gaps, the three buttons spread across the row, and the content area grows to fill the remaining height. Labels show direction column, gap and grow.",
  setup: () => null,
  draw(g) { backdrop(g, "ui", false); const { ctx } = g; const u = (g.t * 10) % 10; const k = Math.min(1, Math.max(0, (u - 2) / 3)); const e = k * k * (3 - 2 * k);
    ctx.save(); ctx.translate(330, 190); ctx.transform(1, -0.12, -0.25, 0.95, 0, 0);
    const W = 300, H = 220; ctx.fillStyle = "rgba(40,48,70,0.9)"; rrect(ctx, -W / 2, -H / 2, W, H, 10); ctx.fill(); ctx.strokeStyle = "#7f8bb0"; ctx.stroke();
    const pad = 14, gap = 10;
    const loose = [[-150, -120, 90, 30], [-160, -60, 60, 30], [-40, -70, 60, 30], [60, -50, 60, 30], [-120, 10, 120, 60]];
    const title: [number, number, number, number] = [-W / 2 + pad, -H / 2 + pad, W - 2 * pad, 30];
    const bw = (W - 2 * pad - 2 * gap) / 3;
    const row = [0, 1, 2].map(i => [-W / 2 + pad + i * (bw + gap), title[1] + 30 + gap, bw, 34] as [number, number, number, number]);
    const cy = row[0][1] + 34 + gap; const content: [number, number, number, number] = [-W / 2 + pad, cy, W - 2 * pad, H / 2 - pad - cy];
    const fin = [title, ...row, content]; const cols = ["#f2c14e", "#5fa8d3", "#5fa8d3", "#5fa8d3", "#7fcf7a"];
    const names = ["title", "", "", "", "grow: 1"];
    fin.forEach((f, i) => { const l = loose[i]; const x = l[0] + (f[0] - l[0]) * e, y = l[1] + (f[1] - l[1]) * e, w = l[2] + (f[2] - l[2]) * e, h = l[3] + (f[3] - l[3]) * e;
      ctx.fillStyle = cols[i]; ctx.globalAlpha = 0.75; rrect(ctx, x, y, w, h, 4); ctx.fill(); ctx.globalAlpha = 1;
      if (names[i]) { ctx.fillStyle = "#10131c"; ctx.font = "11px monospace"; ctx.fillText(names[i], x + 6, y + 16); } });
    ctx.restore();
    tag(g, "direction: column", 24, 90, { size: 12, color: MUTED }); tag(g, "padding: 14, gap: 10", 24, 112, { size: 12, color: MUTED });
    tag(g, "row: 3 buttons, equal width", 24, 134, { size: 12, color: MUTED });
    tag(g, e < 1 ? (k > 0 ? "computing layout" : "before layout") : "layout applied", 24, 300, { size: 13, color: e < 1 && k > 0 ? "#f2c14e" : INK });
    vignette(g, 0.2); tag(g, "Flexbox layout for a panel in a 3D scene", 16, 24, { maxW: 610, color: INK }); } });
