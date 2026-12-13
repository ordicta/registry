import { run, C, rng, text, slider, type Demo } from "./kit.ts";
// Fixed timestep: each demo frame is one rendered frame with a random length. An accumulator is spent in equal simulation steps;
// the top ball draws the newest step as is, the bottom ball blends the last two steps by alpha.
export default (el: HTMLElement, animated: boolean) => {
  const N = 300, R = rng(7); const dts: number[] = [];
  for (let i = 0; i < N; i++) dts.push(i % 57 === 40 ? 0.12 : 0.008 + R() * R() * 0.04);
  let hz = 12;
  type S = { x: number; v: number };
  const step = (s: S, dt: number): S => { let x = s.x + s.v * dt, v = s.v; if (x > 1) { x = 2 - x; v = -v; } if (x < 0) { x = -x; v = -v; } return { x, v }; };
  const sim = (k: number) => { const dt = 1 / hz; let acc = 0, prev: S = { x: 0, v: 0.9 }, cur = prev; const hist: { n: number; acc: number }[] = [];
    for (let i = 0; i <= k; i++) { acc += Math.min(dts[i], 0.25); let n = 0; while (acc >= dt) { prev = cur; cur = step(cur, dt); acc -= dt; n++; } hist.push({ n, acc: acc / dt }); }
    return { prev, cur, alpha: acc / dt, hist }; };
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "Fixed timestep: equal steps, uneven frames, blended drawing", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const s = sim(k); const pad = 24, lw = w - pad * 2;
    const lane = (y: number, x: number, label: string, col: string) => { ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(pad + lw, y); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(pad + x * lw, y, 9, 0, 7); ctx.fill(); text(ctx, label, pad, y - 16, c.mut, 11); };
    lane(h * 0.18, s.cur.x, "newest step only (jumps)", c.a2);
    lane(h * 0.42, s.prev.x + (s.cur.x - s.prev.x) * s.alpha, "blended: lerp(prev, cur, alpha) (smooth)", c.a1);
    const by = h * 0.58, bh = h * 0.2, n = Math.min(30, s.hist.length), bw = lw / 30;
    text(ctx, "last 30 frames: bars = frame length, dots = steps", pad, by - 6, c.mut, 11);
    for (let i = 0; i < n; i++) { const fi = s.hist.length - n + i, hh = Math.min(1, dts[fi] / 0.12) * bh, x = pad + i * bw; ctx.fillStyle = c.a3; ctx.globalAlpha = .5; ctx.fillRect(x + 1, by + bh - hh, bw - 2, hh); ctx.globalAlpha = 1;
      const sn = s.hist[fi].n; if (sn > 3) text(ctx, String(sn), x + bw / 2, by + bh + 14, c.a2, 10, "center"); else for (let j = 0; j < sn; j++) { ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(x + bw / 2, by + bh + 8 + j * 6, 2.2, 0, 7); ctx.fill(); } }
    text(ctx, "accumulator", pad, h - 12, c.mut, 11); const ax = pad + 76, aw = Math.max(40, lw - 160); ctx.fillStyle = c.line; ctx.fillRect(ax, h - 22, aw, 10); ctx.fillStyle = c.a1; ctx.fillRect(ax, h - 22, aw * s.alpha, 10);
    text(ctx, "alpha " + s.alpha.toFixed(2), ax + aw + 8, h - 12, c.ink, 11); },
    extra(bar, refresh) { slider(bar, "steps/s", 4, 60, 1, hz, (v) => { hz = v; refresh(); }); } };
  return run(el, d, animated);
};
