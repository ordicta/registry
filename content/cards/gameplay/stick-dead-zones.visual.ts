import { define, backdrop, tag, vignette, pal, pixels, glowLine, type RGB } from "../../../packages/visuals/src/kit.ts";
// Thumbstick dead zones following Godot's Input.get_vector (core/input/input.cpp, MIT), ported: every stick position in
// the unit square is mapped through an axial dead zone, a plain radial one and the rescaled radial one (dead zone 0.25),
// and the output length is drawn as brightness, so steps and snapping show up as hard edges. Lines show the output
// direction along a sweep, revealing where the axial version snaps to the axes.
const DZ = 0.25;
const axial = (x: number, y: number) => [Math.abs(x) < DZ ? 0 : x, Math.abs(y) < DZ ? 0 : y];
const radial = (x: number, y: number) => (Math.hypot(x, y) < DZ ? [0, 0] : [x, y]);
const rescaled = (x: number, y: number) => { const l = Math.hypot(x, y); if (l <= DZ) return [0, 0]; if (l > 1) return [x / l, y / l]; const k = (l - DZ) / (1 - DZ) / l; return [x * k, y * k]; };
const FN = [axial, radial, rescaled]; const NAMES = ["axial (per axis)", "radial, no rescale", "radial, rescaled (Godot)"];
export default define<{ dz: number }>({ domain: "gameplay", seed: 1, params: { deadZone: DZ, panels: 3 }, illustrative: false, animated: false,
  alt: "Three square panels, each showing every possible thumbstick position coloured by the strength of the input the game receives, dark for zero and bright for full. Left, the axial dead zone: a dark plus-shaped cross along both axes, so pushes near an axis lose one component and snap. Middle, the plain radial dead zone: a dark disc in the centre whose edge jumps straight to a medium brightness. Right, the rescaled radial dead zone: the same dark disc, but brightness ramps smoothly from zero at its edge to full at the rim. Orange marks show where a push of 0.62 in each of 48 directions ends up: on the rescaled panel each is pulled in towards the centre, while on the other two they stay where they started.",
  setup: () => ({ dz: DZ }),
  draw(g, s) { backdrop(g, "gameplay", false); const p = pal("gameplay");
    FN.forEach((fn, k) => { const x0 = 24 + k * 204, y0 = 60, S = 184;
      pixels(g, x0, y0, S, S, (u, v, out: RGB) => { const x = u * 2.2 - 1.1, y = 1.1 - v * 2.2; const raw = Math.hypot(x, y); const o = fn(Math.min(1, raw) === raw ? x : x / raw, Math.min(1, raw) === raw ? y : y / raw); const m = Math.min(1, Math.hypot(o[0], o[1]));
        const inside = raw <= 1 ? 1 : 0.25; out[0] = (0.05 + m * (p.A[0] * 0.9)) * inside; out[1] = (0.06 + m * (p.A[1] * 0.9)) * inside; out[2] = (0.09 + m * (p.A[2] * 0.9)) * inside; }, 0.6);
      const cx = x0 + S / 2, cy = y0 + S / 2, R = S / 2.2;
      for (let a = 0; a < 48; a++) { const t = (a / 48) * Math.PI * 2; const r0 = 0.62; const o = fn(Math.cos(t) * r0, Math.sin(t) * r0); glowLine(g.ctx, [[cx + Math.cos(t) * r0 * R, cy - Math.sin(t) * r0 * R], [cx + o[0] * R * 1.0 + Math.cos(t) * 0.001, cy - o[1] * R]], "#ffb454", 1, 0); }
      g.ctx.strokeStyle = "rgba(255,255,255,0.3)"; g.ctx.lineWidth = 1; g.ctx.beginPath(); g.ctx.arc(cx, cy, R, 0, Math.PI * 2); g.ctx.stroke();
      tag(g, NAMES[k], cx, y0 + S + 18, { align: "center", size: 11, maxW: 196 }); });
    tag(g, "brightness = input length the game receives; orange: where a 0.62 push in each direction ends up", 320, 316, { align: "center", size: 10, maxW: 600 });
    vignette(g, 0.15); tag(g, "Thumbstick dead zones (radius 0.25): axial, radial, and radial with rescaling", 16, 16, { maxW: 600, color: p.glow }); } });
