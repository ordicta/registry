import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
const R0 = rng(3); const own = Array.from({ length: 60 }, () => Math.floor(R0() * 3));
const FC = ["#d9534f", "#3f6fb5", "#e0b040"];
export default define<null>({ domain: "gameplay", seed: 31, params: {}, illustrative: true, animated: true, seconds: 12, stillAt: 0.5,
  alt: "A top-down map of hex tiles forming islands, with sea around them. Hexes are grouped into regions coloured by the faction that owns them: red, blue or gold, with troop numbers. A selected region is outlined, an arrow points to a neighbouring enemy region, the troops clash, and the region's colour changes to the attacker. A side panel shows each faction's regions.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 12; const u = T % 12;
    ctx.fillStyle = "#2a5a8a"; ctx.fillRect(0, 40, 640, 300);
    const R = 22, flip = u > 6;
    let idx = 0; const centers: [number, number][] = [];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) { const x = 40 + c * R * 1.5, y = 70 + r * R * 1.74 + (c % 2) * R * 0.87; centers.push([x, y]);
      const sea = (c < 1 && r < 2) || (c > 8 && r > 4) || (c === 9 && r === 0); if (sea) { idx++; continue; }
      let o = own[idx]; if (flip && idx === 25) o = 1; if (u > 9 && idx === 34) o = 2;
      ctx.fillStyle = FC[o]; ctx.globalAlpha = 0.85; ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 3 * k; ctx.lineTo(x + Math.cos(a) * (R - 1), y + Math.sin(a) * (R - 1)); } ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
      ctx.fillStyle = "#fff"; ctx.font = "10px sans-serif"; ctx.fillText(String(2 + (idx * 7) % 9), x - 4, y + 4); idx++; }
    const A = centers[24], B = centers[25];
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 3 * k; ctx.lineTo(A[0] + Math.cos(a) * R, A[1] + Math.sin(a) * R); } ctx.closePath(); ctx.stroke();
    if (u > 2 && u < 6.5) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0] - 6, B[1]); ctx.stroke(); }
    if (u > 5 && u < 7) tag(g, "battle", B[0] - 16, B[1] - 26, { size: 12, color: "#fff" });
    vignette(g, 0.2); tag(g, "Hex territory war: attack neighbouring regions", 16, 24, { maxW: 610, color: INK }); } });
