import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Torch light tiers: pool shrinks, darkness grows.
const tiersN = [["Bright", 200, 0.15, "#f2c14e"], ["Dim", 150, 0.4, "#d9a441"], ["Dark", 100, 0.65, "#c0703a"], ["Black", 60, 0.88, "#b3352b"]] as const;
export default define<null>({ domain: "gameplay", seed: 14, params: {}, illustrative: true, animated: true, seconds: 12, stillAt: 0.6,
  alt: "A dungeon corridor seen from above with a party at the centre. A light meter at the top drains as the party walks, and the tier label changes from Bright to Dim, Dark and Black. The lit pool around the party shrinks and the surrounding darkness deepens, with pairs of eyes appearing in the dark at lower tiers, while the HUD text stays bright. A torch pickup refills the meter.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 12; const u = T % 12;
    ctx.fillStyle = "#4a4258"; ctx.fillRect(0, 40, 640, 300); ctx.fillStyle = "#3a3448"; for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) ctx.strokeRect(i * 56, 40 + j * 52, 56, 52);
    const light = u < 9.5 ? 1 - u / 10 : 0.05 + (u - 9.5) * 0.8; const ti = light > 0.75 ? 0 : light > 0.5 ? 1 : light > 0.25 ? 2 : 3; const [, rad, dark, col] = tiersN[ti];
    const cx = 320, cy = 200;
    const grd = ctx.createRadialGradient(cx, cy, rad * 0.4, cx, cy, rad); grd.addColorStop(0, "rgba(0,0,0,0)"); grd.addColorStop(1, "rgba(0,0,0," + dark + ")");
    ctx.fillStyle = "rgba(0,0,0," + dark + ")"; ctx.fillRect(0, 40, 640, 300); ctx.globalCompositeOperation = "destination-out"; const g2 = ctx.createRadialGradient(cx, cy, rad * 0.3, cx, cy, rad); g2.addColorStop(0, "rgba(0,0,0,1)"); g2.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, 7); ctx.fill(); ctx.globalCompositeOperation = "source-over";
    void grd;
    ctx.fillStyle = "#e0b070"; ctx.beginPath(); ctx.arc(cx, cy, 9, 0, 7); ctx.fill(); ctx.fillStyle = "#d9534f"; ctx.fillRect(cx - 5, cy - 20, 10, 12);
    if (ti >= 2) for (let i = 0; i < 3; i++) { const ex = 80 + i * 230, ey = 90 + (i % 2) * 190; ctx.fillStyle = "#ff4a3a"; ctx.fillRect(ex, ey, 5, 3); ctx.fillRect(ex + 10, ey, 5, 3); }
    ctx.fillStyle = "#222"; ctx.fillRect(200, 50, 240, 12); ctx.fillStyle = col; ctx.fillRect(200, 50, 240 * clamp(light), 12);
    tag(g, "Light: " + tiersN[ti][0], 270, 80, { size: 13, color: "#fff" });
    if (u > 9.5) { ctx.fillStyle = "#f2c14e"; ctx.fillRect(400, 250, 8, 20); tag(g, "torch +", 414, 266, { size: 11, color: "#fff" }); }
    tag(g, "loot x" + [1, 1.2, 1.5, 2][ti], 20, 330, { size: 12, color: "#fff" });
    vignette(g, 0.2); tag(g, "Torchlight tiers: less light, smaller pool, higher risk", 16, 24, { maxW: 610, color: INK }); } });
