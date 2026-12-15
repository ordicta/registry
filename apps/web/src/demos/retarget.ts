import { run, C, text, btn, type Demo } from "./kit.ts";
// Retargeting as three.js SkeletonUtils.retarget does it (examples/jsm/utils/SkeletonUtils.js, MIT), reduced to 2D: each target bone takes the
// source bone's world rotation, the target keeps its own bone lengths, and only the hip translation is copied, multiplied by a scale. A source walker
// with legs of length 1 drives a target with legs of length 1.5. With scale 1 the target's hip moves like the short rig's, so its feet sink into the
// ground and slide; with scale 1.5 (the leg-length ratio) the planted foot stays still.
type V = [number, number];
const pose = (t: number) => { const ph = t * Math.PI * 4; const a = 0.42 * Math.sin(ph); return { aL: a, kL: -0.8 * Math.max(0, Math.cos(ph)), aR: -a, kR: -0.8 * Math.max(0, -Math.cos(ph)) }; };
// foot offset from the hip for a two-bone leg; angles are world rotations measured from straight down, y is up
const foot = (a: number, kn: number, L: number): V => [0.5 * L * (Math.sin(a) + Math.sin(a + kn)), -0.5 * L * (Math.cos(a) + Math.cos(a + kn))];
export default (el: HTMLElement, animated: boolean) => {
  const N = 240, SUB = 8; const hx = new Float64Array(N + 1), hy = new Float64Array(N + 1); let matched = false;
  { let x = 0; for (let i = 0; i <= N * SUB; i++) { const t = i / (N * SUB), t2 = (i + 1) / (N * SUB); const p = pose(t), q = pose(t2); const fl = foot(p.aL, p.kL, 1), fr = foot(p.aR, p.kR, 1);
      if (i % SUB === 0) { hx[i / SUB] = x; hy[i / SUB] = -Math.min(fl[1], fr[1]); }
      const st = fl[1] < fr[1]; const a = st ? fl : fr, b = st ? foot(q.aL, q.kL, 1) : foot(q.aR, q.kR, 1); x -= b[0] - a[0]; } }
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "Top: a source walker with legs of length 1. Bottom: a target with legs 1.5 times longer that copies each bone's world rotation and keeps its own bone lengths; only the hip position is copied, multiplied by a scale. At scale 1 the target's hip stays as low and moves as slowly as the short rig's, so its feet sink below the ground and slide. Press the button to use 1.5, the leg-length ratio: the feet touch the ground and the planted foot stays still.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const sc = matched ? 1.5 : 1; const p = pose(k / N);
      const lane = (gy: number, L: number, hip: V, col: string, label: string) => { const U = (h * 0.4) / 2.5, cx = w * 0.5; const S = (v: V): V => [cx + (v[0] - hip[0]) * U, gy - v[1] * U];
        ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(6, gy); ctx.lineTo(w - 6, gy); ctx.stroke();
        for (let gx = Math.floor((hip[0] - 4) * 2) / 2; gx < hip[0] + 4; gx += 0.5) { const s = S([gx, 0]); ctx.beginPath(); ctx.moveTo(s[0], gy); ctx.lineTo(s[0], gy + 4); ctx.stroke(); }
        const legs: [number, number][] = [[p.aL, p.kL], [p.aR, p.kR]]; const feet: V[] = [];
        ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = "round";
        for (const [a, kn] of legs) { const knee: V = [hip[0] + 0.5 * L * Math.sin(a), hip[1] - 0.5 * L * Math.cos(a)]; const f = foot(a, kn, L); const ft: V = [hip[0] + f[0], hip[1] + f[1]]; feet.push(ft);
          const A = S(hip), B = S(knee), F = S(ft); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(F[0], F[1]); ctx.stroke(); }
        const top = S([hip[0], hip[1] + 0.8]), hs = S(hip); ctx.beginPath(); ctx.moveTo(hs[0], hs[1]); ctx.lineTo(top[0], top[1]); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(top[0], top[1] - 0.15 * U, 0.15 * U, 0, Math.PI * 2); ctx.fill();
        text(ctx, label, 8, gy - h * 0.36, c.mut, 11); return feet; };
      lane(h * 0.45, 1, [hx[k], hy[k]], c.a3, "source: legs 1.0");
      const tf = lane(h * 0.95, 1.5, [hx[k] * sc, hy[k] * sc], c.a1, "target: legs 1.5, hip scale " + sc.toFixed(1));
      const k2 = Math.max(0, k - 1), p2 = pose(k2 / N); const st = tf[0][1] < tf[1][1] ? 0 : 1; const f2 = st === 0 ? foot(p2.aL, p2.kL, 1.5) : foot(p2.aR, p2.kR, 1.5);
      const slip = k > 0 ? Math.abs(tf[st][0] - (hx[k2] * sc + f2[0])) : 0; const sink = -Math.min(tf[0][1], tf[1][1]);
      text(ctx, "planted foot slip " + slip.toFixed(3) + " per frame, sunk " + Math.max(0, sink).toFixed(2) + " below ground", 8, 14, slip < 0.002 && sink < 0.01 ? c.ink : c.a2, 11); },
    extra(bar, refresh) { const b = btn(bar, "Hip scale: 1.0", () => { matched = !matched; b.textContent = "Hip scale: " + (matched ? "1.5" : "1.0"); refresh(); }); } };
  return run(el, d, animated);
};
