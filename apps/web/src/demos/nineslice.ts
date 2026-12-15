import { run, C, text, btn, type Demo } from "./kit.ts";
// Nine-slice scaling with the cut lines Phaser's NineSlice uses (src/gameobjects/nineslice/NineSlice.js, MIT): texture cuts
// at left / frame width and 1 - right / frame width (likewise for v); position cuts at left and width - right (likewise for
// y). Tile mode repeats the middle floor(middle / source middle) times (at least 1), stretching each copy to fill. A 48 x 48
// frame with 16-pixel borders is painted procedurally, then drawn with plain scaling (top) and as nine slices (bottom) while
// the target size animates.
const SRC = 48, B = 16;
function paint() { const cv = document.createElement("canvas"); cv.width = SRC; cv.height = SRC; const g = cv.getContext("2d")!; g.imageSmoothingEnabled = false;
  g.fillStyle = "#1c2433"; g.fillRect(0, 0, SRC, SRC); g.fillStyle = "#e0a84a"; g.fillRect(2, 2, SRC - 4, SRC - 4); g.fillStyle = "#24304a"; g.fillRect(6, 6, SRC - 12, SRC - 12);
  g.fillStyle = "#3a4d74"; for (let y = 6; y < SRC - 6; y += 4) for (let x = 6 + ((y / 4) % 2) * 2; x < SRC - 6; x += 4) g.fillRect(x, y, 1, 1);
  g.fillStyle = "#fff1c9"; for (const [x, y] of [[4, 4], [SRC - 8, 4], [4, SRC - 8], [SRC - 8, SRC - 8]]) { g.fillRect(x, y, 4, 4); } g.fillStyle = "#8a5a1a"; for (const [x, y] of [[5, 5], [SRC - 7, 5], [5, SRC - 7], [SRC - 7, SRC - 7]]) g.fillRect(x, y, 2, 2);
  g.fillStyle = "#e0a84a"; for (let x = 12; x < SRC - 12; x += 6) { g.fillRect(x, 0, 2, 2); g.fillRect(x, SRC - 2, 2, 2); g.fillRect(0, x, 2, 2); g.fillRect(SRC - 2, x, 2, 2); }
  return cv; }
export function cuts(W: number, H: number, tile: boolean) { const rx = tile ? Math.max(1, Math.floor((W - 2 * B) / (SRC - 2 * B))) : 1, ry = tile ? Math.max(1, Math.floor((H - 2 * B) / (SRC - 2 * B))) : 1; return { rx, ry }; }
export default (el: HTMLElement, animated: boolean) => {
  let img: HTMLCanvasElement | null = null, tile = false; const N = 240;
  const d: Demo = { frames: N, fps: 30, aspect: 0.95, caption: "Nine-slice scaling. A 48 by 48 pixel frame with 16 pixel borders is resized over time. Top: plain scaling, which stretches the corners and the border pattern. Bottom: nine-slice, where the four corners are drawn at their real size, the edges stretch in one direction and the centre fills the rest, so rivets and borders stay crisp. Dashed lines are the cut lines. Switch to tile mode to repeat the edges and centre instead of stretching them; the copies are stretched slightly so a whole number fits.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); if (!img) img = paint(); ctx.imageSmoothingEnabled = false;
      const u = 0.5 - 0.5 * Math.cos((k / N) * Math.PI * 2), v = 0.5 - 0.5 * Math.cos((k / N) * Math.PI * 4); const s = Math.max(1, Math.floor(Math.min(w / 260, 2)));
      const W = Math.round(48 + u * (w / s - 16 - 48)), H = Math.round(48 + v * ((h / 2 - 34) / s - 48)); const x0 = Math.round((w - W * s) / 2);
      const y1 = 26, y2 = Math.round(h / 2 + 18);
      text(ctx, "plain scaling " + W + " x " + H, 8, 14, c.mut, 11); ctx.drawImage(img, 0, 0, SRC, SRC, x0, y1, W * s, H * s);
      const { rx, ry } = cuts(W, H, tile); text(ctx, "nine-slice " + (tile ? "tiled " + rx + " x " + ry : "stretched") + ", corners 16 px", 8, y2 - 8, c.ink, 11);
      const xs = [0, B, W - B, W], ys = [0, B, H - B, H], us = [0, B, SRC - B, SRC];
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const nx = i === 1 ? rx : 1, ny = j === 1 ? ry : 1; const cw = (xs[i + 1] - xs[i]) / nx, ch = (ys[j + 1] - ys[j]) / ny;
        for (let b = 0; b < ny; b++) for (let a = 0; a < nx; a++) ctx.drawImage(img, us[i], us[j], us[i + 1] - us[i], us[j + 1] - us[j], x0 + (xs[i] + a * cw) * s, y2 + (ys[j] + b * ch) * s, cw * s + 0.5, ch * s + 0.5); }
      ctx.setLineDash([3, 3]); ctx.strokeStyle = c.a1; ctx.lineWidth = 1; ctx.beginPath(); for (const xx of [B, W - B]) { ctx.moveTo(x0 + xx * s, y2 - 4); ctx.lineTo(x0 + xx * s, y2 + H * s + 4); } for (const yy of [B, H - B]) { ctx.moveTo(x0 - 4, y2 + yy * s); ctx.lineTo(x0 + W * s + 4, y2 + yy * s); } ctx.stroke(); ctx.setLineDash([]); },
    extra(bar, refresh) { const b = btn(bar, "Tile mode: off", () => { tile = !tile; b.textContent = "Tile mode: " + (tile ? "on" : "off"); refresh(); }); } };
  return run(el, d, animated);
};
