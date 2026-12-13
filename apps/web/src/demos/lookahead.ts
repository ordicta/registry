import { run, C, rng, text, slider, type Demo } from "./kit.ts";
// Timer wakes with jitter; each wake schedules notes in [now, now + lookahead]. Notes scheduled late (missed) turn red.
export default (el: HTMLElement, animated: boolean) => {
  let look = 100, jitter = 40; const step = 125; // 16th notes at 120 BPM
  const sim = () => { const R = rng(5); const wakes: number[] = []; let t = 0; while (t < 4000) { wakes.push(t); t += 25 + R() * jitter * 2; if (R() < 0.04) t += jitter * 4; } const notes: { at: number; sched: number | null }[] = []; for (let n = 0; n * step < 4000; n++) notes.push({ at: n * step, sched: null }); for (const w of wakes) for (const nt of notes) if (nt.sched === null && nt.at < w + look) nt.sched = w; return { wakes, notes }; };
  let S = sim();
  const d: Demo = { frames: 200, fps: 30, aspect: 0.5, caption: "Timer wakes and audio-clock scheduling", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const now = k * 20, span = 1500, x = (t: number) => 10 + (t - now + span * 0.3) / span * (w - 20);
    ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(0, h * .55); ctx.lineTo(w, h * .55); ctx.stroke();
    ctx.fillStyle = c.a2; ctx.globalAlpha = .18; ctx.fillRect(x(now), h * .2, (look / span) * (w - 20), h * .5); ctx.globalAlpha = 1;
    for (const wk of S.wakes) if (wk <= now && x(wk) > 0) { ctx.strokeStyle = c.a2; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x(wk), h * .25); ctx.lineTo(x(wk), h * .42); ctx.stroke(); }
    let missed = 0; for (const n of S.notes) { const late = n.sched !== null && n.sched > n.at; if (n.at <= now && late) missed++; if (x(n.at) < 0 || x(n.at) > w) continue; const scheduled = n.sched !== null && n.sched <= now; ctx.fillStyle = late ? "#ff5d6c" : scheduled ? c.a1 : c.line; ctx.beginPath(); ctx.arc(x(n.at), h * .55, 6, 0, 7); ctx.fill(); }
    ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x(now), h * .15); ctx.lineTo(x(now), h * .75); ctx.stroke(); text(ctx, "now", x(now), h * .13, c.ink, 11, "center");
    text(ctx, "orange ticks = timer wakes; band = lookahead; blue = scheduled; red = too late (" + missed + ")", 10, h - 8, c.mut, 12); },
    extra(bar, refresh) { slider(bar, "lookahead ms", 10, 200, 10, look, (v) => { look = v; S = sim(); refresh(); }); slider(bar, "jitter ms", 0, 120, 10, jitter, (v) => { jitter = v; S = sim(); refresh(); }); } };
  return run(el, d, animated);
};