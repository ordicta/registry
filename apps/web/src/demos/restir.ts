import { run, C, text, rng, type Demo } from "./kit.ts";
// ReSTIR on a 2D toy. 120 point lights (a few bright, most dim) drift over a floor with three walls. Each pixel's
// light is the sum of intensity / (distance^2 + e) over lights it can see. Three rows run on the same frame:
// one uniformly random light per pixel; resampled importance sampling (RIS) over 8 candidates with a streaming
// reservoir; and the same RIS plus reuse: merge last frame's reservoir (confidence capped at 8) and one random
// neighbour's within 3 pixels, then shade the kept light with a second shadow ray. Purple lines are walls. The error is measured against the
// exact sum on every third pixel. Reuse is biased here (no visibility in the merge), as in the simplest variant.
const NL = 120, GW = 72, GH = 20, A = 3.6, EPS = 0.002;
type L = { x: number; y: number; I: number };
const walls: [number, number, number, number][] = [[1.1, 0.15, 1.1, 0.7], [2.0, 0.35, 2.9, 0.35], [2.25, 0.65, 2.25, 1]];
const cross = (ax: number, ay: number, bx: number, by: number, [cx, cy, dx, dy]: [number, number, number, number]) => { const d1 = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax), d2 = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax), d3 = (dx - cx) * (ay - cy) - (dy - cy) * (ax - cx), d4 = (dx - cx) * (by - cy) - (dy - cy) * (bx - cx); return d1 * d2 < 0 && d3 * d4 < 0; };
const vis = (ax: number, ay: number, l: L) => walls.every((w) => !cross(ax, ay, l.x, l.y, w));
export default (el: HTMLElement, animated: boolean) => {
  const R0 = rng(7); const base = Array.from({ length: NL }, (_, i) => ({ x: R0() * A, y: R0(), r: 0.03 + R0() * 0.12, p: R0() * 6.283, I: i < 6 ? 0.06 + R0() * 0.05 : 0.002 + R0() * 0.004 }));
  const lightsAt = (k: number): L[] => base.map((b) => ({ x: b.x + b.r * Math.cos(b.p + k * 0.012), y: b.y + b.r * Math.sin(b.p + k * 0.012), I: b.I }));
  type Res = { y: number; W: number; c: number }; let prev: Res[] = [], lastK = -2;
  const cvs = [0, 1, 2].map(() => { const c = document.createElement("canvas"); c.width = GW; c.height = GH; return c; });
  const d: Demo = { frames: 600, fps: 30, aspect: 1.1, caption: "Three ways to light a floor from 120 moving lights: one random light, the best of 8 random candidates, and the best of 8 plus picks shared from last frame and a neighbour", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const Ls = lightsAt(k), R = rng(1000 + k); if (k !== lastK + 1) prev = []; lastK = k;
    const P = (i: number) => [(((i % GW) + 0.5) / GW) * A, (Math.floor(i / GW) + 0.5) / GH] as const;
    const ph = (px: number, py: number, l: L) => l.I / ((px - l.x) ** 2 + (py - l.y) ** 2 + EPS);
    const N = GW * GH, outA = new Float32Array(N), outB = new Float32Array(N), outC = new Float32Array(N), init: Res[] = [];
    for (let i = 0; i < N; i++) { const [px, py] = P(i);
      const u = Math.floor(R() * NL); outA[i] = vis(px, py, Ls[u]) ? ph(px, py, Ls[u]) * NL : 0;
      let ws = 0, y = -1, py2 = 0; for (let m = 0; m < 8; m++) { const j = Math.floor(R() * NL); const t = ph(px, py, Ls[j]); const wi = t * NL / 8; ws += wi; if (R() * ws < wi) { y = j; py2 = t; } }
      const W = y >= 0 && py2 > 0 ? ws / py2 : 0; const V = y >= 0 && vis(px, py, Ls[y]); outB[i] = V ? py2 * W : 0; init.push({ y, W: V ? W : 0, c: 1 }); }
    const merge = (px: number, py: number, list: Res[], r: () => number): Res => { let ws = 0, ct = 0, sel: Res | null = null, selT = 0; for (const q of list) ct += q.c; for (const q of list) { if (q.y < 0) continue; const t = ph(px, py, Ls[q.y]); const wi = (q.c / ct) * t * q.W; ws += wi; if (wi > 0 && r() * ws < wi) { sel = q; selT = t; } } return sel ? { y: sel.y, W: ws / selT, c: Math.min(ct, 64) } : { y: -1, W: 0, c: ct }; };
    const tmp: Res[] = []; for (let i = 0; i < N; i++) { const [px, py] = P(i); const list = [init[i]]; if (prev[i]) list.push({ ...prev[i], c: Math.min(prev[i].c, 8) }); tmp.push(merge(px, py, list, R)); }
    const next: Res[] = []; for (let i = 0; i < N; i++) { const [px, py] = P(i); const gx = i % GW, gy = Math.floor(i / GW); const nx = Math.max(0, Math.min(GW - 1, gx + Math.round((R() * 2 - 1) * 3))), ny = Math.max(0, Math.min(GH - 1, gy + Math.round((R() * 2 - 1) * 3))); const r = merge(px, py, [tmp[i], tmp[ny * GW + nx]], R); next.push(r); outC[i] = r.y >= 0 && vis(px, py, Ls[r.y]) ? ph(px, py, Ls[r.y]) * r.W : 0; }
    prev = next.map((q) => ({ ...q, c: Math.min(q.c, 8) }));
    const err = [0, 0, 0]; let sref = 0; for (let i = 0; i < N; i += 3) { const [px, py] = P(i); let ref = 0; for (const l of Ls) if (vis(px, py, l)) ref += ph(px, py, l); sref += ref * ref; [outA, outB, outC].forEach((o, j) => { err[j] += (o[i] - ref) ** 2; }); }
    const top = 6, gap = 18, pw = w - 20, rowH = Math.floor(Math.min(pw / A, (h - top - 30 - gap * 3) / 3)); const names = ["1 random light", "best of 8 candidates (RIS)", "RIS + last frame + neighbour"];
    [outA, outB, outC].forEach((o, j) => { const g = cvs[j].getContext("2d")!; const id = g.createImageData(GW, GH); for (let i = 0; i < N; i++) { const v = 1 - Math.exp(-o[i] * 0.6); id.data[i * 4] = 255 * Math.min(1, v * 1.05); id.data[i * 4 + 1] = 255 * v * 0.86; id.data[i * 4 + 2] = 255 * v * 0.62; id.data[i * 4 + 3] = 255; } g.putImageData(id, 0, 0);
      const y0 = top + gap + j * (rowH + gap); ctx.imageSmoothingEnabled = false; ctx.drawImage(cvs[j], 10, y0, pw, rowH);
      ctx.strokeStyle = c.a3; ctx.lineWidth = 2; ctx.beginPath(); walls.forEach(([ax, ay, bx, by]) => { ctx.moveTo(10 + (ax / A) * pw, y0 + ay * rowH); ctx.lineTo(10 + (bx / A) * pw, y0 + by * rowH); }); ctx.stroke();
      text(ctx, names[j], 10, y0 - 5, c.ink, 11); text(ctx, "error " + Math.round(100 * Math.sqrt(err[j] / Math.max(1e-9, sref))) + "%", w - 10, y0 - 5, j === 2 ? c.a2 : c.mut, 11, "right"); });
    text(ctx, "rows 1 and 2: one shadow ray per pixel, row 3: two", 10, h - 8, c.mut, 11); } };
  return run(el, d, animated);
};
