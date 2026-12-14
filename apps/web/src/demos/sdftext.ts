import { run, C, text, btn, type Demo } from "./kit.ts";
// Signed distance field text, built the way mapbox tiny-sdf does it. A glyph is drawn once into a small canvas at
// 24 px (buffer 3). Each pixel's coverage seeds two grids: one for the distance to the inside of the shape, one to
// the outside (part-covered pixels start at (0.5 - a)^2). A two-pass exact squared distance transform (Felzenszwalb
// and Huttenlocher, columns then rows) fills both, the signed distance is sqrt(outside) - sqrt(inside), and each pixel
// stores 255 - 255 x (d / 8 + 0.25), so the edge sits at 191. Top: the plain coverage bitmap, scaled up with smooth
// filtering. Bottom: the same tiny distance image scaled up and cut at 191, with the soft band one screen pixel wide,
// so the edge stays sharp at any zoom. "Outline" also fills the band between 191 and 128 (0 to 2 pixels outside).
const INF = 1e20;
export function edt1d(grid: Float64Array, off: number, stride: number, len: number, f: Float64Array, v: Uint16Array, z: Float64Array) {
  v[0] = 0; z[0] = -INF; z[1] = INF; f[0] = grid[off];
  for (let q = 1, k = 0, s = 0; q < len; q++) { f[q] = grid[off + q * stride]; const q2 = q * q; do { const r = v[k]; s = (f[q] - f[r] + q2 - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
  for (let q = 0, k = 0; q < len; q++) { while (z[k + 1] < q) k++; const r = v[k], qr = q - r; grid[off + q * stride] = f[r] + qr * qr; }
}
export function edt2d(grid: Float64Array, w: number, h: number) { const n = Math.max(w, h), f = new Float64Array(n), v = new Uint16Array(n), z = new Float64Array(n + 1); for (let x = 0; x < w; x++) edt1d(grid, x, w, h, f, v, z); for (let y = 0; y < h; y++) edt1d(grid, y * w, 1, w, f, v, z); }
export function sdfFromAlpha(alpha: Float64Array, w: number, h: number, radius = 8, cutoff = 0.25) {
  const out = new Float64Array(w * h).fill(INF), inn = new Float64Array(w * h).fill(0);
  for (let i = 0; i < w * h; i++) { const a = alpha[i]; if (a === 0) continue; if (a === 1) { out[i] = 0; inn[i] = INF; } else { const d = 0.5 - a; out[i] = d > 0 ? d * d : 0; inn[i] = d < 0 ? d * d : 0; } }
  edt2d(out, w, h); edt2d(inn, w, h); const data = new Uint8ClampedArray(w * h); for (let i = 0; i < w * h; i++) { const d = Math.sqrt(out[i]) - Math.sqrt(inn[i]); data[i] = Math.round(255 - 255 * (d / radius + cutoff)); } return data;
}
export default (el: HTMLElement, animated: boolean) => {
  const FS = 24, BUF = 3, GL = "Rg"; let outline = false; let gw = 0, gh = 0; let alpha = new Float64Array(0), sdf = new Uint8ClampedArray(0);
  const build = () => { const m = document.createElement("canvas").getContext("2d")!; m.font = FS + "px ui-sans-serif, system-ui, sans-serif"; const tw = Math.ceil(m.measureText(GL).width); gw = tw + BUF * 2; gh = Math.ceil(FS * 1.2) + BUF * 2;
    const cv = document.createElement("canvas"); cv.width = gw; cv.height = gh; const g = cv.getContext("2d")!; g.font = FS + "px ui-sans-serif, system-ui, sans-serif"; g.textBaseline = "alphabetic"; g.fillStyle = "#000"; g.fillText(GL, BUF, BUF + FS * 0.95);
    const id = g.getImageData(0, 0, gw, gh).data; alpha = new Float64Array(gw * gh); for (let i = 0; i < gw * gh; i++) alpha[i] = id[i * 4 + 3] / 255; sdf = sdfFromAlpha(alpha, gw, gh); };
  build();
  const samp = (arr: ArrayLike<number>, x: number, y: number) => { x -= 0.5; y -= 0.5; const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0; const A = (xx: number, yy: number) => arr[Math.min(gh - 1, Math.max(0, yy)) * gw + Math.min(gw - 1, Math.max(0, xx))]; return (A(x0, y0) * (1 - fx) + A(x0 + 1, y0) * fx) * (1 - fy) + (A(x0, y0 + 1) * (1 - fx) + A(x0 + 1, y0 + 1) * fx) * fy; };
  let img: ImageData | null = null; const F = 360; const off = document.createElement("canvas"); const ox = off.getContext("2d")!;
  const d: Demo = { frames: F, fps: 30, aspect: 1.05, caption: "One tiny glyph image magnified: the plain bitmap goes blurry, the distance field version stays crisp at any size", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const zoom = 1.5 + 10.5 * (0.5 - 0.5 * Math.cos((k / F) * Math.PI * 2)); const pw = Math.floor(w - 24), ph = Math.floor((h - 70) / 2);
      if (!img || img.width !== pw || img.height !== ph * 2) { off.width = pw; off.height = ph * 2; img = ox.createImageData(pw, ph * 2); }
      const D = img.data; const ink = [232, 238, 244], acc = [255, 180, 84], bg = [18, 24, 32]; const cxg = gw / 2, cyg = gh * 0.55; const band = 255 / 8 / zoom; // about one screen pixel, in byte units
      for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) { const gx = cxg + (x - pw / 2) / zoom, gy = cyg + (y - ph / 2) / zoom;
        const a = samp(alpha, gx, gy); let i = (y * pw + x) * 4; for (let q = 0; q < 3; q++) D[i + q] = bg[q] + (ink[q] - bg[q]) * a; D[i + 3] = 255;
        const s = samp(sdf, gx, gy); const t = Math.min(1, Math.max(0, (s - (191 - band / 2)) / band)); const sm = t * t * (3 - 2 * t); let col = bg.slice();
        if (outline) { const t2 = Math.min(1, Math.max(0, (s - (128 - band / 2)) / band)); const o = t2 * t2 * (3 - 2 * t2); for (let q = 0; q < 3; q++) col[q] = bg[q] + (acc[q] - bg[q]) * o; }
        i = ((y + ph) * pw + x) * 4; for (let q = 0; q < 3; q++) D[i + q] = col[q] + (ink[q] - col[q]) * sm; D[i + 3] = 255; }
      ox.putImageData(img, 0, 0); ctx.drawImage(off, 0, 0, pw, ph, 12, 24, pw, ph); ctx.drawImage(off, 0, ph, pw, ph, 12, 46 + ph, pw, ph);
      text(ctx, "coverage bitmap " + gw + " x " + gh + ", magnified " + zoom.toFixed(1) + "x", 12, 16, c.ink, 11); text(ctx, "distance field, same size, cut at 191" + (outline ? " (orange: 0 to 2 px outside)" : ""), 12, 38 + ph, c.ink, 11);
      text(ctx, "both store one byte per pixel; only the meaning of the byte differs", 12, h - 12, c.mut, 10); },
    extra(bar, refresh) { const b = btn(bar, "Outline", () => { outline = !outline; b.textContent = outline ? "No outline" : "Outline"; refresh(); }); } };
  return run(el, d, animated);
};
