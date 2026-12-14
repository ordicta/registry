import { run, C, text, slider, type Demo } from "./kit.ts";
// Dual Kawase blur on the CPU, using picom's two patterns. Down: centre x 4 plus four diagonal taps at half the
// offset, over 8, into an image half the size. Up: four axis taps at one offset plus four diagonal taps x 2 at half
// the offset, over 12, into an image twice the size. Taps use bilinear filtering with clamped edges. The pass count
// steps from 0 to 4 over time; the left half of the picture is the source and the right half the blurred result.
type Img = { w: number; h: number; d: Float32Array };
const mk = (w: number, h: number): Img => ({ w, h, d: new Float32Array(w * h * 3) });
const S = (im: Img, x: number, y: number, out: number[]) => { x -= 0.5; y -= 0.5; x = Math.max(0, Math.min(im.w - 1, x)); y = Math.max(0, Math.min(im.h - 1, y)); const x0 = Math.floor(x), y0 = Math.floor(y), x1 = Math.min(im.w - 1, x0 + 1), y1 = Math.min(im.h - 1, y0 + 1), fx = x - x0, fy = y - y0;
  for (let c = 0; c < 3; c++) { const a = im.d[(y0 * im.w + x0) * 3 + c], b = im.d[(y0 * im.w + x1) * 3 + c], e = im.d[(y1 * im.w + x0) * 3 + c], f = im.d[(y1 * im.w + x1) * 3 + c]; out[c] += ((a * (1 - fx) + b * fx) * (1 - fy) + (e * (1 - fx) + f * fx) * fy) * (out[3] ?? 1); } };
function down(src: Img, off: number): Img { const dst = mk(Math.max(1, src.w >> 1), Math.max(1, src.h >> 1)); const o = 0.5 * off; const acc = [0, 0, 0, 1];
  for (let y = 0; y < dst.h; y++) for (let x = 0; x < dst.w; x++) { const cx = (x + 0.5) * 2, cy = (y + 0.5) * 2; acc[0] = acc[1] = acc[2] = 0; acc[3] = 4; S(src, cx, cy, acc); acc[3] = 1; S(src, cx - o, cy - o, acc); S(src, cx + o, cy + o, acc); S(src, cx + o, cy - o, acc); S(src, cx - o, cy + o, acc); const i = (y * dst.w + x) * 3; dst.d[i] = acc[0] / 8; dst.d[i + 1] = acc[1] / 8; dst.d[i + 2] = acc[2] / 8; }
  return dst; }
function up(src: Img, w: number, h: number, off: number): Img { const dst = mk(w, h); const o = 0.5 * off; const acc = [0, 0, 0, 1];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const cx = (x + 0.5) / 2, cy = (y + 0.5) / 2; acc[0] = acc[1] = acc[2] = 0; acc[3] = 1; S(src, cx - off, cy, acc); S(src, cx + off, cy, acc); S(src, cx, cy - off, acc); S(src, cx, cy + off, acc); acc[3] = 2; S(src, cx - o, cy - o, acc); S(src, cx + o, cy - o, acc); S(src, cx - o, cy + o, acc); S(src, cx + o, cy + o, acc); const i = (y * w + x) * 3; dst.d[i] = acc[0] / 12; dst.d[i + 1] = acc[1] / 12; dst.d[i + 2] = acc[2] / 12; }
  return dst; }
export default (el: HTMLElement, animated: boolean) => {
  const W0 = 160, H0 = 96; let off = 2; const src = mk(W0, H0);
  const scene = (k: number) => { const t = k / 30; for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) { const i = (y * W0 + x) * 3; const stripe = ((x >> 3) + (y >> 3)) & 1; let r = stripe ? 0.18 : 0.08, g = stripe ? 0.2 : 0.1, b = stripe ? 0.28 : 0.14;
      const dots: [number, number, number[]][] = [[30 + 20 * Math.sin(t), 30, [1, 0.7, 0.3]], [120, 60 + 18 * Math.cos(t * 0.8), [0.4, 0.8, 1]], [80, 48, [1, 1, 1]]]; for (const [dx, dy, col] of dots) { const q = (x - dx) ** 2 + (y - dy) ** 2; if (q < 12) { r = col[0]; g = col[1]; b = col[2]; } }
      if (x > 50 && x < 110 && y > 70 && y < 74) { r = 0.9; g = 0.3; b = 0.5; } src.d[i] = r; src.d[i + 1] = g; src.d[i + 2] = b; } };
  const cv = document.createElement("canvas"); cv.width = W0; cv.height = H0; const g = cv.getContext("2d")!; const id = g.createImageData(W0, H0);
  const put = (im: Img, left: Img | null) => { for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) { const s = left && x < W0 / 2 ? left : im; const i = (y * W0 + x) * 3, o = (y * W0 + x) * 4; id.data[o] = Math.min(255, s.d[i] * 255); id.data[o + 1] = Math.min(255, s.d[i + 1] * 255); id.data[o + 2] = Math.min(255, s.d[i + 2] * 255); id.data[o + 3] = 255; } g.putImageData(id, 0, 0); };
  const tcv = document.createElement("canvas"); const tg = tcv.getContext("2d")!;
  const d: Demo = { frames: 450, fps: 30, aspect: 0.95, caption: "Dual Kawase blur run on a small picture: the image is halved with a 5-tap filter and grown back with an 8-tap filter, one more pass each way every few seconds", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); scene(k); const n = Math.floor(k / 90) % 5;
    const chain: Img[] = [src]; for (let i = 0; i < n; i++) chain.push(down(chain[chain.length - 1], off)); let cur = chain[chain.length - 1]; for (let i = n - 1; i >= 0; i--) cur = up(cur, chain[i].w, chain[i].h, off);
    put(cur, src); const pw = w - 20, ph = Math.round(pw * H0 / W0); ctx.imageSmoothingEnabled = true; ctx.drawImage(cv, 10, 22, pw, ph); ctx.fillStyle = c.a2; ctx.fillRect(10 + pw / 2 - 1, 22, 2, ph);
    text(ctx, "source", 12, 16, c.mut, 11); text(ctx, n + (n === 1 ? " pass" : " passes") + " down and up", w - 12, 16, c.mut, 11, "right");
    let x = 10; const ty = 22 + ph + 22, th = Math.min(60, h - ty - 40);
    chain.forEach((im, i) => { const s = th * (im.h / H0) / 1; const tw = s * (im.w / im.h); tcv.width = im.w; tcv.height = im.h; const tid = tg.createImageData(im.w, im.h); for (let j = 0; j < im.w * im.h; j++) { tid.data[j * 4] = Math.min(255, im.d[j * 3] * 255); tid.data[j * 4 + 1] = Math.min(255, im.d[j * 3 + 1] * 255); tid.data[j * 4 + 2] = Math.min(255, im.d[j * 3 + 2] * 255); tid.data[j * 4 + 3] = 255; } tg.putImageData(tid, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(tcv, x, ty + th - s, tw, s); ctx.strokeStyle = c.line; ctx.strokeRect(x, ty + th - s, tw, s); text(ctx, im.w + "x" + im.h, x, ty + th + 14, c.mut, 10); x += Math.max(tw, 44) + 8; });
    text(ctx, "levels made on the way down", 10, ty - 6, c.ink, 11);
    let rd = 0; for (let i = 1; i <= n; i++) rd += chain[i].w * chain[i].h * 5 + chain[i - 1].w * chain[i - 1].h * 8; const reads = rd / (W0 * H0); text(ctx, n ? reads.toFixed(1) + " texel reads per output pixel" : "no blur yet", 10, h - 8, c.mut, 11); },
    extra(bar, refresh) { slider(bar, "offset", 1, 4, 0.5, off, (v) => { off = v; refresh(); }); } };
  return run(el, d, animated);
};
