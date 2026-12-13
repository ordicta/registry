import { run, C, text, type Demo } from "./kit.ts";
// 2D GJK on the Minkowski difference. Drag shape B. Frames step through the simplex iterations.
type V = [number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]], dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1], neg = (a: V): V => [-a[0], -a[1]];
const sup = (P: V[], d: V) => P.reduce((b, p) => (dot(p, d) > dot(b, d) ? p : b));
function closestOnSeg(a: V, b: V): [V, number] { const ab = sub(b, a); let t = -dot(a, ab) / (dot(ab, ab) || 1); t = Math.max(0, Math.min(1, t)); return [[a[0] + ab[0] * t, a[1] + ab[1] * t], t]; }
function gjk(A: V[], B: V[]) { const S = (d: V) => sub(sup(A, d), sup(B, neg(d))); let simplex: V[] = [S([1, 0])]; let p = simplex[0]; const steps: { simplex: V[]; p: V; overlap: boolean }[] = [{ simplex: [...simplex], p, overlap: false }];
  for (let it = 0; it < 12; it++) { const d = neg(p); if (Math.hypot(d[0], d[1]) < 1e-9) { steps.push({ simplex: [...simplex], p, overlap: true }); break; } const w = S(d); if (dot(w, d) - dot(p, d) < 1e-6) break; simplex.push(w);
    if (simplex.length === 2) { const [q, t] = closestOnSeg(simplex[0], simplex[1]); p = q; if (t <= 0) simplex = [simplex[0]]; else if (t >= 1) simplex = [simplex[1]]; }
    else { const [a, b, c] = simplex; const cr = (o: V, x: V, y: V) => (x[0] - o[0]) * (y[1] - o[1]) - (x[1] - o[1]) * (y[0] - o[0]); const s1 = Math.sign(cr(a, b, [0, 0])), s2 = Math.sign(cr(b, c, [0, 0])), s3 = Math.sign(cr(c, a, [0, 0])); if (s1 === s2 && s2 === s3) { steps.push({ simplex: [...simplex], p: [0, 0], overlap: true }); return steps; }
      let best: [V, V[]] | null = null; for (const [x, y] of [[a, b], [b, c], [c, a]] as V[][]) { const [q] = closestOnSeg(x, y); if (!best || Math.hypot(...q) < Math.hypot(...best[0])) best = [q, [x, y]]; } p = best![0]; simplex = best![1]; }
    steps.push({ simplex: [...simplex], p, overlap: false }); }
  return steps; }
export default (el: HTMLElement, animated: boolean) => {
  const A: V[] = [[-3, -1], [0, -2], [1, 1], [-2, 2]]; let off: V = [3.2, 0.6]; const Bs: V[] = [[-1, -1], [1, -0.5], [0, 1.5]];
  const B = () => Bs.map((p) => [p[0] + off[0], p[1] + off[1]] as V); let steps = gjk(A, B());
  const d: Demo = { frames: 8, fps: 1.5, aspect: 0.62, caption: "GJK building a simplex; drag the orange triangle", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const s = Math.min(w / 2, h) / 9; const L = (p: V): V => [w * 0.25 + p[0] * s, h * 0.5 - p[1] * s], Rr = (p: V): V => [w * 0.75 + p[0] * s * 0.8, h * 0.5 - p[1] * s * 0.8];
    const polyl = (P: V[], m: (p: V) => V, col: string, fill = true) => { ctx.beginPath(); P.forEach((p, i) => { const q = m(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); if (fill) { ctx.globalAlpha = .18; ctx.fillStyle = col; ctx.fill(); ctx.globalAlpha = 1; } };
    polyl(A, L, c.a1); polyl(B(), L, c.a2);
    const md: V[] = []; for (const a of A) for (const b of B()) md.push(sub(a, b)); const hp = [...md].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o: V, a: V, b: V) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo: V[] = [], up: V[] = []; for (const p of hp) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (const p of hp.reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    polyl(lo.slice(0, -1).concat(up.slice(0, -1)), Rr, c.a3);
    const o = Rr([0, 0]); ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(w / 2 + 10, o[1]); ctx.lineTo(w - 6, o[1]); ctx.moveTo(o[0], 6); ctx.lineTo(o[0], h - 30); ctx.stroke();
    const st = steps[Math.min(k, steps.length - 1)]; polyl(st.simplex, Rr, c.ink, false); for (const p of st.simplex) { const q = Rr(p); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(q[0], q[1], 4, 0, 7); ctx.fill(); }
    const q = Rr(st.p); ctx.strokeStyle = c.a2; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
    text(ctx, "A - B", w * 0.75, 18, c.mut, 12, "center"); text(ctx, "iteration " + Math.min(k, steps.length - 1) + (st.overlap ? "  origin enclosed: overlap" : "  distance " + Math.hypot(...st.p).toFixed(2)), 10, h - 8, c.ink, 13);
  }, pointer(px, py, kind) { if (kind === "up") return false; const cv = el.querySelector("canvas")!; const w = cv.clientWidth, h = cv.clientHeight; if (px > w / 2) return false; const s = Math.min(w / 2, h) / 9; off = [(px - w * 0.25) / s, (h * 0.5 - py) / s]; steps = gjk(A, B()); return true; } };
  return run(el, d, animated);
};