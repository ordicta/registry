import { define, backdrop, tag, vignette, pal, pixels, dot, type RGB } from "../../../packages/visuals/src/kit.ts";
// 2D blend space as in Godot AnimationNodeBlendSpace2D: six clip points (idle, walk, run, backpedal, strafe left and
// right) on a chart of sideways and forward speed, fixed triangles, barycentric weights inside the triangle holding each
// position (_blend_triangle) and the nearest-edge split outside. Every pixel of the chart is coloured by mixing the six
// clip colours with its weights, so the picture is the blend field itself; the dots are the clip points.
const PTS: [string, number, number, RGB][] = [["idle", 0, 0, [0.6, 0.62, 0.7]], ["walk", 0, 1, [0.3, 0.75, 1]], ["run", 0, 2, [0.25, 0.95, 0.55]], ["back", 0, -1, [0.95, 0.4, 0.4]], ["left", -1, 0, [1, 0.7, 0.2]], ["right", 1, 0, [0.75, 0.45, 1]]];
const TRI = [[0, 1, 5], [0, 1, 4], [1, 2, 5], [1, 2, 4], [0, 3, 5], [0, 3, 4]];
function weights(px: number, py: number): number[] { const W = PTS.map(() => 0); const P = (i: number) => [PTS[i][1], PTS[i][2]];
  const sgn = (p: number[], q: number[], r: number[]) => (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]);
  for (const t of TRI) { const [a, b, c] = t.map(P); const d1 = sgn([px, py], a, b), d2 = sgn([px, py], b, c), d3 = sgn([px, py], c, a); if ((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)) continue;
    const v0 = [b[0] - a[0], b[1] - a[1]], v1 = [c[0] - a[0], c[1] - a[1]], v2 = [px - a[0], py - a[1]], dt = (p: number[], q: number[]) => p[0] * q[0] + p[1] * q[1];
    const d00 = dt(v0, v0), d01 = dt(v0, v1), d11 = dt(v1, v1), d20 = dt(v2, v0), d21 = dt(v2, v1), den = d00 * d11 - d01 * d01, v = (d11 * d20 - d01 * d21) / den, w = (d00 * d21 - d01 * d20) / den; W[t[0]] = 1 - v - w; W[t[1]] = v; W[t[2]] = w; return W; }
  let best = Infinity, res = W; for (const t of TRI) for (let j = 0; j < 3; j++) { const ia = t[j], ib = t[(j + 1) % 3], a = P(ia), b = P(ib), dx = b[0] - a[0], dy = b[1] - a[1]; let s = ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy); s = Math.max(0, Math.min(1, s)); const d = Math.hypot(a[0] + dx * s - px, a[1] + dy * s - py); if (d < best) { best = d; res = PTS.map(() => 0); res[ia] = 1 - s; res[ib] = s; } } return res; }
const X0 = 110, Y0 = 46, CW = 420, CH = 290, toX = (x: number) => X0 + ((x + 1.6) / 3.2) * CW, toY = (y: number) => Y0 + ((2.4 - y) / 3.8) * CH;
export default define<null>({ domain: "animation", seed: 25, params: { points: 6, triangles: 6 }, illustrative: false, animated: false,
  alt: "A chart of sideways speed across and forward speed up, filled with smoothly blended colour. Six labelled dots mark the clips: grey idle in the middle, blue walk and green run above, red backpedal below, orange strafe left and purple strafe right. Thin lines join them into six triangles. Inside each triangle the colour fades linearly between its three corners; outside the triangles the colour runs in straight bands away from the nearest edge, showing how positions off the chart snap to the closest edge.",
  setup: () => null,
  draw(g) { backdrop(g, "animation", false); const p = pal("animation");
    pixels(g, X0, Y0, CW, CH, (u, v, o) => { const x = -1.6 + u * 3.2, y = 2.4 - v * 3.8; const W = weights(x, y); for (let i = 0; i < PTS.length; i++) { o[0] += W[i] * PTS[i][3][0]; o[1] += W[i] * PTS[i][3][1]; o[2] += W[i] * PTS[i][3][2]; } o[0] *= 0.8; o[1] *= 0.8; o[2] *= 0.8; }, 0.6);
    const ctx = g.ctx; ctx.strokeStyle = "rgba(10,14,20,0.7)"; ctx.lineWidth = 1.5; for (const t of TRI) { ctx.beginPath(); t.forEach((i, j) => (j ? ctx.lineTo(toX(PTS[i][1]), toY(PTS[i][2])) : ctx.moveTo(toX(PTS[i][1]), toY(PTS[i][2])))); ctx.closePath(); ctx.stroke(); }
    for (const [name, x, y] of PTS) { dot(ctx, toX(x), toY(y), 6, "#0b0f14"); dot(ctx, toX(x), toY(y), 4, "#ffffff"); tag(g, name, toX(x) + (x < 0 ? -10 : 10), toY(y) - 14, { size: 10, align: x < 0 ? "right" : "left" }); }
    vignette(g, 0.2); tag(g, "A 2D blend space: every point coloured by its clip weights", 16, 24, { maxW: 610, color: p.glow }); tag(g, "sideways speed", 320, 346, { align: "center", size: 9 }); tag(g, "forward", 60, 190, { align: "center", size: 9 }); } });
