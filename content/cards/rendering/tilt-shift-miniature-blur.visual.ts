import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Top-down village drawn sharp in a horizontal band, blurred above and below; band moves.
function village(ctx: any, blur: number) { ctx.save(); if (blur > 0) ctx.filter = "blur(" + blur.toFixed(1) + "px)";
  ctx.fillStyle = "#5d8f45"; ctx.fillRect(0, 40, 640, 320);
  ctx.fillStyle = "#c9b27a"; ctx.fillRect(0, 190, 640, 26); ctx.fillRect(300, 40, 26, 320);
  const hs: [number, number, string][] = [[60, 70, "#c8553d"], [150, 90, "#d98b3a"], [400, 60, "#b5493a"], [520, 100, "#c8553d"], [80, 250, "#d98b3a"], [200, 270, "#b5493a"], [420, 260, "#c8553d"], [540, 280, "#d98b3a"]];
  for (const [x, y, c] of hs) { ctx.fillStyle = "#efe0c0"; ctx.fillRect(x, y + 16, 50, 34); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - 6, y + 18); ctx.lineTo(x + 25, y - 8); ctx.lineTo(x + 56, y + 18); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = "#2f6b35"; for (const [x, y] of [[250, 80], [470, 170], [140, 180], [360, 300], [600, 200], [30, 320]]) { ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill(); }
  ctx.restore(); }
export default define<null>({ domain: "rendering", seed: 2, params: { band: 0.18 }, illustrative: true, animated: true, seconds: 10, stillAt: 0.5,
  alt: "A top-down village with houses, trees and crossing paths. A horizontal band across the middle stays sharp, while the top and bottom of the picture are blurred, more so farther from the band, so the village looks like a miniature model. The sharp band slowly moves up and down. A small HUD panel in the corner stays sharp.",
  setup: () => null,
  draw(g) { backdrop(g, "rendering", false); const { ctx } = g; const T = g.t * 10;
    const cy = 200 + Math.sin(T / 10 * Math.PI * 2) * 60; const half = 34, fall = 70;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 40, 640, 320); ctx.clip();
    village(ctx, 5);
    for (let y = 40; y < 360; y += 4) { const d = Math.abs(y + 2 - cy); const r = clamp((d - half) / fall); const s = r * r * (3 - 2 * r); if (s >= 0.98) continue;
      ctx.save(); ctx.beginPath(); ctx.rect(0, y, 640, 4); ctx.clip(); ctx.globalAlpha = 1 - s; village(ctx, 0); ctx.restore(); }
    ctx.restore();
    ctx.fillStyle = "#1b2433"; rrect(ctx, 14, 50, 110, 16, 4); ctx.fill(); ctx.fillStyle = "#d95757"; rrect(ctx, 16, 52, 80, 12, 3); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(0, cy - half); ctx.lineTo(640, cy - half); ctx.moveTo(0, cy + half); ctx.lineTo(640, cy + half); ctx.stroke(); ctx.setLineDash([]);
    tag(g, "sharp band", 560, cy + 4, { size: 10, color: INK });
    vignette(g, 0.2); tag(g, "Tilt-shift: sharp focus band, blur grows away from it", 150, 24, { maxW: 480, color: INK }); } });
