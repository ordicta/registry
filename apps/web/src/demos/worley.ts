import { run, C, text, slider, type Demo } from "./kit.ts";
// Worley noise: one jittered feature point per grid cell, 3x3 neighbour search, F1 and F2. Left: F1; right: F2 - F1 (borders). The points drift over time; drag the jitter slider toward 0 to see a regular grid.
export default (el: HTMLElement, animated: boolean) => {
  let jitter = 1, cell = 26; const h2 = (x: number, y: number) => { let n = (x * 374761393 + y * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const pt = (i: number, j: number, t: number) => { const a = h2(i, j) * 6.283 + t, r = 0.35 * jitter; return [i + 0.5 + Math.cos(a) * r * (0.5 + h2(j, i)), j + 0.5 + Math.sin(a * 1.3) * r]; };
  const off = document.createElement("canvas");
  const d: Demo = { frames: 300, fps: 30, aspect: 0.55, caption: "Every pixel finds its nearest and second nearest scattered point; left shows the nearest distance, right the gap between the two", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const t = (k / 300) * 6.283, S = 3, half = Math.floor(w / 2) - 6, H = h - 26, cw = Math.ceil(half / S), ch = Math.ceil(H / S);
    const id = ctx.createImageData(cw * 2, ch); const sc = cell / S;
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const px = x / sc, py = y / sc, ci = Math.floor(px), cj = Math.floor(py); let f1 = 9, f2 = 9;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const [qx, qy] = pt(ci + di, cj + dj, t); const dd = Math.hypot(qx - px, qy - py); if (dd < f1) { f2 = f1; f1 = dd; } else if (dd < f2) f2 = dd; }
      const a = Math.min(1, f1), b = Math.min(1, (f2 - f1) * 2.5); let o = (y * cw * 2 + x) * 4; id.data[o] = 30 + 60 * a; id.data[o + 1] = 60 + 150 * a; id.data[o + 2] = 90 + 160 * a; id.data[o + 3] = 255;
      o = (y * cw * 2 + cw + x) * 4; id.data[o] = 255 * (1 - b); id.data[o + 1] = 180 * (1 - b); id.data[o + 2] = 84 * (1 - b) + 20; id.data[o + 3] = 255; }
    off.width = cw * 2; off.height = ch; off.getContext("2d")!.putImageData(id, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, 0, cw, ch, 4, 0, half, H); ctx.drawImage(off, cw, 0, cw, ch, w - half - 4, 0, half, H);
    text(ctx, "F1 (nearest point)", 10, H + 18, c.mut, 12); text(ctx, "F2 - F1 (cell borders)", w - half, H + 18, c.mut, 12); },
    extra(bar, refresh) { slider(bar, "jitter", 0, 1, 0.1, jitter, (v) => { jitter = v; refresh(); }); slider(bar, "cell px", 14, 48, 2, cell, (v) => { cell = v; refresh(); }); } };
  return run(el, d, animated);
};
