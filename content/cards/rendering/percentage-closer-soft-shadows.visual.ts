import { define, backdrop, tag, vignette, glowLine, pixels, pal } from "../../../packages/visuals/src/kit.ts";
// Percentage-closer soft shadows run for real in a side view: a 1D shadow map from the centre of a wide light,
// then per floor point the three PCSS steps (blocker search over the region the light could be blocked through,
// penumbra = (dReceiver - dBlocker) x lightWidth / dBlocker, PCF over that width). Three blockers at different
// heights cast shadows whose soft edges widen with the gap to the floor. The floor strip is shaded with PCSS; the
// curves compare PCSS (bright), a plain shadow map (grey) and the true visible fraction of the light (dashed).
interface S { lit: number[]; hard: number[]; ref: number[] }
const H = 6, LW = 1.4, FOV = 1.25, NEAR = 0.5, TEX = 1024; const BL: [number, number, number][] = [[-3.4, -2.6, 0.6], [-0.7, 0.5, 2.2], [2.0, 3.0, 3.6]];
const X0 = -5.2, X1 = 5.2, NS = 520;
export default define<S>({ domain: "rendering", seed: 5, params: { lightWidth: LW, blockers: 3, samples: 32 }, illustrative: true, animated: false,
  alt: "A side view of a wide light bar at the top and three dark bars floating at different heights above a floor. Faint lines run from the light to the floor. The floor strip is lit warm yellow with shadows under each bar: the shadow of the low bar on the left has crisp edges, the middle one softer edges and the high bar on the right very soft, wide edges. Below, three curves of light along the floor: a hard grey step from a plain shadow map, a bright PCSS curve and a dashed true soft shadow that the PCSS curve closely follows.",
  setup: () => { const m = new Float32Array(TEX); for (let i = 0; i < TEX; i++) { const u = ((i + 0.5) / TEX) * 2 - 1; let d = H; for (const [a, b, h] of BL) { const db = H - h, x = u * FOV * db; if (x >= a && x <= b && db < d) d = db; } m[i] = d; }
    const tx = (u: number) => Math.max(0, Math.min(TEX - 1, Math.floor(((u + 1) / 2) * TEX))); const lit: number[] = [], hard: number[] = [], ref: number[] = [];
    for (let k = 0; k < NS; k++) { const x = X0 + ((k + 0.5) / NS) * (X1 - X0), u0 = x / (H * FOV), search = ((LW / 2) * (H - NEAR)) / (H * NEAR * FOV); let sum = 0, cnt = 0;
      for (let i = 0; i < 32; i++) { const d = m[tx(u0 + (((i + 0.5) / 32) * 2 - 1) * search)]; if (d < H - 1e-3) { sum += d; cnt++; } }
      let l = 1; if (cnt) { const dB = sum / cnt, fr = ((H - dB) * LW) / dB / 2 / (H * FOV); let c = 0; for (let i = 0; i < 32; i++) if (H <= m[tx(u0 + (((i + 0.5) / 32) * 2 - 1) * fr)] + 1e-3) c++; l = c / 32; }
      lit.push(l); hard.push(H <= m[tx(u0)] + 1e-3 ? 1 : 0); let v = 0; for (let i = 0; i < 96; i++) { const lx = (((i + 0.5) / 96) * 2 - 1) * (LW / 2); let ok = true; for (const [a, b, h] of BL) { const xb = x + (lx - x) * (h / H); if (xb >= a && xb <= b) ok = false; } if (ok) v++; } ref.push(v / 96); }
    return { lit, hard, ref }; },
  draw(g, s) { backdrop(g, "rendering"); const { ctx } = g; const p = pal("rendering"); const sc = 32, ox = 320, fy = 240; const X = (x: number) => ox + x * sc, Y = (y: number) => fy - y * sc;
    ctx.strokeStyle = "rgba(255,233,168,0.10)"; ctx.lineWidth = 1; for (let k = 0; k <= 12; k++) { const x = X0 + (k / 12) * (X1 - X0); ctx.beginPath(); ctx.moveTo(X(-LW / 2 + (k / 12) * LW), Y(H)); ctx.lineTo(X(x), fy); ctx.stroke(); }
    glowLine(ctx, [[X(-LW / 2), Y(H)], [X(LW / 2), Y(H)]], "#ffe9a8", 5, 16);
    for (const [a, b, h] of BL) { ctx.fillStyle = "#1b2230"; ctx.fillRect(X(a), Y(h) - 4, (b - a) * sc, 8); ctx.strokeStyle = p.glow; ctx.lineWidth = 1; ctx.strokeRect(X(a), Y(h) - 4, (b - a) * sc, 8); }
    pixels(g, X(X0), fy, (X1 - X0) * sc, 10, (u, _v, o) => { const l = s.lit[Math.min(NS - 1, Math.floor(u * NS))]; o[0] = 0.12 + 0.88 * l; o[1] = 0.1 + 0.8 * l; o[2] = 0.08 + 0.5 * l; });
    const gy = 262, gh = 58; ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.strokeRect(X(X0), gy, (X1 - X0) * sc, gh);
    const pts = (a: number[]) => a.map((v, k) => [X(X0) + ((k + 0.5) / NS) * (X1 - X0) * sc, gy + gh - 4 - v * (gh - 8)] as [number, number]);
    ctx.save(); ctx.strokeStyle = "rgba(160,170,185,0.7)"; ctx.lineWidth = 1.2; ctx.beginPath(); pts(s.hard).forEach((q, i) => (i ? ctx.lineTo(...q) : ctx.moveTo(...q))); ctx.stroke(); ctx.restore();
    glowLine(ctx, pts(s.lit), p.a, 2, 8); ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = "#ffd27a"; ctx.lineWidth = 1.6; ctx.beginPath(); pts(s.ref).forEach((q, i) => (i ? ctx.lineTo(...q) : ctx.moveTo(...q))); ctx.stroke(); ctx.restore();
    vignette(g, 0.25); tag(g, "PCSS: soft shadow edges that widen with the gap between blocker and floor", 16, 22, { maxW: 520 });
    tag(g, "bright: PCSS   grey: plain shadow map   dashed: true soft shadow", 320, 344, { align: "center", size: 10, maxW: 560 }); } });
