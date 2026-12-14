import { define, backdrop, tag, vignette, dot, glowLine, pal, noise2 } from "../../../packages/visuals/src/kit.ts";
// Analytic two-bone IK solved for real (law of cosines plus ozz-animation's soften formula, soften 0.92) for a leg
// planting its foot on uneven ground. The hip travels left to right at a fixed height; at each of eleven stations
// the foot target is a point on the ground ahead of the hip. Older poses fade out. Where the ground drops away the
// target is out of reach: the softened leg eases towards straight and the foot stops short (orange target cross).
type P = [number, number];
function solve(L1: number, L2: number, s: P, t: P, soft: number) { const dx = t[0] - s[0], dy = t[1] - s[1], dist = Math.hypot(dx, dy); const chain = L1 + L2, da = chain * soft, ds = chain - da; let len = dist;
  if (dist > da && ds > 0) { const a = (dist - da) / ds; len = da + ds - ds * (81 / Math.pow(a + 3, 4)); } const reached = !(dist > da) && dist > Math.abs(L1 - L2);
  const mid = Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + L2 * L2 - len * len) / (2 * L1 * L2)))), a = Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + len * len - L2 * L2) / (2 * L1 * len)))), base = Math.atan2(dy, dx);
  const th1 = base - a; const m: P = [s[0] + L1 * Math.cos(th1), s[1] + L1 * Math.sin(th1)]; const th2 = th1 + (Math.PI - mid); const e: P = [m[0] + L2 * Math.cos(th2), m[1] + L2 * Math.sin(th2)]; return { m, e, reached, len, dist }; }
interface S { ground: P[]; poses: { hip: P; m: P; e: P; t: P; reached: boolean }[] }
export default define<S>({ domain: "animation", seed: 7, params: { upper: 1, lower: 0.95, soften: 0.92, stations: 11 }, illustrative: true, animated: false,
  alt: "A side view of a leg made of two glowing green bones stepping across bumpy dark ground. Eleven poses are drawn from left to right, the older ones faint and the last one bright, each with the knee bent forward and the foot resting exactly on the ground. Where the ground dips, the target is further than the point where softening starts, so the leg eases towards straight and the foot stops a little short of an orange cross; in the deepest dip near the right the nearly straight leg's foot hangs clearly above it. A faint ring around the last hip shows the leg's full reach.",
  setup: () => { const n = noise2(7); const gy = (x: number) => 1.62 + 0.28 * n(x * 0.55, 0.3) + (x > 4.9 && x < 5.9 ? 0.55 * Math.sin(((x - 4.9) / 1) * Math.PI) : 0);
    const ground: P[] = []; for (let i = 0; i <= 160; i++) { const x = -0.2 + (i / 160) * 7.4; ground.push([x, gy(x)]); }
    const poses: S["poses"] = []; for (let k = 0; k < 11; k++) { const hx = 0.2 + k * 0.6, hip: P = [hx, 0]; const tx = hx + 0.35; const t: P = [tx, gy(tx)]; const r = solve(1, 0.95, hip, t, 0.92); poses.push({ hip, m: r.m, e: r.e, t, reached: r.reached || Math.hypot(r.e[0] - t[0], r.e[1] - t[1]) < 0.02 }); }
    return { ground, poses }; },
  draw(g, s) { backdrop(g, "animation"); const { ctx } = g; const p = pal("animation"); const sc = 82, X = (q: P): [number, number] => [30 + q[0] * sc, 60 + q[1] * sc];
    ctx.beginPath(); s.ground.forEach((q, i) => (i ? ctx.lineTo(...X(q)) : ctx.moveTo(...X(q)))); ctx.lineTo(660, 380); ctx.lineTo(-20, 380); ctx.closePath(); ctx.fillStyle = "rgba(20,30,10,0.9)"; ctx.fill();
    glowLine(ctx, s.ground.map(X), "rgba(190,242,100,0.45)", 1.5, 4);
    const last = s.poses[s.poses.length - 1]; ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.arc(...X(last.hip), 1.95 * sc, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    glowLine(ctx, s.poses.map((q) => X(q.hip)), "rgba(255,255,255,0.25)", 1, 0);
    s.poses.forEach((q, i) => { const alpha = 0.18 + 0.82 * (i / (s.poses.length - 1)); ctx.save(); ctx.globalAlpha = alpha; glowLine(ctx, [X(q.hip), X(q.m)], p.a, 6, 10); glowLine(ctx, [X(q.m), X(q.e)], p.glow, 4.5, 8); ctx.restore();
      ctx.save(); ctx.globalAlpha = alpha; dot(ctx, ...X(q.hip), 4, "#ffffff"); dot(ctx, ...X(q.m), 3.5, "#ffffff"); dot(ctx, ...X(q.e), 3.5, q.reached ? "#ffffff" : p.b, 6); ctx.restore();
      if (!q.reached) { const [tx, ty] = X(q.t); ctx.strokeStyle = "#ffb454"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx - 6, ty); ctx.lineTo(tx + 6, ty); ctx.moveTo(tx, ty - 6); ctx.lineTo(tx, ty + 6); ctx.stroke(); } });
    vignette(g, 0.35); tag(g, "two-bone IK: law of cosines, one swing at the hip", 16, 22, { maxW: 380 }); tag(g, "softened near full reach", 624, 22, { align: "right", size: 10, maxW: 220 });
    const miss = s.poses.filter((q) => !q.reached).length; tag(g, "11 foot targets on the ground; " + miss + " out of reach (orange)", 320, 344, { align: "center", size: 10, maxW: 600 }); } });
