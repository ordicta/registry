import { define, backdrop, tag, pal, glowLine, hex, css, clamp, mix, V3 } from "../../../packages/visuals/src/kit.ts";
// Convex brush subtraction run for real in 2D. Every frame the cutter (a rotating rectangle) is trimmed by the target's planes, its planes are put in order,
// and the target is split plane by plane: the part in front of each plane is emitted as a final piece, the part behind is carried on. The left panel uses
// axis-sorted plane order (opposite walls together), the right panel uses the order the planes happen to be stored in.
type P = [number, number]; type Pl = { n: P; d: number };
const EPS = 1e-6;
const area = (p: P[]) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };
const clipPoly = (poly: P[], pl: Pl): P[] | null => { // keep n.p - d <= 0
  const out: P[] = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; const da = pl.n[0] * a[0] + pl.n[1] * a[1] - pl.d, db = pl.n[0] * b[0] + pl.n[1] * b[1] - pl.d;
    if (da <= EPS) out.push(a); if ((da < -EPS && db > EPS) || (da > EPS && db < -EPS)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
  return out.length >= 3 && Math.abs(area(out)) > 1e-5 ? out : null; };
const planesOf = (poly: P[]): Pl[] => poly.map((a, i) => { const b = poly[(i + 1) % poly.length]; const dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy); const n: P = [dy / l, -dx / l]; return { n, d: n[0] * a[0] + n[1] * a[1] }; });
const flip = (p: Pl): Pl => ({ n: [-p.n[0], -p.n[1]], d: -p.d });
const order = (planes: Pl[]): Pl[] => { const rest = planes.slice(); const out: Pl[] = [];
  for (const ax of [[1, 0], [0, 1]]) { let bi = -1, bd = 0.5; rest.forEach((p, i) => { const d = p.n[0] * ax[0] + p.n[1] * ax[1]; if (d > bd) { bd = d; bi = i; } }); if (bi < 0) continue; const first = rest.splice(bi, 1)[0]; out.push(first);
    let oi = -1, od = 0; rest.forEach((p, i) => { const d = -(p.n[0] * first.n[0] + p.n[1] * first.n[1]); if (d > od) { od = d; oi = i; } }); if (oi >= 0) out.push(rest.splice(oi, 1)[0]); }
  return out.concat(rest); };
const subtract = (target: P[], cutter: P[], sorted: boolean) => { let c: P[] | null = cutter; for (const pl of planesOf(target)) { c = c ? clipPoly(c, pl) : null; } if (!c) return { pieces: [{ poly: target, k: -1 }], cut: 0, planes: 0 };
  let planes = planesOf(c); if (sorted) planes = order(planes); const out: { poly: P[]; k: number }[] = []; let carry: P[][] = [target];
  planes.forEach((pl, k) => { const next: P[][] = []; for (const f of carry) { const a = clipPoly(f, flip(pl)); if (a) out.push({ poly: a, k }); const b = clipPoly(f, pl); if (b) next.push(b); } carry = next; });
  return { pieces: out, cut: Math.abs(area(c)), planes: planes.length }; };
const rect = (cx: number, cy: number, w: number, h: number, a: number): P[] => { const ca = Math.cos(a), sa = Math.sin(a); return ([[-w, -h], [w, -h], [w, h], [-w, h]] as P[]).map(([x, y]) => [cx + x * ca - y * sa, cy + x * sa + y * ca] as P); };
const centroid = (p: P[]): P => { let x = 0, y = 0; for (const q of p) { x += q[0]; y += q[1]; } return [x / p.length, y / p.length]; };
export default define<any>({ domain: "geometry", seed: 8, params: { cutterHalfW: 0.2, cutterHalfH: 0.12, spinDegrees: 90 }, illustrative: true, animated: true, seconds: 12, stillAt: 0.8,
  alt: "Two panels each show the same convex brush, a hexagon, with a rotating rectangular cutter passing through it. The pieces left after the cut are filled in different colours and numbered by the cutter plane that produced them. The left panel splits along planes ordered by axis, with opposite walls first, and produces fewer, larger pieces. The right panel splits in stored plane order and often produces more, thinner pieces. A caption reports the piece counts and that piece area plus cut area equals the brush area.",
  setup() { return {}; },
  draw(g, _S) { backdrop(g, "geometry", false); const { ctx } = g; const t = g.still ? 0.8 : g.t; const p = pal("geometry");
    const hexg: P[] = [[0.08, 0.5], [0.26, 0.9], [0.74, 0.94], [0.94, 0.5], [0.72, 0.08], [0.28, 0.1]].reverse() as P[]; // counter-clockwise on screen with y up
    const ccw = area(hexg) > 0 ? hexg : hexg.slice().reverse();
    const ang = (t * Math.PI) / 2 + 0.25, cx = 0.5 + 0.17 * Math.cos(t * 2 * Math.PI), cy = 0.5 + 0.13 * Math.sin(t * 4 * Math.PI);
    const cut = rect(cx, cy, 0.2 + 0.05 * Math.sin(t * 2 * Math.PI), 0.12, ang);
    const palette = ["#6ee7b7", "#fbbf24", "#60a5fa", "#f472b6", "#a78bfa", "#fb923c"];
    const panel = (ox: number, sorted: boolean, title: string) => { const S = 280, oy = 52; const tx = (q: P): P => [ox + q[0] * S, oy + (1 - q[1]) * S];
      const r = subtract(ccw, cut, sorted);
      ctx.fillStyle = "rgba(255,255,255,0.03)"; ctx.fillRect(ox - 6, oy - 6, S + 12, S + 12);
      const path = (poly: P[]) => { ctx.beginPath(); poly.forEach((q, i) => { const a = tx(q); if (i) ctx.lineTo(a[0], a[1]); else ctx.moveTo(a[0], a[1]); }); ctx.closePath(); };
      for (const pc of r.pieces) { path(pc.poly); ctx.fillStyle = pc.k < 0 ? "rgba(139,155,176,0.35)" : css(hex(palette[pc.k % palette.length]), 0.5); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 1.2; ctx.stroke(); }
      path(cut); ctx.setLineDash([5, 4]); ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
      ctx.font = "700 11px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      for (const pc of r.pieces) { if (pc.k < 0) continue; const c = tx(centroid(pc.poly)); ctx.fillStyle = "#06090e"; ctx.beginPath(); ctx.arc(c[0], c[1], 8, 0, 6.3); ctx.fillStyle = "rgba(6,9,14,0.8)"; ctx.fill(); ctx.fillStyle = "#eaf1f8"; ctx.fillText(String(pc.k + 1), c[0], c[1] + 0.5); }
      ctx.textBaseline = "alphabetic"; tag(g, title, ox + S / 2, 26, { size: 10.5, align: "center", maxW: S + 20 });
      const total = r.pieces.reduce((s, pc) => s + Math.abs(area(pc.poly)), 0); tag(g, r.pieces.length + " pieces   area " + (total * 100).toFixed(1) + " + cut " + (r.cut * 100).toFixed(1) + " = " + (Math.abs(area(ccw)) * 100).toFixed(1), ox + S / 2, oy + S + 22, { size: 9.5, align: "center", maxW: S + 20, color: Math.abs(total + r.cut - Math.abs(area(ccw))) < 1e-4 ? "#9ff3c7" : "#ff8a8a" }); return r.pieces.length; };
    panel(28, true, "cutter planes ordered by axis, opposite walls first"); panel(332, false, "cutter planes in stored order"); } });
