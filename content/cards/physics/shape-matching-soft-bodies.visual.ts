import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Shape matching following InteractiveComputerGraphics/PositionBasedDynamics (MIT), ported to 2D with one cluster: a 6 x 4
// particle block is dropped at an angle onto the ground. Each substep integrates gravity, takes the mass-weighted centre,
// fits the rotation of the rest shape (rotation part of A = sum w p q^T) and moves each particle (goal - x) x stiffness
// towards c + R q; the ground clamps positions. Three runs with stiffness 0.05, 0.2 and 1.0 are shown as onion-skin
// strobes, with the goal shape drawn at the moment of greatest squash.
type V = [number, number]; type Run = { frames: V[][]; goals: V[][]; squash: number; k: number };
function sim(k: number): Run { const rest: V[] = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) rest.push([i * 0.4 - 1, j * 0.4 - 0.6]); const n = rest.length;
  const c0: V = [rest.reduce((s, p) => s + p[0], 0) / n, rest.reduce((s, p) => s + p[1], 0) / n]; const q = rest.map((p) => [p[0] - c0[0], p[1] - c0[1]] as V);
  const th0 = 0.3; let x: V[] = q.map(([a, b]) => [Math.cos(th0) * a - Math.sin(th0) * b, Math.sin(th0) * a + Math.cos(th0) * b + 2.6]); let v: V[] = x.map(() => [0, -1]);
  const frames: V[][] = [], goals: V[][] = []; let squash = 0, minH = Infinity; const h = 1 / 240;
  for (let f = 0; f < 150; f++) { let gl: V[] = [];
    for (let s = 0; s < 4; s++) { const xp: V[] = x.map((p, i) => [p[0] + v[i][0] * h, p[1] + (v[i][1] - 9.8 * h) * h]); const c: V = [xp.reduce((a, p) => a + p[0], 0) / n, xp.reduce((a, p) => a + p[1], 0) / n];
      let A = 0, B = 0, Cc = 0, D = 0; for (let i = 0; i < n; i++) { const pp = [xp[i][0] - c[0], xp[i][1] - c[1]]; A += pp[0] * q[i][0]; B += pp[0] * q[i][1]; Cc += pp[1] * q[i][0]; D += pp[1] * q[i][1]; }
      const th = Math.atan2(Cc - B, A + D), cs = Math.cos(th), sn = Math.sin(th); gl = q.map((r) => [c[0] + cs * r[0] - sn * r[1], c[1] + sn * r[0] + cs * r[1]]);
      for (let i = 0; i < n; i++) { xp[i][0] += (gl[i][0] - xp[i][0]) * k; xp[i][1] += (gl[i][1] - xp[i][1]) * k; if (xp[i][1] < 0) { xp[i][1] = 0; xp[i][0] = x[i][0] + (xp[i][0] - x[i][0]) * 0.2; } }
      v = xp.map((p, i) => [(p[0] - x[i][0]) / h, (p[1] - x[i][1]) / h]); x = xp; }
    frames.push(x.map((p) => [...p] as V)); goals.push(gl); const ys = x.map((p) => p[1]); const hh = Math.max(...ys) - Math.min(...ys); if (f > 20 && hh < minH) { minH = hh; squash = f; } }
  return { frames, goals, squash, k }; }
export default define<{ runs: Run[] }>({ domain: "physics", seed: 4, params: { particles: 24, stiffness: "0.05, 0.2, 1.0", substeps: 4 }, illustrative: true, animated: false,
  alt: "Three columns, one per stiffness: 0.05, 0.2 and 1.0. In each, a block of 24 particles joined by faint grid lines falls at a tilt onto a ground line, drawn as a fading strobe of earlier frames. On the soft left run the block flattens into a wide pancake on impact; the middle run squashes less; the stiff right run lands almost rigidly. Hollow orange circles show the goal shape, the rest shape turned and moved onto the centre of mass, at the moment of greatest squash, with the particles visibly off those circles in the softer runs.",
  setup: () => ({ runs: [0.05, 0.2, 1].map(sim) }),
  draw(g, s) { backdrop(g, "physics", false); const p = pal("physics"); const { ctx } = g; const S = 58, gy = 318;
    ctx.strokeStyle = "rgba(234,241,248,0.4)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(14, gy); ctx.lineTo(626, gy); ctx.stroke();
    s.runs.forEach((r, ri) => { const cx = 110 + ri * 210; const X = (q: V): V => [cx + q[0] * S, gy - q[1] * S];
      const strobe = [0, 12, 24, 34]; for (const f of strobe) { const fr = r.frames[f]; ctx.globalAlpha = 0.18 + 0.12 * strobe.indexOf(f); ctx.fillStyle = p.b; for (const q of fr) { const a = X(q); ctx.beginPath(); ctx.arc(a[0], a[1], 2, 0, 7); ctx.fill(); } } ctx.globalAlpha = 1;
      const fr = r.frames[r.squash]; ctx.strokeStyle = "rgba(234,241,248,0.35)"; ctx.lineWidth = 1; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const a = X(fr[j * 6 + i]); if (i < 5) { const b = X(fr[j * 6 + i + 1]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } if (j < 3) { const b = X(fr[(j + 1) * 6 + i]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
      ctx.strokeStyle = "#ffb454"; ctx.lineWidth = 1.3; for (const q of r.goals[r.squash]) { const a = X(q); ctx.beginPath(); ctx.arc(a[0], a[1], 4.5, 0, 7); ctx.stroke(); }
      ctx.fillStyle = p.glow; for (const q of fr) { const a = X(q); ctx.beginPath(); ctx.arc(a[0], a[1], 3, 0, 7); ctx.fill(); }
      tag(g, "stiffness " + r.k, cx, gy + 22, { align: "center", size: 10 }); });
    tag(g, "faint dots: earlier frames; bright: greatest squash; orange rings: goal shape at that moment", 320, 44, { align: "center", size: 10, maxW: 600 });
    vignette(g, 0.12); tag(g, "Shape matching: particles pulled towards the best-fit rotated rest shape", 16, 16, { maxW: 600, color: p.glow }); } });
