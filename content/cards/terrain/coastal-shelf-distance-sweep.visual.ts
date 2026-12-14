import { define, backdrop, tag, pal } from "../../../packages/visuals/src/kit.ts";
// Tile elevation data often stores open water as exactly 0 m. The shelf rebuild measures each water cell's distance from land with two
// chamfer sweeps, then turns that into a depth: depth = max(0.25, (distance - cell/2) * 0.046) with the distance capped at 1200 m,
// and the result max(min(h, -46), -depth), so water stored as zero bottoms out at -46 m. This is a port of those rules run on this card's own invented island (a 6 km
// window, 190 x 190 cells). Left to right: the data as supplied, the shore distance, the depth after the sweeps. Below: one row.
const N = 190, SPAN = 6000, CELL = SPAN / (N - 1), DIAG = CELL * Math.SQRT2, OFFSHORE = 1200, BED = -46;
const hash = (x: number, y: number) => { let h = (x * 374761393 + y * 668265263 + 6) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const vnoise = (x: number, y: number) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const s = (t: number) => t * t * (3 - 2 * t); const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * s(xf) + (c - a) * s(yf) + (a - b - c + d) * s(xf) * s(yf); };
interface R { before: Float32Array; dist: Float32Array; after: Float32Array; waterCells: number; maxDepth: number; shallowCells: number }
export default define<R>({ domain: "terrain", seed: 6, params: { cells: N, spanM: SPAN, offshoreCapM: OFFSHORE, slope: 0.046 }, illustrative: false, animated: false, seconds: 8, stillAt: 0.5,
  alt: "Three square maps of a small invented island side by side. The first shows the supplied data: land in greens and browns, all water a single flat blue because it is stored as zero. The second shows distance from the shore as a ramp from bright near land to dark offshore. The third shows the rebuilt sea floor: shallow turquoise at the coast deepening to dark blue about a kilometre out, with a small lake also given a shallow floor. Below, a cross-section through the middle of the island, with the supplied height as a flat line over water and the rebuilt floor as a smooth ramp.",
  setup() {
    const before = new Float32Array(N * N); let water = 0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / (N - 1) - 0.5, v = y / (N - 1) - 0.5; const r = Math.hypot(u * 1.15, v) / 0.36; const n = 0.55 * vnoise(x / 22, y / 22) + 0.3 * vnoise(x / 9, y / 9) + 0.15 * vnoise(x / 4, y / 4); let f = 1 - r + (n - 0.5) * 0.5; const lake = Math.hypot(u + 0.02, v - 0.03) / 0.045; if (lake < 1) f = -0.1; before[y * N + x] = f > 0.04 ? Math.round(6 + f * 520) : 0; if (before[y * N + x] <= 0) water++; }
    const dist = new Float32Array(N * N), after = Float32Array.from(before);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; if (after[i] > 0) { dist[i] = 0; continue; } let d = x ? Math.min(OFFSHORE, dist[i - 1] + CELL) : OFFSHORE; if (y) { d = Math.min(d, dist[i - N] + CELL); if (x) d = Math.min(d, dist[i - N - 1] + DIAG); if (x + 1 < N) d = Math.min(d, dist[i - N + 1] + DIAG); } dist[i] = d; }
    let maxDepth = 0, shallow = 0;
    for (let y = N - 1; y >= 0; y--) for (let x = N - 1; x >= 0; x--) { const i = y * N + x; if (after[i] > 0) continue; let d = dist[i]; if (x + 1 < N) d = Math.min(d, dist[i + 1] + CELL); if (y + 1 < N) { d = Math.min(d, dist[i + N] + CELL); if (x) d = Math.min(d, dist[i + N - 1] + DIAG); if (x + 1 < N) d = Math.min(d, dist[i + N + 1] + DIAG); } dist[i] = d; const depth = Math.max(0.25, (d - CELL * 0.5) * 0.046); after[i] = Math.max(Math.min(after[i], BED), -depth); if (-after[i] > maxDepth) maxDepth = -after[i]; if (-after[i] < 10) shallow++; }
    return { before, dist, after, waterCells: water, maxDepth, shallowCells: shallow };
  },
  draw(g, S) {
    backdrop(g, "terrain", false); const { ctx } = g; const PS = 190, PY = 38, XS = [16, 225, 434];
    const land = (h: number): [number, number, number] => { const t = Math.min(1, h / 450); return t < 0.5 ? [Math.round(80 + 220 * t), Math.round(140 + 60 * t), Math.round(70 + 80 * t)] : [Math.round(190 + 90 * (t - 0.5)), Math.round(170 + 130 * (t - 0.5)), Math.round(110 + 250 * (t - 0.5))]; };
    const make = (f: (i: number) => [number, number, number]) => { const c = document.createElement("canvas"); c.width = N; c.height = N; const cx = c.getContext("2d")!; const im = cx.createImageData(N, N); for (let i = 0; i < N * N; i++) { const [r, gg, b] = f(i); im.data[i * 4] = r; im.data[i * 4 + 1] = gg; im.data[i * 4 + 2] = b; im.data[i * 4 + 3] = 255; } cx.putImageData(im, 0, 0); return c; };
    const maps = [
      make(i => (S.before[i] > 0 ? land(S.before[i]) : [58, 96, 150])),
      make(i => { if (S.before[i] > 0) return land(S.before[i]); const t = Math.min(1, S.dist[i] / OFFSHORE); return [Math.round(255 - 215 * t), Math.round(220 - 170 * t), Math.round(120 - 40 * t)]; }),
      make(i => { if (S.before[i] > 0) return land(S.before[i]); const t = Math.min(1, -S.after[i] / 50); return [Math.round(120 - 95 * t), Math.round(220 - 140 * t), Math.round(220 - 70 * t)]; }),
    ];
    ctx.imageSmoothingEnabled = true; maps.forEach((m, k) => { ctx.drawImage(m, XS[k], PY, PS, PS); ctx.strokeStyle = "#ffffff30"; ctx.strokeRect(XS[k] + 0.5, PY + 0.5, PS - 1, PS - 1); });
    ["supplied: water = 0", "shore distance, 0 to 1200 m", "rebuilt depth, 0 to 50 m"].forEach((t, k) => tag(g, t, XS[k], PY - 14, { size: 9.5, maxW: 200 }));
    const row = Math.floor(N / 2); ctx.strokeStyle = "#ffd36b"; ctx.setLineDash([4, 3]); ctx.lineWidth = 1; for (const x of XS) { const yy = PY + (row / (N - 1)) * PS; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + PS, yy); ctx.stroke(); } ctx.setLineDash([]);
    const CX = 16, CY = 258, CW = 608, CH = 82, H0 = 300, D0 = 60; const yv = (h: number) => CY + ((H0 - Math.max(-D0, Math.min(H0, h))) / (H0 + D0)) * CH; const xv = (x: number) => CX + (x / (N - 1)) * CW;
    ctx.fillStyle = "#ffffff0a"; ctx.fillRect(CX, CY, CW, CH);
    ctx.beginPath(); ctx.moveTo(CX, yv(-D0)); for (let x = 0; x < N; x++) ctx.lineTo(xv(x), yv(S.after[row * N + x])); ctx.lineTo(CX + CW, yv(-D0)); ctx.closePath(); ctx.fillStyle = "#3d8fb866"; ctx.fill();
    ctx.beginPath(); for (let x = 0; x < N; x++) { const h = S.before[row * N + x]; if (x === 0) ctx.moveTo(xv(x), yv(h)); else ctx.lineTo(xv(x), yv(h)); } ctx.strokeStyle = "#ffffffaa"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath(); for (let x = 0; x < N; x++) { const h = S.after[row * N + x]; if (x === 0) ctx.moveTo(xv(x), yv(h)); else ctx.lineTo(xv(x), yv(h)); } ctx.strokeStyle = "#7fe0ff"; ctx.lineWidth = 2; ctx.stroke();
    tag(g, "dashed row; white = supplied, blue = rebuilt; land clipped at 300 m", CX, CY - 10, { size: 9, maxW: 420 });
    tag(g, "deepest " + S.maxDepth.toFixed(0) + " m, " + (100 * S.shallowCells / S.waterCells).toFixed(0) + "% of water cells under 10 m", CX + CW, CY - 10, { size: 9, align: "right", maxW: 300, color: "#7fe0ff" });
  } });
