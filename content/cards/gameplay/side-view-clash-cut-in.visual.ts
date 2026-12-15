import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Map fades to side-view stage; attacker dashes, swings, impact, numbers, returns.
export default define<null>({ domain: "gameplay", seed: 6, params: { strikes: 1 }, illustrative: true, animated: true, seconds: 9, stillAt: 0.5,
  alt: "A tactics map with small units fades into a side-view battle scene with a sky, hills and a ground strip. A blue swordsman on the left crouches, dashes toward a red enemy on the right, swings, and a burst appears at the impact with the number 14. The enemy flashes and its health bar drains, then the swordsman returns to his spot and the scene fades back to the map.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 9; const u = (T % 9) / 9;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 40, 640, 320); ctx.clip();
    // backdrop
    const sky = ctx.createLinearGradient(0, 40, 0, 250); sky.addColorStop(0, "#6fa8dc"); sky.addColorStop(1, "#cfe6f5"); ctx.fillStyle = sky; ctx.fillRect(0, 40, 640, 320);
    ctx.fillStyle = "#5f8f4a"; ctx.beginPath(); ctx.moveTo(0, 250); ctx.quadraticCurveTo(160, 170, 330, 245); ctx.quadraticCurveTo(480, 190, 640, 240); ctx.lineTo(640, 360); ctx.lineTo(0, 360); ctx.fill();
    ctx.fillStyle = "#7a9a4a"; ctx.fillRect(0, 270, 640, 90); ctx.fillStyle = "#6a8a3e"; ctx.fillRect(0, 300, 640, 12);
    const dash = clamp((u - 0.3) / 0.08), wind = clamp((u - 0.38) / 0.06), swing = clamp((u - 0.44) / 0.05), back = clamp((u - 0.68) / 0.1);
    const ax = 150 + dash * 200 - back * 200; const crouch = u > 0.24 && u < 0.3 ? 6 : 0;
    const hit = u >= 0.49; const flash = u > 0.49 && u < 0.53;
    // attacker
    ctx.fillStyle = "#3b6fb5"; rrect(ctx, ax - 12, 230 + crouch, 24, 50 - crouch, 6); ctx.fill(); ctx.fillStyle = "#f1d2b0"; ctx.beginPath(); ctx.arc(ax, 218 + crouch, 12, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(ax + 10, 240); ctx.rotate(swing > 0 && back === 0 ? -1.6 + swing * 2.2 - (wind > 0 && swing === 0 ? 0.6 : 0) : -1.2); ctx.fillStyle = "#d9dee8"; ctx.fillRect(-3, -46, 6, 46); ctx.restore();
    // defender
    const ex = 420 + (hit && u < 0.62 ? Math.sin((u - 0.49) * 80) * 4 : 0); const ko = false;
    ctx.fillStyle = flash ? "#ffffff" : "#c94a44"; rrect(ctx, ex - 12, 230, 24, 50, 6); ctx.fill(); ctx.fillStyle = flash ? "#ffffff" : "#e8c9a8"; ctx.beginPath(); ctx.arc(ex, 218, 12, 0, 7); ctx.fill();
    if (u > 0.49 && u < 0.66) { const e = (u - 0.49) / 0.17; ctx.globalAlpha = 1 - e; ctx.strokeStyle = "#fff4c0"; ctx.lineWidth = 4; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(400 + Math.cos(a) * 12, 235 + Math.sin(a) * 12); ctx.lineTo(400 + Math.cos(a) * (20 + e * 30), 235 + Math.sin(a) * (20 + e * 30)); ctx.stroke(); } ctx.globalAlpha = 1;
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 30px sans-serif"; ctx.fillText("14", 400, 180 - e * 30); }
    // hp bars
    const hp = hit ? mix(1, 0.55, clamp((u - 0.52) / 0.1)) : 1;
    ctx.fillStyle = "rgba(10,12,20,0.7)"; rrect(ctx, 30, 56, 200, 40, 6); ctx.fill(); rrect(ctx, 410, 56, 200, 40, 6); ctx.fill();
    ctx.fillStyle = INK; ctx.font = "12px sans-serif"; ctx.fillText("Swordsman", 40, 72); ctx.fillText("Bandit", 420, 72);
    ctx.fillStyle = "#333c50"; ctx.fillRect(40, 80, 180, 8); ctx.fillStyle = "#5fd07a"; ctx.fillRect(40, 80, 180, 8);
    ctx.fillStyle = "#333c50"; ctx.fillRect(420, 80, 180, 8); ctx.fillStyle = "#5fd07a"; ctx.fillRect(420, 80, 180 * hp, 8);
    const cap = u < 0.3 ? "Swordsman attacks" : u < 0.66 ? "" : "Bandit  HP 25 -> 11";
    if (cap) { ctx.fillStyle = "rgba(10,12,20,0.6)"; ctx.fillRect(0, 326, 640, 34); ctx.fillStyle = INK; ctx.font = "bold 15px sans-serif"; ctx.textAlign = "center"; ctx.fillText(cap, 320, 348); ctx.textAlign = "left"; }
    // map overlay at start/end
    const mapA = u < 0.12 ? 1 - u / 0.12 : u > 0.88 ? (u - 0.88) / 0.12 : 0;
    if (mapA > 0) { ctx.globalAlpha = mapA; ctx.fillStyle = "#3f5a36"; ctx.fillRect(0, 40, 640, 320); for (let x = 0; x < 640; x += 32) for (let y = 40; y < 360; y += 32) { ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.strokeRect(x, y, 32, 32); } ctx.fillStyle = "#3b6fb5"; ctx.fillRect(250, 180, 20, 20); ctx.fillStyle = "#c94a44"; ctx.fillRect(282, 180, 20, 20); ctx.globalAlpha = 1; }
    ctx.restore();
    vignette(g, 0.2); tag(g, "Clash cut-in: staged side-view attack from the tactics map", 16, 24, { maxW: 610, color: INK }); } });
