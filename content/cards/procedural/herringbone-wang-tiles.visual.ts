import { define, backdrop, tag, vignette, pal, rng, W, H } from "../../../packages/visuals/src/kit.ts";
// Corner-mode herringbone Wang tiling as in stb_herringbone_wang_tile.h: random corner colours by family
// ((col - row + 1) & 3), 3 x 2 repeat reduction, then the herringbone row walk (start offset from row & 3, a
// horizontal and a vertical tile every four squares), each slot taking a random tile from a complete set whose six
// corner labels match (count the matches, pick the m-th). Tile art comes from the labels: colour 0 is wall, colours
// 1 and 2 open a corridor or a water channel from the tile's room to that corner, so features join across tiles.
type T = { x: number; y: number; w: number; h: number; lab: number[]; v: number };
function gen(cols: number, rows: number, K: number, seed: number) { const R = rng(seed), ri = (n: number) => Math.floor(R() * n); const CW = cols + 8, CH = rows + 8;
  const c = Array.from({ length: CH }, () => Array.from({ length: CW }, () => ri(K))); const m = (x: number, y: number) => c[y][x] === c[y + 1][x + 1]; const ch = (o: number) => (o + 1 + ri(K - 1)) % K;
  for (let j = 0; j < CH - 3; j++) for (let i = 0; i < CW - 3; i++) { if (m(i, j) && m(i, j + 1) && m(i, j + 2) && m(i + 1, j) && m(i + 1, j + 1) && m(i + 1, j + 2)) c[j + 1][i + 1] = ch(c[j + 1][i + 1]); if (m(i, j) && m(i + 1, j) && m(i + 2, j) && m(i, j + 1) && m(i + 1, j + 1) && m(i + 2, j + 1)) c[j + 1][i + 2] = ch(c[j + 1][i + 2]); }
  const set: { lab: number[]; v: number }[] = []; for (let q = 0; q < K ** 6; q++) { const lab: number[] = []; let r = q; for (let e = 0; e < 6; e++) { lab.push(r % K); r = Math.floor(r / K); } set.push({ lab, v: 0 }, { lab, v: 1 }); }
  const pick = (want: number[]) => { const ok = (t: { lab: number[] }) => t.lab.every((v, e) => v === want[e]); let n = 0; for (const t of set) if (ok(t)) n++; const mm = ri(n); let s = 0; for (const t of set) if (ok(t) && s++ === mm) return t.v; return 0; };
  const out: T[] = []; for (let j = -1; j < rows; j++) { const ph = j & 3; for (let i = ph === 0 ? 0 : ph - 4; i < cols; i += 4) {
    if (i + 2 >= 0 && j >= 0) { const lab = [c[j + 2][i + 2], c[j + 2][i + 3], c[j + 2][i + 4], c[j + 3][i + 2], c[j + 3][i + 3], c[j + 3][i + 4]]; out.push({ x: i, y: j, w: 2, h: 1, lab, v: pick(lab) }); }
    if (i + 3 < cols && i + 3 >= 0) { const lab = [c[j + 2][i + 5], c[j + 3][i + 5], c[j + 4][i + 5], c[j + 2][i + 6], c[j + 3][i + 6], c[j + 4][i + 6]]; out.push({ x: i + 3, y: j, w: 1, h: 2, lab, v: pick(lab) }); } } }
  return out; }
export default define<null>({ domain: "procedural", seed: 11, params: { cols: 26, rows: 13, colours: 3 }, illustrative: true, animated: false,
  alt: "A wide map made of 2 by 1 tiles laid in a herringbone pattern, horizontal and vertical bricks interlocking, each tile with a faint outline. Sandy corridors and blue water channels run from small rooms at the tile centres to the tile corners, and because neighbouring tiles share corner colours, every line that reaches a tile edge carries on into the next tile, forming winding networks across the whole map.",
  setup: () => null,
  draw(g) { backdrop(g, "procedural", false); const { ctx } = g; const p = pal("procedural"); const cols = 26, rows = 13, s = Math.min((W - 24) / cols, (H - 56) / rows), ox = (W - s * cols) / 2, oy = 34;
    const tiles = gen(cols, rows, 3, 11); ctx.save(); ctx.beginPath(); ctx.rect(ox, oy, s * cols, s * rows); ctx.clip(); ctx.fillStyle = "#1b2a22"; ctx.fillRect(ox, oy, s * cols, s * rows);
    const feat = ["", "#d9c08a", "#5cb8ff"];
    for (const pass of [0, 1, 2]) for (const t of tiles) { const x = ox + t.x * s, y = oy + t.y * s, tw = t.w * s, th = t.h * s, cx = x + tw / 2, cy = y + th / 2; const cs: [number, number][] = t.w === 2 ? [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]] : [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]];
      if (pass === 0) { ctx.fillStyle = t.v ? "#22352a" : "#1f3127"; ctx.fillRect(x, y, tw, th); ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, tw - 1, th - 1); }
      else { const want = pass; ctx.lineCap = "round"; ctx.strokeStyle = feat[want]; ctx.lineWidth = s * (want === 1 ? 0.3 : 0.22); let any = false; cs.forEach(([a, b], i) => { if (t.lab[i] === want) { any = true; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x + a * s, y + b * s); ctx.stroke(); } });
        if (any && want === 1) { ctx.fillStyle = feat[1]; const r = s * 0.34; if (t.v) ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r); else { ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.283); ctx.fill(); } } } }
    ctx.restore(); vignette(g, 0.2);
    tag(g, "Herringbone Wang tiles: corridors and water join across every tile edge", 16, 16, { maxW: 600, color: p.glow });
    tag(g, tiles.length + " tiles, 3 colours per corner, chosen with no backtracking", W / 2, H - 12, { align: "center", size: 10, maxW: 420 }); } });
