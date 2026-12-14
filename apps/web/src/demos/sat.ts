import { run, C, text, btn, type Demo } from "./kit.ts";
// Separating axis test and clipped contacts, ported from Box2D v3 b2CollidePolygons (radius 0). A is a tilted box; B is
// a pentagon that orbits and spins around it. For each edge normal of A (blue) and of B (purple) the bars show the
// separation: how far the other shape's deepest vertex is outside that edge. The best axis of each shape is the
// tallest bar; if either is above the speculative distance (0.02) there is no contact. Otherwise the larger one picks
// the reference edge (bold), the most opposed edge of the other shape is the incident edge (orange), and clipping the
// incident edge to the reference edge's ends gives up to two contact points with their depths. Drag B to move it.
type P = [number, number];
interface Poly { v: P[]; n: P[] }
const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1], sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
export function makePoly(local: P[], cx: number, cy: number, ang: number): Poly {
  const c = Math.cos(ang), s = Math.sin(ang); const v = local.map((p) => [cx + c * p[0] - s * p[1], cy + s * p[0] + c * p[1]] as P);
  const n = v.map((p, i) => { const q = v[(i + 1) % v.length]; const e = sub(q, p), l = Math.hypot(e[0], e[1]) || 1; return [e[1] / l, -e[0] / l] as P; }); return { v, n };
}
export function seps(p1: Poly, p2: Poly) { return p1.n.map((n, i) => { let si = Infinity; for (const q of p2.v) { const s = dot(n, sub(q, p1.v[i])); if (s < si) si = s; } return si; }); }
export function collide(A: Poly, B: Poly, spec = 0.02) {
  const sa = seps(A, B), sb = seps(B, A); const ea = sa.indexOf(Math.max(...sa)), eb = sb.indexOf(Math.max(...sb)); const sepA = sa[ea], sepB = sb[eb];
  const base = { sa, sb, ea, eb, sepA, sepB };
  if (sepA > spec || sepB > spec) return { ...base, touching: false as const };
  const flip = !(sepA >= sepB); const ref = flip ? B : A, inc = flip ? A : B, ei = flip ? eb : ea; const nrm = ref.n[ei];
  let ii = 0, mn = Infinity; inc.n.forEach((m, i) => { const d = dot(nrm, m); if (d < mn) { mn = d; ii = i; } });
  const v11 = ref.v[ei], v12 = ref.v[(ei + 1) % ref.v.length], v21 = inc.v[ii], v22 = inc.v[(ii + 1) % inc.v.length]; const tg: P = [-nrm[1], nrm[0]];
  const lower1 = 0, upper1 = dot(sub(v12, v11), tg), upper2 = dot(sub(v21, v11), tg), lower2 = dot(sub(v22, v11), tg);
  const pts: { p: P; s: number }[] = [];
  if (!(upper2 < lower1 || upper1 < lower2)) {
    const lerp = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const vL = lower2 < lower1 && upper2 - lower2 > 1e-7 ? lerp(v22, v21, (lower1 - lower2) / (upper2 - lower2)) : v22;
    const vU = upper2 > upper1 && upper2 - lower2 > 1e-7 ? lerp(v22, v21, (upper1 - lower2) / (upper2 - lower2)) : v21;
    for (const q of [vL, vU]) { const s = dot(sub(q, v11), nrm); pts.push({ p: [q[0] - 0.5 * s * nrm[0], q[1] - 0.5 * s * nrm[1]], s }); }
  }
  return { ...base, touching: true as const, flip, ei, ii, ref, inc, normal: (flip ? [-nrm[0], -nrm[1]] : nrm) as P, pts };
}
export default (el: HTMLElement, animated: boolean) => {
  const boxL: P[] = [[-0.62, -0.38], [0.62, -0.38], [0.62, 0.38], [-0.62, 0.38]];
  const pentL: P[] = Array.from({ length: 5 }, (_, i) => [Math.cos((i * 2 * Math.PI) / 5) * 0.46, Math.sin((i * 2 * Math.PI) / 5) * 0.46] as P);
  let manual: P | null = null, drag = false, showAxes = true; const F = 420; let view = { ox: 0, oy: 0, s: 1 };
  const posB = (k: number): [number, number, number] => { const a = (k / F) * Math.PI * 2; const r = 1.02 + 0.22 * Math.sin(a * 3); return manual ? [manual[0], manual[1], 0.4] : [Math.cos(a) * r * 1.1, Math.sin(a) * r * 0.8, a * 1.5]; };
  const d: Demo = { frames: F, fps: 30, aspect: 0.9, caption: "A box and a pentagon tested with Box2D's separating axis code: bars show the separation along every edge normal, and touching shapes get a reference edge, an incident edge and clipped contact points", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h);
      const top = 26, bh = h * 0.6; const s = Math.min((w - 28) / 3.4, bh / 2.3); view = { ox: w / 2, oy: top + bh / 2, s };
      const X = (p: P): [number, number] => [view.ox + p[0] * s, view.oy - p[1] * s];
      const A = makePoly(boxL, 0, 0, 0.18); const [bx, by, ba] = posB(k); const B = makePoly(pentL, bx, by, ba); const r = collide(A, B);
      const drawPoly = (P0: Poly, col: string, fill: string) => { ctx.beginPath(); P0.v.forEach((p, i) => { const [x, y] = X(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke(); };
      ctx.globalAlpha = 0.22; drawPoly(A, c.a1, c.a1); drawPoly(B, c.a3, c.a3); ctx.globalAlpha = 1; drawPoly(A, c.a1, "rgba(0,0,0,0)"); drawPoly(B, c.a3, "rgba(0,0,0,0)");
      text(ctx, "A", ...X([-0.08, -0.06]), c.ink, 13); text(ctx, "B", ...X([bx - 0.06, by - 0.06]), c.ink, 13);
      if (showAxes && !r.touching) { // show the separating edge as a long dashed line
        const useA = r.sepA >= r.sepB, P0 = useA ? A : B, e = useA ? r.ea : r.eb; const p = P0.v[e], q = P0.v[(e + 1) % P0.v.length], dd = sub(q, p);
        ctx.setLineDash([5, 5]); ctx.strokeStyle = c.a2; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(...X([p[0] - dd[0] * 2, p[1] - dd[1] * 2])); ctx.lineTo(...X([q[0] + dd[0] * 2, q[1] + dd[1] * 2])); ctx.stroke(); ctx.setLineDash([]); }
      if (r.touching) {
        const ref = r.ref, e = r.ei, a0 = ref.v[e], a1 = ref.v[(e + 1) % ref.v.length]; ctx.strokeStyle = c.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(...X(a0)); ctx.lineTo(...X(a1)); ctx.stroke();
        const inc = r.inc, i0 = inc.v[r.ii], i1 = inc.v[(r.ii + 1) % inc.v.length]; ctx.strokeStyle = c.a2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(...X(i0)); ctx.lineTo(...X(i1)); ctx.stroke();
        if (showAxes) { const nrm = ref.n[e]; ctx.setLineDash([3, 4]); ctx.strokeStyle = c.mut; ctx.lineWidth = 1; for (const a of [a0, a1]) { ctx.beginPath(); ctx.moveTo(...X([a[0] - nrm[0] * 0.5, a[1] - nrm[1] * 0.5])); ctx.lineTo(...X([a[0] + nrm[0] * 0.5, a[1] + nrm[1] * 0.5])); ctx.stroke(); } ctx.setLineDash([]); }
        r.pts.forEach((q) => { const [x, y] = X(q.p); ctx.fillStyle = q.s <= 0 ? c.a2 : c.mut; ctx.beginPath(); ctx.arc(x, y, 5, 0, 6.283); ctx.fill(); text(ctx, q.s.toFixed(3), x + 7, y - 6, c.ink, 10); });
        const m = r.pts.length ? r.pts[0].p : a0; const [mx, my] = X(m); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + r.normal[0] * 26, my - r.normal[1] * 26); ctx.stroke();
      }
      // separation bars
      const y0 = top + bh + 34, gh = h - y0 - 30, all = [...r.sa.map((v, i) => ({ v, A: true, best: i === r.ea })), ...r.sb.map((v, i) => ({ v, A: false, best: i === r.eb }))];
      const bw = (w - 28) / all.length, sc = gh / 2 / 1.2, zy = y0 + gh / 2; ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(14, zy); ctx.lineTo(w - 14, zy); ctx.stroke();
      all.forEach((b, i) => { const v = Math.max(-1.2, Math.min(1.2, b.v)); ctx.fillStyle = b.A ? c.a1 : c.a3; ctx.globalAlpha = b.best ? 1 : 0.4; const x = 14 + i * bw + 3; ctx.fillRect(x, v >= 0 ? zy - v * sc : zy, bw - 6, Math.max(1, Math.abs(v) * sc)); ctx.globalAlpha = 1; if (b.best) text(ctx, b.v.toFixed(2), x + (bw - 6) / 2, v >= 0 ? zy - v * sc - 4 : zy + Math.abs(v) * sc + 11, c.ink, 9, "center"); });
      text(ctx, "separation along each edge normal: blue A's 4 edges, purple B's 5; bright = best axis of each shape", 14, y0 - 10, c.mut, 10);
      const status = r.touching ? "touching: reference edge on " + (r.flip ? "B" : "A") + ", " + r.pts.length + " contact points" + (r.pts.length ? ", deepest " + Math.min(...r.pts.map((q) => q.s)).toFixed(3) : "") : "apart: separated by " + Math.max(r.sepA, r.sepB).toFixed(3) + " along " + (r.sepA >= r.sepB ? "A's" : "B's") + " edge " + (r.sepA >= r.sepB ? r.ea : r.eb);
      text(ctx, status, 14, 17, c.ink, 11); text(ctx, manual ? "dragging B (Reset to resume the orbit)" : "drag B to move it", 14, h - 10, c.mut, 10); },
    pointer(x, y, kind) { const wx = (x - view.ox) / view.s, wy = -(y - view.oy) / view.s;
      if (kind === "down") { const cur = manual ?? [0, 0]; drag = manual ? Math.hypot(wx - cur[0], wy - cur[1]) < 0.8 : wy > -1.4 && wy < 1.4; if (drag) manual = [wx, wy]; return drag; }
      if (kind === "move" && drag) { manual = [Math.max(-1.6, Math.min(1.6, wx)), Math.max(-1.1, Math.min(1.1, wy))]; return true; }
      if (kind === "up") { const was = drag; drag = false; return was; } return false; },
    extra(bar, refresh) { btn(bar, "Axes", () => { showAxes = !showAxes; refresh(); }); btn(bar, "Reset", () => { manual = null; refresh(); }); } };
  return run(el, d, animated);
};
