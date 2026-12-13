import { run, C, rng, text, btn, slider, type Demo } from "./kit.ts";
// Bridson's Poisson disk sampling, recorded event by event: random active point, k tries in the ring r..2r, keep or retire.
export default (el: HTMLElement, animated: boolean) => {
  const W = 100, H = 62, K = 30; let r = 5, seed = 11;
  type Ev = { add?: [number, number]; from: number; retire?: boolean; act: number };
  let pts: [number, number][] = [], evs: Ev[] = [], frames = 1;
  const build = () => { const R = rng(seed), cs = r / Math.SQRT2, gw = Math.ceil(W / cs), gh = Math.ceil(H / cs), grid = new Int32Array(gw * gh).fill(-1);
    pts = []; evs = []; const active: number[] = [];
    const put = (p: [number, number]) => { pts.push(p); grid[((p[1] / cs) | 0) * gw + ((p[0] / cs) | 0)] = pts.length - 1; active.push(pts.length - 1); };
    const ok = (p: [number, number]) => { if (p[0] < 0 || p[1] < 0 || p[0] >= W || p[1] >= H) return false; const gx = (p[0] / cs) | 0, gy = (p[1] / cs) | 0;
      for (let y = Math.max(0, gy - 2); y <= Math.min(gh - 1, gy + 2); y++) for (let x = Math.max(0, gx - 2); x <= Math.min(gw - 1, gx + 2); x++) { const j = grid[y * gw + x]; if (j >= 0 && (pts[j][0] - p[0]) ** 2 + (pts[j][1] - p[1]) ** 2 < r * r) return false; } return true; };
    put([W * 0.5, H * 0.5]); evs.push({ add: pts[0], from: -1, act: 1 });
    while (active.length) { const ai = (R() * active.length) | 0, i = active[ai]; let found = false;
      for (let t = 0; t < K; t++) { const a = R() * Math.PI * 2, d = Math.sqrt(r * r + R() * 3 * r * r); const p: [number, number] = [pts[i][0] + Math.cos(a) * d, pts[i][1] + Math.sin(a) * d]; if (ok(p)) { put(p); evs.push({ add: p, from: i, act: active.length }); found = true; break; } }
      if (!found) { active.splice(ai, 1); evs.push({ from: i, retire: true, act: active.length }); } }
    frames = Math.min(180, evs.length); };
  build();
  const evAt = (k: number) => Math.min(evs.length - 1, Math.round(((k + 1) / frames) * evs.length) - 1);
  const d: Demo = { frames: 1, fps: 24, aspect: 0.72, loop: false, caption: "Poisson disk points filling an area", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const e = Math.max(0, evAt(k)); const s = Math.min((w - 20) / W, (h - 46) / H), ox = (w - s * W) / 2, oy = 8;
    ctx.strokeStyle = c.line; ctx.strokeRect(ox, oy, W * s, H * s);
    const alive = new Uint8Array(pts.length); let n = 0; for (let i = 0; i <= e; i++) { const v = evs[i]; if (v.add) { alive[n++] = 1; } else alive[v.from] = 2; }
    const cur = evs[e]; const from = cur.from;
    if (from >= 0) { const [fx, fy] = pts[from]; ctx.fillStyle = c.a1; ctx.globalAlpha = .1; ctx.beginPath(); ctx.arc(ox + fx * s, oy + fy * s, 2 * r * s, 0, 7); ctx.arc(ox + fx * s, oy + fy * s, r * s, 0, 7, true); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = c.a1; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.arc(ox + fx * s, oy + fy * s, r * s, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    for (let i = 0; i < n; i++) { const [px, py] = pts[i]; ctx.fillStyle = alive[i] === 1 ? c.a2 : c.a1; ctx.beginPath(); ctx.arc(ox + px * s, oy + py * s, alive[i] === 1 ? 2.6 : 2.2, 0, 7); ctx.fill(); }
    if (cur.add) { ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ox + cur.add[0] * s, oy + cur.add[1] * s, 5, 0, 7); ctx.stroke(); }
    text(ctx, n + " points, " + cur.act + " active (orange), step " + (e + 1) + " of " + evs.length, 10, h - 26, c.ink, 12);
    text(ctx, "ring = where candidates are tried (r to 2r)", 10, h - 9, c.mut, 11); },
    extra(bar, refresh) { btn(bar, "New seed", () => { seed = (Math.random() * 1e9) | 0; build(); d.frames = frames; refresh(); }); slider(bar, "r", 3, 9, 1, r, (v) => { r = v; build(); d.frames = frames; refresh(); }); } };
  d.frames = frames;
  return run(el, d, animated);
};
