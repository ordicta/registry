import { define, backdrop, tag, pal, dot, glowLine, rrect, pixels, noise2, fbm, clamp, mix, rng } from "../../../packages/visuals/src/kit.ts";
// Impulse camera shake, computed for real: an impulse is raised at the blast every 4 seconds with an envelope
// (0.05 s attack, 0.15 s hold, 0.9 s decay) and a noise signal. Three listeners sit at 40, 150 and 250 units. Each
// samples the signal at time minus distance over a propagation speed of 300 units/s, scaled by the envelope and a
// linear distance decay (radius 60, dissipation 220). The top shows each camera's view shaking; the bottom plots the
// three offsets over time so the delay and falloff can be read.
const D = [40, 150, 250], RAD = 60, DIS = 220, SPD = 300, EVERY = 4;
const env = (t: number) => t < 0 ? 0 : t < 0.05 ? t / 0.05 : t < 0.2 ? 1 : t < 1.1 ? 1 - (t - 0.2) / 0.9 : 0;
const decay = (d: number) => d < RAD ? 1 : d - RAD >= DIS ? 0 : 1 - (d - RAD) / DIS;
const sig = (t: number, k: number) => Math.sin(t * 61 + k) * 0.6 + Math.sin(t * 37 + 2 * k) * 0.4;
const off = (time: number, d: number, k: number) => { const s = time % EVERY; const tt = s - d / SPD; return env(tt) * decay(d) * sig(tt, k); };
export default define<{}>({ domain: "camera", seed: 1, params: { radius: RAD, dissipation: DIS, speed: SPD + " u/s", envelope: "0.05 / 0.15 / 0.9 s" }, illustrative: false, animated: true, seconds: 8, stillAt: 0.1,
  alt: "Top half: a blast marker on the left and three small camera views placed further and further away. When the blast goes off, the nearest view jolts hard at once, the middle one shakes a little later and less, and the farthest barely moves and starts last. Bottom half: a graph with three coloured traces of camera offset over time, showing the same delays and shrinking amplitudes, with a linear falloff curve inset.",
  setup() { return {}; },
  draw(g, S) { backdrop(g, "camera", false); const { ctx } = g; const p = pal("camera"); const time = g.t * 8; const cols = [p.glow, "#facc15", "#ff6fa8"]; const bx = 70, by = 110; const ph = time % EVERY;
    const ring = ph * SPD * 1.6; if (ring < 400) { ctx.strokeStyle = "#ffffff"; ctx.globalAlpha = clamp(1 - ring / 400) * 0.6; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bx, by, ring, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
    dot(ctx, bx, by, 9 + (ph < 0.2 ? 8 : 0), "#ff7a3a", 20); tag(g, "blast", bx, by + 30, { align: "center", size: 10, maxW: 80 });
    D.forEach((d, k) => { const x = bx + d * 1.6 + 30, y = by; const ox = off(time, d, k) * 14, oy = off(time, d, k + 5) * 10; ctx.save(); ctx.translate(x + ox, y + oy); rrect(ctx, -38, -30, 76, 60, 6); ctx.fillStyle = "#0d1422"; ctx.fill(); ctx.strokeStyle = cols[k]; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "#2b3a55"; ctx.fillRect(-32, 8, 64, 16); ctx.fillStyle = "#4a6390"; ctx.fillRect(-22, -10, 13, 18); ctx.fillRect(5, -18, 18, 26); ctx.restore(); tag(g, "distance " + d, x, y + 46, { align: "center", size: 10, maxW: 110 }); });
    const gx = 40, gy = 210, gw = 440, gh = 120; ctx.strokeStyle = "#ffffff22"; ctx.strokeRect(gx, gy, gw, gh); const win = 1.6; const t0 = Math.floor(time / EVERY) * EVERY - 0.1;
    D.forEach((d, k) => { const pts: [number, number][] = []; for (let i = 0; i <= 220; i++) { const tt = t0 + (i / 220) * win; if (tt > time) break; pts.push([gx + (i / 220) * gw, gy + gh / 2 - off(tt, d, k) * 50]); } glowLine(ctx, pts, cols[k], 1.6, 4); });
    tag(g, "offset over the first 1.6 s after each blast", gx, gy - 12, { size: 10, maxW: 300 });
    const fx = 500, fy = 214, fw = 120, fh = 100; ctx.strokeStyle = "#ffffff22"; ctx.strokeRect(fx, fy, fw, fh); const fp: [number, number][] = []; for (let i = 0; i <= 60; i++) { const d = (i / 60) * 320; fp.push([fx + (d / 320) * fw, fy + fh - decay(d) * fh]); } glowLine(ctx, fp, "#ffffff", 1.5, 3); D.forEach((d, k) => dot(ctx, fx + (d / 320) * fw, fy + fh - decay(d) * fh, 3.5, cols[k])); tag(g, "distance decay", fx, fy - 12, { size: 10, maxW: 120 });
    tag(g, "scale = envelope(t - distance / speed) x decay(distance)", 320, 22, { align: "center", size: 11, maxW: 560 }); } });
