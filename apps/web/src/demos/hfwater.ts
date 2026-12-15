import { run, C, text, slider, type Demo } from "./kit.ts";
// Height-field water shaped like three.js examples/webgl_gpgpu_water.html (MIT): every cell keeps its height now and one
// step ago; the next height is (sum of the four neighbours) / 2 minus the height one step ago, times a damping factor
// ("viscosity"). Drops push a cosine-shaped dent into the surface. Edges clamp (copy the edge cell), which reflects waves.
// All frames are simulated up front so scrubbing is exact; a tap adds a drop at the current frame and re-runs from there.
const GW = 72, GH = 44, N = 300;
type Drop = { k: number; x: number; y: number };
export function simulate(drops: Drop[], damp: number, frames = N) { const out: Float32Array[] = []; let u = new Float32Array(GW * GH), p = new Float32Array(GW * GH);
  const at = (a: Float32Array, x: number, y: number) => a[Math.min(GH - 1, Math.max(0, y)) * GW + Math.min(GW - 1, Math.max(0, x))];
  for (let k = 0; k < frames; k++) { const n = new Float32Array(GW * GH);
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x; let v = ((at(u, x + 1, y) + at(u, x - 1, y) + at(u, x, y + 1) + at(u, x, y - 1)) * 0.5 - p[i]) * damp;
      for (const d of drops) if (d.k === k) { const r = Math.hypot(x - d.x, y - d.y), ph = Math.min(Math.PI, (r * Math.PI) / 3.5); v -= (Math.cos(ph) + 1) * 0.6; }
      n[i] = v; }
    p = u; u = n; out.push(u); }
  return out; }
export default (el: HTMLElement, animated: boolean) => {
  let damp = 0.985; const drops: Drop[] = [{ k: 2, x: 20, y: 18 }, { k: 70, x: 52, y: 26 }, { k: 150, x: 36, y: 10 }, { k: 210, x: 14, y: 34 }];
  let F = simulate(drops, damp); const cv = document.createElement("canvas"); cv.width = GW; cv.height = GH; const cx = cv.getContext("2d")!; const img = cx.createImageData(GW, GH); let cur = 0, geo = { ox: 0, oy: 0, iw: 1, ih: 1 };
  const d: Demo = { frames: N, fps: 30, aspect: 0.66, caption: "Height-field water on a 72 by 44 grid. Each cell stores its height now and one step ago; the next height is half the sum of its four neighbours minus its own height one step ago, times a damping factor. Drops push a dent into the surface and rings spread out, bounce off the clamped edges and interfere. Shading comes from the height differences between neighbours, as the three.js example does for its normals. Tap or click the water to add a drop at the current frame; the slider sets the damping.",
    render(ctx, w, h, k) { const c = C(); cur = k; ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const u = F[k];
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x; const hx = u[y * GW + Math.max(0, x - 1)] - u[y * GW + Math.min(GW - 1, x + 1)], hy = u[Math.max(0, y - 1) * GW + x] - u[Math.min(GH - 1, y + 1) * GW + x]; const nx = hx * 0.6, ny = hy * 0.6, nl = Math.hypot(nx, ny, 1);
        const lit = Math.max(0, (nx * -0.5 + ny * -0.6 + 0.62) / nl); const spec = Math.pow(Math.max(0, lit), 24); const hgt = u[i];
        img.data[i * 4] = Math.min(255, 20 + 60 * lit + 220 * spec + hgt * 8); img.data[i * 4 + 1] = Math.min(255, 90 + 90 * lit + 200 * spec + hgt * 10); img.data[i * 4 + 2] = Math.min(255, 120 + 100 * lit + 180 * spec + hgt * 10); img.data[i * 4 + 3] = 255; }
      cx.putImageData(img, 0, 0); const iw = Math.min(w - 16, (h - 30) * (GW / GH)), ih = iw * (GH / GW), ox = (w - iw) / 2, oy = 22; geo = { ox, oy, iw, ih }; ctx.imageSmoothingEnabled = true; ctx.drawImage(cv, ox, oy, iw, ih);
      let e = 0; for (let i = 0; i < u.length; i++) e += u[i] * u[i]; text(ctx, "frame " + k + "   sum of squared heights " + e.toFixed(1), ox, 14, c.mut, 11); },
    pointer(x, y, kind) { if (kind !== "down") return false; const gx = Math.round(((x - geo.ox) / geo.iw) * GW), gy = Math.round(((y - geo.oy) / geo.ih) * GH); if (gx < 0 || gy < 0 || gx >= GW || gy >= GH) return false; drops.push({ k: cur, x: gx, y: gy }); F = simulate(drops, damp); return true; },
    extra(bar, refresh) { slider(bar, "damping", 0.9, 1, 0.005, damp, (v) => { damp = v; F = simulate(drops, damp); refresh(); }); } };
  return run(el, d, animated);
};
