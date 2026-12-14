import { run, C, text, btn, slider, type Demo } from "./kit.ts";
// Depth of field as in Bevy's dof.wesl and dof/mod.rs (MIT OR Apache-2.0): view height V = 2 focus tan(fov / 2),
// scale = sensor / (f-stops V (V - sensor)), blur diameter = scale |d - focus| (focus / d) x screen height, clamped.
// Bokeh: one-direction box blurs of round(coc / 2) + 1 samples. Pass A: out0 = down, out1 = mix(down, -30 deg, 0.5);
// pass B: mix(blur(out0, -30 deg), blur(out1, -150 deg), 0.5). The demo pulls focus between near and far lights.
// Sizes are scaled to the small demo buffer: the blur is computed for a 1080-pixel-tall screen and divided down.
const W = 160, H = 100, LEVELS = 48;
export function cocPx(d: number, focus: number, fstops: number, screenH = 1080, sensor = 0.01866, fov = Math.PI / 4, maxc = 64) { const V = 2 * focus * Math.tan(fov / 2); const sc = sensor / Math.max(fstops * V * (V - sensor), 1.1920929e-7); return Math.min(maxc, Math.max(0, sc * Math.abs(d - focus) * (focus / d) * screenH)); }
export default (el: HTMLElement, animated: boolean) => {
  const F = 360; let fst = 1.4, mode: "bokeh" | "sharp" = "bokeh";
  const src = new Float32Array(W * H * 3), depth = new Float32Array(W * H), coc = new Float32Array(W * H), o0 = new Float32Array(W * H * 3), o1 = new Float32Array(W * H * 3), fin = new Float32Array(W * H * 3);
  // scene: a dark street with point lights at three depths and a sign in the middle
  const lights: [number, number, number, number[]][] = []; { let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 26; i++) { const z = [1.6, 4, 14][i % 3]; lights.push([r() * W, 12 + r() * (H * 0.55), z, [[1, 0.75, 0.35], [0.5, 0.8, 1], [1, 0.4, 0.5]][i % 3]]); } }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; const sign = x > W * 0.38 && x < W * 0.62 && y > H * 0.45 && y < H * 0.7; const ground = y > H * 0.72; depth[i] = sign ? 4 : ground ? 2 + (H - y) * 0.2 : 30; const v = sign ? ((x >> 2) + (y >> 2)) % 2 ? 0.55 : 0.12 : ground ? 0.06 + 0.03 * Math.sin(x * 0.3) : 0.02 + 0.03 * (y / H);
    src[i * 3] = v; src[i * 3 + 1] = sign ? v * 0.9 : v; src[i * 3 + 2] = sign ? v * 0.7 : v * 1.4; }
  for (const [lx, ly, lz, cl] of lights) for (let y = Math.floor(ly - 1); y <= ly + 1; y++) for (let x = Math.floor(lx - 1); x <= lx + 1; x++) { if (x < 0 || y < 0 || x >= W || y >= H) continue; const i = y * W + x; const k = 4 / (1 + (x - lx) ** 2 + (y - ly) ** 2); depth[i] = lz; for (let ch = 0; ch < 3; ch++) src[i * 3 + ch] += cl[ch] * k; }
  const box = (from: Float32Array, i: number, x: number, y: number, n: number, dx: number, dy: number, out: number[]) => { out[0] = out[1] = out[2] = 0; for (let s = 0; s <= n; s++) { const sx = Math.min(W - 1, Math.max(0, Math.round(x + dx * s))), sy = Math.min(H - 1, Math.max(0, Math.round(y + dy * s))); const j = (sy * W + sx) * 3; out[0] += from[j]; out[1] += from[j + 1]; out[2] += from[j + 2]; } out[0] /= n + 1; out[1] /= n + 1; out[2] /= n + 1; };
  const tmpA = [0, 0, 0], tmpB = [0, 0, 0]; const c30 = 0.8660254, s30 = -0.5;
  const render = (focus: number) => { for (let i = 0; i < W * H; i++) coc[i] = cocPx(depth[i], focus, fst) * (H / 1080) * 4; // x4: exaggerate so the shapes read on a phone
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, n = Math.round(coc[i] * 0.5); box(src, i, x, y, n, 0, 1, tmpA); box(src, i, x, y, n, c30, s30, tmpB); for (let ch = 0; ch < 3; ch++) { o0[i * 3 + ch] = tmpA[ch]; o1[i * 3 + ch] = (tmpA[ch] + tmpB[ch]) / 2; } }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, n = Math.round(coc[i] * 0.5); box(o0, i, x, y, n, c30, s30, tmpA); box(o1, i, x, y, n, -c30, s30, tmpB); for (let ch = 0; ch < 3; ch++) fin[i * 3 + ch] = (tmpA[ch] + tmpB[ch]) / 2; } };
  const off = document.createElement("canvas"); off.width = W; off.height = H; const ox = off.getContext("2d")!;
  // Focus is quantised to LEVELS steps and each rendered step is cached, so after the first loop playback only copies images.
  let cache = new Map<string, ImageData>(); let cacheFs = fst, shown = ""; const tm = (v: number) => 255 * Math.min(1, v / (1 + v) * 1.6);
  const levelAt = (k: number) => Math.round(((1 - Math.cos((k / F) * Math.PI * 2)) / 2) * LEVELS); const focusOf = (l: number) => 1.6 * Math.pow(14 / 1.6, l / LEVELS);
  const d: Demo = { frames: F, fps: 30, aspect: 0.95, caption: "A focus pull from the near lights (1.6 m) to the far ones (14 m) and back. Out-of-focus lights spread into hexagons made by three one-direction box blurs; the sign at 4 m is sharp when the focus passes it", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const lv = levelAt(k), focus = focusOf(lv);
      if (cacheFs !== fst) { cache = new Map(); cacheFs = fst; } const key = mode + lv;
      if (key !== shown) { let data = cache.get(key); if (!data) { if (mode === "bokeh") render(focus); const b = mode === "bokeh" ? fin : src; data = new ImageData(W, H); for (let i = 0; i < W * H; i++) { data.data[i * 4] = tm(b[i * 3]); data.data[i * 4 + 1] = tm(b[i * 3 + 1]); data.data[i * 4 + 2] = tm(b[i * 3 + 2]); data.data[i * 4 + 3] = 255; } cache.set(key, data); } ox.putImageData(data, 0, 0); shown = key; }
      const dw = w - 20, dh = dw * H / W; ctx.drawImage(off, 10, 26, dw, dh);
      text(ctx, "focus " + focus.toFixed(1) + " m, f/" + fst.toFixed(1) + (mode === "bokeh" ? "" : " (blur off)"), 10, 18, c.ink, 12);
      const y = 26 + dh + 20; text(ctx, "blur on a 1080-line screen, Bevy defaults:", 10, y, c.mut, 11);
      [1.6, 4, 14].forEach((z, i) => text(ctx, z + " m: " + cocPx(z, focus, fst).toFixed(1) + " px", 10 + i * Math.min(120, (w - 20) / 3), y + 18, [c.a2, c.ink, c.a1][i], 11));
      text(ctx, "shown 4x larger so the hexagons are visible", 10, y + 36, c.mut, 10);
    }, extra(bar, refresh) { slider(bar, "f-stops", 0.7, 4, 0.1, fst, (v) => { fst = v; shown = ""; refresh(); }); const b = btn(bar, "Blur off", () => { mode = mode === "bokeh" ? "sharp" : "bokeh"; b.textContent = mode === "bokeh" ? "Blur off" : "Blur on"; refresh(); }); } };
  return run(el, d, animated);
};
