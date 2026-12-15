import { run, C, text, btn, rng, type Demo } from "./kit.ts";
// The schedule of AMD FidelityFX SPD (ffx-spd/ffx_spd.h, MIT): one workgroup per 64 x 64 tile builds levels 0 to 5 of its
// tile (32, 16, 8, 4, 2, 1 pixels) on its own; then thread 0 adds 1 to a global counter and every group except the one that
// read (groups - 1) exits; that last group reads the level-5 image and builds the remaining levels. Here a 256 x 192 source
// (12 tiles) is reduced for real with a 2 x 2 average; groups run at seeded random speeds, so finishing order changes. Each
// level's tile regions appear as their group writes them; levels 6 and 7 appear only after the last group starts.
const SW = 256, SH = 192, TX = 4, TY = 3, G = TX * TY;
function source() { const a = new Float32Array(SW * SH * 3); for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) { const i = (y * SW + x) * 3, r = Math.hypot(x - 90, y - 80);
  const s = 0.5 + 0.5 * Math.sin(x * 0.11) * Math.cos(y * 0.09), ring = r < 40 ? 1 : 0; a[i] = 0.15 + 0.7 * ring + 0.15 * s; a[i + 1] = 0.25 + 0.55 * s * (1 - ring) + 0.1 * ((x >> 4) & 1); a[i + 2] = 0.5 + 0.4 * Math.sin((x + y) * 0.03); } return a; }
export function pyramid(src: Float32Array) { const L: { w: number; h: number; d: Float32Array }[] = []; let w = SW, h = SH, cur = src;
  for (let m = 0; m < 8; m++) { const nw = Math.max(1, w >> 1), nh = Math.max(1, h >> 1), nd = new Float32Array(nw * nh * 3);
    for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) for (let ch = 0; ch < 3; ch++) { let s = 0, n = 0; for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const sx = 2 * x + dx, sy = 2 * y + dy; if (sx < w && sy < h) { s += cur[(sy * w + sx) * 3 + ch]; n++; } } nd[(y * nw + x) * 3 + ch] = s / n; }
    L.push({ w: nw, h: nh, d: nd }); w = nw; h = nh; cur = nd; }
  return L; }
export default (el: HTMLElement, animated: boolean) => {
  const src = source(), L = pyramid(src); let seed = 2, speed: number[] = [], order: number[] = [], cvs: HTMLCanvasElement[] | null = null; const N = 180;
  const plan = () => { const r = rng(seed); speed = Array.from({ length: G }, () => 0.6 + r() * 0.8); const fin = speed.map((s, i) => [6 / s, i]).sort((a, b) => a[0] - b[0]); order = new Array(G); fin.forEach(([, i], k) => (order[i] = k)); };
  plan();
  const at = (k: number) => { const t = (k / (N - 1)) * 13; const lv = speed.map((s) => Math.min(6, Math.floor(t * s))); const doneT = Math.max(...speed.map((s) => 6 / s)); const tail = t < doneT ? 0 : Math.min(2, Math.floor((t - doneT) * 1.5) + 1); return { lv, tail, done: lv.filter((x) => x >= 6).length }; };
  const d: Demo = { frames: N, fps: 24, aspect: 0.95, caption: "AMD's single-pass downsampler on a 256 by 192 image: 12 tiles of 64 by 64 pixels, one workgroup each. Every group shrinks its own tile through six levels (32, 16, 8, 4, 2 and 1 pixels) at its own pace, and you can see each level fill in tile by tile. When a group finishes it adds 1 to a shared counter and shows the value it read. The group that reads 11 knows it is last, and it alone builds the final levels (2 by 1 and 1 by 1) from the 4 by 3 image the groups left behind. New run picks different group speeds.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const S = at(k);
      const top = 22, sw = Math.min(w - 16, (h - top) * 0.62 * (SW / SH)), sc = sw / SW, sh = SH * sc, ox = 8;
      if (!cvs) cvs = L.map((lev) => { const cv = document.createElement("canvas"); cv.width = lev.w; cv.height = lev.h; const g = cv.getContext("2d")!; const im = g.createImageData(lev.w, lev.h); for (let i = 0; i < lev.w * lev.h; i++) { im.data[i * 4] = lev.d[i * 3] * 255; im.data[i * 4 + 1] = lev.d[i * 3 + 1] * 255; im.data[i * 4 + 2] = lev.d[i * 3 + 2] * 255; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); return cv; });
      ctx.imageSmoothingEnabled = false; ctx.drawImage(cvs[0], ox, top, sw, sh);
      for (let g = 0; g < G; g++) { const gx = g % TX, gy = Math.floor(g / TX), x = ox + gx * 64 * sc, y = top + gy * 64 * sc, ts = 64 * sc; const fin = S.lv[g] >= 6, last = fin && order[g] === G - 1;
        ctx.fillStyle = "rgba(0,0,0," + (fin ? 0.55 : 0.25) + ")"; ctx.fillRect(x, y, ts, ts * (S.lv[g] / 6)); ctx.strokeStyle = last ? c.a2 : c.line; ctx.lineWidth = last ? 2.5 : 1; ctx.strokeRect(x + 1, y + 1, ts - 2, ts - 2);
        text(ctx, fin ? "read " + order[g] : "level " + S.lv[g], x + ts / 2, y + ts / 2 + 4, last ? c.a2 : c.ink, 11, "center"); }
      // the chain: level m of tile g covers a (64 >> (m + 1))-pixel square of that level
      const y0 = top + sh + 14, Hc = Math.max(12, h - y0 - 18), gap = 6; let x = 8;
      const dims = L.map((lev, m) => { const dh = Hc * 0.72 ** m; return { dh, dw: (dh * lev.w) / lev.h }; });
      const fit = Math.min(1, (w - 16 - gap * 7) / dims.reduce((t, q) => t + q.dw, 0));
      for (let m = 0; m < 8; m++) { const lev = L[m], z = (dims[m].dh * fit) / lev.h, ww = lev.w * z, hh = lev.h * z;
        if (m <= 5) { const t = 64 >> (m + 1); for (let g = 0; g < G; g++) if (S.lv[g] > m) { const gx = (g % TX) * t, gy = Math.floor(g / TX) * t; ctx.drawImage(cvs[m], gx, gy, t, t, x + gx * z, y0 + gy * z, t * z, t * z); } }
        else if (S.tail > m - 6) ctx.drawImage(cvs[m], 0, 0, lev.w, lev.h, x, y0, ww, hh);
        ctx.strokeStyle = m >= 6 ? c.a2 : c.line; ctx.lineWidth = 1; ctx.strokeRect(x - 0.5, y0 - 0.5, ww + 1, hh + 1); text(ctx, String(m), x + ww / 2, y0 + hh + 12, m >= 6 ? c.a2 : c.mut, 10, "center"); x += ww + gap; }
      text(ctx, "counter " + S.done + " / " + G + (S.tail ? ", last group building levels 6 and 7" : ""), 8, 14, c.ink, 11); },
    extra(bar, refresh) { btn(bar, "New run", () => { seed++; plan(); refresh(); }); } };
  return run(el, d, animated);
};
