import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Marker sweeps back and forth; presses grade by zone; zones narrow and speed rises across hits.
const presses = [0.31, 0.62, 1.21, 1.74, 2.4];
export default define<null>({ domain: "gameplay", seed: 1, params: { hits: 5 }, illustrative: true, animated: true, seconds: 9, stillAt: 0.45,
  alt: "A horizontal bar with a wide green good zone and a narrow gold perfect zone in the middle, and a white marker sweeping back and forth. Each time the marker is pressed a grade appears above the bar: perfect, good or miss, with a small burst at the marker. The zones get narrower and the marker faster with each hit, and a row of result pips fills below.",
  setup: () => null,
  draw(g) { const T = g.t * 9.0; backdrop(g, "gameplay", false); const { ctx } = g; const t = T % 9; const hit = Math.min(4, Math.floor(t / 1.7));
    const x0 = 70, x1 = 570, y = 180, w = x1 - x0;
    const speed = 0.9 + hit * 0.25; const ph = (t * speed) % 2; const tri = ph < 1 ? ph : 2 - ph; const pos = tri;
    const narrow = 1 - hit * 0.12; const gw = 0.13 * narrow, pw = 0.035 * narrow, c = 0.55;
    ctx.fillStyle = "#1b2333"; rrect(ctx, x0 - 6, y - 20, w + 12, 40, 8); ctx.fill();
    ctx.fillStyle = "#3b4560"; ctx.fillRect(x0, y - 12, w, 24);
    ctx.fillStyle = "#3fae6a"; ctx.fillRect(x0 + (c - gw) * w, y - 12, gw * 2 * w, 24);
    ctx.fillStyle = "#f2c744"; ctx.fillRect(x0 + (c - pw) * w, y - 12, pw * 2 * w, 24);
    const mx = x0 + pos * w; ctx.fillStyle = "#ffffff"; ctx.fillRect(mx - 3, y - 26, 6, 52); ctx.beginPath(); ctx.moveTo(mx - 7, y - 30); ctx.lineTo(mx + 7, y - 30); ctx.lineTo(mx, y - 22); ctx.fill();
    // grades
    const results: string[] = [];
    for (let k = 0; k <= hit; k++) { const pt = presses[k]; if (t < pt) break; const p2 = (pt * (0.9 + k * 0.25)) % 2; const pp = p2 < 1 ? p2 : 2 - p2; const nr = 1 - k * 0.12; const d = Math.abs(pp - c); results.push(d < 0.035 * nr ? "perfect" : d < 0.13 * nr ? "good" : "miss"); }
    const last = presses.filter(p => p <= t).pop();
    if (last !== undefined && results.length) { const age = t - last; const gr = results[results.length - 1]; if (age < 1.0) { const col = gr === "perfect" ? "#f2c744" : gr === "good" ? "#6fd48a" : "#ff6b6b";
      ctx.font = "bold 26px sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = col; ctx.globalAlpha = 1 - age; ctx.fillText(gr.toUpperCase(), 320, 120 - age * 20); ctx.textAlign = "left"; ctx.globalAlpha = 1;
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x0 + (() => { const p2 = (last * (0.9 + (results.length - 1) * 0.25)) % 2; return p2 < 1 ? p2 : 2 - p2; })() * w, y, 8 + age * 30, 0, 7); ctx.globalAlpha = 1 - age; ctx.stroke(); ctx.globalAlpha = 1; } }
    for (let k = 0; k < 5; k++) { const r = results[k]; ctx.fillStyle = !r ? "#33405a" : r === "perfect" ? "#f2c744" : r === "good" ? "#6fd48a" : "#ff6b6b"; ctx.beginPath(); ctx.arc(270 + k * 26, 250, 7, 0, 7); ctx.fill(); }
    tag(g, "hit " + (hit + 1) + " of 5, zones narrower, marker faster", 200, 285, { size: 11, color: MUTED });
    tag(g, "green: good    gold: perfect", 220, 150, { size: 11, color: MUTED });
    if (t > 7.6) { const ok = results.filter(r => r !== "miss").length; tag(g, "summary: " + (ok >= 5 ? "great" : ok >= 3 ? "good" : "poor"), 270, 320, { size: 14, color: INK }); }
    vignette(g, 0.25); tag(g, "Timing bar: press when the marker is inside a zone", 16, 24, { maxW: 610, color: INK }); } });
