import { define, backdrop, tag, vignette, pal, rng } from "../../../packages/visuals/src/kit.ts";
// Closest points between segments with Box2D's b2ComputeSegmentDistance (src/distance.c, MIT). Nine seeded capsule pairs; each
// pair's closest points are joined by a line, and pairs closer than the sum of their radii are drawn as touching.
type S = Record<string, never>; type V = [number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]], dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1], cl = (x: number) => Math.max(0, Math.min(1, x));
function seg(p1: V, q1: V, p2: V, q2: V) { const d1 = sub(q1, p1), d2 = sub(q2, p2), r = sub(p1, p2); const a = dot(d1, d1), e = dot(d2, d2), c = dot(r, d1), f = dot(r, d2); let s = 0, t = 0; const b = dot(d1, d2), den = a * e - b * b; if (den !== 0) s = cl((b * f - c * e) / den); t = (b * s + f) / e; if (t < 0) { t = 0; s = cl(-c / a); } else if (t > 1) { t = 1; s = cl((b - c) / a); } return [[p1[0] + s * d1[0], p1[1] + s * d1[1]], [p2[0] + t * d2[0], p2[1] + t * d2[1]]] as [V, V]; }
export default define<S>({ domain: "physics", seed: 5, params: { pairs: 9 }, illustrative: false, animated: false,
  alt: "A three by three grid of panels, each holding two capsule shapes (rounded rods) at random angles. In every panel a short line joins the closest point on one capsule's core segment to the closest point on the other's. Pairs whose distance is less than the sum of their radii glow orange as touching; the rest are blue, and a label gives how many pairs touch.",
  setup: () => ({}),
  draw(g) { backdrop(g, "physics", true); const p = pal("physics"); const { ctx } = g; const r = rng(5); let touch = 0;
    for (let k = 0; k < 9; k++) { const ox = 30 + (k % 3) * 200, oy = 40 + Math.floor(k / 3) * 104; const rp = (): V => [ox + 20 + r() * 140, oy + 14 + r() * 72];
      const p1 = rp(), q1 = rp(), p2 = rp(), q2 = rp(); const r1 = 6 + r() * 6, r2 = 6 + r() * 6; const [c1, c2] = seg(p1, q1, p2, q2); const dist = Math.hypot(c1[0] - c2[0], c1[1] - c2[1]); const hit = dist < r1 + r2; if (hit) touch++;
      ctx.strokeStyle = "rgba(255,255,255,0.06)"; ctx.strokeRect(ox + 4, oy + 2, 186, 96);
      for (const [a, b, rr] of [[p1, q1, r1], [p2, q2, r2]] as [V, V, number][]) { ctx.lineCap = "round"; ctx.lineWidth = rr * 2; ctx.strokeStyle = hit ? "rgba(255,122,89,0.45)" : "rgba(91,140,255,0.35)"; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.lineWidth = 1.5; ctx.strokeStyle = "rgba(234,241,248,0.85)"; ctx.stroke(); }
      ctx.lineCap = "butt"; ctx.setLineDash([4, 3]); ctx.strokeStyle = hit ? p.glow : "#9dc0ff"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(c1[0], c1[1]); ctx.lineTo(c2[0], c2[1]); ctx.stroke(); ctx.setLineDash([]);
      for (const c of [c1, c2]) { ctx.fillStyle = hit ? p.glow : "#9dc0ff"; ctx.beginPath(); ctx.arc(c[0], c[1], 3, 0, Math.PI * 2); ctx.fill(); } }
    vignette(g, 0.2); tag(g, "Closest points between segments: 9 capsule pairs, " + touch + " touching", 16, 18, { maxW: 520, color: p.glow }); } });
