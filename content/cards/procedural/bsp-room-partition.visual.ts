import { define, backdrop, tag, vignette, pal, rng } from "../../../packages/visuals/src/kit.ts";
// BSP dungeon with libtcod's split rules and its sample's room and corridor pass (src/libtcod/bsp_c.c, samples/samples_c.c;
// BSD-3-Clause), on the sample's 46 x 20 grid, depth 8, minimum room 4 plus a wall, ratio 1.5, seed 3 (mulberry32).
type S = { cuts: { x0: number; y0: number; x1: number; y1: number }[]; cell: Uint8Array };
const W = 46, H = 20;
type N = { x: number; y: number; w: number; h: number; hz: boolean; pos: number; l?: N; r?: N };
function build(seed: number) { const r = rng(seed); const ri = (a: number, b: number) => a + Math.floor(r() * (b - a + 1)); const M = 5;
  const split = (n: N, nb: number) => { if (nb === 0 || (n.w < 2 * M && n.h < 2 * M)) return; const hz = n.h < 2 * M || n.w > n.h * 1.5 ? false : n.w < 2 * M || n.h > n.w * 1.5 ? true : ri(0, 1) === 0;
    const p = hz ? ri(n.y + M, n.y + n.h - M) : ri(n.x + M, n.x + n.w - M); n.hz = hz; n.pos = p;
    n.l = hz ? { x: n.x, y: n.y, w: n.w, h: p - n.y, hz: false, pos: 0 } : { x: n.x, y: n.y, w: p - n.x, h: n.h, hz: false, pos: 0 }; n.r = hz ? { x: n.x, y: p, w: n.w, h: n.y + n.h - p, hz: false, pos: 0 } : { x: p, y: n.y, w: n.x + n.w - p, h: n.h, hz: false, pos: 0 };
    split(n.l, nb - 1); split(n.r, nb - 1); };
  const root: N = { x: 0, y: 0, w: W, h: H, hz: false, pos: 0 }; split(root, 8); const cuts: S["cuts"] = []; const walk = (n: N) => { if (!n.l || !n.r) return; cuts.push(n.hz ? { x0: n.x, y0: n.pos, x1: n.x + n.w, y1: n.pos } : { x0: n.pos, y0: n.y, x1: n.pos, y1: n.y + n.h }); walk(n.l); walk(n.r); }; walk(root);
  const cell = new Uint8Array(W * H); const dig = (x: number, y: number, v: number) => { if (x >= 0 && y >= 0 && x < W && y < H && !cell[y * W + x]) cell[y * W + x] = v; };
  const until = (x: number, y: number, dx: number, dy: number) => { while (x >= 0 && y >= 0 && x < W && y < H && !cell[y * W + x]) { dig(x, y, 2); x += dx; y += dy; } };
  const order: N[] = []; const q: N[] = [root]; while (q.length) { const n = q.shift()!; order.push(n); if (n.l) q.push(n.l); if (n.r) q.push(n.r); } order.reverse();
  for (const n of order) { if (!n.l || !n.r) { const x0 = n.x + 1, y0 = n.y + 1; let x1 = n.x + n.w - 1, y1 = n.y + n.h - 1; if (x1 === W - 1) x1--; if (y1 === H - 1) y1--; n.x = x0; n.y = y0; n.w = x1 - x0 + 1; n.h = y1 - y0 + 1; for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) dig(x, y, 1); continue; }
    const a = n.l, b = n.r; n.x = Math.min(a.x, b.x); n.y = Math.min(a.y, b.y); n.w = Math.max(a.x + a.w, b.x + b.w) - n.x; n.h = Math.max(a.y + a.h, b.y + b.h) - n.y;
    if (n.hz) { if (a.x + a.w - 1 < b.x || b.x + b.w - 1 < a.x) { const x1 = ri(a.x, a.x + a.w - 1), x2 = ri(b.x, b.x + b.w - 1), y = ri(a.y + a.h, b.y); until(x1, y - 1, 0, -1); for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) dig(x, y, 2); until(x2, y + 1, 0, 1); } else { const x = ri(Math.max(a.x, b.x), Math.min(a.x + a.w - 1, b.x + b.w - 1)); until(x, b.y, 0, 1); until(x, b.y - 1, 0, -1); } }
    else { if (a.y + a.h - 1 < b.y || b.y + b.h - 1 < a.y) { const y1 = ri(a.y, a.y + a.h - 1), y2 = ri(b.y, b.y + b.h - 1), x = ri(a.x + a.w, b.x); until(x - 1, y1, -1, 0); for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) dig(x, y, 2); until(x + 1, y2, 1, 0); } else { const y = ri(Math.max(a.y, b.y), Math.min(a.y + a.h - 1, b.y + b.h - 1)); until(b.x - 1, y, -1, 0); until(b.x, y, 1, 0); } } }
  return { cuts, cell }; }
export default define<S>({ domain: "procedural", seed: 3, params: { width: W, height: H, depth: 8, minRoom: 4 }, illustrative: true, animated: false,
  alt: "A dark grid map divided by faint dashed orange lines into rectangles of different sizes. Inside each rectangle sits a pale blue rectangular room, set one cell in from the top and left. Bright orange corridors one cell wide join neighbouring rooms, some straight and some bending in a Z shape, so every room connects to the rest.",
  setup: () => build(3),
  draw(g, s) { backdrop(g, "procedural", false); const p = pal("procedural"); const { ctx } = g; const cs = 13, ox = (640 - W * cs) / 2, oy = 40 + (310 - H * cs) / 2;
    ctx.fillStyle = "rgba(255,255,255,0.04)"; ctx.fillRect(ox, oy, W * cs, H * cs);
    for (let i = 0; i < W * H; i++) { const v = s.cell[i]; if (!v) continue; ctx.fillStyle = v === 1 ? "rgba(120,190,255,0.55)" : "rgba(255,180,84,0.9)"; ctx.fillRect(ox + (i % W) * cs + 0.5, oy + Math.floor(i / W) * cs + 0.5, cs - 1, cs - 1); }
    ctx.strokeStyle = "rgba(255,180,84,0.45)"; ctx.lineWidth = 1; ctx.setLineDash([4, 3]); for (const q of s.cuts) { ctx.beginPath(); ctx.moveTo(ox + q.x0 * cs, oy + q.y0 * cs); ctx.lineTo(ox + q.x1 * cs, oy + q.y1 * cs); ctx.stroke(); } ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.strokeRect(ox, oy, W * cs, H * cs);
    vignette(g, 0.25); tag(g, "BSP: cut, dig a room per leaf, join siblings", 16, 18, { maxW: 420, color: p.glow }); tag(g, "dashed: cuts   blue: rooms   orange: corridors", 624, 344, { align: "right", size: 10 }); } });
