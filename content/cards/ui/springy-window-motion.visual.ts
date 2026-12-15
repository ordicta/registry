import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Window pops open with overshoot, rows stagger, closes faster; curve plotted on right.
function zeta(b: number) { if (b < 0.01) return 0.99; const l = Math.log(b); return Math.min(0.99, -l / Math.sqrt(Math.PI * Math.PI + l * l)); }
function spring(e: number, b: number) { if (e <= 0) return 0; if (e >= 1) return 1; const z = zeta(b), wn = 5.8 / z, wd = wn * Math.sqrt(1 - z * z), env = Math.exp(-z * wn * e); return 1 - env * (Math.cos(wd * e) + (z * wn / wd) * Math.sin(wd * e)); }
const close = (c: number) => { c = clamp(c); return c * (1.5 - 0.5 * c); };
export default define<null>({ domain: "ui", seed: 2, params: { overshoot: 0.12 }, illustrative: true, animated: true, seconds: 8, stillAt: 0.2,
  alt: "Left: a menu window pops open from small to full size, slightly overshooting and settling, its four list rows sliding in one after another, then the window closes quickly. Right: a plot of the open curve rising past 1 and settling, and the close curve falling, with the open and close durations marked.",
  setup: () => null,
  draw(g) { backdrop(g, "ui", false); const { ctx } = g; const T = g.t * 8; const u = T % 8;
    let s = 0, closing = 0, rowsT = 0;
    if (u < 0.3) s = 0; else if (u < 1.3) s = spring((u - 0.3) / 1.0, 0.12); else if (u < 5.2) s = 1; else if (u < 5.9) { closing = close((u - 5.2) / 0.7); s = 1 - closing; } else s = 0;
    rowsT = u - 0.5;
    const cx = 190, cy = 200, w = 250, h = 210;
    if (s > 0.001) { ctx.save(); ctx.globalAlpha = clamp(s * 1.5); ctx.translate(cx, cy); ctx.scale(Math.max(0.01, s), Math.max(0.01, s)); ctx.translate(-cx, -cy);
      ctx.fillStyle = "#1d2740"; rrect(ctx, cx - w / 2, cy - h / 2, w, h, 12); ctx.fill(); ctx.strokeStyle = "#8fb4ff"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#f2c744"; ctx.font = "bold 18px sans-serif"; ctx.textAlign = "center"; ctx.fillText("OPTIONS", cx, cy - h / 2 + 32); ctx.textAlign = "left";
      ["Sound", "Music", "Controls", "Back"].forEach((r, i) => { const p = clamp((rowsT - i * 0.12) / 0.35); const e = 1 - Math.pow(1 - p, 3); if (p <= 0) return; ctx.globalAlpha = clamp(s * 1.5) * p; ctx.fillStyle = i === 0 ? "#2f4470" : "#26334f"; rrect(ctx, cx - w / 2 + 20 + (1 - e) * 40, cy - h / 2 + 52 + i * 36, w - 40, 28, 6); ctx.fill(); ctx.fillStyle = INK; ctx.font = "13px sans-serif"; ctx.fillText(r, cx - w / 2 + 34 + (1 - e) * 40, cy - h / 2 + 71 + i * 36); });
      ctx.restore(); }
    const phase = u < 1.3 ? "opening (spring, 12% overshoot)" : u < 5.2 ? "open, rows staggered" : u < 5.9 ? "closing (faster)" : "closed";
    tag(g, phase, 90, 335, { size: 11, color: MUTED });
    // plot
    const px = 400, py = 80, pw = 210, ph = 200;
    ctx.strokeStyle = "#3a4664"; ctx.lineWidth = 1; ctx.strokeRect(px, py, pw, ph);
    const yOf = (v: number) => py + ph - 20 - v * (ph - 60) / 1.2;
    ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(px, yOf(1)); ctx.lineTo(px + pw, yOf(1)); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = "#7fd1ff"; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 80; i++) { const e = i / 80; const x = px + e * pw * 0.55, y = yOf(spring(e, 0.12)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    ctx.strokeStyle = "#ffb27a"; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const c = i / 40; const x = px + pw * 0.62 + c * pw * 0.36, y = yOf(1 - close(c)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    tag(g, "open", px + 30, py + ph + 16, { size: 10, color: "#7fd1ff" }); tag(g, "close", px + 150, py + ph + 16, { size: 10, color: "#ffb27a" });
    tag(g, "1.0", px + 4, yOf(1) - 6, { size: 9, color: MUTED });
    vignette(g, 0.25); tag(g, "Springy UI: elastic open, staggered rows, quicker close", 16, 24, { maxW: 610, color: INK }); } });
