import { define, backdrop, tag, vignette, pal, pixels, type RGB } from "../../../packages/visuals/src/kit.ts";
// Jump flooding as in Godot canvas_sdf.glsl and TextureStorage::render_target_sdf_process: a 160 x 90 mask of blobs and
// a ring, load with signed "no seed" coordinates, then 8-neighbour passes at strides 128, 64, ... 1, then store the
// signed distance. Left: the field drawn as distance bands with a glow at the edge. Right: the pixels where the result
// differs from a brute-force exact distance, marked in orange.
const Wd = 160, Ht = 90;
const solidAt = (x: number, y: number) => Math.hypot(x - 40, y - 45) < 18 || (Math.hypot(x - 104, y - 40) > 14 && Math.hypot(x - 104, y - 40) < 20) || (x > 120 && x < 150 && y > 66 && y < 78) || Math.hypot(x - 70, y - 20) < 6;
function jfa() { let cur = new Int32Array(Wd * Ht * 2); for (let y = 0; y < Ht; y++) for (let x = 0; x < Wd; x++) { const v = solidAt(x, y) ? -32767 : 32767; cur[(y * Wd + x) * 2] = v; cur[(y * Wd + x) * 2 + 1] = v; }
  let s = 1; while (s < Math.max(Wd, Ht) / 2) s *= 2; const strides: number[] = [];
  for (; s > 0; s = Math.floor(s / 2)) { strides.push(s); const nx = new Int32Array(cur.length);
    for (let y = 0; y < Ht; y++) for (let x = 0; x < Wd; x++) { const o = (y * Wd + x) * 2; let rx = cur[o], ry = cur[o + 1]; const so = rx < 0; if (so) { rx = -rx - 1; ry = -ry - 1; }
      if (rx !== x || ry !== y) { let dist = Math.hypot(rx - x, ry - y); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const sx = x + dx * s, sy = y + dy * s; if (sx < 0 || sy < 0 || sx >= Wd || sy >= Ht) continue; const q = (sy * Wd + sx) * 2; let qx = cur[q], qy = cur[q + 1]; const ss = qx < 0; if (ss) { qx = -qx - 1; qy = -qy - 1; } if (ss !== so) { qx = sx; qy = sy; } const dd = Math.hypot(qx - x, qy - y); if (dd < dist) { dist = dd; rx = qx; ry = qy; } } }
      if (so) { rx = -rx - 1; ry = -ry - 1; } nx[o] = rx; nx[o + 1] = ry; } cur = nx; }
  const sdf = new Float32Array(Wd * Ht); for (let i = 0; i < Wd * Ht; i++) { let rx = cur[i * 2], ry = cur[i * 2 + 1]; const so = rx < 0; if (so) { rx = -rx - 1; ry = -ry - 1; } const d = Math.hypot(rx - (i % Wd), ry - Math.floor(i / Wd)); sdf[i] = so ? -d : d; }
  const S: number[] = [], E: number[] = []; for (let i = 0; i < Wd * Ht; i++) (solidAt(i % Wd, Math.floor(i / Wd)) ? S : E).push(i);
  const bad = new Uint8Array(Wd * Ht); let nbad = 0; for (let i = 0; i < Wd * Ht; i++) { const x = i % Wd, y = Math.floor(i / Wd), so = sdf[i] < 0 || (sdf[i] === 0); const set = solidAt(x, y) ? E : S; let b = Infinity; for (const j of set) { const dx = (j % Wd) - x, dy = Math.floor(j / Wd) - y, dd = dx * dx + dy * dy; if (dd < b) b = dd; } if (Math.abs(Math.abs(sdf[i]) - Math.sqrt(b)) > 1e-4) { bad[i] = 1; nbad++; } void so; }
  return { sdf, bad, nbad, strides }; }
type S = ReturnType<typeof jfa>;
const sample = (s: S, u: number, v: number) => { const x = Math.min(Wd - 1, Math.floor(u * Wd)), y = Math.min(Ht - 1, Math.floor(v * Ht)); return y * Wd + x; };
export default define<S>({ domain: "rendering", seed: 23, params: { width: 160, height: 90, passes: 8 }, illustrative: false, animated: false,
  alt: "Left, a dark panel showing a signed distance field built by jump flooding from a mask of a disc, a ring, a small dot and a bar: the shapes glow purple inside and are surrounded by evenly spaced cyan contour bands that bulge and merge between the shapes, with a bright outline on every edge. Right, the same mask in grey with the few pixels whose jump-flood distance differs from the exact brute-force distance marked in orange: a handful inside the disc and the ring, with a label giving their count.",
  setup: () => jfa(),
  draw(g, s) { backdrop(g, "rendering", false); const p = pal("rendering");
    pixels(g, 10, 50, 400, 225, (u, v, o) => { const d = s.sdf[sample(s, u, v)]; const edge = Math.max(0, 1 - Math.abs(d) / 1.5); if (d <= 0) { const k = 0.35 + 0.25 * Math.cos(d * 0.9); o[0] = 0.55 * k + edge; o[1] = 0.25 * k + edge * 0.8; o[2] = 0.9 * k + edge; return; } const band = 0.5 + 0.5 * Math.cos(d * 0.9); const fade = Math.exp(-d / 40); o[0] = 0.05 + 0.15 * band * fade + edge; o[1] = 0.12 + 0.55 * band * fade + edge * 0.8; o[2] = 0.2 + 0.6 * band * fade + edge; }, 1);
    pixels(g, 420, 102, 210, 118, (u, v, o) => { const i = sample(s, u, v); if (s.bad[i]) { o[0] = 1; o[1] = 0.6; o[2] = 0.2; return; } const sol = s.sdf[i] < 0; o[0] = o[1] = o[2] = sol ? 0.55 : 0.12; }, 1);
    vignette(g, 0.2); tag(g, "Jump flooding a 160 x 90 mask: " + s.strides.length + " passes, strides " + s.strides.join(", "), 16, 24, { maxW: 610, color: p.glow });
    tag(g, "signed distance bands, edges glowing", 210, 296, { align: "center", size: 10, maxW: 380 }); tag(g, s.nbad + " of " + Wd * Ht + " pixels off (orange)", 525, 236, { align: "center", size: 10, maxW: 210 }); } });
