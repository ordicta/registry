import { define, backdrop, tag, pal, dot, glowLine, rrect, pixels, noise2, fbm, clamp, mix, rng } from "../../../packages/visuals/src/kit.ts";
// World map, run for real on a 192 x 108 grid (a grid stand-in for the mesh the cited code uses). Height is fbm noise
// with an island falloff; a height histogram picks the sea level that leaves 45% land. Cells are sorted along the wind
// (from the west, tilted 15 degrees) and visited upwind first: humidity is the mean of upwind neighbours, reset to
// full over sea, and air climbing a slope rains out in proportion to the climb. Rivers follow steepest descent from
// high to low, accumulating rainfall. Biomes come from height and moisture. The loop steps through the layers.
const GW = 192, GH = 108;
export default define<{ h: Float32Array; rain: Float32Array; flow: Float32Array; sea: number }>({ domain: "terrain", seed: 31, params: { grid: GW + " x " + GH, land: 0.45, wind: "west, 15 deg", rivers: "steepest descent" }, illustrative: false, animated: true, seconds: 12, stillAt: 0.97,
  alt: "A generated island continent seen from above. First a grey height map, light for high ground. Then a rainfall layer in blues shows wet western slopes and a dry rain shadow east of each mountain range, with an arrow marking the west wind. Then rivers in bright blue branch down from the mountains to the coast, and finally the map fills with biome colours: beaches, green lowlands, dry tan plains in the rain shadows, dark forests on the wet slopes and white peaks.",
  setup() { const n = fbm(noise2(31), 6); const h = new Float32Array(GW * GH); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const u = x / GW - 0.5, v = (y / GH - 0.5) * 0.62; const d = Math.sqrt(u * u + v * v) * 2; h[y * GW + x] = n(x / 48, y / 48) * 0.5 + 0.5 - d * 0.55 + 0.15 * Math.max(0, 1 - Math.abs(u * 6 + 0.6 - v * 3) ) ; }
    const sorted = Array.from(h).sort((a, b) => a - b); const sea = sorted[Math.floor(sorted.length * 0.55)];
    const wa = 15 * Math.PI / 180, wx = Math.cos(wa), wy = Math.sin(wa); const ord = Array.from(h.keys()).sort((a, b) => ((a % GW) * wx + ((a / GW) | 0) * wy) - ((b % GW) * wx + ((b / GW) | 0) * wy));
    const hum = new Float32Array(GW * GH), rain = new Float32Array(GW * GH), pos = (i: number) => (i % GW) * wx + ((i / GW) | 0) * wy;
    for (const i of ord) { const x = i % GW, y = (i / GW) | 0; let s = 0, c = 0, hs = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if ((!dx && !dy) || X < 0 || Y < 0 || X >= GW || Y >= GH) continue; const j = Y * GW + X; if (pos(j) < pos(i)) { s += hum[j]; hs += Math.max(sea, h[j]); c++; } }
      if (h[i] < sea) { hum[i] = 1; continue; } let m = c ? s / c : 1; const climb = Math.max(0, h[i] - (c ? hs / c : h[i])); const r = Math.min(m, m * (0.012 + climb * 9)); rain[i] = r; hum[i] = m - r; }
    const flow = new Float32Array(GW * GH); const byH = Array.from(h.keys()).sort((a, b) => h[b] - h[a]); for (const i of byH) { if (h[i] < sea) continue; flow[i] += rain[i]; const x = i % GW, y = (i / GW) | 0; let best = -1, bh = h[i]; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= GW || Y >= GH) continue; const j = Y * GW + X; if (h[j] < bh) { bh = h[j]; best = j; } } if (best >= 0) flow[best] += flow[i]; }
    return { h, rain, flow, sea }; },
  draw(g, S) { const { ctx } = g; const st = Math.min(3, Math.floor(g.t * 4.3)); const { h, rain, flow, sea } = S; let rmax = 0; for (let i = 0; i < rain.length; i++) rmax = Math.max(rmax, rain[i]);
    pixels(g, 0, 0, 640, 360, (u, v, o) => { const x = Math.min(GW - 1, (u * GW) | 0), y = Math.min(GH - 1, (v * GH) | 0), i = y * GW + x; const e = h[i]; const wet = rain[i] / rmax;
      if (e < sea) { const d = clamp((sea - e) * 3); o[0] = 0.05 + 0.08 * (1 - d); o[1] = 0.16 + 0.2 * (1 - d); o[2] = 0.32 + 0.25 * (1 - d); return; }
      const t = clamp((e - sea) / (1 - sea) * 1.6);
      if (st === 0) { o[0] = o[1] = o[2] = 0.25 + t * 0.7; }
      else if (st === 1) { const w = Math.sqrt(wet); o[0] = 0.85 - w * 0.75; o[1] = 0.8 - w * 0.4; o[2] = 0.6 + w * 0.35; }
      else { const w = Math.sqrt(wet); let c: number[]; if (t > 0.72) c = [0.93, 0.95, 0.98]; else if (t > 0.5) c = [0.5, 0.48, 0.45]; else if (t < 0.04) c = [0.86, 0.8, 0.6]; else if (w > 0.45) c = [0.13, 0.38, 0.2]; else if (w > 0.22) c = [0.36, 0.6, 0.3]; else c = [0.78, 0.7, 0.45]; const sh = 0.8 + 0.25 * clamp((h[i] - h[Math.max(0, i - GW - 1)]) * 12 + 0.5); if (st === 2) { const gr = 0.3 + t * 0.6; c = [gr, gr, gr]; } o[0] = c[0] * sh; o[1] = c[1] * sh; o[2] = c[2] * sh; }
      if (st >= 2 && flow[i] > 0.9 && e >= sea) { o[0] = 0.25; o[1] = 0.6; o[2] = 1; } });
    if (st === 1) { glowLine(ctx, [[40, 60], [120, 81]], "#ffffff", 3, 8); dot(ctx, 120, 81, 4, "#ffffff"); }
    const L = ["height, sea level set so 45% is land", "rainfall: wind from the west, rain shadows to the east", "rivers: steepest descent, flow from rainfall", "biomes from height and moisture"]; tag(g, L[st], 16, 22, { maxW: 380 }); tag(g, "192 x 108 cells, seed 31", 624, 22, { align: "right", size: 10, maxW: 200 }); } });
