import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Morph targets as in three.js morphtarget_vertex: every face below is the same 68-vertex base mesh plus
// sum(weight_i x offset_i) for four targets (smile, jaw open, blink, brows up), drawn with different weight sets.
// The last face uses weights above 1 to show that nothing clamps them.
type P = [number, number];
const base: P[] = [], groups: [number, number, boolean][] = [];
const ring = (cx: number, cy: number, rx: number, ry: number, n: number) => { const s = base.length; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; base.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } groups.push([s, n, true]); };
const strip = (pts: P[]) => { const s = base.length; base.push(...pts); groups.push([s, pts.length, false]); };
ring(0, 0, 1, 1.25, 28); ring(-0.38, -0.3, 0.17, 0.1, 10); ring(0.38, -0.3, 0.17, 0.1, 10); ring(0, 0.55, 0.36, 0.06, 12);
strip([[-0.6, -0.55], [-0.45, -0.62], [-0.3, -0.6], [-0.18, -0.55]]); strip([[0.18, -0.55], [0.3, -0.6], [0.45, -0.62], [0.6, -0.55]]);
const zero = () => base.map(() => [0, 0] as P); const smile = zero(), jaw = zero(), blink = zero(), brow = zero();
const mouth = groups[3][0]; for (let i = 0; i < 12; i++) { const [x, y] = base[mouth + i]; smile[mouth + i] = [x * 0.25, -Math.pow(Math.abs(x) / 0.36, 2) * 0.16 + (y > 0.55 ? 0.03 : 0)]; jaw[mouth + i] = [0, y > 0.55 ? 0.26 : 0.02]; }
for (let i = 0; i < 28; i++) { const [, y] = base[i]; if (y > 0.3) jaw[i] = [0, ((y - 0.3) / 0.95) * 0.3]; }
for (const gi of [1, 2]) { const [s, n] = groups[gi]; for (let i = 0; i < n; i++) blink[s + i] = [0, (-0.3 - base[s + i][1]) * 0.9]; }
for (const gi of [4, 5]) { const [s, n] = groups[gi]; for (let i = 0; i < n; i++) brow[s + i] = [0, -0.16 - (i === 0 || i === n - 1 ? 0 : 0.04)]; }
const T = [smile, jaw, blink, brow];
const morph = (w: number[]) => base.map((b, v) => { let x = b[0], y = b[1]; T.forEach((t, i) => { if (w[i] !== 0) { x += t[v][0] * w[i]; y += t[v][1] * w[i]; } }); return [x, y] as P; });
const SETS: [string, number[]][] = [["base", [0, 0, 0, 0]], ["smile 1", [1, 0, 0, 0]], ["jaw open 1", [0, 1, 0, 0]], ["blink 1", [0, 0, 1, 0]], ["brows up 1", [0, 0, 0, 1]], ["smile 0.6 + blink 0.5", [0.6, 0, 0.5, 0]], ["jaw 0.7 + brows 0.8", [0, 0.7, 0, 0.8]], ["smile 1.6 (no clamp)", [1.6, 0, 0, 0]]];
export default define<null>({ domain: "animation", seed: 34, params: { vertices: base.length, targets: 4 }, illustrative: true, animated: false,
  alt: "Eight cartoon faces in two rows, all made from the same outline mesh. The first is the neutral base; the next four each apply one morph target fully: a smile, an open jaw that stretches the chin down, closed eyes, and raised eyebrows. The last three mix targets: a smile with half-closed eyes, an open jaw with raised brows, and an exaggerated smile at weight 1.6 whose mouth corners curl past the cheeks.",
  setup: () => null,
  draw(g) { backdrop(g, "animation", false); const p = pal("animation"); const ctx = g.ctx;
    SETS.forEach(([lab, w], i) => { const cx = 84 + (i % 4) * 157, cy = 120 + Math.floor(i / 4) * 150, s = 46; const P = morph(w);
      groups.forEach(([st, n, closed], gi) => { ctx.strokeStyle = gi === 0 ? "#eaf1f8" : gi === 3 ? p.b : p.a; ctx.lineWidth = gi === 0 ? 2 : 2.4; ctx.lineJoin = "round"; ctx.beginPath(); for (let k = 0; k < n; k++) { const q = P[st + k]; k ? ctx.lineTo(cx + q[0] * s, cy + q[1] * s) : ctx.moveTo(cx + q[0] * s, cy + q[1] * s); } if (closed) ctx.closePath(); ctx.stroke(); });
      tag(g, lab, cx, cy + 74, { align: "center", size: 9, maxW: 150 }); });
    vignette(g, 0.2); tag(g, "One 68-vertex face plus weighted offsets from four morph targets", 16, 24, { maxW: 610, color: p.glow }); } });
