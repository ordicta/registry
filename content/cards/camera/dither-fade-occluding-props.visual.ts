import { define, backdrop, vignette, tag, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "camera", seed: 74, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.5,
  alt: "A third-person view behind a small hero walking across a courtyard. A stone pillar passes between the camera and the hero; as it covers the hero it breaks up into an ordered dither pattern of dots so the hero stays visible through it, then fills back in as a solid pillar once it no longer blocks the view. A coverage meter shows the pillar's fade.",
  setup: () => null,
  draw(g) { backdrop(g, "camera", false); const { ctx } = g; const u = ((g.t * 10) % 10) / 10;
    ctx.fillStyle = "#3b4256"; ctx.fillRect(20, 250, 600, 90);
    const hx = 320; ctx.fillStyle = "#5fa8d3"; rrect(ctx, hx - 14, 190, 28, 60, 8); ctx.fill(); ctx.beginPath(); ctx.arc(hx, 180, 12, 0, 7); ctx.fill();
    const px = 80 + u * 480; const blocking = Math.abs(px - hx) < 50; const cov = blocking ? 0.12 : 1;
    const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
    for (let y = 90; y < 260; y += 4) for (let x = px - 26; x < px + 26; x += 4) { const bx = Math.floor((x - px + 26) / 4) % 4, by = Math.floor((y - 90) / 4) % 4; const th = (B[by][bx] + 0.5) / 16; if (th <= cov) { ctx.fillStyle = "#b9a98a"; ctx.fillRect(x, y, 4, 4); } }
    ctx.fillStyle = "#8a7a60"; if (cov === 1) { ctx.fillRect(px - 32, 80, 64, 12); ctx.fillRect(px - 32, 258, 64, 10); }
    tag(g, "pillar coverage " + Math.round(cov * 100) + "%", 440, 60, { size: 12, color: blocking ? "#f2c14e" : INK });
    tag(g, blocking ? "between camera and hero: dithered" : "not blocking: solid", 440, 80, { size: 11, color: MUTED });
    tag(g, "camera behind the hero", 24, 330, { size: 11, color: MUTED });
    vignette(g, 0.2); tag(g, "Occluding props fade with ordered dithering", 16, 24, { maxW: 610, color: INK }); } });
