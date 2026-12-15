import { define, backdrop, vignette, tag, pal, css, rrect, dot, line, arrow, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// Left: slices laid out separately; right: stacked with upward offsets forming a barrel, rotating.
function sliceR(k: number, n: number) { const u = k / (n - 1); return 34 + 12 * Math.sin(u * Math.PI); }
export default define<null>({ domain: "rendering", seed: 47, params: { slices: 22 }, illustrative: true, animated: true, seconds: 10, stillAt: 3,
  alt: "On the left, a column of separate flat pixel slices of a barrel, each an ellipse with plank colours, shown apart. On the right, the same slices drawn from bottom to top, each shifted slightly upward, merging into a solid barrel with a shaded side, a lit top and a dark rim, standing on a ground shadow. The barrel slowly turns, and its side shading follows the light.",
  setup: () => null,
  draw(g) { backdrop(g, "rendering", false); const { ctx } = g; const n = 22, turn = g.t * 0.6;
    const drawSlice = (cx: number, cy: number, k: number, top: boolean) => { const r = sliceR(k, n); const px = 3;
      for (let y = -r * 0.5; y <= r * 0.5; y += px) for (let x = -r; x <= r; x += px) { if ((x / r) ** 2 + (y / (r * 0.5)) ** 2 > 1) continue;
        const plank = Math.floor(((Math.atan2(y * 2, x) + turn) / (Math.PI * 2) + 1) * 10) % 2; let c = plank ? "#a8703c" : "#945f30";
        if (!top) { const shade = 0.75 + 0.25 * Math.max(0, -x / r * Math.cos(0) + 0.3); c = plank ? "#7a5028" : "#68421f"; void shade; }
        if (top && (x / r) ** 2 + (y / (r * 0.5)) ** 2 > 0.75) c = "#4a2e16";
        ctx.fillStyle = c; ctx.fillRect(Math.round(cx + x), Math.round(cy + y), px, px); } };
    for (let k = 0; k < 6; k++) drawSlice(130, 300 - k * 42, Math.round(k * (n - 1) / 5), k === 5);
    tag(g, "slices, drawn apart", 60, 330, { size: 9, color: MUTED });
    // shadow
    ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.beginPath(); ctx.ellipse(440, 300, 70, 22, 0, 0, 7); ctx.fill();
    for (let k = 0; k < n; k++) drawSlice(440, 290 - k * 7, k, k === n - 1);
    tag(g, "stacked: each slice lifted", 360, 330, { size: 9, color: MUTED });
    ctx.strokeStyle = "rgba(255,255,255,0.3)"; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(210, 190); ctx.lineTo(330, 190); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.beginPath(); ctx.moveTo(336, 190); ctx.lineTo(326, 185); ctx.lineTo(326, 195); ctx.fill();
    vignette(g, 0.25); tag(g, "Sprite stacking: flat slices become a solid prop", 16, 24, { maxW: 610, color: INK }); } });
