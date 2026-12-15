import { run, C, text, btn, type Demo } from "./kit.ts";
// Minkowski portal refinement in 2D after libccd (src/mpr.c, BSD-3-Clause), which does the same in 3D with a triangle portal.
// v0 is an inside point of the Minkowski difference A - B (centre of A minus centre of B). The portal is a segment v1-v2 that the ray
// from v0 to the origin crosses. If the origin is on the v0 side of the portal, the shapes overlap. Otherwise a new support point is
// taken along the portal normal and replaces one end, keeping the ray inside the wedge. After a hit, the same step keeps pushing the
// portal out until it stops moving; the portal's distance from the origin is then the depth along the portal normal.
type P = [number, number];
const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1], sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]], cr = (a: P, b: P) => a[0] * b[1] - a[1] * b[0];
const perp = (a: P): P => [-a[1], a[0]], nrm = (a: P): P => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
const supp = (pts: P[], d: P) => { let b = pts[0], bd = -Infinity; for (const p of pts) { const v = dot(p, d); if (v > bd) { bd = v; b = p; } } return b; };
export type MprStep = { v1: P; v2: P; n: P; phase: "discover" | "refine" | "depth" };
export function mpr2d(A: P[], B: P[], cA: P, cB: P, tol = 1e-4) {
  const S = (d: P): P => sub(supp(A, d), supp(B, [-d[0], -d[1]])); const steps: MprStep[] = [];
  let v0 = sub(cA, cB); if (Math.hypot(v0[0], v0[1]) < 1e-9) v0 = [1e-6, 0];
  let v1 = S(nrm([-v0[0], -v0[1]])); if (dot(v1, nrm([-v0[0], -v0[1]])) <= 0) return { hit: false, v0, steps };
  let d = nrm(perp(sub(v1, v0))); if (dot(d, [-v0[0], -v0[1]]) < 0) d = [-d[0], -d[1]];
  if (Math.abs(cr(sub(v1, v0), [-v0[0], -v0[1]])) < 1e-9) return { hit: true, v0, steps, depth: Math.hypot(v1[0], v1[1]), n: nrm(v1) };
  let v2 = S(d); if (dot(v2, d) <= 0) return { hit: false, v0, steps };
  const portalN = (): P => { let n = nrm(perp(sub(v2, v1))); if (dot(n, sub(v1, v0)) < 0) n = [-n[0], -n[1]]; return n; };
  const swap = (v3: P) => { const s = cr(sub(v3, v0), [-v0[0], -v0[1]]), s1 = cr(sub(v3, v0), sub(v1, v0)); if (Math.sign(s) === Math.sign(s1)) v2 = v3; else v1 = v3; };
  steps.push({ v1, v2, n: portalN(), phase: "discover" });
  for (let i = 0; i < 32; i++) { const n = portalN(); if (dot(n, v1) >= 0) break; const v3 = S(n); if (dot(v3, n) < 0 || dot(sub(v3, v1), n) <= tol) return { hit: false, v0, steps }; swap(v3); steps.push({ v1, v2, n: portalN(), phase: "refine" }); }
  if (dot(portalN(), v1) < 0) return { hit: false, v0, steps };
  for (let i = 0; i < 32; i++) { const n = portalN(); const v3 = S(n); if (dot(sub(v3, v1), n) <= tol) break; swap(v3); steps.push({ v1, v2, n: portalN(), phase: "depth" }); }
  const n = portalN(); return { hit: true, v0, steps, depth: dot(v1, n), n };
}
function hull(pts: P[]): P[] { const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const lo: P[] = [], up: P[] = []; for (const q of p) { while (lo.length > 1 && cr(sub(lo[lo.length - 1], lo[lo.length - 2]), sub(q, lo[lo.length - 2])) <= 0) lo.pop(); lo.push(q); } for (const q of p.reverse()) { while (up.length > 1 && cr(sub(up[up.length - 1], up[up.length - 2]), sub(q, up[up.length - 2])) <= 0) up.pop(); up.push(q); } return lo.slice(0, -1).concat(up.slice(0, -1)); }
export default (el: HTMLElement, animated: boolean) => {
  const N = 360; let drag: P | null = null, showAll = true, W = 1, H = 1;
  const shapeA: P[] = Array.from({ length: 6 }, (_, i) => [Math.cos((i / 6) * Math.PI * 2 + 0.3) * 1.1, Math.sin((i / 6) * Math.PI * 2 + 0.3) * 0.9] as P);
  const boxB = (ang: number): P[] => [[-0.8, -0.45], [0.8, -0.45], [0.8, 0.45], [-0.8, 0.45]].map(([x, y]) => [x * Math.cos(ang) - y * Math.sin(ang), x * Math.sin(ang) + y * Math.cos(ang)] as P);
  const posB = (k: number): P => { const t = (k / N) * Math.PI * 2; return [Math.cos(t) * 2.3, Math.sin(2 * t) * 0.9]; };
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "Left: a hexagon A and a box B that slides past it. Right: their Minkowski difference, every point of A minus every point of B, with the origin as a white cross. The two shapes touch exactly when this difference contains the origin. Minkowski portal refinement starts from an inside point v0 (centre of A minus centre of B), builds a portal (orange segment) that the ray from v0 to the origin passes through, and swaps one portal end at a time for a new support point until the origin is on the inner side (overlap) or the portal cannot move past it (no overlap). Faint segments are earlier portals; blue ones are the extra steps that measure the depth. Drag on the left to move B.",
    render(ctx, w, h, k) { W = w; H = h; const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h);
      const ang = (k / N) * Math.PI * 2 * 0.5; const cB: P = drag ?? posB(k); const Bl = boxB(ang); const Bw = Bl.map((p) => [p[0] + cB[0], p[1] + cB[1]] as P); const cA: P = [0, 0];
      const r = mpr2d(shapeA, Bw, cA, cB); const half = w / 2; const s = Math.min(half / 7.2, h / 5.2);
      const L = (p: P): P => [half * 0.5 + p[0] * s, h * 0.55 - p[1] * s], R = (p: P): P => [half * 1.5 + p[0] * s * 0.82, h * 0.55 - p[1] * s * 0.82];
      const poly = (pts: P[], f: (p: P) => P, fill: string, stroke: string) => { ctx.beginPath(); pts.forEach((p, i) => { const q = f(p); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); };
      ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(half, 8); ctx.lineTo(half, h - 8); ctx.stroke();
      poly(shapeA, L, "rgba(92,200,255,0.18)", c.a1); poly(Bw, L, r.hit ? "rgba(255,120,90,0.3)" : "rgba(154,124,255,0.18)", r.hit ? "#ff7a5a" : c.a3);
      const md = hull(shapeA.flatMap((a) => Bw.map((b) => sub(a, b)))); poly(md, R, "rgba(255,255,255,0.06)", c.mut);
      const o = R([0, 0]); ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(o[0] - 6, o[1]); ctx.lineTo(o[0] + 6, o[1]); ctx.moveTo(o[0], o[1] - 6); ctx.lineTo(o[0], o[1] + 6); ctx.stroke();
      const v0 = R(r.v0); ctx.setLineDash([4, 4]); ctx.strokeStyle = c.mut; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(v0[0], v0[1]); ctx.lineTo(o[0], o[1]); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(v0[0], v0[1], 3.5, 0, 7); ctx.fill(); text(ctx, "v0", v0[0] + 6, v0[1] - 6, c.mut, 11);
      const st = showAll ? r.steps : r.steps.slice(-1);
      st.forEach((p, i) => { const a = R(p.v1), b = R(p.v2), last = i === st.length - 1; ctx.strokeStyle = p.phase === "depth" ? c.a1 : c.a2; ctx.globalAlpha = last ? 1 : 0.3; ctx.lineWidth = last ? 3 : 1.5; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        if (last) { ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(v0[0], v0[1]); ctx.lineTo(a[0], a[1]); ctx.moveTo(v0[0], v0[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } ctx.globalAlpha = 1; });
      if (r.hit && r.n) { const n = r.n, dd = r.depth ?? 0; const q = L(cB); const q2: P = [q[0] + n[0] * dd * s, q[1] - n[1] * dd * s]; ctx.strokeStyle = "#ff7a5a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q2[0], q2[1]); ctx.stroke(); }
      text(ctx, "world: A and B", 8, 16, c.ink, 11); text(ctx, "A - B (Minkowski difference)", half + 8, 16, c.ink, 11);
      // On narrow screens the full readout would run past the centre line into the right panel, so drop the tail there.
      ctx.font = "11px ui-sans-serif, system-ui, sans-serif";
      const full = "overlap, depth " + (r.depth ?? 0).toFixed(3) + " along the portal normal";
      const fits = ctx.measureText(full).width <= half - 16;
      text(ctx, r.hit ? (fits ? full : "overlap, depth " + (r.depth ?? 0).toFixed(3)) : "no overlap", 8, h - 22, r.hit ? "#ff7a5a" : c.mut, 11);
      text(ctx, "portal steps: " + r.steps.length + " (" + r.steps.filter((x) => x.phase === "depth").length + " for depth)", 8, h - 8, c.mut, 11); },
    pointer(x, y, kind) { if (kind === "up") return false; if (x > W / 2) return false; const s = Math.min(W / 2 / 7.2, H / 5.2); drag = [(x - W / 4) / s, -(y - H * 0.55) / s]; return true; },
    extra(bar, refresh) { const b = btn(bar, "Portals: all", () => { showAll = !showAll; b.textContent = "Portals: " + (showAll ? "all" : "last"); refresh(); }); btn(bar, "Moving B", () => { drag = null; refresh(); }); } };
  return run(el, d, animated);
};
