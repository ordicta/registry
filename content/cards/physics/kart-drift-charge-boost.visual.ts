import { define, backdrop, vignette, tag, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "physics", seed: 72, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.5,
  alt: "A top-down kart follows a road that bends to the right. Entering the bend it hops and slides sideways, leaving skid marks, while a charge meter beside it fills through three level segments that change colour. Leaving the bend the drift is released and the kart gets a boost shown by speed lines, longer when the meter reached a higher level.",
  setup: () => null,
  draw(g) { backdrop(g, "physics", false); const { ctx } = g; const u = ((g.t * 10) % 10) / 10;
    ctx.strokeStyle = "#3a4156"; ctx.lineWidth = 70; ctx.beginPath(); ctx.moveTo(40, 300); ctx.lineTo(220, 300); ctx.quadraticCurveTo(360, 300, 400, 180); ctx.lineTo(440, 60); ctx.stroke(); ctx.lineWidth = 1;
    const drift = u > 0.3 && u < 0.7; const boost = u >= 0.7 && u < 0.9;
    let x: number, y: number, a: number;
    if (u < 0.3) { const k = u / 0.3; x = 40 + 180 * k; y = 300; a = 0; }
    else if (u < 0.7) { const k = (u - 0.3) / 0.4; x = 220 + 180 * k; y = 300 - 120 * k * k; a = -Math.atan2(240 * k, 180); }
    else { const k = (u - 0.7) / 0.3; x = 400 + 40 * k; y = 180 - 120 * k; a = -Math.atan2(120, 40); }
    if (drift) { ctx.fillStyle = "rgba(20,20,20,0.5)"; for (const o of [-8, 8]) { ctx.beginPath(); ctx.arc(x - 14, y + o, 3, 0, 7); ctx.fill(); } }
    if (boost) { ctx.strokeStyle = "#f2c14e"; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x - 20 + i * 2, y + i * 8); ctx.lineTo(x - 60, y + i * 8 + 25); ctx.stroke(); } }
    ctx.save(); ctx.translate(x, y); ctx.rotate(a + (drift ? 0.35 : 0)); ctx.fillStyle = "#d9534f"; rrect(ctx, -16, -10, 32, 20, 5); ctx.fill(); ctx.fillStyle = "#222"; ctx.fillRect(-14, -13, 8, 4); ctx.fillRect(6, -13, 8, 4); ctx.fillRect(-14, 9, 8, 4); ctx.fillRect(6, 9, 8, 4); ctx.restore();
    const charge = drift ? (u - 0.3) / 0.4 * 2.3 : 0; const lvl = charge >= 2.1 ? 3 : charge >= 1.25 ? 2 : charge >= 0.55 ? 1 : 0;
    const cols = ["#5fa8d3", "#f2c14e", "#d96fd9"];
    for (let i = 0; i < 3; i++) { const x0 = 490 + i * 40; ctx.fillStyle = "#1f2433"; ctx.fillRect(x0, 250, 34, 18); const f = Math.max(0, Math.min(1, (charge - [0, 0.55, 1.25][i]) / [0.55, 0.7, 0.85][i])); ctx.fillStyle = cols[i]; ctx.fillRect(x0, 250, 34 * f, 18); ctx.strokeStyle = "#555"; ctx.strokeRect(x0, 250, 34, 18); }
    tag(g, "drift charge", 490, 240, { size: 12, color: MUTED });
    tag(g, boost ? "boost on release" : drift ? "drifting, level " + lvl : "driving", 490, 300, { size: 12, color: boost ? "#f2c14e" : INK });
    vignette(g, 0.2); tag(g, "Drifting charges a staged boost", 16, 24, { maxW: 610, color: INK }); } });
