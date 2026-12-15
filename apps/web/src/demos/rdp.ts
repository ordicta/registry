import { run, C, text, btn, rng, type Demo } from "./kit.ts";
// Ramer-Douglas-Peucker with simplify-js's step (simplify.js, BSD-2-Clause): squared point-to-segment distance clamped to the
// segment, keep the farthest point if it is beyond the tolerance and recurse on both halves. A seeded noisy line of 160 points
// is simplified while the tolerance sweeps up and back; the button toggles simplify-js's optional radial-distance pre-pass.
type P = [number, number];
function sqSeg(p: P, a: P, b: P) { let x = a[0], y = a[1], dx = b[0] - x, dy = b[1] - y; if (dx || dy) { const t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy); if (t > 1) { x = b[0]; y = b[1]; } else if (t > 0) { x += dx * t; y += dy * t; } } dx = p[0] - x; dy = p[1] - y; return dx * dx + dy * dy; }
export function rdp(P: P[], tol: number): P[] { if (P.length <= 2) return P; const s = tol * tol, out: P[] = [P[0]];
  const step = (f: number, l: number) => { let m = s, ix = -1; for (let i = f + 1; i < l; i++) { const d = sqSeg(P[i], P[f], P[l]); if (d > m) { ix = i; m = d; } } if (ix >= 0) { if (ix - f > 1) step(f, ix); out.push(P[ix]); if (l - ix > 1) step(ix, l); } };
  step(0, P.length - 1); out.push(P[P.length - 1]); return out; }
export function radial(P: P[], tol: number): P[] { const s = tol * tol; let prev = P[0]; const out = [prev]; let pt = prev; for (let i = 1; i < P.length; i++) { pt = P[i]; const dx = pt[0] - prev[0], dy = pt[1] - prev[1]; if (dx * dx + dy * dy > s) { out.push(pt); prev = pt; } } if (prev !== pt) out.push(pt); return out; }
export default (el: HTMLElement, animated: boolean) => {
  const r = rng(11); const LINE: P[] = []; let y = 0; for (let i = 0; i < 160; i++) { y += (r() - 0.5) * 6 + Math.sin(i / 14) * 1.6; LINE.push([i * 1.25, y + Math.sin(i / 5) * 3]); }
  let pre = false; const N = 240;
  const d: Demo = { frames: N, fps: 30, aspect: 0.6, caption: "A noisy 160-point line (grey) simplified with Ramer-Douglas-Peucker as simplify-js does it. The tolerance sweeps from small to large and back. Each kept point (bright) was the farthest from the chord between its neighbours at the time it was tested. Small tolerances keep the bumps; large ones keep only the overall shape. The button adds simplify-js's quick pre-pass, which first drops points closer than the tolerance to the last kept point.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const tol = 0.3 + 9.7 * (0.5 - 0.5 * Math.cos((k / N) * Math.PI * 2));
      let mn = 1e9, mx = -1e9; for (const p of LINE) { mn = Math.min(mn, p[1]); mx = Math.max(mx, p[1]); } const sx = (w - 24) / 200, sy = (h - 50) / (mx - mn + 1e-6); const X = (p: P) => 12 + p[0] * sx, Y = (p: P) => h - 14 - (p[1] - mn) * sy;
      const S = rdp(pre ? radial(LINE, tol) : LINE, tol);
      ctx.strokeStyle = c.mut; ctx.lineWidth = 1; ctx.beginPath(); LINE.forEach((p, i) => (i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)))); ctx.stroke();
      ctx.strokeStyle = c.a1; ctx.lineWidth = 2.2; ctx.beginPath(); S.forEach((p, i) => (i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)))); ctx.stroke();
      ctx.fillStyle = c.a1; for (const p of S) { ctx.beginPath(); ctx.arc(X(p), Y(p), 2.6, 0, Math.PI * 2); ctx.fill(); }
      text(ctx, "tolerance " + tol.toFixed(1) + "   kept " + S.length + " of " + LINE.length + (pre ? "   (radial pre-pass on)" : ""), 8, 16, c.ink, 11); },
    extra(bar, refresh) { const b = btn(bar, "Pre-pass: off", () => { pre = !pre; b.textContent = "Pre-pass: " + (pre ? "on" : "off"); refresh(); }); } };
  return run(el, d, animated);
};
