import { run, C, text, slider, btn, rng, type Demo } from "./kit.ts";
// Herringbone Wang tiles in corner mode, following stb_herringbone_wang_tile.h (public domain): every corner of the
// square grid gets a random colour from its family ((col - row + 1) & 3), 3 x 2 repeats are broken up, then rows are
// walked with the start offset from row & 3, placing a horizontal 2 x 1 tile and the top of a vertical 1 x 2 tile
// every four squares. Each slot picks a random tile among those whose six corner colours match (count, then pick).
// The tile set here is complete (every colour combination, two variants each); a tile's art is drawn from its labels:
// colour 0 is solid wall, other colours open a corridor from the tile's room to that corner.
export type Tile = { x: number; y: number; w: number; h: number; lab: number[]; variant: number };
export function generate(cols: number, rows: number, K: number, seed: number) {
  const R = rng(seed), ri = (n: number) => Math.floor(R() * n); const CW = cols + 8, CH = rows + 8;
  const c: number[][] = Array.from({ length: CH }, () => new Array(CW).fill(0));
  for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) c[j][i] = ri(K);
  const match = (x: number, y: number) => c[y][x] === c[y + 1][x + 1];
  const change = (old: number) => (old + 1 + ri(K - 1)) % K;
  if (K > 1) for (let j = 0; j < CH - 3; j++) for (let i = 0; i < CW - 3; i++) {
    if (match(i, j) && match(i, j + 1) && match(i, j + 2) && match(i + 1, j) && match(i + 1, j + 1) && match(i + 1, j + 2)) c[j + 1][i + 1] = change(c[j + 1][i + 1]);
    if (match(i, j) && match(i + 1, j) && match(i + 2, j) && match(i, j + 1) && match(i + 1, j + 1) && match(i + 2, j + 1)) c[j + 1][i + 2] = change(c[j + 1][i + 2]); }
  // complete tile set: every combination of six labels in 2 variants; choose() counts the matches, then stops on match m
  const set: { lab: number[]; variant: number }[] = []; const total = K ** 6;
  for (let q = 0; q < total; q++) { const lab: number[] = []; let r = q; for (let e = 0; e < 6; e++) { lab.push(r % K); r = Math.floor(r / K); } set.push({ lab, variant: 0 }, { lab, variant: 1 }); }
  const fits = (t: { lab: number[] }, want: number[]) => t.lab.every((v, e) => want[e] < 0 || want[e] === v);
  const choose = (want: number[]) => { let n = 0; for (const t of set) if (fits(t, want)) n++; const m = ri(n); let seen = 0; for (const t of set) if (fits(t, want) && seen++ === m) return t.variant; return 0; };
  const tiles: Tile[] = [];
  for (let j = -1; j < rows; j++) { const ph = j & 3; for (let i = ph === 0 ? 0 : ph - 4; i < cols; i += 4) {
      if (i + 2 >= 0 && j >= 0) { const lab = [c[j + 2][i + 2], c[j + 2][i + 3], c[j + 2][i + 4], c[j + 3][i + 2], c[j + 3][i + 3], c[j + 3][i + 4]]; tiles.push({ x: i, y: j, w: 2, h: 1, lab, variant: choose(lab) }); }
      if (i + 3 < cols && i + 3 >= 0) { const lab = [c[j + 2][i + 5], c[j + 3][i + 5], c[j + 4][i + 5], c[j + 2][i + 6], c[j + 3][i + 6], c[j + 4][i + 6]]; tiles.push({ x: i + 3, y: j, w: 1, h: 2, lab, variant: choose(lab) }); } } }
  return { tiles, c };
}
// corner positions (in squares, relative to the tile) in label order a..f
export const corners = (t: Tile): [number, number][] => t.w === 2 ? [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]] : [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]];
export default (el: HTMLElement, animated: boolean) => {
  const F = 540; let K = 2, seed = 7; let gen = generate(16, 11, K, seed);
  const d: Demo = { frames: F, fps: 30, aspect: 0.8, caption: "A map filled with herringbone Wang tiles, one tile at a time in the library's row order. Corner colours are fixed first; each 2 x 1 slot then takes a random tile whose six corner colours match, so corridors line up across tiles without any backtracking. The highlighted tile is the one being placed, with its six corners marked", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const cols = 16, rows = 11; const s = Math.min((w - 16) / cols, (h - 44) / rows), ox = (w - s * cols) / 2, oy = 24;
      const n = Math.min(gen.tiles.length, Math.floor((k / (F * 0.85)) * gen.tiles.length) + 1); const pal = [c.line, c.a1, c.a2, c.a3];
      ctx.save(); ctx.beginPath(); ctx.rect(ox, oy, s * cols, s * rows); ctx.clip();
      ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(ox, oy, s * cols, s * rows);
      for (let q = 0; q < n; q++) { const t = gen.tiles[q], x = ox + t.x * s, y = oy + t.y * s, tw = t.w * s, th = t.h * s, cx = x + tw / 2, cy = y + th / 2;
        ctx.fillStyle = q === n - 1 ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.035)"; ctx.fillRect(x + 1, y + 1, tw - 2, th - 2); ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, tw - 1, th - 1);
        const open = corners(t).map((p, i) => [p, t.lab[i]] as const).filter(([, l]) => l > 0);
        ctx.lineCap = "round"; ctx.lineWidth = Math.max(2, s * 0.22); for (const [[px, py], l] of open) { ctx.strokeStyle = pal[l]; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x + px * s, y + py * s); ctx.stroke(); }
        if (open.length) { ctx.fillStyle = pal[open[0][1]]; const r = s * 0.28; if (t.variant) ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r); else { ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.283); ctx.fill(); } } }
      const cur = gen.tiles[n - 1]; if (cur) { const x = ox + cur.x * s, y = oy + cur.y * s; ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, cur.w * s - 2, cur.h * s - 2);
        corners(cur).forEach(([px, py], i) => { ctx.fillStyle = pal[cur.lab[i]] === c.line ? c.mut : pal[cur.lab[i]]; ctx.beginPath(); ctx.arc(x + px * s, y + py * s, 3.5, 0, 6.283); ctx.fill(); ctx.strokeStyle = c.bg; ctx.lineWidth = 1; ctx.stroke(); }); }
      ctx.restore();
      text(ctx, "tile " + n + " of " + gen.tiles.length + (cur ? "  (" + (cur.w === 2 ? "horizontal" : "vertical") + ", corners " + cur.lab.join(" ") + ")" : ""), 8, 15, c.ink, 11);
      text(ctx, "colour 0 = wall; others open a corridor to that corner", 8, h - 6, c.mut, 10);
    }, extra(bar, refresh) { slider(bar, "colours", 2, 4, 1, K, (v) => { K = v; gen = generate(16, 11, K, seed); refresh(); }); btn(bar, "New map", () => { seed++; gen = generate(16, 11, K, seed); refresh(); }); } };
  return run(el, d, animated);
};
