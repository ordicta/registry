import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Crate cracks, then breaks into jagged pieces that fly, bounce and fade.
type P = { pts: [number, number][]; cx: number; cy: number; vx: number; vy: number; av: number };
const pieces: P[] = [];
{ const r = rng(4); const cols = 3, rows = 3, S = 90, x0 = -45, y0 = -90;
  const gx: number[][] = []; for (let j = 0; j <= rows; j++) { gx.push([]); for (let i = 0; i <= cols; i++) gx[j].push(0); }
  const jx = (i: number, j: number) => (i === 0 || i === cols) ? 0 : (Math.sin(i * 12.9 + j * 78.2) * 43758.5 % 1) * 14;
  const jy = (i: number, j: number) => (j === 0 || j === rows) ? 0 : (Math.sin(i * 39.3 + j * 11.1) * 24634.6 % 1) * 14;
  const P = (i: number, j: number): [number, number] => [x0 + i * S / cols + jx(i, j), y0 + j * S / rows + jy(i, j)];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
    const jag = (p: [number, number], q: [number, number]): [number, number][] => { const dx = q[0] - p[0], dy = q[1] - p[1]; const L = Math.hypot(dx, dy) || 1; const k = Math.sin(p[0] * 3.1 + q[1] * 1.7 + p[1]) * 3; return [[p[0] + dx * 0.33 - dy / L * k, p[1] + dy * 0.33 + dx / L * k], [p[0] + dx * 0.66 + dy / L * k * 0.8, p[1] + dy * 0.66 - dx / L * k * 0.8]]; };
    const pts: [number, number][] = [a, ...jag(a, b), b, ...jag(b, c), c, ...jag(c, d), d, ...jag(d, a)];
    const cx = (a[0] + c[0]) / 2, cy = (a[1] + c[1]) / 2; pieces.push({ pts: pts.map(([x, y]) => [x - cx, y - cy] as [number, number]), cx, cy, vx: cx * 3 + (r() - 0.5) * 60, vy: -120 - r() * 120 + cy, av: (r() - 0.5) * 8 }); } }
function crate(ctx: any, x: number, y: number, cracks: number) { ctx.fillStyle = "#b07a3c"; ctx.fillRect(x - 45, y - 90, 90, 90); ctx.strokeStyle = "#6e4720"; ctx.lineWidth = 4; ctx.strokeRect(x - 45, y - 90, 90, 90); ctx.beginPath(); ctx.moveTo(x - 43, y - 88); ctx.lineTo(x + 43, y - 2); ctx.moveTo(x + 43, y - 88); ctx.lineTo(x - 43, y - 2); ctx.stroke();
  if (cracks > 0) { ctx.strokeStyle = "#2a1a0a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 10, y - 90); ctx.lineTo(x - 2, y - 60); ctx.lineTo(x - 16, y - 40); if (cracks > 1) { ctx.lineTo(x + 4, y - 20); ctx.moveTo(x - 2, y - 60); ctx.lineTo(x + 18, y - 52); } ctx.stroke(); } }
export default define<null>({ domain: "physics", seed: 4, params: { pieces: 9 }, illustrative: true, animated: true, seconds: 8, stillAt: 0.42,
  alt: "A wooden crate is struck and shows cracks, then breaks apart into nine jagged wooden pieces cut from its own face, including parts of the diagonal braces. The pieces fly outward, spin, fall under gravity, bounce on the floor, settle and fade, with small dust puffs, and then the crate reappears.",
  setup: () => null,
  draw(g) { backdrop(g, "physics", false); const { ctx } = g; const T = g.t * 8; const u = T % 8; const cx = 320, floor = 300;
    ctx.fillStyle = "#2a2a36"; ctx.fillRect(0, floor, 640, 60);
    if (u < 1.6) { crate(ctx, cx, floor, u < 0.6 ? 0 : u < 1.1 ? 1 : 2); if (u > 0.5 && u < 0.7) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(cx - 40, floor - 50, 14, 0, 7); ctx.fill(); } }
    else if (u < 6.6) { const t = u - 1.6; const fade = clamp((u - 5.4) / 1.2);
      for (const p of pieces) { let x = cx + p.cx + p.vx * t; let y = floor + p.cy + p.vy * t + 260 * t * t; const bottom = floor - 8; if (y > bottom) { const tb = (-p.vy + Math.sqrt(Math.max(0, p.vy * p.vy + 2 * 260 * (bottom - floor - p.cy)))) / 260; const rest = t - tb; y = bottom - Math.abs(Math.sin(rest * 6)) * Math.max(0, 40 - rest * 30); x = cx + p.cx + p.vx * t * 0.8; }
        ctx.save(); ctx.globalAlpha = 1 - fade; ctx.translate(x, y); ctx.rotate(p.av * t * (y >= bottom - 1 ? 0.3 : 1)); ctx.fillStyle = "#b07a3c"; ctx.strokeStyle = "#5a3a18"; ctx.lineWidth = 2; ctx.beginPath(); p.pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "rgba(110,71,32,0.8)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-p.cx - 43, -p.cy - 88); ctx.lineTo(-p.cx + 43, -p.cy - 2); ctx.moveTo(-p.cx + 43, -p.cy - 88); ctx.lineTo(-p.cx - 43, -p.cy - 2); ctx.save(); ctx.clip(); ctx.stroke(); ctx.restore(); ctx.restore(); }
      if (t < 0.6) { ctx.fillStyle = "rgba(220,210,190," + (0.5 - t * 0.8) + ")"; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(cx - 50 + k * 20, floor - 6 - t * 30, 10 + t * 30, 0, 7); ctx.fill(); } } }
    else crate(ctx, cx, floor, 0);
    vignette(g, 0.25); tag(g, "Breakable props: jagged pieces cut from the art, then physics", 16, 24, { maxW: 610, color: INK }); } });
