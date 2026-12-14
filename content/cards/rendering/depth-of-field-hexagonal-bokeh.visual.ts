import { define, backdrop, tag, vignette, pixels, pal } from "../../../packages/visuals/src/kit.ts";
// Bevy's depth of field (dof.wesl, dof/mod.rs) on a 320 x 180 HDR night scene: string lights at 1.5 m, a lit sign
// at 6 m (the focus) and city lights at 40 m. Blur diameter = scale |d - focus| (focus / d) x screen height with
// Bevy's default sensor (18.66 mm), f/1.0 and 45-degree field of view, computed for a 1080-line screen and scaled
// to this 180-line buffer and then enlarged 10 times so the shapes read. Then the two bokeh passes: A writes a downward box blur and its average
// with a -30 degree blur; B blurs those along -30 and -150 degrees and averages. Out-of-focus lights become hexagons.
interface S { img: Float32Array; src: Float32Array; d1: number; d2: number; d3: number }
const W = 320, H = 180, FOCUS = 6;
const coc = (d: number) => { const V = 2 * FOCUS * Math.tan(Math.PI / 8), sc = 0.01866 / (1 * V * (V - 0.01866)); return Math.min(64, sc * Math.abs(d - FOCUS) * (FOCUS / d) * 1080); };
export default define<S>({ domain: "rendering", seed: 12, params: { focus_m: FOCUS, f_stops: 1, near_m: 1.5, far_m: 40 }, illustrative: true, animated: false,
  alt: "A night scene through a lens focused on a glowing sign in the middle distance. The sign's letters-like stripes are sharp. Warm string lights close to the camera at the top have spread into large soft hexagons, and the small blue and pink city lights far behind the sign have become smaller hexagons, all with flat sides at the same angles. A small inset at the left shows the same scene with no blur, where every light is a pinpoint.",
  setup: (rand) => { const src = new Float32Array(W * H * 3), dep = new Float32Array(W * H).fill(40);
    const add = (x: number, y: number, z: number, c: number[], k = 6) => { for (let yy = Math.floor(y - 1); yy <= y + 1; yy++) for (let xx = Math.floor(x - 1); xx <= x + 1; xx++) { if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const i = yy * W + xx, f = k / (1 + (xx - x) ** 2 + (yy - y) ** 2); dep[i] = z; for (let ch = 0; ch < 3; ch++) src[i * 3 + ch] += c[ch] * f; } };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; const v = 0.015 + 0.03 * (y / H); src[i * 3] = v; src[i * 3 + 1] = v; src[i * 3 + 2] = v * 1.8; }
    for (let i = 0; i < 90; i++) add(rand() * W, 60 + rand() * 110, 40, rand() < 0.5 ? [0.35, 0.6, 1.2] : [1.1, 0.4, 0.7], 3);
    for (let y = 70; y < 120; y++) for (let x = 110; x < 210; x++) { const i = y * W + x; dep[i] = FOCUS; const on = (y > 78 && y < 112) && ((x - 116) % 14 < 9) && ((y - 78) % 12 < 8); const val = on ? 1.6 : 0.08; src[i * 3] = val; src[i * 3 + 1] = val * 0.8; src[i * 3 + 2] = val * 0.35; }
    for (let i = 0; i < 9; i++) add(18 + i * 36, 22 + 10 * Math.sin(i * 0.9), 1.5, [1.4, 0.9, 0.4], 8);
    const cc = new Float32Array(W * H); for (let i = 0; i < W * H; i++) cc[i] = coc(dep[i]) * (H / 1080) * 10;
    const box = (f: Float32Array, x: number, y: number, n: number, dx: number, dy: number, o: number[]) => { o[0] = o[1] = o[2] = 0; for (let s = 0; s <= n; s++) { const sx = Math.min(W - 1, Math.max(0, Math.round(x + dx * s))), sy = Math.min(H - 1, Math.max(0, Math.round(y + dy * s))), j = (sy * W + sx) * 3; o[0] += f[j]; o[1] += f[j + 1]; o[2] += f[j + 2]; } o[0] /= n + 1; o[1] /= n + 1; o[2] /= n + 1; };
    const o0 = new Float32Array(W * H * 3), o1 = new Float32Array(W * H * 3), img = new Float32Array(W * H * 3); const A = [0, 0, 0], B = [0, 0, 0], c = 0.8660254;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, n = Math.round(cc[i] * 0.5); box(src, x, y, n, 0, 1, A); box(src, x, y, n, c, -0.5, B); for (let k = 0; k < 3; k++) { o0[i * 3 + k] = A[k]; o1[i * 3 + k] = (A[k] + B[k]) / 2; } }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, n = Math.round(cc[i] * 0.5); box(o0, x, y, n, c, -0.5, A); box(o1, x, y, n, -c, -0.5, B); for (let k = 0; k < 3; k++) img[i * 3 + k] = (A[k] + B[k]) / 2; }
    return { img, src, d1: coc(1.5), d2: coc(FOCUS), d3: coc(40) }; },
  draw(g, s) { backdrop(g, "rendering", false); const p = pal("rendering"); const tm = (v: number) => (v / (1 + v)) * 1.5;
    const show = (b: Float32Array, rx: number, ry: number, rw: number, rh: number) => pixels(g, rx, ry, rw, rh, (u, v, out) => { const i = (Math.min(H - 1, (v * H) | 0) * W + Math.min(W - 1, (u * W) | 0)) * 3; out[0] = tm(b[i]); out[1] = tm(b[i + 1]); out[2] = tm(b[i + 2]); }, 0.9);
    show(s.img, 16, 40, 608, 296); show(s.src, 24, 244, 140, 79);
    g.ctx.strokeStyle = "rgba(255,255,255,0.5)"; g.ctx.lineWidth = 1; g.ctx.strokeRect(24, 244, 140, 79);
    vignette(g, 0.2); tag(g, "Hexagonal bokeh: focus 6 m, f/1.0, blur enlarged 10x for this small image", 16, 26, { maxW: 600, color: p.glow });
    tag(g, "no blur", 94, 236, { align: "center", size: 10 }); tag(g, "blur on 1080 lines: " + s.d1.toFixed(0) + " px at 1.5 m, " + s.d2.toFixed(0) + " at 6 m, " + s.d3.toFixed(1) + " at 40 m", 392, 348, { align: "center", size: 10, maxW: 440 }); } });
