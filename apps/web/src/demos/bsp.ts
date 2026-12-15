import { run, C, text, btn, rng, type Demo } from "./kit.ts";
// BSP rooms and corridors as libtcod builds them (src/libtcod/bsp_c.c and the BSP sample in samples/samples_c.c, BSD-3-Clause).
// Split: stop at depth 0 or when both sides are under twice the minimum; cut across the long side when the ratio (1.5) or a
// side's size forces it, otherwise pick the direction at random; cut at a random spot leaving the minimum on both sides.
// Dig, children before parents: leaves get a room one cell in from the top and left; parents grow to their children's box and
// dig a straight corridor if the children overlap across the cut, else a Z-shaped one, each end dug until it meets floor.
// The animation shows the cuts appearing level by level, then the rooms, then the corridors. mulberry32 replaces libtcod's RNG.
const W = 46, H = 20, MIN = 5, DEPTH = 8;
type N = { x: number; y: number; w: number; h: number; hz: boolean; pos: number; l?: N; r?: N; lv: number };
export function build(seed: number, randomRoom: boolean) {
  const r = rng(seed); const ri = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  const split = (n: N, nb: number) => { if (nb === 0 || (n.w < 2 * MIN && n.h < 2 * MIN)) return; let hz: boolean;
    if (n.h < 2 * MIN || n.w > n.h * 1.5) hz = false; else if (n.w < 2 * MIN || n.h > n.w * 1.5) hz = true; else hz = ri(0, 1) === 0;
    const p = hz ? ri(n.y + MIN, n.y + n.h - MIN) : ri(n.x + MIN, n.x + n.w - MIN); n.hz = hz; n.pos = p;
    n.l = hz ? { x: n.x, y: n.y, w: n.w, h: p - n.y, hz: false, pos: 0, lv: n.lv + 1 } : { x: n.x, y: n.y, w: p - n.x, h: n.h, hz: false, pos: 0, lv: n.lv + 1 };
    n.r = hz ? { x: n.x, y: p, w: n.w, h: n.y + n.h - p, hz: false, pos: 0, lv: n.lv + 1 } : { x: p, y: n.y, w: n.x + n.w - p, h: n.h, hz: false, pos: 0, lv: n.lv + 1 };
    split(n.l, nb - 1); split(n.r, nb - 1); };
  const root: N = { x: 0, y: 0, w: W, h: H, hz: false, pos: 0, lv: 0 }; split(root, DEPTH);
  const cuts: { n: N; x0: number; y0: number; x1: number; y1: number }[] = []; const walk = (n: N) => { if (!n.l || !n.r) return; cuts.push(n.hz ? { n, x0: n.x, y0: n.pos, x1: n.x + n.w, y1: n.pos } : { n, x0: n.pos, y0: n.y, x1: n.pos, y1: n.y + n.h }); walk(n.l); walk(n.r); }; walk(root);
  cuts.sort((a, b) => a.n.lv - b.n.lv);
  // dig, recording each change in order so the animation can replay it
  const map = new Uint8Array(W * H); const events: { kind: 0 | 1; cells: number[] }[] = [];
  const order: N[] = []; const q: N[] = [root]; while (q.length) { const n = q.shift()!; order.push(n); if (n.l) q.push(n.l); if (n.r) q.push(n.r); } order.reverse();
  for (const n of order) { const cells: number[] = []; const dig = (x: number, y: number) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; if (!map[i]) { map[i] = 1; cells.push(i); } };
    const vline = (x: number, y1: number, y2: number) => { const d = y1 > y2 ? -1 : 1; let y = y1; dig(x, y); while (y !== y2) { y += d; dig(x, y); } };
    const hline = (x1: number, y: number, x2: number) => { const d = x1 > x2 ? -1 : 1; let x = x1; dig(x, y); while (x !== x2) { x += d; dig(x, y); } };
    const until = (x: number, y: number, dx: number, dy: number) => { while (x >= 0 && y >= 0 && x < W && y < H && !map[y * W + x]) { dig(x, y); x += dx; y += dy; } };
    if (!n.l || !n.r) { let x0 = n.x + 1, x1 = n.x + n.w - 1, y0 = n.y + 1, y1 = n.y + n.h - 1; if (x1 === W - 1) x1--; if (y1 === H - 1) y1--;
      if (randomRoom) { x0 = ri(x0, x1 - (MIN - 1) + 1); y0 = ri(y0, y1 - (MIN - 1) + 1); x1 = ri(x0 + MIN - 2, x1); y1 = ri(y0 + MIN - 2, y1); }
      n.x = x0; n.y = y0; n.w = x1 - x0 + 1; n.h = y1 - y0 + 1; for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) dig(x, y); events.push({ kind: 0, cells }); continue; }
    const a = n.l, b = n.r; n.x = Math.min(a.x, b.x); n.y = Math.min(a.y, b.y); n.w = Math.max(a.x + a.w, b.x + b.w) - n.x; n.h = Math.max(a.y + a.h, b.y + b.h) - n.y;
    if (n.hz) { if (a.x + a.w - 1 < b.x || b.x + b.w - 1 < a.x) { const x1 = ri(a.x, a.x + a.w - 1), x2 = ri(b.x, b.x + b.w - 1), y = ri(a.y + a.h, b.y); until(x1, y - 1, 0, -1); hline(x1, y, x2); until(x2, y + 1, 0, 1); }
      else { const x = ri(Math.max(a.x, b.x), Math.min(a.x + a.w - 1, b.x + b.w - 1)); until(x, b.y, 0, 1); until(x, b.y - 1, 0, -1); } }
    else { if (a.y + a.h - 1 < b.y || b.y + b.h - 1 < a.y) { const y1 = ri(a.y, a.y + a.h - 1), y2 = ri(b.y, b.y + b.h - 1), x = ri(a.x + a.w, b.x); until(x - 1, y1, -1, 0); vline(x, y1, y2); until(x + 1, y2, 1, 0); }
      else { const y = ri(Math.max(a.y, b.y), Math.min(a.y + a.h - 1, b.y + b.h - 1)); until(b.x - 1, y, -1, 0); until(b.x, y, 1, 0); } }
    events.push({ kind: 1, cells }); }
  return { cuts, events };
}
export default (el: HTMLElement, animated: boolean) => {
  let seed = 3, rr = false, B = build(seed, rr); const HOLD = 30;
  const frames = () => B.cuts.length + B.events.length + HOLD;
  const d: Demo = { frames: frames(), fps: 12, aspect: 0.58, caption: "Binary space partition dungeon, built the way libtcod's sample does it on a 46 by 20 grid with a minimum room size of 4 plus a wall. Dashed orange lines are the cuts, appearing level by level: long or stretched rectangles are always cut across their long side, others in a random direction. Then the tree is walked children before parents: each leaf digs a room (blue) one cell in from its top and left, and each parent joins its two halves with a corridor (orange), straight where they overlap and Z-shaped where they do not, digging until it meets floor. Because every parent links its two halves, every room can be reached.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const top = 20, cs = Math.min((w - 12) / W, (h - top - 6) / H), ox = (w - cs * W) / 2;
      const nc = Math.min(k, B.cuts.length), ne = Math.max(0, Math.min(B.events.length, k - B.cuts.length)); const st = new Uint8Array(W * H);
      for (let e = 0; e < ne; e++) for (const i of B.events[e].cells) st[i] = B.events[e].kind ? 2 : 1;
      ctx.fillStyle = c.line; ctx.globalAlpha = 0.35; ctx.fillRect(ox, top, W * cs, H * cs); ctx.globalAlpha = 1;
      for (let i = 0; i < W * H; i++) if (st[i]) { ctx.fillStyle = st[i] === 1 ? c.a1 : c.a2; ctx.globalAlpha = st[i] === 1 ? 0.55 : 0.85; ctx.fillRect(ox + (i % W) * cs, top + Math.floor(i / W) * cs, cs + 0.3, cs + 0.3); }
      ctx.globalAlpha = 1; ctx.strokeStyle = c.a2; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]);
      for (let i = 0; i < nc; i++) { const q = B.cuts[i]; ctx.beginPath(); ctx.moveTo(ox + q.x0 * cs, top + q.y0 * cs); ctx.lineTo(ox + q.x1 * cs, top + q.y1 * cs); ctx.stroke(); } ctx.setLineDash([]);
      ctx.strokeStyle = c.mut; ctx.strokeRect(ox, top, W * cs, H * cs);
      let nr = 0, ncor = 0; for (let e = 0; e < ne; e++) { if (B.events[e].kind) ncor++; else nr++; } const phase = k < B.cuts.length ? "cutting: " + nc + " / " + B.cuts.length + " cuts" : "digging, children first: " + nr + " rooms, " + ncor + " corridors";
      text(ctx, phase + (rr ? " (random room sizes)" : ""), 8, 14, c.ink, 11); },
    extra(bar, refresh) { btn(bar, "New seed", () => { seed++; B = build(seed, rr); d.frames = frames(); refresh(); }); const b = btn(bar, "Random rooms: off", () => { rr = !rr; b.textContent = "Random rooms: " + (rr ? "on" : "off"); B = build(seed, rr); d.frames = frames(); refresh(); }); } };
  return run(el, d, animated);
};
