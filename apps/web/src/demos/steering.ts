import { run, C, text, btn, rng, type Demo } from "./kit.ts";
// Steering behaviours as in Yuka (MIT), after Reynolds (GDC 1999): force = desired velocity - velocity, weighted forces
// added until maxForce is used up, then v += F / m x dt, speed clamped, p += v x dt. Orange seeks and blue arrives at a
// flag that jumps every four seconds: seek overshoots and circles, arrive slows and stops. A purple wanderer jitters a
// point on a circle ahead of itself, and the green pursuer chases where the wanderer will be after
// distance / (its max speed + wanderer speed) seconds. The run is replayed from frame 0, so scrubbing is exact.
type V = [number, number]; type Veh = { p: V; v: V; max: number; force: number; wt?: V };
const len = (a: V) => Math.hypot(a[0], a[1]); const scl = (a: V, s: number): V => [a[0] * s, a[1] * s]; const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
const nrm = (a: V): V => { const l = len(a); return l ? [a[0] / l, a[1] / l] : [0, 0]; };
export const seek = (o: Veh, t: V): V => sub(scl(nrm(sub(t, o.p)), o.max), o.v);
export const arrive = (o: Veh, t: V, decel = 1.2, tol = 0.02): V => { const dv = sub(t, o.p), dist = len(dv); if (dist <= tol) return scl(o.v, -1); const sp = Math.min(dist / decel, o.max); return sub(scl(dv, sp / dist), o.v); };
export const pursue = (o: Veh, e: Veh): V => { const dv = sub(e.p, o.p); const dir = nrm(o.v), ed = nrm(e.v); if (dv[0] * dir[0] + dv[1] * dir[1] > 0 && dir[0] * ed[0] + dir[1] * ed[1] < -0.95) return seek(o, e.p); const T = len(dv) / (o.max + len(e.v)); return seek(o, [e.p[0] + e.v[0] * T, e.p[1] + e.v[1] * T]); };
export function accumulate(forces: V[], maxForce: number): V { let s: V = [0, 0]; for (const f of forces) { const rem = maxForce - len(s); if (rem <= 0) break; const l = len(f); const g = l > rem ? scl(f, rem / l) : f; s = [s[0] + g[0], s[1] + g[1]]; } return s; }
const step = (o: Veh, F: V, dt: number) => { o.v = [o.v[0] + F[0] * dt, o.v[1] + F[1] * dt]; const sp = len(o.v); if (sp > o.max) o.v = scl(o.v, o.max / sp); o.p = [o.p[0] + o.v[0] * dt, o.p[1] + o.v[1] * dt]; };
const wrap = (o: Veh) => { o.p = [((o.p[0] % 8) + 8) % 8, ((o.p[1] % 5) + 5) % 5]; };
export default (el: HTMLElement, animated: boolean) => {
  const F = 600, DT = 1 / 30; let show = true;
  const sim = (k: number) => { const R = rng(7); const flag = (f: number): V => { const n = Math.floor(f / 120); const r = rng(100 + n); return [1 + 6 * r(), 0.8 + 3.4 * r()]; };
    const sk: Veh = { p: [1, 1], v: [0, 0], max: 2.2, force: 3 }, ar: Veh = { p: [1, 4], v: [0, 0], max: 2.2, force: 3 };
    const wa: Veh = { p: [4, 2.5], v: [0.8, 0], max: 1.1, force: 2, wt: [0.5, 0] }, pu: Veh = { p: [0.5, 2.5], v: [0, 0], max: 1.6, force: 2.5 };
    let pred: V = [0, 0];
    for (let f = 0; f <= k; f++) { const fl = flag(f); step(sk, accumulate([seek(sk, fl)], sk.force), DT); step(ar, accumulate([arrive(ar, fl)], ar.force), DT);
      const jit = 4 * DT; wa.wt = nrm([wa.wt![0] + (R() * 2 - 1) * jit, wa.wt![1] + (R() * 2 - 1) * jit]); wa.wt = scl(wa.wt, 0.5); const h = nrm(wa.v); const side: V = [-h[1], h[0]];
      const tgt: V = [wa.p[0] + h[0] * 1.2 + h[0] * wa.wt[0] + side[0] * wa.wt[1], wa.p[1] + h[1] * 1.2 + h[1] * wa.wt[0] + side[1] * wa.wt[1]];
      const edge: V = [wa.p[0] < 1 ? 1 : wa.p[0] > 7 ? -1 : 0, wa.p[1] < 0.8 ? 1 : wa.p[1] > 4.2 ? -1 : 0]; step(wa, accumulate([scl(edge, 2), sub(tgt, wa.p)], wa.force), DT);
      const dv = sub(wa.p, pu.p), T = len(dv) / (pu.max + len(wa.v)); pred = [wa.p[0] + wa.v[0] * T, wa.p[1] + wa.v[1] * T]; step(pu, accumulate([pursue(pu, wa)], pu.force), DT);
      if (len(dv) < 0.15) pu.p = [((pu.p[0] + 4) % 8), pu.p[1]]; wrap(pu); }
    return { sk, ar, wa, pu, pred, fl: flag(k) }; };
  const d: Demo = { frames: F, fps: 30, aspect: 0.66, caption: "Steering behaviours. Orange seeks and blue arrives at a flag that jumps every four seconds: seek overshoots and circles, arrive slows down and stops. Green pursues the purple wanderer by aiming at where it will be, marked with a cross", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const S = sim(k); const top = 18, sc = Math.min(w / 8, (h - top - 26) / 5), X = (x: number) => x * sc + (w - 8 * sc) / 2, Y = (y: number) => top + y * sc;
      ctx.strokeStyle = c.line; ctx.strokeRect(X(0) + 0.5, Y(0) + 0.5, 8 * sc - 1, 5 * sc - 1);
      ctx.fillStyle = c.ink; ctx.fillRect(X(S.fl[0]) - 1, Y(S.fl[1]) - 14, 2, 14); ctx.fillRect(X(S.fl[0]), Y(S.fl[1]) - 14, 9, 6);
      const veh = (o: Veh, col: string) => { const hd = nrm(o.v[0] || o.v[1] ? o.v : [1, 0]); const x = X(o.p[0]), y = Y(o.p[1]); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x + hd[0] * 10, y + hd[1] * 10); ctx.lineTo(x - hd[0] * 6 - hd[1] * 5, y - hd[1] * 6 + hd[0] * 5); ctx.lineTo(x - hd[0] * 6 + hd[1] * 5, y - hd[1] * 6 - hd[0] * 5); ctx.closePath(); ctx.fill();
        if (show) { ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + o.v[0] * sc * 0.4, y + o.v[1] * sc * 0.4); ctx.stroke(); } };
      veh(S.sk, c.a2); veh(S.ar, c.a1); veh(S.wa, c.a3); veh(S.pu, "#5ad18a");
      if (show) { ctx.strokeStyle = "#5ad18a"; ctx.lineWidth = 1.5; const px = X(S.pred[0]), py = Y(S.pred[1]); ctx.beginPath(); ctx.moveTo(px - 5, py - 5); ctx.lineTo(px + 5, py + 5); ctx.moveTo(px + 5, py - 5); ctx.lineTo(px - 5, py + 5); ctx.stroke(); }
      text(ctx, "seek " + len(S.sk.v).toFixed(2) + " m/s   arrive " + len(S.ar.v).toFixed(2) + " m/s", 8, 13, c.ink, 11);
      text(ctx, "orange seek, blue arrive, purple wander, green pursuit (cross = predicted spot)", 8, h - 8, c.mut, 10);
    }, extra(bar, refresh) { const b = btn(bar, "Hide arrows", () => { show = !show; b.textContent = show ? "Hide arrows" : "Show arrows"; refresh(); }); } };
  return run(el, d, animated);
};
