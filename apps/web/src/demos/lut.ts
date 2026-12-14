import { run, C, text, btn, slider, type Demo } from "./kit.ts";
// 3D LUT colour grading as in three.js LUTPass (MIT): a teal-and-orange grade is baked into an N x N x N cube by
// running the grading function at every lattice point, then each pixel of a small procedural scene is graded with one
// trilinear lookup at uvw = 0.5/N + rgb x (1 - 1/N). Turning the half-texel inset off shows the error it fixes,
// measured on an identity cube. A wipe line moves across the image: left of it is the input, right is the graded result.
type RGB = [number, number, number];
const cl = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export function grade(c: RGB): RGB { const l = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; const s = (x: number) => cl(x * x * (3 - 2 * x) * 0.85 + x * 0.15);
  const sh = 1 - l, hi = l; return [cl(s(c[0]) + 0.18 * hi - 0.1 * sh), cl(s(c[1]) + 0.02 * hi + 0.06 * sh), cl(s(c[2]) - 0.18 * hi + 0.12 * sh)]; }
export function bake(n: number, f: (c: RGB) => RGB) { const t = new Float32Array(n * n * n * 3); for (let b = 0; b < n; b++) for (let g = 0; g < n; g++) for (let r = 0; r < n; r++) { const o = f([r / (n - 1), g / (n - 1), b / (n - 1)]); const i = ((b * n + g) * n + r) * 3; t[i] = o[0]; t[i + 1] = o[1]; t[i + 2] = o[2]; } return t; }
// Sample like a GPU 3D texture with linear filtering and clamp-to-edge: texel centres at (i + 0.5) / n.
export function sample(t: Float32Array, n: number, c: RGB, inset: boolean): RGB {
  const uvw = c.map((v) => (inset ? 0.5 / n + v * (1 - 1 / n) : v)); const p = uvw.map((u) => Math.min(n - 1, Math.max(0, u * n - 0.5)));
  const i0 = p.map((x) => Math.min(Math.max(0, n - 2), Math.floor(x))), f = p.map((x, k) => x - i0[k]); const out: RGB = [0, 0, 0];
  for (let dz = 0; dz < 2; dz++) for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) { const w = (dx ? f[0] : 1 - f[0]) * (dy ? f[1] : 1 - f[1]) * (dz ? f[2] : 1 - f[2]); if (!w) continue;
    const x = Math.min(n - 1, i0[0] + dx), y = Math.min(n - 1, i0[1] + dy), z = Math.min(n - 1, i0[2] + dz); const i = ((z * n + y) * n + x) * 3; out[0] += t[i] * w; out[1] += t[i + 1] * w; out[2] += t[i + 2] * w; }
  return out; }
const IW = 120, IH = 68;
const scene = (() => { const px: RGB[] = []; for (let y = 0; y < IH; y++) for (let x = 0; x < IW; x++) { const u = x / IW, v = y / IH; let c: RGB;
  const hill = 0.55 + 0.08 * Math.sin(u * 7) + 0.05 * Math.sin(u * 17 + 1); const sun = Math.exp(-((u - 0.72) ** 2 + (v - 0.28) ** 2) * 90);
  if (v < hill) c = [0.35 + 0.5 * v + sun, 0.5 + 0.35 * v + sun * 0.8, 0.85 - 0.2 * v + sun * 0.4]; else if (v < 0.8) { const d = (v - hill) / 0.3; c = [0.18 + 0.1 * d, 0.38 - 0.1 * d + 0.05 * Math.sin(u * 40), 0.16]; } else c = [0.1 + 0.2 * sun, 0.25, 0.4 + 0.2 * Math.sin(u * 30 + v * 9) * 0.3];
  px.push([cl(c[0]), cl(c[1]), cl(c[2])]); } return px; })();
export default (el: HTMLElement, animated: boolean) => {
  const F = 360; let n = 9, inset = true, key = "", graded: RGB[] = [], idErr = 0, lut = new Float32Array(0); const off = document.createElement("canvas"); off.width = IW; off.height = IH; const oc = off.getContext("2d")!; const img = oc.createImageData(IW, IH);
  const prep = () => { const k = n + ":" + inset; if (k === key) return; key = k; lut = bake(n, grade); graded = scene.map((c) => sample(lut, n, c, inset)); const id = bake(n, (c) => c); idErr = 0; for (let i = 0; i <= 64; i++) { const v = i / 64; idErr = Math.max(idErr, Math.abs(sample(id, n, [v, v, v], inset)[0] - v)); } };
  const d: Demo = { frames: F, fps: 30, aspect: 0.74, caption: "A teal-and-orange colour grade baked into a small 3D lookup table and applied with one filtered lookup per pixel. Left of the moving line is the input, right is the graded result. The cube size slider changes how many lattice points are stored; turning the half-texel inset off shows the error it corrects, measured on an identity table", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); prep(); const t = k / F, wipe = 0.5 + 0.42 * Math.sin(t * Math.PI * 2), wx = Math.floor(wipe * IW);
      for (let y = 0; y < IH; y++) for (let x = 0; x < IW; x++) { const p = y * IW + x, s = x < wx ? scene[p] : graded[p]; img.data[p * 4] = s[0] * 255; img.data[p * 4 + 1] = s[1] * 255; img.data[p * 4 + 2] = s[2] * 255; img.data[p * 4 + 3] = 255; }
      oc.putImageData(img, 0, 0); const iw = w - 16, ih = Math.round(iw * IH / IW * 0.82); ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 8, 22, iw, ih);
      ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(8 + wipe * iw, 22); ctx.lineTo(8 + wipe * iw, 22 + ih); ctx.stroke();
      text(ctx, "input", 12, 16, c.mut, 10); text(ctx, "graded with a " + n + " x " + n + " x " + n + " table", w - 8, 16, c.mut, 10, "right");
      const gy = 22 + ih + 14, gh = h - gy - 26, gw = Math.min(w - 16, gh * 3.2); ctx.strokeStyle = c.line; ctx.strokeRect(8.5, gy + 0.5, gw, gh);
      const curve = (f: (v: number) => number, col: string) => { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 64; i++) { const v = i / 64, y = gy + gh - f(v) * gh; i ? ctx.lineTo(8 + v * gw, y) : ctx.moveTo(8, y); } ctx.stroke(); };
      curve((v) => grade([v, v, v])[0], c.line); curve((v) => sample(lut, n, [v, v, v], inset)[0], c.a2); curve((v) => sample(lut, n, [v, v, v], inset)[2], c.a1);
      for (let i = 0; i < n; i++) { const v = i / (n - 1); ctx.fillStyle = c.ink; ctx.fillRect(8 + v * gw - 1, gy + gh - 4, 2, 4); }
      const tx = 16 + gw; text(ctx, "grey ramp through the table:", tx, gy + 10, c.ink, 10); text(ctx, "orange = red out, blue = blue out", tx, gy + 24, c.mut, 10); text(ctx, "ticks = lattice points", tx, gy + 38, c.mut, 10);
      text(ctx, "identity table, worst error: " + idErr.toFixed(4) + (inset ? " (inset on)" : " (inset off)"), 8, h - 8, idErr > 0.001 ? c.a2 : c.mut, 10);
    }, extra(bar, refresh) { slider(bar, "cube size", 2, 33, 1, n, (v) => { n = v; refresh(); }); const b = btn(bar, "Inset off", () => { inset = !inset; b.textContent = inset ? "Inset off" : "Inset on"; refresh(); }); } };
  return run(el, d, animated);
};
