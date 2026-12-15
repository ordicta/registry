import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Shadow acne and its two fixes, run for real in a 2D cross-section following Godot's directional shadow lookup (MIT):
// an orthographic shadow map with 0.1 m texels stores the nearest depth at each texel centre; receivers on flat ground
// are moved towards the light by a depth bias or along the normal by one texel (the part along the light removed).
// Rows: sun at 12 degrees with no bias, a 0.09 m depth bias, and a one-texel normal offset. A 2 m board floats above.
function sim(elevDeg: number, texel: number, bias: number, normal: number) { const box = [-1, 1, 0.3, 0.4]; const e = (elevDeg * Math.PI) / 180, L = [Math.cos(e), Math.sin(e)], T = [-Math.sin(e), Math.cos(e)], u0 = -8, n = Math.ceil(16 / texel), map = new Float64Array(n);
  for (let i = 0; i < n; i++) { const u = u0 + (i + 0.5) * texel; let z = (u * L[0]) / L[1], t0 = -1e9, t1 = 1e9; for (const ax of [0, 1]) { const a = u * T[ax], d = -L[ax]; let ta = (box[ax * 2] - a) / d, tb = (box[ax * 2 + 1] - a) / d; if (ta > tb) [ta, tb] = [tb, ta]; t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); } if (t0 <= t1) z = Math.min(z, t0); map[i] = z; }
  return (x: number) => { let nx = 0, ny = normal * texel * (1 - Math.max(0, -L[1])); const k = nx * L[0] + ny * L[1]; nx -= L[0] * k; ny -= L[1] * k; const px = x + L[0] * bias + nx, py = L[1] * bias + ny; const u = px * T[0] + py * T[1], z = -(px * L[0] + py * L[1]); const i = Math.floor((u - u0) / texel); return i >= 0 && i < n && z > map[i] + 1e-9; }; }
type S = { rows: { lab: string; dark: boolean[] }[] };
const XMIN = -4.6, XMAX = 2.6, PX = 560;
export default define<S>({ domain: "rendering", seed: 7, params: { sunDeg: 12, texelM: 0.1, depthBiasM: 0.09, normalBiasTexels: 1 }, illustrative: true, animated: false,
  alt: "Three side views of the same flat ground under a low sun from the right, each with a dark board floating above it and the ground coloured warm where lit and dark where the shadow test fails. Top, no bias: the lit ground is covered in fine dark stripes, one per shadow-map texel. Middle, a constant depth bias: stripes remain because the sun is too low for that bias. Bottom, a one-texel normal offset: the lit ground is clean and the board's shadow is a solid band, slightly shorter than the true shadow outlined above it.",
  setup: () => ({ rows: ([["no bias", 0, 0], ["depth bias 0.09 m", 0.09, 0], ["normal offset 1 texel", 0, 1]] as [string, number, number][]).map(([lab, b, nb]) => { const f = sim(12, 0.1, b, nb); return { lab, dark: Array.from({ length: PX }, (_, i) => f(XMIN + (i / PX) * (XMAX - XMIN))) }; }) }),
  draw(g, s) { backdrop(g, "rendering", true); const p = pal("rendering"); const { ctx } = g; const e = (12 * Math.PI) / 180, X = (x: number) => 40 + ((x - XMIN) / (XMAX - XMIN)) * PX;
    const s0 = -1 - 0.4 / Math.tan(e), s1 = 1 - 0.3 / Math.tan(e);
    s.rows.forEach((r, k) => { const gy = 110 + k * 92; ctx.fillStyle = "rgba(170,182,204,0.95)"; ctx.fillRect(X(-1), gy - 34, X(1) - X(-1), 7);
      r.dark.forEach((d, i) => { ctx.fillStyle = d ? "#1a2230" : "#f2b45c"; ctx.fillRect(40 + i, gy, 1.2, 14); });
      ctx.strokeStyle = "rgba(234,241,248,0.7)"; ctx.lineWidth = 1; ctx.strokeRect(X(s0), gy - 3, X(s1) - X(s0), 20);
      tag(g, r.lab, 40, gy - 46, { size: 11, color: k === 2 ? p.glow : undefined }); });
    ctx.strokeStyle = "#ffd27a"; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { const x = 520 + i * 26; ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x - 70 * Math.cos(e), 40 + 70 * Math.sin(e)); ctx.stroke(); }
    tag(g, "sun 12 deg, 0.1 m shadow texels; outline = true shadow", 320, 344, { align: "center", size: 10, maxW: 600 });
    vignette(g, 0.15); tag(g, "Shadow acne: depth bias vs normal offset", 16, 16, { maxW: 420, color: p.glow }); } });
