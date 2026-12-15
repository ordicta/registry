import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Speculative contacts following Box2D v3 contact_solver.c (MIT), one contact point, effective mass 1: a body dropped at
// 3 m/s from 15 cm onto static ground with 4 sub-steps per 1/60 s step. Solve with bias (s / h when separated, a soft push capped at
// 3 m/s when overlapped), integrate, relax with the speculative bias only; the accumulated impulse never goes below zero.
// Left: the contact exists only when overlapping. Right: it exists within the 2 cm speculative distance. Each sub-step's
// position is drawn as a strobe, magnified around the ground so the centimetre scale is visible.
type Run = number[];
function sim(spec: number): Run { const h = 1 / 240; let y = 0.15, v = -3; const out: number[] = [];
  for (let i = 0; i < 200; i++) { v -= 9.8 * h; const touching = y < spec || y < 0; let acc = 0;
    if (touching) { const bias = y > 0 ? y / h : Math.max(0.2 * (y / h), -3); const imp = Math.max(-(v + bias), -acc); acc += imp; v += imp; }
    y += v * h; if (touching) { const bias = y > 0 ? y / h : 0; const imp = Math.max(-(v + bias), -acc); acc += imp; v += imp; } out.push(y); }
  return out; }
type S = { a: Run; b: Run };
export default define<S>({ domain: "physics", seed: 4, params: { dropSpeed: 3, subStepHz: 240, speculativeCm: 2 }, illustrative: false, animated: false,
  alt: "Two side-by-side strips over the same ground line, magnified so one centimetre is clearly visible. In each, a strobe of small dots marks a falling body's position at every sub-step, moving left to right in time. On the left, with contacts only on overlap, the dots dip below the ground line and climb back out. On the right, a shaded 2 cm band sits above the ground; once the dots enter it they slow and settle exactly on the line. Labels give the deepest overlap of each.",
  setup: () => ({ a: sim(0), b: sim(0.02) }),
  draw(g, s) { backdrop(g, "physics", true); const p = pal("physics"); const { ctx } = g; const gy = 210, S = 2600; // px per metre near the ground
    const panel = (x0: number, w: number, r: Run, spec: boolean) => { if (spec) { ctx.fillStyle = "rgba(92,200,255,0.12)"; ctx.fillRect(x0, gy - 0.02 * S, w, 0.02 * S); }
      ctx.strokeStyle = "rgba(234,241,248,0.55)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, gy); ctx.lineTo(x0 + w, gy); ctx.stroke();
      ctx.fillStyle = "rgba(255,120,80,0.10)"; ctx.fillRect(x0, gy, w, 60);
      r.forEach((y, i) => { if (y > 0.05) return; const x = x0 + 10 + (i / r.length) * (w - 20); ctx.fillStyle = y < -1e-4 ? "#ff8a66" : spec ? p.glow : "rgba(234,241,248,0.85)"; ctx.beginPath(); ctx.arc(x, gy - y * S, 2.2, 0, 7); ctx.fill(); });
      const lo = Math.min(...r); tag(g, (spec ? "speculative: deepest " : "overlap only: deepest ") + (lo * 100).toFixed(2) + " cm", x0 + w / 2, gy + 80, { align: "center", size: 11, maxW: w }); };
    panel(24, 286, s.a, false); panel(330, 286, s.b, true);
    tag(g, "2 cm band", 340, gy - 0.02 * S - 10, { size: 9, color: p.glow });
    tag(g, "dots: position every 1/240 s sub-step, last 5 cm above the ground magnified; red = inside the ground", 320, 330, { align: "center", size: 10, maxW: 600 });
    vignette(g, 0.15); tag(g, "Speculative contacts: allow only gap / sub-step of approach speed", 16, 16, { maxW: 600, color: p.glow }); } });
