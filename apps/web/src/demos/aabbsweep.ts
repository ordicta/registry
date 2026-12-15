import { run, C, text, slider, type Demo } from "./kit.ts";
// Swept box against a voxel grid, in 2D, following fenomas/voxel-aabb-sweep (MIT): ray-walk the box's leading corner from
// one grid line to the next, and each time it crosses a line test only the layer of cells the leading face enters. On a
// hit the box stops on that axis and the rest of the move continues on the other one (the README's sliding callback).
// A box runs and jumps through a small level; the slider sets how far it may move per frame, so you can see that even
// moves of several cells never pass through a one-cell wall. Dashed cells are the ones this frame's sweep tested.
type P = [number, number];
export function sweep2(solid: (x: number, y: number) => boolean, base: number[], max: number[], vec: number[], layer?: (cells: P[]) => void) {
  const b = base.slice(), m = max.slice(); let v = vec.slice(); const eps = 1e-10; const hits: number[] = [];
  for (let guard = 0; guard < 6; guard++) {
    const len = Math.hypot(v[0], v[1]); if (len === 0) break;
    const st: number[] = [], tr: number[] = [], ld: number[] = [], ti: number[] = [], n: number[] = [], tD: number[] = [], tN: number[] = [];
    for (let i = 0; i < 2; i++) { const pos = v[i] >= 0; st[i] = pos ? 1 : -1; const lead = pos ? m[i] : b[i]; tr[i] = pos ? b[i] : m[i]; ld[i] = Math.floor(lead - st[i] * eps); ti[i] = Math.floor(tr[i] + st[i] * eps); n[i] = v[i] / len; tD[i] = Math.abs(1 / n[i]); const d = pos ? ld[i] + 1 - lead : lead - ld[i]; tN[i] = tD[i] < Infinity ? tD[i] * d : Infinity; }
    let t = 0, hit = -1;
    for (;;) {
      const ax = tN[0] < tN[1] ? 0 : 1; const dt = tN[ax] - t; t = tN[ax]; if (t > len) break;
      ld[ax] += st[ax]; tN[ax] += tD[ax]; for (let i = 0; i < 2; i++) { tr[i] += dt * n[i]; ti[i] = Math.floor(tr[i] + st[i] * eps); }
      const cells: P[] = []; let any = false;
      for (let x = ax === 0 ? ld[0] : ti[0]; x !== ld[0] + st[0]; x += st[0]) for (let y = ax === 1 ? ld[1] : ti[1]; y !== ld[1] + st[1]; y += st[1]) { cells.push([x, y]); if (solid(x, y)) any = true; }
      layer?.(cells);
      if (any) { const k = t / len; for (let i = 0; i < 2; i++) { b[i] += v[i] * k; m[i] += v[i] * k; } const sz = m[ax] - b[ax]; if (st[ax] > 0) { m[ax] = Math.round(m[ax]); b[ax] = m[ax] - sz; } else { b[ax] = Math.round(b[ax]); m[ax] = b[ax] + sz; } hit = ax; v = [v[0] * (1 - k), v[1] * (1 - k)]; v[ax] = 0; hits.push(ax * 2 + (st[ax] > 0 ? 1 : 0)); break; }
    }
    if (hit < 0) { b[0] += v[0]; b[1] += v[1]; m[0] += v[0]; m[1] += v[1]; break; }
  }
  return { base: b, max: m, hits };
}
const MAP = ["....................", "....................", "......##........#...", "................#...", "..........#.....#...", "...###....#.........", "..........#....###..", "####################"];
const NX = MAP[0].length, NY = MAP.length; const solid = (x: number, y: number) => x < 0 || x >= NX || y < 0 || y >= NY || MAP[y][x] === "#";
type F = { b: number[]; tested: P[] };
function simulate(speed: number, frames: number): F[] { const out: F[] = []; let b = [1.2, 4.0], vx = speed * 0.35, vy = 0, lastJump = -99; const sz = [0.8, 0.8];
  for (let k = 0; k < frames; k++) { vy = Math.min(vy + speed * 0.06, speed * 1.6); const tested: P[] = []; const r = sweep2(solid, b, [b[0] + sz[0], b[1] + sz[1]], [vx, vy], (c) => tested.push(...c)); b = r.base;
    for (const h of r.hits) { if (h === 3) { vy = 0; if (k - lastJump > 36) { vy = -Math.sqrt(2 * speed * 0.06 * 2.6); lastJump = k; } } else if (h === 2) vy = 0; else vx = -vx; } out.push({ b, tested }); }
  return out; }
export default (el: HTMLElement, animated: boolean) => {
  let speed = 0.5; let sim = simulate(speed, 300);
  const d: Demo = { frames: 300, fps: 30, aspect: 0.5, caption: "Swept box against a voxel grid: a box runs and jumps through a small level, stopping on each blocked axis and sliding on the other; dashed cells are the ones tested this frame",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const s = Math.min((w - 12) / NX, (h - 28) / NY), ox = (w - NX * s) / 2, oy = 22;
      for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) if (MAP[y][x] === "#") { ctx.fillStyle = c.a3; ctx.globalAlpha = 0.55; ctx.fillRect(ox + x * s, oy + y * s, s, s); ctx.globalAlpha = 1; }
      ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i <= NX; i++) { ctx.moveTo(ox + i * s, oy); ctx.lineTo(ox + i * s, oy + NY * s); } for (let j = 0; j <= NY; j++) { ctx.moveTo(ox, oy + j * s); ctx.lineTo(ox + NX * s, oy + j * s); } ctx.stroke();
      const f = sim[k]; ctx.setLineDash([3, 2]); ctx.strokeStyle = c.a1; for (const [x, y] of f.tested) if (x >= 0 && y >= 0 && x < NX && y < NY) ctx.strokeRect(ox + x * s + 2, oy + y * s + 2, s - 4, s - 4); ctx.setLineDash([]);
      ctx.globalAlpha = 0.35; for (let j = Math.max(0, k - 24); j < k; j += 3) { const q = sim[j].b; ctx.fillStyle = c.a2; ctx.fillRect(ox + q[0] * s, oy + q[1] * s, s * 0.8, s * 0.8); } ctx.globalAlpha = 1;
      ctx.fillStyle = c.a2; ctx.fillRect(ox + f.b[0] * s, oy + f.b[1] * s, s * 0.8, s * 0.8);
      text(ctx, f.tested.length + " cells tested this frame, move up to " + speed.toFixed(1) + " cells per axis", 8, 15, c.ink, 11); },
    extra(bar, refresh) { slider(bar, "speed", 0.2, 3, 0.1, speed, (x) => { speed = x; sim = simulate(speed, 300); refresh(); }); } };
  return run(el, d, animated);
};
