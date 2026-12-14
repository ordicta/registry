import { define, backdrop, vignette, tag, pal, css, glowLine, dot, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
// Pendulum swing on a rope with wrapping around a corner: position integration, projection onto the circle around the last pivot.
type P = { x: number; y: number };
function swing() { const anchor: P = { x: 300, y: 60 }; const corner: P = { x: 380, y: 150 }; const L = 190; let x = 150, y = 150, vx = 260, vy = 0; const dt = 1 / 120;
  const out: { x: number; y: number; piv: P[] }[] = [];
  for (let i = 0; i < 1400; i++) { vy += 900 * dt; x += vx * dt; y += vy * dt;
    // wrap when the rope from anchor to body crosses the ledge corner region: simple rule, body right of corner and rope crosses ledge line
    const line = anchor.y + (corner.y - anchor.y) * (x - anchor.x) / (corner.x - anchor.x);
    const wrapped = x > corner.x && y > line;
    const piv = wrapped ? corner : anchor; const free = wrapped ? L - Math.hypot(corner.x - anchor.x, corner.y - anchor.y) : L;
    const dx = x - piv.x, dy = y - piv.y, d = Math.hypot(dx, dy); if (d > free) { x = piv.x + dx * free / d; y = piv.y + dy * free / d; const nx = dx / d, ny = dy / d; const vr = vx * nx + vy * ny; if (vr > 0) { vx -= vr * nx; vy -= vr * ny; } }
    vx *= 0.9995; if (i % 2 === 0) out.push({ x, y, piv: wrapped ? [anchor, corner] : [anchor] }); }
  return out; }
const frames = swing();
export default define<typeof frames>({ domain: "physics", seed: 4, params: { length: 190 }, illustrative: true, animated: true, seconds: 12, stillAt: 0.075,
  alt: "Side view: a hook point high up, a ledge with a corner, and a character hanging on a rope. The character swings back and forth along an arc like a pendulum, leaving a fading trace. When the swing carries it past the ledge, the rope bends around the corner, which becomes the new pivot and shortens the free rope, and it unwraps on the way back.",
  setup: () => frames,
  draw(g, s) { backdrop(g, "physics", false); const { ctx } = g; const p = pal("physics"); const fi = Math.floor(g.t * s.length) % s.length; const f = s[fi];
    ctx.fillStyle = "#2a3442"; ctx.fillRect(380, 150, 200, 26); ctx.fillRect(520, 150, 60, 170);
    dot(ctx, 300, 60, 7, "#c9d3df"); ctx.strokeStyle = "#c9d3df"; ctx.beginPath(); ctx.arc(300, 60, 11, 0, 7); ctx.stroke();
    const trail: [number, number][] = []; for (let i = Math.max(0, fi - 160); i <= fi; i++) trail.push([s[i].x, s[i].y]); glowLine(ctx, trail, css(p.A, 0.45), 2, 4);
    ctx.strokeStyle = "#e8c98a"; ctx.lineWidth = 2; ctx.beginPath(); f.piv.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.lineTo(f.x, f.y); ctx.stroke();
    if (f.piv.length > 1) dot(ctx, 380, 150, 4, "#ff9f43", 6);
    ctx.fillStyle = css(p.A); rrect(ctx, f.x - 9, f.y - 6, 18, 28, 5); ctx.fill(); dot(ctx, f.x, f.y - 14, 8, css(p.A));
    tag(g, f.piv.length > 1 ? "rope wrapped: corner is the pivot" : "swinging around the anchor", 30, 330, { size: 10, color: f.piv.length > 1 ? "#ff9f43" : p.a });
    vignette(g, 0.25); tag(g, "Grapple: pendulum swing on a rope that wraps around corners", 16, 24, { maxW: 610, color: INK }); } });
