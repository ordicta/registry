import { run, C, text, btn, type Demo } from "./kit.ts";
// Overdraw-reducing triangle order after meshoptimizer (src/overdrawoptimizer.cpp, MIT): hard clusters start where a triangle misses a simulated
// 16-entry cache on all three vertices, soft clusters cut whenever the running misses per triangle reach the cluster average times the threshold,
// each cluster gets dot(area-weighted centroid - mesh centroid, mean normal), and clusters are drawn highest value first. Seven spheres are drawn
// with a small software rasteriser (back faces culled, depth tested) and every pixel-shader run is counted, for the input order and the new order.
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
export default (el: HTMLElement, animated: boolean) => {
  const N = 360, RW = 120, RH = 90; const { P, I } = mesh(); let thr = 1.05, opt = optimise(P, I, thr); const depth = new Float32Array(RW * RH), cnt = new Uint8Array(RW * RH); let img: ImageData | null = null; let oc: OffscreenCanvas | null = null;
  const raster = (idx: number[], ry: number, rx: number) => { depth.fill(1e9); cnt.fill(0); let shaded = 0; const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    const S = P.map(([x, y, z]) => { const x1 = x * cy + z * sy, z1 = -x * sy + z * cy; const y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx + 4; return [RW / 2 + (x1 / z2) * RW * 1.5, RH / 2 - (y1 / z2) * RW * 1.5, z2] as V; });
    for (let t = 0; t < idx.length; t += 3) { const a = S[idx[t]], b = S[idx[t + 1]], c = S[idx[t + 2]]; const ar = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (ar <= 0) continue;
      const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(RW - 1, Math.ceil(Math.max(a[0], b[0], c[0]))), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(RH - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5; const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / ar, w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / ar, w2 = 1 - w0 - w1; if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        const z = w0 * a[2] + w1 * b[2] + w2 * c[2], o = y * RW + x; if (z < depth[o]) { depth[o] = z; cnt[o]++; shaded++; } } }
    let cov = 0; for (let i = 0; i < cnt.length; i++) if (cnt[i]) cov++; return shaded / Math.max(1, cov); };
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "Seven overlapping spheres (one in the middle, six around it) drawn by a small software rasteriser from a turning viewpoint, with back faces culled and a depth test. Brighter pixels ran the pixel shader more times. Left: the input order, sphere by sphere and ring by ring, with the middle sphere (mostly hidden) first. Right: the same triangles after meshoptimizer's overdraw steps: split into clusters, then sorted so outward-facing clusters far from the centre are drawn first. The numbers are pixel-shader runs per covered pixel (1.0 is perfect); the gain varies with the view and is not guaranteed for every angle. The button changes the cache threshold.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const ry = (k / N) * Math.PI * 2, rx = 0.6 + 0.4 * Math.sin((k / N) * Math.PI * 4);
      const pw = (w - 24) / 2, ph = Math.min(h - 50, pw * (RH / RW)); if (!img) img = new ImageData(RW, RH); const cv = oc ?? (oc = new OffscreenCanvas(RW, RH)); const cc = cv.getContext("2d")!;
      const panel = (idx: number[], x: number, lab: string) => { const od = raster(idx, ry, rx); for (let i = 0; i < cnt.length; i++) { const n = cnt[i]; const v = n === 0 ? 0 : Math.min(1, 0.2 + (n - 1) * 0.3); img!.data[i * 4] = n ? 255 * v : 18; img!.data[i * 4 + 1] = n ? 180 * v * v : 24; img!.data[i * 4 + 2] = n ? 80 * v : 32; img!.data[i * 4 + 3] = 255; }
        cc.putImageData(img!, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, x, 40, pw, ph); text(ctx, lab + ": " + od.toFixed(2), x, 34, c.ink, 11); return od; };
      panel(I, 8, "input order"); panel(opt.out, 16 + pw, "optimised");
      text(ctx, "threshold " + thr.toFixed(2) + ": " + opt.hard + " hard, " + opt.soft + " soft clusters", 8, 16, c.mut, 11); },
    extra(bar, refresh) { const b = btn(bar, "Threshold: 1.05", () => { thr = thr < 1.04 ? 1.05 : thr < 1.2 ? 1.5 : 1.0; opt = optimise(P, I, thr); b.textContent = "Threshold: " + thr.toFixed(2); refresh(); }); } };
  return run(el, d, animated);
};
