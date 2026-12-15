import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Alpha-test coverage preserving mipmaps after NVIDIA Texture Tools (src/nvimage/FloatImage.cpp, MIT): the same leafy cut-out texture and
// the same scale search as the card's demo. Top row: ordinary box-filtered mip levels 2 to 6 under a 0.5 alpha test. Bottom row: the
// same levels with alpha scaled so the passing share matches the full-size texture.
function coverage(a: Float32Array, n: number, ref: number, scale = 1) { let c = 0; const q = 4; const s = (v: number) => Math.min(1, Math.max(0, v * scale));
  for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) { const a00 = s(a[y * n + x]), a10 = s(a[y * n + x + 1]), a01 = s(a[(y + 1) * n + x]), a11 = s(a[(y + 1) * n + x + 1]); let t = 0;
    for (let sy = 0; sy < q; sy++) { const fy = (sy + 0.5) / q; for (let sx = 0; sx < q; sx++) { const fx = (sx + 0.5) / q; if (a00 * (1 - fx) * (1 - fy) + a10 * fx * (1 - fy) + a01 * (1 - fx) * fy + a11 * fx * fy > ref) t++; } } c += t / (q * q); }
  return c / ((n - 1) * (n - 1)); }
function fitScale(a: Float32Array, n: number, want: number, ref: number) { let lo = 0, hi = 4, s = 1, best = 1, be = Infinity; for (let i = 0; i < 10; i++) { const cv = coverage(a, n, ref, s); const e = Math.abs(cv - want); if (e < be) { be = e; best = s; } if (cv < want) lo = s; else if (cv > want) hi = s; else break; s = (lo + hi) / 2; } return best; }
function down(a: Float32Array, n: number) { const m = n >> 1, o = new Float32Array(m * m); for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) o[y * m + x] = (a[2 * y * n + 2 * x] + a[2 * y * n + 2 * x + 1] + a[(2 * y + 1) * n + 2 * x] + a[(2 * y + 1) * n + 2 * x + 1]) / 4; return o; }
function leaves(n: number, rand: () => number) { const a = new Float32Array(n * n); const L: number[][] = []; for (let i = 0; i < 22; i++) L.push([0.12 + rand() * 0.76, 0.1 + rand() * 0.8, rand() * Math.PI, 0.05 + rand() * 0.05]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = (x + 0.5) / n, v = (y + 0.5) / n; let al = 0; for (const [cx, cy, an, sz] of L) { const dx = u - cx, dy = v - cy; const px = dx * Math.cos(an) + dy * Math.sin(an), py = -dx * Math.sin(an) + dy * Math.cos(an); const e = (px * px) / (sz * sz) + (py * py) / (sz * sz * 0.12); if (e < 1) al = 1; else if (e < 1.25) al = Math.max(al, (1.25 - e) * 4); }
    if (Math.abs(u - 0.5) < 0.006 && v > 0.08) al = 1; a[y * n + x] = al; } return a; }
type St = { plain: Float32Array[]; kept: Float32Array[]; cp: number[]; ck: number[]; c0: number };
export default define<St>({ domain: "rendering", seed: 7, params: { size: 128, threshold: 0.5, search_steps: 10, scale_range: "0 to 4" }, illustrative: true, animated: false,
  alt: "Two rows of five green leafy cut-outs on a dark background, each drawn at the size of its mip level and enlarged with square pixels. Top row, ordinary mipmaps: the leaves get thinner from left to right, the middle copy keeps only a few blocks and the last two are empty, with coverage falling from 14 percent to 0. Bottom row, coverage kept: the same levels stay filled with blocky leaves, labelled 15 percent, and 13 percent for the 2-pixel level.",
  setup: (rand) => { const T = 128, ref = 0.5; const top = leaves(T, rand); const c0 = coverage(top, T, ref); const plain = [top], kept = [top]; let m = T;
    while (m > 2) { const p = down(plain[plain.length - 1], m), k = down(kept[kept.length - 1], m); m >>= 1; const s = fitScale(k, m, c0, ref); for (let i = 0; i < k.length; i++) k[i] = Math.min(1, k[i] * s); plain.push(p); kept.push(k); }
    return { plain, kept, c0, cp: plain.map((a, i) => coverage(a, T >> i, ref)), ck: kept.map((a, i) => coverage(a, T >> i, ref)) }; },
  draw(g, s) { backdrop(g, "rendering", false); const p = pal("rendering"); const { ctx } = g; const levels = [2, 3, 4, 5, 6];
    [s.plain, s.kept].forEach((chain, ri) => { const y0 = 66 + ri * 150, box = 92;
      levels.forEach((L, i) => { const n = 128 >> L, a = chain[L]; const id = new ImageData(n, n); for (let j = 0; j < n * n; j++) if (a[j] > 0.5) { id.data[j * 4] = 80; id.data[j * 4 + 1] = 190; id.data[j * 4 + 2] = 90; id.data[j * 4 + 3] = 255; }
        const cv = new OffscreenCanvas(n, n); cv.getContext("2d")!.putImageData(id, 0, 0); const x0 = 46 + i * 120; ctx.fillStyle = "rgba(255,255,255,0.04)"; ctx.fillRect(x0, y0, box, box); ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, x0, y0, box, box);
        tag(g, "mip " + L + " (" + n + " px) " + Math.round((ri ? s.ck : s.cp)[L] * 100) + "%", x0 + box / 2, y0 + box + 14, { align: "center", size: 9 }); });
      tag(g, ri ? "coverage kept (alpha scaled per level)" : "ordinary mipmaps (box filter)", 46, y0 - 13, { size: 10, color: ri ? p.glow : undefined }); });
    vignette(g, 0.1); tag(g, "Alpha-tested cut-outs: top level coverage " + Math.round(s.c0 * 100) + "%", 16, 26, { maxW: 610, color: p.glow }); } });
