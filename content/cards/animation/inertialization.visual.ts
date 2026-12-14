import { define, backdrop, tag, vignette, dot, glowLine, pal } from "../../../packages/visuals/src/kit.ts";
// Inertialization run for real (Spring-It-On's offset transition and exact critically damped decay, half-life 0.12 s)
// on a value that follows a slow wave, then a fast one, then the slow one again. At each switch the offset is the
// old output minus the new animation (position and velocity); it decays to zero and is added to the new animation.
const negexp = (x: number) => 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
type Src = (t: number) => [number, number];
const A: Src = (t) => [0.55 * Math.sin(2 * Math.PI * 0.45 * t) + 0.2, 0.55 * 2 * Math.PI * 0.45 * Math.cos(2 * Math.PI * 0.45 * t)];
const B: Src = (t) => [0.32 * Math.sin(2 * Math.PI * 1.3 * t + 1) - 0.4, 0.32 * 2 * Math.PI * 1.3 * Math.cos(2 * Math.PI * 1.3 * t + 1)];
interface S { raw: number[]; out: number[]; off: number[]; sw: number[]; n: number }
export default define<S>({ domain: "animation", seed: 3, params: { halflife: 0.12, dt: 1 / 60, frames: 300, switches: "80,160,230" }, illustrative: true, animated: false,
  alt: "A plot over five seconds of one animated value. A grey dashed line jumps sharply at three switch points marked with faint purple lines, as the source changes between a slow wave and a fast wave. A bright green line, the inertialized output, does not jump: at each switch it carries on in the direction it was moving and curves smoothly onto the new wave within a fraction of a second. A strip along the bottom shows the orange offset spiking at each switch and decaying to zero.",
  setup: () => { const dt = 1 / 60, hl = 0.12, n = 300, sw = [80, 160, 230]; const raw: number[] = [], out: number[] = [], off: number[] = []; let which = 0, ox = 0, ov = 0, lx = A(0)[0], lv = A(0)[1];
    for (let k = 0; k < n; k++) { const t = k * dt; if (sw.includes(k)) { which = 1 - which; const [dx, dv] = (which ? B : A)(t); ox = lx - dx; ov = lv - dv; }
      const [x, v] = (which ? B : A)(t); const y = (4 * 0.69314718056) / (hl + 1e-5) / 2, j1 = ov + ox * y, e = negexp(y * dt); ox = e * (ox + j1 * dt); ov = e * (ov - j1 * y * dt);
      lx = x + ox; lv = v + ov; raw.push(x); out.push(lx); off.push(ox); }
    return { raw, out, off, sw, n }; },
  draw(g, s) { backdrop(g, "animation"); const { ctx } = g; const p = pal("animation"); const X = (i: number) => 30 + (i / (s.n - 1)) * 580; const Y = (v: number) => 150 - v * 95; const om = Math.max(...s.off.map(Math.abs)) || 1, Y2 = (v: number) => 296 - (v / om) * 26;
    for (const k of s.sw) { ctx.strokeStyle = "rgba(180,150,255,0.35)"; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(X(k), 40); ctx.lineTo(X(k), 336); ctx.stroke(); ctx.setLineDash([]); }
    ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.beginPath(); ctx.moveTo(30, 150); ctx.lineTo(610, 150); ctx.moveTo(30, 296); ctx.lineTo(610, 296); ctx.stroke();
    ctx.setLineDash([6, 5]); glowLine(ctx, s.raw.map((v, i) => [X(i), Y(v)]), "rgba(200,210,220,0.55)", 1.5, 0); ctx.setLineDash([]);
    glowLine(ctx, s.out.map((v, i) => [X(i), Y(v)]), p.a, 3, 12); glowLine(ctx, s.off.map((v, i) => [X(i), Y2(v)]), "#ffb454", 2, 6);
    for (const k of s.sw) { dot(ctx, X(k), Y(s.out[k]), 4, "#ffffff", 8); dot(ctx, X(k), Y(s.raw[k]), 3, "rgba(200,210,220,0.9)"); }
    vignette(g, 0.3); tag(g, "inertialization: carry the old motion, decay the difference", 16, 22, { maxW: 420 }); tag(g, "half-life 0.12 s", 624, 22, { align: "right", size: 10, maxW: 160 });
    tag(g, "offset (old output minus new animation) decays to zero", 30, 250, { size: 10, maxW: 400 }); tag(g, "green: output   dashed: raw source   purple: switch", 320, 348, { align: "center", size: 10, maxW: 560 }); } });
