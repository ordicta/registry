import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Tracker grid of four channels scrolling with a playhead; waveforms below.
const pat = [[1,0,3,0,5,0,3,0,6,0,5,0,3,0,2,0],[0,2,0,4,0,2,0,4,0,5,0,4,0,2,0,7],[4,0,0,4,0,0,4,0,5,0,0,5,0,0,2,0],[9,0,8,0,9,8,8,0,9,0,8,0,9,8,8,8]];
const names = ["Pulse 1", "Pulse 2", "Triangle", "Noise"];
const cols = ["#f2c14e", "#e07a5f", "#5fb3e0", "#b0b0b8"];
export default define<null>({ domain: "audio", seed: 5, params: { rows: 16 }, illustrative: true, animated: true, seconds: 8, stillAt: 0.4,
  alt: "A chip-music tracker pattern with sixteen rows and four columns named Pulse 1, Pulse 2, Triangle and Noise, holding note numbers. A playhead moves down the rows. Below, four small waveform displays show a square lead, a second square with a different pulse width, a stepped triangle bass and bursts of noise for drums, each flashing as its column plays a note.",
  setup: () => null,
  draw(g) { backdrop(g, "audio", false); const { ctx } = g; const T = g.t * 8; const row = (T * 4) % 16; const ir = Math.floor(row);
    const ox = 70, oy = 44, rh = 14, cw = 130;
    ctx.font = "11px monospace";
    for (let c = 0; c < 4; c++) { tag(g, names[c], ox + c * cw + 22, oy - 4, { size: 11, color: cols[c] });
      for (let r = 0; r < 16; r++) { ctx.fillStyle = r === ir ? "rgba(255,255,255,0.14)" : r % 4 === 0 ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.02)"; ctx.fillRect(ox + c * cw, oy + 4 + r * rh, cw - 8, rh - 1);
        ctx.fillStyle = MUTED; ctx.fillText(String(r).padStart(2, "0"), 44, oy + 15 + r * rh);
        ctx.fillStyle = pat[c][r] ? cols[c] : "#555"; ctx.fillText(pat[c][r] ? "C-" + pat[c][r] : "...", ox + c * cw + 30, oy + 15 + r * rh); } }
    const yb = 290, hh = 50;
    for (let c = 0; c < 4; c++) { const x0 = ox + c * cw, w = cw - 8; const hit = pat[c][ir] ? 1 : 0.25;
      ctx.strokeStyle = cols[c]; ctx.globalAlpha = hit; ctx.lineWidth = 1.6; ctx.beginPath();
      for (let i = 0; i <= 120; i++) { const ph = (i / 120 * 4 + T * 2) % 1; let v = 0;
        if (c === 0) v = ph < 0.25 ? 1 : -1; else if (c === 1) v = ph < 0.5 ? 1 : -1; else if (c === 2) v = (Math.floor(ph * 8) / 3.5) - 1; else v = ((Math.sin(i * 91.7 + ir * 13 + c) * 43758.5) % 1);
        const x = x0 + i / 120 * w, y = yb + hh / 2 - v * 18; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.stroke(); ctx.globalAlpha = 1; }
    vignette(g, 0.2); tag(g, "Chip tracker: four channels played row by row", 16, 24, { maxW: 610, color: INK }); } });
