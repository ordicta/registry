import { define, backdrop, tag, vignette, pal, pixels } from "../../../packages/visuals/src/kit.ts";
// Windowed inverse-square falloff as three.js computes it (src/renderers/shaders/ShaderChunk/lights_pars_begin.glsl.js, MIT):
// 1 / max(d^2, 0.01) x clamp(1 - (d / r)^4, 0, 1)^2. Three lamps hang 1 unit over a tiled floor seen from above. Left half: the
// window with range 5. Right half: the same lamps with a hard cut at range 5, which leaves a bright-edged disc. Simple Lambert
// term and Reinhard-style tone curve.
type S = Record<string, never>;
const LAMPS = [[3.2, 2.6], [6.4, 5.2], [11.6, 3.4]];
function lit(x: number, z: number, hard: boolean) { let v = 0; for (const [lx, lz] of LAMPS) { const d = Math.hypot(lx - x, 1, lz - z), lam = 1 / d; let f = 1 / Math.max(d * d, 0.01); if (hard) f *= d < 5 ? 1 : 0; else { const t = Math.min(1, Math.max(0, 1 - Math.pow(d / 5, 4))); f *= t * t; } v += f * lam * 1.8; } return v; }
export default define<S>({ domain: "lighting", seed: 1, params: { range: 5, decay: 2, lamps: 3 }, illustrative: true, animated: false,
  alt: "A tiled floor seen from above, split down the middle. Three warm lamp glows sit on it. On the left half each glow is bright at its centre and fades smoothly into darkness with no visible edge. On the right half the same glows stop abruptly at a fixed radius, leaving a hard circular rim where the light suddenly ends.",
  setup: () => ({}),
  draw(g) { backdrop(g, "lighting", false); const p = pal("lighting");
    const tm = (s: number) => Math.pow(s / (1 + s), 1 / 2.2);
    pixels(g, 16, 44, 608, 272, (u, v, out) => { const x = u * 16, z = v * 7.2; const hard = u > 0.5; const tile = ((Math.floor(x) + Math.floor(z)) & 1) ? 0.82 : 1; const s = lit(x, z, hard) * tile; out[0] = tm(s * 0.95 + 0.01); out[1] = tm(s * 0.76 + 0.012); out[2] = tm(s * 0.52 + 0.02); });
    const { ctx } = g; ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(320, 44); ctx.lineTo(320, 316); ctx.stroke(); ctx.setLineDash([]);
    vignette(g, 0.2); tag(g, "Light range 5: smooth window vs hard cut", 16, 22, { maxW: 400, color: p.glow }); tag(g, "window: fades to zero", 168, 334, { align: "center", size: 10 }); tag(g, "hard cut: visible rim", 472, 334, { align: "center", size: 10 }); } });
