import { define, backdrop, tag, vignette, pal, pixels, type RGB } from "../../../packages/visuals/src/kit.ts";
// Weighted blended OIT (McGuire and Bavoil 2013, as in three.js OITPassNode): five tinted glass discs at different
// depths over a striped wall. Per pixel: sorted back-to-front blending (left), the weighted blended result with the
// three.js weight a x clamp(0.03 / ((z / 200)^4 + 1e-5), 0.01, 3000) and revealage product (middle), and blending in
// a fixed unsorted order (right).
type Disc = { x: number; y: number; r: number; c: RGB; a: number; z: number };
const discs: Disc[] = [ { x: 0.35, y: 0.38, r: 0.27, c: [0.95, 0.2, 0.25], a: 0.55, z: 40 }, { x: 0.62, y: 0.42, r: 0.26, c: [0.2, 0.5, 1], a: 0.55, z: 12 },
  { x: 0.48, y: 0.66, r: 0.25, c: [0.15, 0.85, 0.4], a: 0.55, z: 25 }, { x: 0.3, y: 0.7, r: 0.16, c: [1, 0.8, 0.15], a: 0.7, z: 8 }, { x: 0.7, y: 0.72, r: 0.16, c: [0.75, 0.3, 1], a: 0.6, z: 60 } ];
const order = [3, 1, 0, 2, 4]; // fixed draw order for the unsorted panel
const wt = (a: number, z: number) => a * Math.min(3e3, Math.max(1e-2, 0.03 / (Math.pow(z / 200, 4) + 1e-5)));
function px(u: number, v: number, o: RGB, mode: number) { const bg: RGB = Math.floor(u * 10) % 2 ? [0.85, 0.85, 0.8] : [0.6, 0.62, 0.66]; const hit = discs.filter((d) => Math.hypot(u - d.x, (v - d.y) * 1.05) < d.r);
  if (mode === 1) { let r = 0, g = 0, b = 0, s = 0, rev = 1; for (const d of hit) { const w = wt(d.a, d.z); r += d.c[0] * d.a * w; g += d.c[1] * d.a * w; b += d.c[2] * d.a * w; s += d.a * w; rev *= 1 - d.a; } s = Math.max(s, 1e-5); o[0] = (r / s) * (1 - rev) + bg[0] * rev; o[1] = (g / s) * (1 - rev) + bg[1] * rev; o[2] = (b / s) * (1 - rev) + bg[2] * rev; return; }
  const list = mode === 0 ? [...hit].sort((p, q) => q.z - p.z) : order.map((i) => discs[i]).filter((d) => hit.includes(d)); let c: RGB = [...bg] as RGB; for (const d of list) c = [d.c[0] * d.a + c[0] * (1 - d.a), d.c[1] * d.a + c[1] * (1 - d.a), d.c[2] * d.a + c[2] * (1 - d.a)]; o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; }
export default define<null>({ domain: "rendering", seed: 22, params: { layers: 5, weight: "paper equation 9" }, illustrative: false, animated: false,
  alt: "Three panels of the same five tinted glass discs overlapping in front of a striped wall. The left panel blends them sorted from back to front, the correct answer. The middle panel uses weighted blended order-independent transparency and looks almost the same, with the nearest discs dominating where they overlap and the wall showing through by exactly the right amount. The right panel blends the discs in a fixed unsorted order, and several overlaps show the wrong colour on top.",
  setup: () => null,
  draw(g) { backdrop(g, "rendering", false); const p = pal("rendering"); const labels = ["sorted (exact)", "weighted blended", "unsorted order"];
    for (let m = 0; m < 3; m++) { pixels(g, 12 + m * 210, 56, 196, 250, (u, v, o) => px(u, v, o, m), 1); tag(g, labels[m], 110 + m * 210, 324, { align: "center", size: 10, maxW: 200 }); }
    vignette(g, 0.2); tag(g, "Five glass discs at depths 8 to 60 m: sorted, order-independent and unsorted", 16, 24, { maxW: 610, color: p.glow }); } });
