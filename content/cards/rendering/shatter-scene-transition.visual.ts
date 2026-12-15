import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Two scenes; a jittered triangle mesh cracks outward from a focus, then shards fall away.
const NX = 9, NY = 6, fx = 250, fy = 170;
const pts: [number, number][] = [];
{ const r = rng(3); for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { let x = i * 640 / NX, y = 40 + j * 300 / NY; if (i > 0 && i < NX) x += (r() - 0.5) * 46; if (j > 0 && j < NY) y += (r() - 0.5) * 34; pts.push([x, y]); } }
type Sh = { v: [number, number][]; cx: number; cy: number; d: number; spin: number };
const shards: Sh[] = []; let maxd = 1;
{ const r = rng(9); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = pts[j * (NX + 1) + i], b = pts[j * (NX + 1) + i + 1], c = pts[(j + 1) * (NX + 1) + i + 1], d = pts[(j + 1) * (NX + 1) + i];
  const tris = r() < 0.5 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]];
  for (const v of tris) { const cx = (v[0][0] + v[1][0] + v[2][0]) / 3, cy = (v[0][1] + v[1][1] + v[2][1]) / 3; const dd = Math.hypot(cx - fx, cy - fy); maxd = Math.max(maxd, dd); shards.push({ v: v as any, cx, cy, d: dd, spin: (r() - 0.5) * 3 }); } } }
function scene(ctx: any, k: number) { if (k === 0) { const gr = ctx.createLinearGradient(0, 40, 0, 340); gr.addColorStop(0, "#3b5d8f"); gr.addColorStop(1, "#1c2a44"); ctx.fillStyle = gr; ctx.fillRect(0, 40, 640, 300); ctx.fillStyle = "#f3e2a0"; ctx.beginPath(); ctx.arc(520, 100, 26, 0, 7); ctx.fill(); ctx.fillStyle = "#2c4a36"; ctx.beginPath(); ctx.moveTo(0, 340); ctx.lineTo(140, 210); ctx.lineTo(300, 340); ctx.lineTo(430, 240); ctx.lineTo(640, 340); ctx.fill(); }
  else { const gr = ctx.createLinearGradient(0, 40, 0, 340); gr.addColorStop(0, "#5a2a3a"); gr.addColorStop(1, "#1a0f1c"); ctx.fillStyle = gr; ctx.fillRect(0, 40, 640, 300); ctx.fillStyle = "#ffb35c"; ctx.beginPath(); ctx.arc(130, 120, 18, 0, 7); ctx.fill(); ctx.fillStyle = "#3a1e2c"; for (let i = 0; i < 7; i++) ctx.fillRect(40 + i * 90, 230 - (i % 3) * 30, 50, 120); } }
export default define<null>({ domain: "rendering", seed: 3, params: { shards: shards.length }, illustrative: true, animated: true, seconds: 8, stillAt: 0.3,
  alt: "A night mountain scene. In the first half, white crack lines spread outward from a point left of centre across irregular triangular pieces. In the second half the cracked pieces slide away from that point, fall and spin, revealing a warm dusk town scene behind them. Then the sequence restarts.",
  setup: () => null,
  draw(g) { const T = g.t * 8.0; backdrop(g, "rendering", false); const { ctx } = g; const u = (T % 8) / 8; const cyc = Math.floor(T / 8) % 2;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 40, 640, 300); ctx.clip();
    scene(ctx, u < 0.5 ? 1 - cyc : cyc);
    if (u < 0.5) { scene(ctx, cyc); const prog = u / 0.5;
      ctx.strokeStyle = "rgba(10,10,16,0.8)"; ctx.lineWidth = 1; for (const s of shards) { ctx.beginPath(); ctx.moveTo(s.v[0][0], s.v[0][1]); for (let k = 1; k < 3; k++) ctx.lineTo(s.v[k][0], s.v[k][1]); ctx.closePath(); ctx.stroke(); }
      ctx.strokeStyle = "rgba(235,245,255,0.95)"; ctx.lineWidth = 2; ctx.shadowColor = "#cfe8ff"; ctx.shadowBlur = 6;
      for (const s of shards) { const th = s.d / maxd; if (th > prog) continue; ctx.beginPath(); ctx.moveTo(s.v[0][0], s.v[0][1]); for (let k = 1; k < 3; k++) ctx.lineTo(s.v[k][0], s.v[k][1]); ctx.closePath(); ctx.stroke(); } ctx.shadowBlur = 0;
    } else { const f = (u - 0.5) / 0.5;
      for (const s of shards) { const dx = (s.cx - fx), dy = (s.cy - fy), L = Math.hypot(dx, dy) || 1; const delay = 0.25 * s.d / maxd; const ff = clamp((f - delay) / (1 - delay));
        const ox = dx / L * 260 * ff, oy = dy / L * 120 * ff + 420 * ff * ff; if (oy > 500) continue;
        ctx.save(); ctx.translate(s.cx + ox, s.cy + oy); ctx.rotate(s.spin * ff); ctx.translate(-s.cx, -s.cy);
        ctx.beginPath(); ctx.moveTo(s.v[0][0], s.v[0][1]); for (let k = 1; k < 3; k++) ctx.lineTo(s.v[k][0], s.v[k][1]); ctx.closePath(); ctx.clip(); scene(ctx, cyc);
        ctx.strokeStyle = "rgba(235,245,255,0.8)"; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); } }
    ctx.restore();
    vignette(g, 0.25); tag(g, "Shatter transition: cracks spread from a focus, then shards fall", 16, 24, { maxW: 610, color: INK }); } });
