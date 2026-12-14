import { define, backdrop, vignette, tag, pal, css, glowLine, dot, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
// Farming: dawn growth only for watered plots in season; plots dry; rain waters tilled plots; season change withers.
const DAYS = 12;
type Plot = { tilled: boolean; watered: boolean; growth: number; dead: boolean; seasonOk: boolean };
function dayState(day: number) { const plots: Plot[] = []; for (let i = 0; i < 12; i++) plots.push({ tilled: true, watered: i % 3 !== 2, growth: 0, dead: false, seasonOk: true });
  const rain = [false, false, true, false, false, false, true, false, false, false, false, false];
  for (let d = 1; d <= day; d++) { const season = d >= 9 ? 1 : 0;
    plots.forEach((pl, i) => { if (i % 4 === 3) pl.seasonOk = season === 0; if (pl.dead) { } else if (!pl.seasonOk) pl.dead = true; else if (pl.watered && pl.growth < 4) pl.growth++; if (i % 3 !== 2 || rain[d - 1]) pl.watered = true; else pl.watered = rain[d - 1]; pl.watered = rain[d - 1] ? true : i % 3 !== 2; }); }
  return { plots, season: day >= 9 ? "summer" : "spring", rain: rain[day] ?? false }; }
export default define<null>({ domain: "gameplay", seed: 5, params: { days: DAYS }, illustrative: false, animated: true, seconds: 12,
  alt: "A small farm grid of twelve plots over twelve days. Watered plots show darker soil and their crops grow one stage each dawn, passing from sprout to ripe; plots left dry do not grow. On a rainy day every tilled plot is watered. When the season changes, crops that do not grow in the new season turn brown and wither. A day and season label sits above the grid.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const day = Math.min(DAYS - 1, Math.floor(g.t * DAYS)); const { plots, season, rain } = dayState(day);
    const T = 62, ox = 40, oy = 70;
    plots.forEach((pl, i) => { const x = ox + (i % 4) * T, y = oy + Math.floor(i / 4) * T;
      ctx.fillStyle = pl.watered ? "#3b2a1c" : "#6b4a2c"; ctx.fillRect(x, y, T - 4, T - 4); ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.strokeRect(x, y, T - 4, T - 4);
      const cx = x + (T - 4) / 2, cy = y + T - 12;
      if (pl.dead) { ctx.strokeStyle = "#8a7040"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 6, cy - 14); ctx.stroke(); return; }
      const st = pl.growth >= 4 ? 4 : Math.min(3, Math.floor(pl.growth * 4 / 4)); const hgt = 6 + st * 7;
      ctx.strokeStyle = "#4f9a3a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - hgt); ctx.stroke();
      ctx.fillStyle = st >= 4 ? "#f0b43c" : "#6cc24a"; if (st > 0) { ctx.beginPath(); ctx.ellipse(cx - 6, cy - hgt * 0.6, 6, 3, -0.5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(cx + 6, cy - hgt * 0.8, 6, 3, 0.5, 0, 7); ctx.fill(); }
      if (st >= 4) dot(ctx, cx, cy - hgt - 3, 5, "#f0b43c"); });
    tag(g, "day " + (day + 1) + "  " + season + (rain ? "  rain" : ""), ox, 58, { size: 12 });
    const lx = 330; [["watered soil", "#3b2a1c"], ["dry soil", "#6b4a2c"], ["ripe crop", "#f0b43c"], ["growing crop", "#6cc24a"]].forEach(([s, c], i) => { ctx.fillStyle = c; ctx.fillRect(lx, 80 + i * 36, 22, 22); tag(g, s, lx + 32, 96 + i * 36, { size: 10 }); });
    ctx.strokeStyle = "#8a7040"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx + 11, 244); ctx.lineTo(lx + 17, 228); ctx.stroke(); tag(g, "withered, out of season", lx + 32, 240, { size: 10 });
    tag(g, "growth at dawn needs", lx, 280, { size: 10, color: MUTED }); tag(g, "water yesterday and", lx, 296, { size: 10, color: MUTED }); tag(g, "the right season", lx, 312, { size: 10, color: MUTED });
    vignette(g, 0.25); tag(g, "Farming: daily growth for watered crops, rain, seasons that wither", 16, 24, { maxW: 610, color: INK }); } });
