import { define, backdrop, vignette, tag, pal, css, rrect, dot, line, arrow, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// A ball bouncing; a ring buffer of snapshots is drawn as ticks, and holding rewind plays them back.
export default define<null>({ domain: "gameplay", seed: 9, params: { capacity: 48 }, illustrative: true, animated: true, seconds: 12, stillAt: 7.5,
  alt: "A box where a ball bounces along a path with a fading trail. Below, a timeline of snapshot ticks in a fixed-size ring buffer. For part of the loop the ball rewinds along its earlier path, the timeline marker moves backwards and rewound ticks dim; then play resumes forward from that point.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const p = pal("gameplay");
    const period = 12, tt = g.t % period; const rewinding = tt > 6 && tt < 9;
    const simT = tt <= 6 ? tt : tt < 9 ? 6 - (tt - 6) * 1.0 : 3 + (tt - 9);
    const path = (s: number): [number, number] => { const x = 40 + ((s * 70) % 560); const tri = Math.abs(((s * 70) % 560) / 280 % 2 - 1); void tri; const bx = (s * 70) % 1120; const xx = bx < 560 ? bx : 1120 - bx; return [40 + xx, 250 - Math.abs(Math.sin(s * 2.1)) * 170]; };
    ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = 1; ctx.strokeRect(30, 60, 580, 200);
    for (let s = Math.max(0, simT - 1.6); s < simT; s += 0.05) { const [x, y] = path(s); ctx.globalAlpha = 0.25 + 0.5 * (s - (simT - 1.6)) / 1.6; dot(ctx, x, y, 3, rewinding ? "#c79bff" : p.a); }
    ctx.globalAlpha = 1;
    const [bx, by] = path(simT); dot(ctx, bx, by, 11, rewinding ? "#d9b8ff" : "#ffd25a", 10);
    // timeline
    const ty = 300, cap = 48; const newest = Math.floor((tt <= 6 ? tt : tt < 9 ? tt : 6 + (tt - 9)) * 8);
    for (let i = 0; i < cap; i++) { const x = 40 + i * 11.6; const age = newest - i; const future = age < 0; ctx.fillStyle = future ? "rgba(255,255,255,0.08)" : (age > 40 ? "rgba(120,200,255,0.25)" : "#78c8ff"); ctx.fillRect(x, ty, 7, 18); }
    const head = Math.max(0, Math.min(cap - 1, Math.floor(simT * 8)));
    ctx.fillStyle = rewinding ? "#d9b8ff" : "#ffd25a"; ctx.beginPath(); ctx.moveTo(43 + head * 11.6, ty - 4); ctx.lineTo(36 + head * 11.6, ty - 14); ctx.lineTo(50 + head * 11.6, ty - 14); ctx.closePath(); ctx.fill();
    tag(g, rewinding ? "rewind: snapshots replayed backwards" : "recording: one snapshot per step into the ring buffer", 40, 340, { size: 10, color: rewinding ? "#d9b8ff" : MUTED });
    tag(g, "oldest overwritten", 40, ty - 10, { size: 9, color: MUTED });
    vignette(g, 0.25); tag(g, "Time rewind: snapshots stored, then replayed backwards", 16, 24, { maxW: 610, color: INK }); } });
