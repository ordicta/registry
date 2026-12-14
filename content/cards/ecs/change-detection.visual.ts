import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Change detection with ticks as in Bevy's bevy_ecs: a mover system runs then a render system runs, each taking the
// next world tick, over 12 entities for 24 frames. Each cell is one entity in one frame: filled when the mover really
// moved it, ringed when the render system's Changed filter reported it (stamp newer than its last run, compared with
// wrapping ages). Top: set_if_neq, where reports match the moves. Bottom: mutable access on every entity every frame,
// where every cell is reported. The counter starts 20 ticks before 2^32 - 1 and wraps to 0 part way through the run.
const MAX = 4294967295 - (2 * 518400000 - 1);
const age = (now: number, t: number) => (now - t) >>> 0;
const newer = (t: number, last: number, now: number) => Math.min(age(now, last), MAX) > Math.min(age(now, t), MAX);
function sim(always: boolean) { const N = 12, F = 24; let tick = (4294967295 - 20) >>> 0; const pos = new Array(N).fill(0), st = new Array(N).fill(tick); let last = tick; const grid: { moved: boolean; seen: boolean }[][] = []; let wrapAt = -1;
  for (let f = 0; f < F; f++) { const before = tick; tick = (tick + 1) >>> 0; const mv = tick; const row: { moved: boolean; seen: boolean }[] = [];
    const moves = pos.map((_, i) => ((f * 7 + i * 13) % 11) < 2 + (i % 3)); for (let i = 0; i < N; i++) { const nv = moves[i] ? pos[i] + 1 : pos[i]; if (always || nv !== pos[i]) { pos[i] = nv; st[i] = mv; } }
    tick = (tick + 1) >>> 0; if (tick < before && wrapAt < 0) wrapAt = f; const now = tick; for (let i = 0; i < N; i++) row.push({ moved: moves[i], seen: newer(st[i], last, now) }); last = now; grid.push(row); }
  return { grid, wrapAt }; }
export default define<{ a: ReturnType<typeof sim>; b: ReturnType<typeof sim> }>({ domain: "ecs", seed: 85, params: { entities: 12, frames: 24, startTick: 4294967275 }, illustrative: true, animated: false,
  alt: "Two grids of 12 entity rows by 24 frame columns. Filled blue cells mark entities that really moved in that frame; yellow rings mark entities the render system reported as changed. In the top grid, using compare-then-write, every ring sits exactly on a filled cell. In the bottom grid, where every entity is written through mutable access each frame, every cell is ringed even where nothing moved. A dashed line marks the frame where the 32-bit tick counter wraps to zero, and the results are the same on both sides of it.",
  setup: () => ({ a: sim(false), b: sim(true) }),
  draw(g, s) { backdrop(g, "ecs", false); const p = pal("ecs"); const ctx = g.ctx; const cs = 9.5, x0 = 112;
    const draw = (r: ReturnType<typeof sim>, y0: number, lab: string) => { r.grid.forEach((row, f) => row.forEach((c, i) => { const x = x0 + f * (cs + 10), y = y0 + i * (cs + 1.5);
        ctx.fillStyle = c.moved ? p.b : "rgba(255,255,255,0.06)"; ctx.fillRect(x, y, cs, cs); if (c.seen) { ctx.strokeStyle = p.a; ctx.lineWidth = 1.6; ctx.strokeRect(x - 2, y - 2, cs + 4, cs + 4); } }));
      if (r.wrapAt >= 0) { const x = x0 + r.wrapAt * (cs + 10) - 5; ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(x, y0 - 6); ctx.lineTo(x, y0 + 12 * (cs + 1.5)); ctx.stroke(); ctx.setLineDash([]); }
      tag(g, lab, 12, y0 + 64, { size: 9, maxW: 96 }); };
    draw(s.a, 42, "set_if_neq"); draw(s.b, 192, "always write");
    tag(g, "filled = moved, ring = reported changed, dashed = counter wraps", 320, 352, { align: "center", size: 9, maxW: 420 });
    vignette(g, 0.15); tag(g, "Changed filter over 24 frames: honest writes vs blanket writes", 16, 20, { maxW: 600, color: p.glow }); } });
