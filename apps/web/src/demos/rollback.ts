import { run, C, text, slider, type Demo } from "./kit.ts";
// Rollback timeline: remote input arrives 'delay' frames late; mispredicted frames are rolled back and resimulated.
export default (el: HTMLElement, animated: boolean) => {
  let delay = 3; const N = 16; const remote = (f: number) => (f >= 5 && f < 9 ? 1 : 0); // remote player presses a button on frames 5..8
  const d: Demo = { frames: N, fps: 2, aspect: 0.55, caption: "Rollback timeline with late remote input", render(ctx, w, h, now) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const s = (w - 20) / N, y = 40;
    let rb = -1; for (let f = 0; f <= now; f++) { const known = f <= now - delay; const pred = known ? remote(f) : remote(Math.max(0, now - delay)); if (!known && pred !== remote(f)) {} }
    const confirmedUpTo = now - delay; const arriving = confirmedUpTo; const wrong = arriving >= 0 && remote(arriving) !== remote(Math.max(0, arriving - 1)); if (wrong) rb = arriving;
    for (let f = 0; f < N; f++) { const x = 10 + f * s; const known = f <= confirmedUpTo; const fut = f > now; ctx.fillStyle = fut ? c.line : known ? c.a1 : c.a2; ctx.globalAlpha = fut ? .5 : known ? .5 : .55; ctx.fillRect(x + 1, y, s - 2, 40); ctx.globalAlpha = 1; text(ctx, String(f), x + s / 2, y + 25, c.ink, 11, "center");
      if (!fut) { const shown = known ? remote(f) : remote(Math.max(0, confirmedUpTo)); text(ctx, shown ? "B" : "-", x + s / 2, y + 62, shown ? c.a2 : c.mut, 12, "center"); } text(ctx, remote(f) ? "B" : "-", x + s / 2, y + 92, remote(f) ? c.a3 : c.mut, 12, "center"); }
    text(ctx, "input used", 10, y + 62 - 16, c.mut, 10); text(ctx, "true remote input", 10, y + 92 - 16, c.mut, 10);
    const nx = 10 + now * s + s / 2; ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(nx, y - 10); ctx.lineTo(nx, y + 100); ctx.stroke(); text(ctx, "now", nx, y - 14, c.ink, 11, "center");
    if (rb >= 0) { const rx = 10 + rb * s; ctx.strokeStyle = c.a2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(nx, y + 110); ctx.quadraticCurveTo((nx + rx) / 2, y + 150, rx + s / 2, y + 110); ctx.stroke(); text(ctx, "input for " + rb + " differs: load state " + rb + ", resimulate " + rb + ".." + now, (nx + rx) / 2, y + 150, c.ink, 12, "center"); }
    text(ctx, "blue = confirmed, orange = predicted (repeat last known input), delay " + delay + " frames", 10, h - 8, c.mut, 12); },
    extra(bar, refresh) { slider(bar, "delay", 1, 6, 1, delay, (v) => { delay = v; refresh(); }); } };
  return run(el, d, animated);
};