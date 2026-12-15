import { define, backdrop, vignette, tag, pal, css, rrect, dot, line, arrow, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// Rain/snow layers with parallax, splashes on ground line.
function hsh(i: number, s: number) { let n = Math.imul(i + 1, 374761393) ^ Math.imul(s + 1, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
export default define<null>({ domain: "rendering", seed: 57, params: { layers: 3 }, illustrative: true, animated: true, seconds: 12, stillAt: 3,
  alt: "A side-view scene with hills and a ground line, a small house and trees. Rain falls in three depth layers: small faint drops far back, medium drops, and large bright streaks in front, slanted by wind. Drops that reach the ground make small splash rings. Later the rain cross-fades into falling snow, with flakes drifting and settling briefly on the ground.",
  setup: () => null,
  draw(g) { backdrop(g, "rendering", false); const { ctx } = g; const T = g.t % 12; const snow = Math.max(0, Math.min(1, (T - 6) / 2)) * (T < 11 ? 1 : Math.max(0, (12 - T)));
    const gy = 300; ctx.fillStyle = "#243a34"; ctx.beginPath(); ctx.moveTo(20, gy); for (let x = 20; x <= 620; x += 20) ctx.lineTo(x, gy - 30 - 25 * Math.sin(x * 0.013) - 10 * Math.sin(x * 0.05)); ctx.lineTo(620, 350); ctx.lineTo(20, 350); ctx.fill();
    ctx.fillStyle = "#5a4a3a"; ctx.fillRect(280, 236, 60, 40); ctx.fillStyle = "#7a3a3a"; ctx.beginPath(); ctx.moveTo(272, 238); ctx.lineTo(310, 210); ctx.lineTo(348, 238); ctx.fill();
    const wind = 0.25 + 0.15 * Math.sin(T * 0.7);
    const layers = [{ n: 70, sz: 1, sp: 260, a: 0.35, par: 0.3 }, { n: 50, sz: 1.6, sp: 360, a: 0.6, par: 0.6 }, { n: 30, sz: 2.4, sp: 480, a: 0.9, par: 1 }];
    layers.forEach((L, li) => { for (let i = 0; i < L.n; i++) { const x0 = hsh(i, li) * 640, ph = hsh(i, li + 9); const fall = ((T * L.sp / 300 + ph) % 1); const y = 30 + fall * (gy - 30 - hsh(i, li + 3) * 30); const x = (x0 + y * wind + T * 10 * L.par) % 640;
      if (snow < 1) { ctx.globalAlpha = L.a * (1 - snow); ctx.strokeStyle = "#a8c8f0"; ctx.lineWidth = L.sz; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - wind * 14 * L.sz, y - 10 * L.sz); ctx.stroke();
        if (fall > 0.96 && li > 0) { ctx.strokeStyle = "#c8e0ff"; ctx.beginPath(); ctx.ellipse(x, y + 4, 5 * L.sz, 2 * L.sz, 0, 0, 7); ctx.stroke(); } }
      if (snow > 0) { const ys = 30 + (((T * L.sp / 900 + ph) % 1)) * (gy - 30); const xs = (x0 + Math.sin(T * 1.5 + i) * 12 + ys * wind * 0.5) % 640; ctx.globalAlpha = L.a * snow; ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(xs, ys, L.sz * 1.6, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1; } });
    tag(g, snow > 0.5 ? "snow: drifting flakes" : "rain: slanted by gusting wind", 30, 60, { size: 10, color: snow > 0.5 ? "#ffffff" : "#a8c8f0" });
    tag(g, "far / middle behind, near in front", 400, 340, { size: 9, color: MUTED });
    vignette(g, 0.25); tag(g, "Layered weather: depth layers, wind and splashes", 16, 24, { maxW: 380, color: INK }); } });
