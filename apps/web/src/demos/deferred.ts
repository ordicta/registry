import { run, C, text, btn, type Demo } from "./kit.ts";
// Deferred shading in miniature, following the split Bevy uses (crates/bevy_pbr/src/deferred, MIT OR Apache-2.0): a geometry
// pass writes base colour, roughness, normal and depth per pixel once; a lighting pass then reads each pixel back, rebuilds its
// position from depth and adds up all lights. Ray-cast spheres on a floor stand in for meshes; 12 coloured point lights move.
const GW = 160, GH = 96; type L = { x: number; y: number; z: number; r: number; g: number; b: number };
export default (el: HTMLElement, animated: boolean) => {
  const alb = new Float32Array(GW * GH * 3), nrm = new Float32Array(GW * GH * 3), dep = new Float32Array(GW * GH), rough = new Float32Array(GW * GH);
  const S = [[-1.4, 0.7, 6, 0.7, [0.9, 0.3, 0.3], 0.3], [0.3, 0.55, 5, 0.55, [0.3, 0.8, 0.4], 0.7], [1.6, 0.9, 7, 0.9, [0.4, 0.5, 0.95], 0.2]] as [number, number, number, number, number[], number][];
  // geometry pass: once, since the camera is still
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const dx = (i - GW / 2) / (GH * 0.9), dy = -(j - GH / 2) / (GH * 0.9) - 0.15, dz = 1; const ln = Math.hypot(dx, dy, dz); const rd = [dx / ln, dy / ln, dz / ln], ro = [0, 1.4, 0];
    let best = 1e9, n = [0, 1, 0], a = [0.55, 0.55, 0.6], rg = 0.8; if (rd[1] < 0) { const t = -ro[1] / rd[1]; if (t < 30) { best = t; const px = ro[0] + rd[0] * t, pz = ro[2] + rd[2] * t; const ck = (Math.floor(px) + Math.floor(pz)) & 1; a = ck ? [0.6, 0.6, 0.62] : [0.42, 0.42, 0.46]; } }
    for (const [sx, sy, sz, sr, col, r2] of S) { const oc = [ro[0] - sx, ro[1] - sy, ro[2] - sz]; const b = oc[0] * rd[0] + oc[1] * rd[1] + oc[2] * rd[2]; const cc = oc[0] ** 2 + oc[1] ** 2 + oc[2] ** 2 - sr * sr; const hd = b * b - cc; if (hd < 0) continue; const t = -b - Math.sqrt(hd); if (t > 0 && t < best) { best = t; n = [(ro[0] + rd[0] * t - sx) / sr, (ro[1] + rd[1] * t - sy) / sr, (ro[2] + rd[2] * t - sz) / sr]; a = col; rg = r2; } }
    const k = j * GW + i; dep[k] = best < 1e9 ? best * rd[2] : 0; alb.set(a, k * 3); nrm.set(n, k * 3); rough[k] = rg; }
  const view = ["lit", "base colour", "normal", "depth"]; let v = 0; const N = 300; const off = document.createElement("canvas"); off.width = GW; off.height = GH; const octx = off.getContext("2d")!; const im = octx.createImageData(GW, GH);
  const d: Demo = { frames: N, fps: 30, aspect: GH / GW, caption: "The scene's surfaces are written once into a G-buffer (base colour, roughness, normal, depth). Each frame only the lighting pass runs: every pixel reads its stored values, rebuilds its 3D position from depth, and sums 12 moving point lights. The button shows the individual G-buffer channels the lighting pass reads.",
    render(ctx, w, h, k) { const c = C(); const t = (k / N) * Math.PI * 2; const Ls: L[] = []; for (let q = 0; q < 12; q++) { const ang = t + (q / 12) * Math.PI * 2, rad = 1.4 + (q % 3) * 0.9; Ls.push({ x: Math.cos(ang * (q % 2 ? 1 : -1)) * rad, y: 0.25 + (q % 4) * 0.2, z: 6 + Math.sin(ang) * rad, r: 0.5 + 0.5 * Math.cos(q * 2.1), g: 0.5 + 0.5 * Math.cos(q * 2.1 + 2.1), b: 0.5 + 0.5 * Math.cos(q * 2.1 + 4.2) }); }
      for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const kk = j * GW + i; let r = 0, g = 0, b = 0; const z = dep[kk];
        if (v === 1) { r = alb[kk * 3]; g = alb[kk * 3 + 1]; b = alb[kk * 3 + 2]; } else if (v === 2) { r = nrm[kk * 3] * 0.5 + 0.5; g = nrm[kk * 3 + 1] * 0.5 + 0.5; b = nrm[kk * 3 + 2] * 0.5 + 0.5; } else if (v === 3) { r = g = b = z ? 1 - z / 20 : 0; }
        else if (z) { const px = ((i - GW / 2) / (GH * 0.9)) * z, py = 1.4 + (-(j - GH / 2) / (GH * 0.9) - 0.15) * z, pz = z; const nx = nrm[kk * 3], ny = nrm[kk * 3 + 1], nz = nrm[kk * 3 + 2]; const sh = 8 + (1 - rough[kk]) * 60;
          r = g = b = 0.03; for (const l of Ls) { let lx = l.x - px, ly = l.y - py, lz = l.z - pz; const d2 = lx * lx + ly * ly + lz * lz, dl = Math.sqrt(d2); lx /= dl; ly /= dl; lz /= dl; const nd = nx * lx + ny * ly + nz * lz; if (nd <= 0) continue; const att = 1.2 / (1 + d2 * 1.5); const vl = Math.hypot(px, py - 1.4, pz); const hx = lx - px / vl, hy = ly - (py - 1.4) / vl, hz = lz - pz / vl, hl = Math.hypot(hx, hy, hz); const sp = Math.pow(Math.max(0, (nx * hx + ny * hy + nz * hz) / hl), sh) * (1 - rough[kk]);
            r += (alb[kk * 3] * nd + sp) * att * l.r; g += (alb[kk * 3 + 1] * nd + sp) * att * l.g; b += (alb[kk * 3 + 2] * nd + sp) * att * l.b; } r = r / (1 + r); g = g / (1 + g); b = b / (1 + b); }
        im.data[kk * 4] = Math.min(255, Math.sqrt(r) * 255); im.data[kk * 4 + 1] = Math.min(255, Math.sqrt(g) * 255); im.data[kk * 4 + 2] = Math.min(255, Math.sqrt(b) * 255); im.data[kk * 4 + 3] = 255; }
      octx.putImageData(im, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, 0, w, h); text(ctx, "view: " + view[v] + (v === 0 ? "   12 lights, each pixel lit once" : "   (G-buffer channel)"), 8, 16, c.ink, 11); },
    extra(bar, refresh) { const b = btn(bar, "View: lit", () => { v = (v + 1) % 4; b.textContent = "View: " + view[v]; refresh(); }); } };
  return run(el, d, animated);
};
