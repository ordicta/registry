import { define, backdrop, tag, vignette, pal, pixels, type RGB } from "../../../packages/visuals/src/kit.ts";
// Reversed-Z depth, as in three.js Matrix4.makePerspective (reversedDepth), near 0.1 m and far 1000 m. Each tile is a
// close-up of a slightly angled wall with a poster 1 cm in front of it, at a different distance from the camera. Per
// pixel the view depths of wall and poster go through the standard (top row) or reversed (bottom row) depth mapping,
// are rounded to float32 with Math.fround, and the poster is drawn second with the depth test (Less, or Greater when
// reversed). Where the rounded values tie or cross, the wall shows through (z-fighting).
const n = 0.1, f = 1000, DIST = [5, 50, 150, 400, 900];
const stdZ = (d: number) => (f * (d - n)) / (d * (f - n)), revZ = (d: number) => (n * (f - d)) / (d * (f - n));
function shade(u: number, v: number, o: RGB, D: number, reversed: boolean) { const s = 0.03 * (u - 0.5) + 0.02 * (v - 0.5);
  const wall = D + 0.01 + s, poster = D + s; const zw = Math.fround(reversed ? revZ(wall) : stdZ(wall)), zp = Math.fround(reversed ? revZ(poster) : stdZ(poster)); const wins = reversed ? zp > zw : zp < zw;
  const inPoster = Math.abs(u - 0.5) < 0.38 && Math.abs(v - 0.5) < 0.38; if (inPoster && wins) { const ring = Math.hypot(u - 0.5, v - 0.5); const c: RGB = ring < 0.16 ? [1, 0.75, 0.25] : Math.floor((u + v) * 9) % 2 ? [0.95, 0.4, 0.55] : [0.98, 0.9, 0.75]; o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; return; }
  const b = Math.floor(v * 12) % 2 ? 0.05 : 0; o[0] = 0.18 + b; o[1] = 0.36 + b; o[2] = 0.62 + b; }
let lost: number[][] = [];
export default define<number[][]>({ domain: "rendering", seed: 21, params: { near: 0.1, far: 1000, poster_gap_m: 0.01, depth: "float32", distances: "5,50,150,400,900" }, illustrative: false, animated: false,
  alt: "Two rows of five square tiles. Each tile is a close-up of a blue wall with a pink and yellow poster 1 cm in front of it, at 5, 50, 150, 400 and 900 metres from the camera. In the top row, with a standard depth buffer rounded to float32, the poster is whole at 5 and 50 metres, then the blue wall breaks through it in diagonal bands at 150 metres and hides it completely at 400 and 900 metres. In the bottom row, with reversed Z, all five posters are whole.",
  setup: () => { lost = [false, true].map((rev) => DIST.map((D) => { let l = 0, t = 0; for (let j = 0; j < 40; j++) for (let i = 0; i < 40; i++) { const u = (i + 0.5) / 40, v = (j + 0.5) / 40; if (Math.abs(u - 0.5) >= 0.38 || Math.abs(v - 0.5) >= 0.38) continue; t++; const s = 0.03 * (u - 0.5) + 0.02 * (v - 0.5); const zw = Math.fround(rev ? revZ(D + 0.01 + s) : stdZ(D + 0.01 + s)), zp = Math.fround(rev ? revZ(D + s) : stdZ(D + s)); if (!(rev ? zp > zw : zp < zw)) l++; } return Math.round((100 * l) / t); })); return lost; },
  draw(g, L) { backdrop(g, "rendering", false); const p = pal("rendering"); const size = 104, gap = 18, x0 = (640 - (5 * size + 4 * gap)) / 2;
    [false, true].forEach((rev, r) => DIST.forEach((D, i) => { const x = x0 + i * (size + gap), y = 58 + r * 146; pixels(g, x, y, size, size, (u, v, o) => shade(u, v, o, D, rev), 1);
      tag(g, D + " m: " + L[r][i] + "% lost", x + size / 2, y + size + 12, { align: "center", size: 9, maxW: 120 }); }));
    tag(g, "standard 0..1", 14, 50, { size: 10, color: p.glow }); tag(g, "reversed Z", 14, 196, { size: 10, color: p.glow });
    vignette(g, 0.2); tag(g, "A poster 1 cm in front of a wall, depth rounded to float32 (near 0.1 m, far 1000 m)", 16, 22, { maxW: 610, color: p.glow }); } });
