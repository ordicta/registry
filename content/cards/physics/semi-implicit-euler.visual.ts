import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// A planet orbiting a star (inverse-square gravity, GM = 1), integrated for real with the same step two ways:
// explicit Euler (position from the old velocity) and semi-implicit Euler (velocity first, then position with the new
// velocity), the order Box2D v3 uses in solver.c (MIT). 600 steps of h = 0.05 from a circular orbit of radius 1.
type S = { ex: [number, number][]; se: [number, number][] };
function orbit(semi: boolean) { let x = 1, y = 0, vx = 0, vy = 1; const h = 0.05, out: [number, number][] = [[x, y]];
  for (let i = 0; i < 600; i++) { const r3 = Math.pow(x * x + y * y, 1.5), ax = -x / r3, ay = -y / r3; if (semi) { vx += ax * h; vy += ay * h; x += vx * h; y += vy * h; } else { x += vx * h; y += vy * h; vx += ax * h; vy += ay * h; } out.push([x, y]); }
  return out; }
export default define<S>({ domain: "physics", seed: 2, params: { steps: 600, h: 0.05, GM: 1, radius: 1 }, illustrative: true, animated: false,
  alt: "Two orbit traces around a glowing star at the same scale. On the left, explicit Euler: the planet's path spirals steadily outwards, each loop wider than the last, as energy is added every step. On the right, semi-implicit Euler with the same time step: the path stays on one thin, closed ring of radius 1, the loops lying on top of each other. Labels name the update order of each.",
  setup: () => ({ ex: orbit(false), se: orbit(true) }),
  draw(g, s) { backdrop(g, "physics", true); const p = pal("physics"); const { ctx } = g;
    const panel = (cx: number, pts: [number, number][], col: string, lab: string, sub: string) => { const sc = 62; const gr = ctx.createRadialGradient(cx, 190, 0, cx, 190, 18); gr.addColorStop(0, "#fff4c2"); gr.addColorStop(1, "rgba(255,200,90,0)"); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, 190, 18, 0, 7); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.beginPath(); pts.forEach(([x, y], i) => { const px = cx + x * sc, py = 190 - y * sc; if (Math.abs(px - cx) > 150 || Math.abs(py - 190) > 150) return; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.stroke();
      const [lx, ly] = pts[pts.length - 1]; if (Math.abs(lx * sc) < 150 && Math.abs(ly * sc) < 150) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx + lx * sc, 190 - ly * sc, 4, 0, 7); ctx.fill(); }
      tag(g, lab, cx, 52, { align: "center", size: 12, maxW: 290 }); tag(g, sub, cx, 334, { align: "center", size: 10, maxW: 290 }); };
    panel(166, s.ex, "#ffb454", "explicit Euler: x += h v, then v += h a", "spirals out: energy grows each step");
    panel(474, s.se, p.glow, "semi-implicit: v += h a, then x += h v", "stays on a closed ring");
    vignette(g, 0.15); tag(g, "Same step (h = 0.05), 600 steps", 320, 20, { align: "center", maxW: 300, color: p.glow }); } });
