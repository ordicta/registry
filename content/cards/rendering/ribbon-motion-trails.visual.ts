import { define, backdrop, vignette, tag, pal, css, glowLine, dot, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
// Ribbon trail: recent positions with ages, centripetal Catmull-Rom smoothing, width and alpha tapered by age, new strip after a teleport.
type P = { x: number; y: number; age: number };
const LIFE = 3.2, N = 600;
function path(t: number): [number, number] { const u = t % 10; const x = 60 + (u / 10) * 520; const y = 190 + Math.sin(u * 1.9) * 70 + Math.sin(u * 4.1) * 18; return [u < 5 ? x : x, y]; }
function cr(p0: number, p1: number, p2: number, p3: number, k0: number, k1: number, k2: number, k3: number, t: number) { const l = (a: number, b: number, ka: number, kb: number) => kb - ka < 1e-6 ? a : a + (b - a) * (t - ka) / (kb - ka); const a1 = l(p0, p1, k0, k1), a2 = l(p1, p2, k1, k2), a3 = l(p2, p3, k2, k3); const b1 = l(a1, a2, k0, k2), b2 = l(a2, a3, k1, k3); return l(b1, b2, k1, k2); }
function stripsAt(time: number): P[][] { const strips: P[][] = []; let cur: P[] = []; let lastU = -1; const dt = 1 / 60;
  for (let k = Math.max(0, Math.floor((time - LIFE - 0.1) * 60)); k <= Math.floor(time * 60); k++) { const t = k / 60; const [x, y] = path(t); const u = t % 10;
    for (const st of strips) for (const q of st) q.age += dt; for (const q of cur) q.age += dt;
    if (lastU >= 0 && u < lastU) { if (cur.length) strips.push(cur); cur = []; }
    cur.push({ x, y, age: 0 }); lastU = u; }
  strips.push(cur); return strips.map((st) => st.filter((q) => q.age < LIFE)).filter((st) => st.length > 1); }
export default define<null>({ domain: "rendering", seed: 8, params: { life: LIFE }, stillAt: 0.42, illustrative: false, animated: true, seconds: 10,
  alt: "A glowing point moves along a wavy path and leaves a ribbon behind it. The ribbon is widest and brightest at the point and narrows and fades toward its tail. When the point jumps back to the start, the old ribbon keeps fading on its own and a new ribbon begins, so no streak crosses the gap. Faint dots mark the recorded positions.",
  setup: () => null,
  draw(g) { backdrop(g, "rendering", false); const { ctx } = g; const p = pal("rendering"); const time = g.t * 10; const strips = stripsAt(time);
    for (const st of strips) { const n = st.length; const S: { x: number; y: number; u: number }[] = [];
      const ext = (i: number) => i < 0 ? { x: 2 * st[0].x - st[1].x, y: 2 * st[0].y - st[1].y } : i >= n ? { x: 2 * st[n - 1].x - st[n - 2].x, y: 2 * st[n - 1].y - st[n - 2].y } : st[i];
      for (let i = 0; i < n - 1; i++) { const p0 = ext(i - 1), p1 = st[i], p2 = st[i + 1], p3 = ext(i + 2); const d = (a: any, b: any) => Math.max(1e-3, Math.sqrt(Math.hypot(b.x - a.x, b.y - a.y)));
        const k0 = 0, k1 = d(p0, p1), k2 = k1 + d(p1, p2), k3 = k2 + d(p2, p3);
        for (let s = 0; s < 3; s++) { const fr = s / 3, t = k1 + (k2 - k1) * fr; S.push({ x: cr(p0.x, p1.x, p2.x, p3.x, k0, k1, k2, k3, t), y: cr(p0.y, p1.y, p2.y, p3.y, k0, k1, k2, k3, t), u: (p1.age + (p2.age - p1.age) * fr) / LIFE }); } }
      const e = st[n - 1]; S.push({ x: e.x, y: e.y, u: e.age / LIFE });
      for (let i = 0; i < S.length - 1; i++) { const a = S[i], b = S[i + 1]; const dx = b.x - a.x, dy = b.y - a.y, dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl;
        const wa = 13 * (1 - a.u), wb = 13 * (1 - b.u); ctx.fillStyle = css(p.A, 0.75 * (1 - a.u)); ctx.beginPath(); ctx.moveTo(a.x + nx * wa, a.y + ny * wa); ctx.lineTo(b.x + nx * wb, b.y + ny * wb); ctx.lineTo(b.x - nx * wb, b.y - ny * wb); ctx.lineTo(a.x - nx * wa, a.y - ny * wa); ctx.closePath(); ctx.fill(); }
      for (const q of st) dot(ctx, q.x, q.y, 1.3, "rgba(255,255,255,0.35)"); }
    const [hx, hy] = path(time); dot(ctx, hx, hy, 6, INK, 12);
    tag(g, "head", hx + 10, hy - 10, { size: 9 });
    vignette(g, 0.25); tag(g, "Ribbon trail: recent positions smoothed, tapered by age, broken at teleports", 16, 24, { maxW: 610, color: INK });
    tag(g, "tail fades with age", 20, 340, { size: 9, color: MUTED }); } });
