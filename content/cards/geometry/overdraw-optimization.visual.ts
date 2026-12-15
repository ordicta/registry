import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Overdraw-reducing triangle order following meshoptimizer's meshopt_optimizeOverdraw (src/overdrawoptimizer.cpp, MIT): hard clusters at three-vertex
// cache misses (16-entry simulated cache), soft clusters under the threshold, a per-cluster sort value from the area-weighted centroid and mean normal,
// highest first. Seven overlapping spheres are rasterised in software (back faces culled, depth tested) and every pixel-shader run is counted; the
// heat maps show runs per pixel for the input order and the new order, and the bars give the average over 24 views.
type V = [number, number, number];
function mesh() { const P: V[] = [], I: number[] = []; const U = 16, R = 10;
  // seven overlapping spheres (one in the middle, six around it); each sphere is emitted ring by ring, middle sphere first
  const C7: [number, number, number, number][] = [[0, 0, 0, 0.62], [0.75, 0, 0, 0.45], [-0.75, 0, 0, 0.45], [0, 0.75, 0, 0.45], [0, -0.75, 0, 0.45], [0, 0, 0.75, 0.45], [0, 0, -0.75, 0.45]];
  for (const [cx, cy, cz, r] of C7) { const base = P.length; for (let i = 0; i <= R; i++) for (let j = 0; j < U; j++) { const th = (i / R) * Math.PI, ph = (j / U) * Math.PI * 2; P.push([cx + r * Math.sin(th) * Math.cos(ph), cy + r * Math.cos(th), cz + r * Math.sin(th) * Math.sin(ph)]); }
    for (let i = 0; i < R; i++) for (let j = 0; j < U; j++) { const a = base + i * U + j, b = base + (i + 1) * U + j, c2 = base + (i + 1) * U + ((j + 1) % U), d = base + i * U + ((j + 1) % U); I.push(a, c2, b, a, d, c2); } }
  return { P, I }; }
function optimise(P: V[], I: number[], threshold: number) { const F = I.length / 3, cs = 16; const ts = new Uint32Array(P.length);
  const upd = (a: number, b: number, c: number, st: { t: number }) => { let m = 0; for (const v of [a, b, c]) if (st.t - ts[v] > cs) { ts[v] = st.t++; m++; } return m; };
  const hard: number[] = []; { ts.fill(0); const st = { t: cs + 1 }; for (let i = 0; i < F; i++) { const m = upd(I[i * 3], I[i * 3 + 1], I[i * 3 + 2], st); if (i === 0 || m === 3) hard.push(i); } }
  const soft: number[] = []; { ts.fill(0); const st = { t: 0 }; for (let h = 0; h < hard.length; h++) { const s = hard[h], e = h + 1 < hard.length ? hard[h + 1] : F; st.t += cs + 1; let miss = 0; for (let i = s; i < e; i++) miss += upd(I[i * 3], I[i * 3 + 1], I[i * 3 + 2], st);
      const target = threshold * (miss / (e - s)); soft.push(s); st.t += cs + 1; let rm = 0, rf = 0; for (let i = s; i < e; i++) { rm += upd(I[i * 3], I[i * 3 + 1], I[i * 3 + 2], st); rf++; if (rm / rf <= target) { soft.push(i + 1); st.t += cs + 1; rm = 0; rf = 0; } } if (soft[soft.length - 1] !== s) soft.pop(); } }
  const mc: V = [0, 0, 0]; for (const p of P) for (let q = 0; q < 3; q++) mc[q] += p[q] / P.length;
  const sd = soft.map((s, ci) => { const e = ci + 1 < soft.length ? soft[ci + 1] : F; let area = 0; const cen: V = [0, 0, 0], nor: V = [0, 0, 0]; for (let i = s; i < e; i++) { const [p0, p1, p2] = [P[I[i * 3]], P[I[i * 3 + 1]], P[I[i * 3 + 2]]]; const a = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], b = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]]; const n: V = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const ar = Math.hypot(...n); for (let q = 0; q < 3; q++) { cen[q] += (p0[q] + p1[q] + p2[q]) * (ar / 3); nor[q] += n[q]; } area += ar; }
    const nl = Math.hypot(...nor) || 1; return ((cen[0] / area - mc[0]) * nor[0] + (cen[1] / area - mc[1]) * nor[1] + (cen[2] / area - mc[2]) * nor[2]) / nl; });
  const mx = Math.max(1e-3, ...sd.map(Math.abs)); const key = sd.map((v) => Math.round((0.5 - 0.5 * (v / mx)) * 2047)); const ord = soft.map((_, i) => i).sort((a, b) => key[a] - key[b] || a - b);
  const out: number[] = []; for (const ci of ord) { const s = soft[ci], e = ci + 1 < soft.length ? soft[ci + 1] : F; for (let i = s * 3; i < e * 3; i++) out.push(I[i]); } return { out, hard: hard.length, soft: soft.length }; }
type S = { heat: Uint8Array[]; avg: number[][]; info: string }; const RW = 200, RH = 150;
function raster(P: V[], idx: number[], ry: number, rx: number, cnt: Uint8Array) { const depth = new Float32Array(RW * RH).fill(1e9); cnt.fill(0); let shaded = 0; const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
  const S2 = P.map(([x, y, z]) => { const x1 = x * cy + z * sy, z1 = -x * sy + z * cy; const y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx + 4; return [RW / 2 + (x1 / z2) * RH * 2, RH / 2 - (y1 / z2) * RH * 2, z2] as V; });
  for (let t = 0; t < idx.length; t += 3) { const a = S2[idx[t]], b = S2[idx[t + 1]], c = S2[idx[t + 2]]; const ar = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (ar <= 0) continue;
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(RW - 1, Math.ceil(Math.max(a[0], b[0], c[0]))), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(RH - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5; const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / ar, w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / ar, w2 = 1 - w0 - w1; if (w0 < 0 || w1 < 0 || w2 < 0) continue;
      const z = w0 * a[2] + w1 * b[2] + w2 * c[2], o = y * RW + x; if (z < depth[o]) { depth[o] = z; cnt[o]++; shaded++; } } }
  let cov = 0; for (let i = 0; i < cnt.length; i++) if (cnt[i]) cov++; return shaded / Math.max(1, cov); }
export default define<S>({ domain: "geometry", seed: 4, params: { spheres: 7, threshold: 1.05, views: 24 }, illustrative: true, animated: false,
  alt: "Two heat maps of the same cluster of seven overlapping spheres seen from one angle, where brighter orange means a pixel was shaded more times. On the left, drawn in the input order with the hidden middle sphere first, the overlaps glow brightly. On the right, drawn after the overdraw reordering, most of the shape is a dim even colour. Below, bars compare the average pixel-shader runs per covered pixel over 24 viewing angles for the input order, the reordered mesh at threshold 1.05, and a run with threshold 1.0 that only uses the hard clusters.",
  setup: () => { const { P, I } = mesh(); const o = optimise(P, I, 1.05), o1 = optimise(P, I, 1.0); const cnt = new Uint8Array(RW * RH); const heat: Uint8Array[] = [];
    for (const idx of [I, o.out]) { raster(P, idx, 0.7, 0.5, cnt); heat.push(cnt.slice()); }
    const avg = [I, o.out, o1.out].map((idx) => { let s = 0; for (let v = 0; v < 24; v++) s += raster(P, idx, (v / 24) * Math.PI * 2, 0.3 + 0.5 * Math.sin(v), cnt); return [s / 24]; });
    return { heat, avg, info: o.hard + " hard, " + o.soft + " soft clusters" }; },
  draw(g, s) { backdrop(g, "geometry", false); const p = pal("geometry"); const { ctx } = g;
    s.heat.forEach((cnt, k) => { const cv = new OffscreenCanvas(RW, RH); const c2 = cv.getContext("2d")!; const im = c2.createImageData(RW, RH); for (let i = 0; i < cnt.length; i++) { const n = cnt[i]; const v = n === 0 ? 0 : Math.min(1, 0.2 + (n - 1) * 0.3); im.data[i * 4] = n ? 255 * v : 10; im.data[i * 4 + 1] = n ? 190 * v * v : 14; im.data[i * 4 + 2] = n ? 90 * v : 22; im.data[i * 4 + 3] = n ? 255 : 0; }
      c2.putImageData(im, 0, 0); const x = 30 + k * 300; ctx.drawImage(cv, x, 40, 280, 210); tag(g, k ? "reordered (threshold 1.05)" : "input order", x + 140, 258, { align: "center", size: 10 }); });
    const labels = ["input order", "reordered, 1.05", "hard clusters only, 1.0"]; s.avg.forEach(([v], i) => { const y = 282 + i * 22, w = (v - 1) * 600; ctx.fillStyle = i === 1 ? p.glow : "rgba(255,255,255,0.35)"; ctx.fillRect(200, y, Math.max(2, w), 14); tag(g, labels[i], 190, y + 7, { align: "right", size: 9 }); tag(g, v.toFixed(2) + " runs per pixel", 210 + Math.max(2, w), y + 7, { size: 9 }); });
    vignette(g, 0.1); tag(g, "Overdraw order: outward-facing clusters drawn first (" + s.info + ")", 16, 18, { maxW: 610, color: p.glow }); } });
