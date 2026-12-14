import { define, backdrop, vignette, tag, pal, css, glowLine, dot, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
// Bounce curve and placement search from the Game DNA damage numbers module.
function bounceY(a: number, D: number, Hh: number) { const s = a / D; const arc = (u: number, h: number) => -Math.round(h * 4 * u * (1 - u));
  if (s < 0.2) return arc(s / 0.2, Hh); if (s < 0.23) return Hh >= 2 ? 1 : 0; if (s < 0.33) return arc((s - 0.23) / 0.1, Hh * 0.3); if (s < 0.35) return Hh >= 8 ? 1 : 0;
  if (s < 0.41) return arc((s - 0.35) / 0.06, Hh * 0.12); if (s < 0.78) return 0; return -Math.round((s - 0.78) / 0.22 * 4); }
const N = 300;
export default define<null>({ domain: "gameplay", seed: 5, params: { life: 60, bounce: 10 }, illustrative: false, animated: true, seconds: 10,
  alt: "Left, a chart of one damage number's height over its life: it rises and falls in an arc, lands with a one-pixel overshoot, bounces twice more, holds still, then drifts up as it fades. Right, a crowded battle grid where numbers appear above units; each new number is placed in a nearby free spot, avoiding health bars and other units, and repeated hits on one unit merge into a single total.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const p = pal("gameplay"); const t = g.t;
    const gx = 30, gy = 60, gw = 250, gh = 220; ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.strokeRect(gx, gy, gw, gh);
    const pts: [number, number][] = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * 60; pts.push([gx + i / 120 * gw, gy + 150 + bounceY(a, 60, 10) * 6]); }
    glowLine(ctx, pts, p.glow, 2, 6);
    const k = (t * 2) % 1; const a = k * 60; dot(ctx, gx + k * gw, gy + 150 + bounceY(a, 60, 10) * 6, 5, INK, 6);
    ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.beginPath(); ctx.moveTo(gx, gy + 150); ctx.lineTo(gx + gw, gy + 150); ctx.stroke();
    ["rise", "bounce", "hold", "drift"].forEach((s, i) => tag(g, s, gx + [0.08, 0.28, 0.58, 0.88][i] * gw, gy + gh - 8, { size: 9, align: "center", color: MUTED }));
    tag(g, "height over life", gx + 6, gy + 16, { size: 9 });
    // right: grid fight
    const ox = 320, oy = 60, cell = 44; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { ctx.strokeStyle = "rgba(255,255,255,0.07)"; ctx.strokeRect(ox + c * cell, oy + r * cell, cell, cell); }
    const units = [[1, 2], [3, 1], [4, 3], [2, 4]];
    units.forEach(([c, r], i) => { const x = ox + c * cell, y = oy + r * cell; ctx.fillStyle = i === 0 ? css(p.A) : css(p.B, 0.85); ctx.fillRect(x + 10, y + 12, 24, 26); ctx.fillStyle = "#0b1118"; ctx.fillRect(x + 6, y + 4, 32, 4); ctx.fillStyle = "#5fd38a"; ctx.fillRect(x + 6, y + 4, 22, 4); });
    const cyc = (t * 3) % 1; const step = Math.floor(t * 3) % 4;
    const spots: [number, number, string][] = [[1, 2, "12"], [3, 1, "7"], [1, 2, "19"], [4, 3, "25"]];
    spots.forEach(([c, r, txt], i) => { if (i > step) return; const age = (step - i + cyc) / 4 * 60 * 1.2; if (age > 60) return;
      const x = ox + c * cell + 22 + (i === 2 ? 46 : 0), y = oy + r * cell - 2 + bounceY(age, 60, 10) * 1.6 - (i === 3 ? 0 : 0);
      const alpha = age / 60 < 0.78 ? 1 : 1 - (age / 60 - 0.78) / 0.22 * 0.8; ctx.font = "bold 16px ui-monospace, monospace"; ctx.textAlign = "center";
      ctx.lineWidth = 3; ctx.strokeStyle = "rgba(0,0,0," + alpha + ")"; ctx.strokeText(txt, x, y); ctx.fillStyle = (i === 3 ? "#ffd166" : "rgba(255,255,255,1)").replace("1)", alpha + ")"); ctx.globalAlpha = alpha; ctx.fillStyle = i === 3 ? "#ffd166" : "#ffffff"; ctx.fillText(txt, x, y); ctx.globalAlpha = 1; });
    tag(g, "merged total", ox + 2 * cell + 22, oy + 5 * cell + 16, { size: 9, align: "center", color: MUTED });
    vignette(g, 0.25); tag(g, "Damage numbers: bounce, hold, drift, and land in a free spot near their own unit", 16, 24, { maxW: 610, color: INK }); } });
