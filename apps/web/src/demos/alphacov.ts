import { run, C, text, slider, type Demo } from "./kit.ts";
// Alpha-test coverage preserving mipmaps after NVIDIA Texture Tools (src/nvimage/FloatImage.cpp, MIT): measure the share of the top level
// that passes the alpha test (each texel square sampled 4 x 4 times with bilinear blending), then for every smaller level, made from the
// previous one, search ten times for the alpha scale in 0..4 whose coverage is closest to the top level's, and multiply alpha by it.
export function coverage(a: Float32Array, n: number, ref: number, scale = 1) { let c = 0; const q = 4; const s = (v: number) => Math.min(1, Math.max(0, v * scale));
  for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) { const a00 = s(a[y * n + x]), a10 = s(a[y * n + x + 1]), a01 = s(a[(y + 1) * n + x]), a11 = s(a[(y + 1) * n + x + 1]); let t = 0;
    for (let sy = 0; sy < q; sy++) { const fy = (sy + 0.5) / q; for (let sx = 0; sx < q; sx++) { const fx = (sx + 0.5) / q; if (a00 * (1 - fx) * (1 - fy) + a10 * fx * (1 - fy) + a01 * (1 - fx) * fy + a11 * fx * fy > ref) t++; } } c += t / (q * q); }
  return n > 1 ? c / ((n - 1) * (n - 1)) : (a[0] * scale > ref ? 1 : 0); }
export function fitScale(a: Float32Array, n: number, want: number, ref: number) { let lo = 0, hi = 4, s = 1, best = 1, be = Infinity; for (let i = 0; i < 10; i++) { const cv = coverage(a, n, ref, s); const e = Math.abs(cv - want); if (e < be) { be = e; best = s; } if (cv < want) lo = s; else if (cv > want) hi = s; else break; s = (lo + hi) / 2; } return best; }
export function down(a: Float32Array, n: number) { const m = n >> 1, o = new Float32Array(m * m); for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) o[y * m + x] = (a[2 * y * n + 2 * x] + a[2 * y * n + 2 * x + 1] + a[(2 * y + 1) * n + 2 * x] + a[(2 * y + 1) * n + 2 * x + 1]) / 4; return o; }
export function leaves(n: number, seed = 7) { let s = seed; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; const a = new Float32Array(n * n); const L: number[][] = [];
  for (let i = 0; i < 22; i++) L.push([0.12 + r() * 0.76, 0.1 + r() * 0.8, r() * Math.PI, 0.05 + r() * 0.05]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = (x + 0.5) / n, v = (y + 0.5) / n; let al = 0; for (const [cx, cy, an, sz] of L) { const dx = u - cx, dy = v - cy; const px = dx * Math.cos(an) + dy * Math.sin(an), py = -dx * Math.sin(an) + dy * Math.cos(an); const e = (px * px) / (sz * sz) + (py * py) / (sz * sz * 0.12); if (e < 1) al = 1; else if (e < 1.25) al = Math.max(al, (1.25 - e) * 4); }
    if (Math.abs(u - 0.5) < 0.006 && v > 0.08) al = 1; a[y * n + x] = al; } return a; }
export function chains(n: number, ref: number) { const top = leaves(n); const c0 = coverage(top, n, ref); const plain = [top], kept = [top], scales = [1]; let m = n;
  while (m > 1) { const p = down(plain[plain.length - 1], m), k = down(kept[kept.length - 1], m); m >>= 1; const s = fitScale(k, m, c0, ref); for (let i = 0; i < k.length; i++) k[i] = Math.min(1, k[i] * s); plain.push(p); kept.push(k); scales.push(s); }
  const n0 = (i: number) => n >> i; return { plain, kept, scales, c0, cov: [plain.map((a, i) => coverage(a, n0(i), ref)), kept.map((a, i) => coverage(a, n0(i), ref))] }; }
export default (el: HTMLElement, animated: boolean) => {
  const N = 300, T = 128; let ref = 0.5, ch = chains(T, ref);
  const cv = document.createElement("canvas"); cv.width = T; cv.height = T; const cx = cv.getContext("2d")!;
  const sample = (a: Float32Array, n: number, u: number, v: number) => { const x = Math.min(n - 1.001, Math.max(0, u * n - 0.5)), y = Math.min(n - 1.001, Math.max(0, v * n - 0.5)); const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, x1 = Math.min(n - 1, x0 + 1), y1 = Math.min(n - 1, y0 + 1);
    return a[y0 * n + x0] * (1 - fx) * (1 - fy) + a[y0 * n + x1] * fx * (1 - fy) + a[y1 * n + x0] * (1 - fx) * fy + a[y1 * n + x1] * fx * fy; };
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "The same leafy cut-out texture drawn smaller and smaller, as if it were moving away, with the alpha test at the threshold shown. Each copy reads the mip level that matches its size on screen. Top row: ordinary mipmaps, made by averaging four texels into one; thin leaves and stems average down below the threshold and the cut-out thins out and vanishes. Bottom row: the same chain with each level's alpha scaled so that the share of texels passing the test stays the same as the full-size texture, found by a ten-step search as in NVIDIA Texture Tools. The numbers under each copy are the mip level and its coverage.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const t = (k / N); const rows = [["ordinary mipmaps", ch.plain], ["coverage kept", ch.kept]] as const;
      const counts = 5; const base = Math.min(w / 5.4, h / 2.9);
      rows.forEach(([name, chain], ri) => { const covs = ch.cov[ri]; { const y0 = 26 + ri * (h - 30) / 2; text(ctx, name, 8, y0 - 6 + 4, ri ? c.a1 : c.a2, 11);
        for (let i = 0; i < counts; i++) { const sz = Math.max(3, base * Math.pow(0.52, i + t * 1.6)); const lod = Math.max(0, Math.min(chain.length - 1, Math.log2(T / sz))); const L = Math.round(lod); const n = T >> L; const a = chain[L];
          const px = Math.max(2, Math.round(sz)); const id = cx.createImageData(px, px); for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) { const al = sample(a, n, (x + 0.5) / px, (y + 0.5) / px); const o = (y * px + x) * 4; if (al > ref) { id.data[o] = 70 + 60 * al; id.data[o + 1] = 150 + 70 * al; id.data[o + 2] = 80; id.data[o + 3] = 255; } }
          cv.width = px; cv.height = px; cx.putImageData(id, 0, 0); const slotW = w / counts; const X = slotW * i + slotW / 2 - sz / 2, Y = y0 + 6 + (base - sz) / 2; ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, X, Y, sz, sz);
          ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.strokeRect(slotW * i + slotW / 2 - base / 2, y0 + 6, base, base);
          text(ctx, "mip " + L + "  " + Math.round(covs[L] * 100) + "%", slotW * i + slotW / 2, y0 + base + 18, c.mut, 10, "center"); } } });
      text(ctx, "top level coverage " + Math.round(ch.c0 * 100) + "%, threshold " + ref.toFixed(2), w - 8, 14, c.ink, 11, "right"); },
    extra(bar, refresh) { slider(bar, "Threshold", 0.2, 0.8, 0.05, ref, (v) => { ref = v; ch = chains(T, ref); refresh(); }); } };
  return run(el, d, animated);
};
