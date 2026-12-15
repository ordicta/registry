import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Half-float packing with meshoptimizer's meshopt_quantizeHalf / meshopt_dequantizeHalf (src/quantization.cpp, MIT). Left: every value on a
// log sweep from 1e-5 to 1e5 is converted and read back; the plot shows the relative error (sawtooth within each power of two), with the flush-to-zero
// and infinity regions shaded. Right: a smooth height field stored as half floats at three offsets from the origin, showing precision loss far away.
type S = { errs: [number, number][]; tiles: Float32Array[] };
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
const toHalf = (v: number) => { f32[0] = v; const ui = u32[0]; const s = (ui >>> 16) & 0x8000, em = ui & 0x7fffffff; let h = (em - (112 << 23) + (1 << 12)) >> 13; h = em < 113 << 23 ? 0 : h; h = em >= 143 << 23 ? 0x7c00 : h; h = em > 255 << 23 ? 0x7e00 : h; return s | h; };
const fromHalf = (h: number) => { const s = (h & 0x8000) << 16, em = h & 0x7fff; let r = (em + (112 << 10)) << 13; r = em < 1 << 10 ? 0 : r; r += em >= 31 << 10 ? 112 << 23 : 0; u32[0] = (s | r) >>> 0; return f32[0]; };
const T = 64, OFF = [0, 600, 3000];
export default define<S>({ domain: "engine", seed: 1, params: { sweep: "1e-5 to 1e5", offsets: OFF.join(",") }, illustrative: false, animated: false,
  alt: "Left, a plot with a log scale of values from 0.00001 to 100000 along the bottom and relative round-trip error up the side. The error forms a fine sawtooth that stays below about 0.05 percent across the middle, with a shaded band on the left where values flush to zero and another on the right where they become infinity. Right, three small shaded height maps of the same smooth bumps stored as half floats at offsets 0, 600 and 3000 from the origin: the first is smooth, the second shows faint terracing and the third is coarsely stepped.",
  setup: () => { const errs: [number, number][] = []; for (let i = 0; i <= 600; i++) { const lv = -5 + (10 * i) / 600, v = Math.pow(10, lv); const b = fromHalf(toHalf(v)); errs.push([lv, isFinite(b) && b !== 0 ? Math.abs(b - v) / v : -1]); }
    const tiles = OFF.map((o) => { const f = new Float32Array(T * T); for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) { const h = Math.sin(i * 0.15) * Math.cos(j * 0.12) * 1.5 + Math.sin((i + j) * 0.07) * 0.8; f[j * T + i] = fromHalf(toHalf(o + h)) - o; } return f; }); return { errs, tiles }; },
  draw(g, s) { backdrop(g, "engine", false); const p = pal("engine"); const { ctx } = g; const gx = 30, gy = 60, gw = 320, gh = 220;
    ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.strokeRect(gx, gy, gw, gh); const X = (lv: number) => gx + ((lv + 5) / 10) * gw; const Y = (e: number) => gy + gh - (e / 6e-4) * gh;
    ctx.fillStyle = "rgba(255,120,90,0.18)"; ctx.fillRect(gx, gy, X(Math.log10(6.1035e-5)) - gx, gh); ctx.fillRect(X(Math.log10(65520)), gy, gx + gw - X(Math.log10(65520)), gh);
    ctx.strokeStyle = p.glow; ctx.lineWidth = 1.2; ctx.beginPath(); let pen = false; for (const [lv, e] of s.errs) { if (e < 0) { pen = false; continue; } const x = X(lv), y = Y(e); if (!pen) { ctx.moveTo(x, y); pen = true; } else ctx.lineTo(x, y); } ctx.stroke();
    ctx.strokeStyle = "rgba(255,180,84,0.6)"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(gx, Y(5e-4)); ctx.lineTo(gx + gw, Y(5e-4)); ctx.stroke(); ctx.setLineDash([]);
    tag(g, "max ~5e-4", gx + gw - 4, Y(5e-4) - 10, { align: "right", size: 9 }); tag(g, "zero", gx + 14, gy + 14, { size: 9 }); tag(g, "inf", gx + gw - 26, gy + 14, { size: 9 });
    tag(g, "1e-5", gx, gy + gh + 14, { size: 9 }); tag(g, "1", gx + gw / 2, gy + gh + 14, { align: "center", size: 9 }); tag(g, "1e5", gx + gw, gy + gh + 14, { align: "right", size: 9 }); tag(g, "relative error of the round trip", gx + gw / 2, gy + gh + 32, { align: "center", size: 10 });
    s.tiles.forEach((f, ti) => { const cv = new OffscreenCanvas(T, T); const c2 = cv.getContext("2d")!; const im = c2.createImageData(T, T);
      for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) { const k = j * T + i; const dx = f[k] - f[j * T + Math.max(0, i - 1)], dy = f[k] - f[Math.max(0, j - 1) * T + i]; const sh = Math.max(0, Math.min(1, 0.55 + dx * 2.5 - dy * 2.5)); const hgt = (f[k] + 2.3) / 4.6; im.data[k * 4] = 40 + sh * 150 * hgt + 30; im.data[k * 4 + 1] = 60 + sh * 140; im.data[k * 4 + 2] = 90 + sh * 120; im.data[k * 4 + 3] = 255; }
      c2.putImageData(im, 0, 0); const x = 380, y = 50 + ti * 92, sz = 84; ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, x, y, sz, sz); ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.strokeRect(x, y, sz, sz);
      tag(g, "offset " + OFF[ti] + ": spacing " + (fromHalf(toHalf(OFF[ti] + 1) + 1) - fromHalf(toHalf(OFF[ti] + 1))).toPrecision(2), x + sz + 10, y + sz / 2, { size: 10 }); });
    vignette(g, 0.12); tag(g, "Half floats: ~3 significant digits, relative precision", 16, 18, { maxW: 600, color: p.glow }); } });
