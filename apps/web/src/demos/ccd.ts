import { run, C, text, slider, type Demo } from "./kit.ts";
// CCD IK on a 2D chain: one joint turn per frame, from the joint nearest the tip back to the root. Drag to place the target.
export default (el: HTMLElement, animated: boolean) => {
  const B = 5, len = [0.62, 0.52, 0.44, 0.36, 0.28], FR = 720; let lim = 70, user: [number, number] | null = null;
  let ang = new Float64Array(B), at = -1, lastJ = -1, lastTurn = 0;
  const target = (f: number): [number, number] => user ?? [Math.sin(f * 0.012) * 1.2, 1.05 + Math.sin(f * 0.024) * 0.55];
  const fk = () => { const p: [number, number][] = [[0, 0]]; let a = Math.PI / 2, x = 0, y = 0; for (let i = 0; i < B; i++) { a += ang[i]; x += Math.cos(a) * len[i]; y += Math.sin(a) * len[i]; p.push([x, y]); } return p; };
  const reset = () => { ang = new Float64Array(B); for (let i = 1; i < B; i++) ang[i] = 0.15; at = -1; };
  const step = (f: number) => { const j = B - 1 - (f % B), p = fk(), t = target(f), e = p[B], o = p[j];
    let d = Math.atan2(t[1] - o[1], t[0] - o[0]) - Math.atan2(e[1] - o[1], e[0] - o[0]); d = Math.atan2(Math.sin(d), Math.cos(d));
    lastJ = j; lastTurn = 0; if (Math.abs(d) < 1e-5) return; const lm = (lim * Math.PI) / 180, before = ang[j];
    ang[j] = j === 0 ? ang[j] + d : Math.max(-lm, Math.min(lm, ang[j] + d)); lastTurn = ang[j] - before; };
  const goTo = (k: number) => { if (k < at) reset(); while (at < k) step(++at); };
  reset(); let view = { ox: 0, oy: 0, s: 1 };
  const d: Demo = { frames: FR, fps: 20, aspect: 0.8, caption: "CCD inverse kinematics reaching a moving target", render(ctx, w, h, k) {
    goTo(k); const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const s = Math.min(w / 4.6, (h - 50) / 2.4), ox = w / 2, oy = h - 46; view = { ox, oy, s };
    const P = (q: [number, number]): [number, number] => [ox + q[0] * s, oy - q[1] * s]; const p = fk(), t = target(k), T = P(t);
    ctx.strokeStyle = c.line; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(ox, oy, 2.22 * s, Math.PI, 0); ctx.stroke(); ctx.setLineDash([]);
    if (lastJ >= 0) { const o = P(p[lastJ]), e = P(p[B]); ctx.lineWidth = 1.5; ctx.strokeStyle = c.a1; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(e[0], e[1]); ctx.stroke(); ctx.strokeStyle = c.a2; ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(T[0], T[1]); ctx.stroke(); ctx.setLineDash([]); }
    ctx.strokeStyle = c.ink; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); p.forEach((q, i) => { const [x, y] = P(q); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke(); ctx.lineCap = "butt";
    p.forEach((q, i) => { const [x, y] = P(q); ctx.fillStyle = i === lastJ ? c.a2 : i === B ? c.a3 : c.a1; ctx.beginPath(); ctx.arc(x, y, i === lastJ ? 7 : 5, 0, 7); ctx.fill(); });
    ctx.strokeStyle = c.a2; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(T[0], T[1], 10, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(T[0] - 14, T[1]); ctx.lineTo(T[0] + 14, T[1]); ctx.moveTo(T[0], T[1] - 14); ctx.lineTo(T[0], T[1] + 14); ctx.stroke();
    const dist = Math.hypot(p[B][0] - t[0], p[B][1] - t[1]);
    text(ctx, "joint " + (lastJ + 1) + " of " + B + " turned " + ((lastTurn * 180) / Math.PI).toFixed(1) + "°, tip to target " + dist.toFixed(2), 10, h - 24, c.ink, 12);
    text(ctx, user ? "drag to move the target" : "drag to place the target", 10, h - 7, c.mut, 11); },
    pointer(x, y, kind) { if (kind === "up") return false; const q: [number, number] = [(x - view.ox) / view.s, (view.oy - y) / view.s]; user = q; at = Number.MAX_SAFE_INTEGER; return true; },
    extra(bar, refresh) { slider(bar, "joint limit °", 20, 180, 10, lim, (v) => { lim = v; at = Number.MAX_SAFE_INTEGER; refresh(); }); } };
  return run(el, d, animated);
};
