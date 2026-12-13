import { run, C, text, type Demo } from "./kit.ts";
// 2D greedy merge of one slice's face bits into rectangles. Tap cells to toggle. Frames reveal quads one at a time.
export default (el: HTMLElement, animated: boolean) => {
  const W = 12, H = 8; const g: number[][] = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => ((x > 1 && x < 7 && y < 5) || (x > 7 && y > 2) || (y === 7 && x < 5)) ? 1 : 0));
  let quads: number[][] = []; const mesh = () => { const used = g.map((r) => r.map(() => 0)); quads = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!g[y][x] || used[y][x]) continue; let w = 1; while (x + w < W && g[y][x + w] && !used[y][x + w]) w++; let h = 1; outer: while (y + h < H) { for (let i = 0; i < w; i++) if (!g[y + h][x + i] || used[y + h][x + i]) break outer; h++; } for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) used[y + j][x + i] = 1; quads.push([x, y, w, h]); } };
  mesh();
  const d: Demo = { frames: 30, fps: 3, aspect: 0.62, caption: "Greedy meshing merges faces into quads; tap cells to edit", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const s = Math.min((w - 10) / W, (h - 30) / H), x0 = (w - s * W) / 2; const cols = [c.a1, c.a2, c.a3];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { ctx.fillStyle = g[y][x] ? c.line : c.bg; ctx.fillRect(x0 + x * s + 1, y * s + 1, s - 2, s - 2); ctx.strokeStyle = c.line; ctx.strokeRect(x0 + x * s + .5, y * s + .5, s - 1, s - 1); }
    const n = Math.min(quads.length, k); quads.slice(0, n).forEach(([x, y, qw, qh], i) => { ctx.fillStyle = cols[i % 3]; ctx.globalAlpha = .45; ctx.fillRect(x0 + x * s + 3, y * s + 3, qw * s - 6, qh * s - 6); ctx.globalAlpha = 1; ctx.strokeStyle = cols[i % 3]; ctx.lineWidth = 2; ctx.strokeRect(x0 + x * s + 3, y * s + 3, qw * s - 6, qh * s - 6); ctx.lineWidth = 1; });
    const faces = g.flat().reduce((a: number, b: number) => a + b, 0); text(ctx, n + " of " + quads.length + " quads for " + faces + " faces", 10, h - 8, c.ink, 13); },
    pointer(px, py, kind) { if (kind !== "down") return false; const cv = el.querySelector("canvas")!; const w = cv.clientWidth, h = cv.clientHeight; const s = Math.min((w - 10) / W, (h - 30) / H), x0 = (w - s * W) / 2; const x = Math.floor((px - x0) / s), y = Math.floor(py / s); if (x < 0 || y < 0 || x >= W || y >= H) return false; g[y][x] ^= 1; mesh(); return true; } };
  return run(el, d, animated);
};