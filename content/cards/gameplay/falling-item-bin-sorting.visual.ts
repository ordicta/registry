import { define, backdrop, vignette, tag, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
const ITEMS = [[0,0],[2,2],[1,0],[3,1],[1,1],[0,2],[2,1]];
const COL = ["#d9534f", "#5fa8d3", "#f2c14e"];
export default define<null>({ domain: "gameplay", seed: 75, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.45,
  alt: "A portrait play field with four lanes and three bins at the bottom coloured red, blue and yellow. Coloured items fall down the lanes; the lowest one glows and slides sideways to line up with its matching bin before dropping in, adding to a streak counter. One item goes into the wrong bin, is spat back out, and a strike mark lights up.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const u = (g.t * 10) % 10;
    const fx = 200, fw = 240; ctx.fillStyle = "#1f2433"; rrect(ctx, fx, 40, fw, 300, 10); ctx.fill();
    for (let b = 0; b < 3; b++) { ctx.fillStyle = COL[b]; ctx.globalAlpha = 0.8; rrect(ctx, fx + 15 + b * 75, 290, 60, 40, 6); ctx.fill(); ctx.globalAlpha = 1; }
    const step = 1.4; const idx = Math.floor(u / step); let streak = 0, strikes = 0;
    for (let i = 0; i <= idx && i < ITEMS.length; i++) { const [lane, kind] = ITEMS[i]; const wrong = i === 3; const p = Math.min(1, (u - i * step) / step);
      const bin = wrong ? (kind + 1) % 3 : kind; const lx = fx + 30 + lane * 55, bx = fx + 45 + bin * 75;
      if (i < idx) { if (wrong) strikes++; else streak++; continue; }
      const x = lx + (bx - lx) * Math.min(1, p * 1.5), y = 60 + 230 * p;
      ctx.fillStyle = COL[kind]; ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;
      if (wrong && p > 0.9) { ctx.strokeStyle = "#d9534f"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx - 10, 280); ctx.lineTo(bx + 10, 300); ctx.moveTo(bx + 10, 280); ctx.lineTo(bx - 10, 300); ctx.stroke(); ctx.lineWidth = 1; strikes++; } else if (p > 0.95 && !wrong) streak++; }
    tag(g, "streak x" + (1 + Math.floor(streak / 2)), 470, 120, { size: 14, color: "#7fcf7a" });
    tag(g, "strikes", 470, 170, { size: 13, color: MUTED }); for (let s = 0; s < 3; s++) { ctx.fillStyle = s < strikes ? "#d9534f" : "#333a4d"; ctx.fillRect(470 + s * 24, 180, 18, 18); }
    tag(g, "bins: red, blue, yellow", 40, 120, { size: 12, color: MUTED }); tag(g, "lowest item is active", 40, 140, { size: 12, color: MUTED });
    vignette(g, 0.2); tag(g, "Sort falling items into matching bins", 16, 24, { maxW: 610, color: INK }); } });
