import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Deferred shading after Bevy's split (crates/bevy_pbr/src/deferred, MIT OR Apache-2.0). A ray-cast scene of spheres on a floor is
// written once into a small G-buffer (base colour, normal, depth); three channel tiles are shown, then the lighting pass reads them
// back, rebuilds position from depth and sums 16 coloured point lights into the large image.
type S = Record<string, never>;
const GW = 192, GH = 108;
export default define<S>({ domain: "rendering", seed: 11, params: { lights: 16, gbuffer: "192x108" }, illustrative: true, animated: false,
  alt: "On the left, a large image of three shiny spheres on a checkered floor lit by sixteen small coloured lights, with pools of red, green and blue light overlapping on the floor. On the right, three small tiles stacked vertically show the G-buffer the lighting pass read: flat base colours with no lighting, surface normals as pastel colours, and depth as a grey ramp that darkens with distance.",
  setup: () => ({}),
  draw(g) { backdrop(g, "rendering", false); const p = pal("rendering"); const { ctx } = g;
    const alb = new Float32Array(GW * GH * 3), nrm = new Float32Array(GW * GH * 3), dep = new Float32Array(GW * GH), ro = new Float32Array(GW * GH);
    const SP = [[-1.4, 0.7, 6, 0.7, [0.9, 0.3, 0.3], 0.3], [0.3, 0.55, 5, 0.55, [0.3, 0.8, 0.4], 0.6], [1.6, 0.9, 7, 0.9, [0.4, 0.5, 0.95], 0.2]] as [number, number, number, number, number[], number][];
    const P = (i: number, j: number) => [(i - GW / 2) / (GH * 0.9), -(j - GH / 2) / (GH * 0.9) - 0.15];
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const [dx, dy] = P(i, j); const ln = Math.hypot(dx, dy, 1); const rd = [dx / ln, dy / ln, 1 / ln]; let best = 1e9, n = [0, 1, 0], a = [0.5, 0.5, 0.55], rg = 0.85;
      if (rd[1] < 0) { const t = -1.4 / rd[1]; if (t < 40) { best = t; const ck = (Math.floor(rd[0] * t) + Math.floor(rd[2] * t)) & 1; a = ck ? [0.62, 0.62, 0.66] : [0.4, 0.4, 0.45]; } }
      for (const [sx, sy, sz, sr, col, r2] of SP) { const oc = [-sx, 1.4 - sy, -sz]; const b = oc[0] * rd[0] + oc[1] * rd[1] + oc[2] * rd[2]; const hd = b * b - (oc[0] ** 2 + oc[1] ** 2 + oc[2] ** 2 - sr * sr); if (hd < 0) continue; const t = -b - Math.sqrt(hd); if (t > 0 && t < best) { best = t; n = [(rd[0] * t - sx) / sr, (1.4 + rd[1] * t - sy) / sr, (rd[2] * t - sz) / sr]; a = col; rg = r2; } }
      const k = j * GW + i; dep[k] = best < 1e9 ? best * rd[2] : 0; alb.set(a, k * 3); nrm.set(n, k * 3); ro[k] = rg; }
    const Ls = Array.from({ length: 16 }, (_, q) => { const ang = (q / 16) * Math.PI * 2 + 0.3, rad = 1.2 + (q % 3) * 1.0; return [Math.cos(ang) * rad, 0.2 + (q % 4) * 0.22, 6 + Math.sin(ang) * rad, 0.5 + 0.5 * Math.cos(q * 2.1), 0.5 + 0.5 * Math.cos(q * 2.1 + 2.1), 0.5 + 0.5 * Math.cos(q * 2.1 + 4.2)]; });
    const lit = (k: number, i: number, j: number) => { const z = dep[k]; if (!z) return [0.02, 0.02, 0.04]; const [dx, dy] = P(i, j); const px = dx * z, py = 1.4 + dy * z, pz = z; const nx = nrm[k * 3], ny = nrm[k * 3 + 1], nz = nrm[k * 3 + 2]; const sh = 8 + (1 - ro[k]) * 70; const vl = Math.hypot(px, py - 1.4, pz); let r = 0.03, gg = 0.03, b = 0.03;
      for (const [lx0, ly0, lz0, cr, cg, cb] of Ls) { let lx = lx0 - px, ly = ly0 - py, lz = lz0 - pz; const d2 = lx * lx + ly * ly + lz * lz, dl = Math.sqrt(d2); lx /= dl; ly /= dl; lz /= dl; const nd = nx * lx + ny * ly + nz * lz; if (nd <= 0) continue; const att = 1.1 / (1 + d2 * 1.4); const hx = lx - px / vl, hy = ly - (py - 1.4) / vl, hz = lz - pz / vl, hl = Math.hypot(hx, hy, hz); const sp = Math.pow(Math.max(0, (nx * hx + ny * hy + nz * hz) / hl), sh) * (1 - ro[k]);
        r += (alb[k * 3] * nd + sp) * att * cr; gg += (alb[k * 3 + 1] * nd + sp) * att * cg; b += (alb[k * 3 + 2] * nd + sp) * att * cb; } return [r / (1 + r), gg / (1 + gg), b / (1 + b)]; };
    const blit = (x: number, y: number, w: number, h: number, f: (k: number, i: number, j: number) => number[]) => { const cv = new OffscreenCanvas(GW, GH); const c2 = cv.getContext("2d")!; const im = c2.createImageData(GW, GH); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const k = j * GW + i; const c = f(k, i, j); for (let q = 0; q < 3; q++) im.data[k * 4 + q] = Math.min(255, Math.sqrt(Math.max(0, c[q])) * 255); im.data[k * 4 + 3] = 255; } c2.putImageData(im, 0, 0); ctx.drawImage(cv, x, y, w, h); ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.strokeRect(x, y, w, h); };
    blit(16, 44, 448, 252, lit);
    blit(484, 44, 140, 79, (k) => [alb[k * 3] ** 2, alb[k * 3 + 1] ** 2, alb[k * 3 + 2] ** 2]);
    blit(484, 140, 140, 79, (k) => [(nrm[k * 3] * 0.5 + 0.5) ** 2, (nrm[k * 3 + 1] * 0.5 + 0.5) ** 2, (nrm[k * 3 + 2] * 0.5 + 0.5) ** 2]);
    blit(484, 236, 140, 79, (k) => { const v = dep[k] ? (1 - dep[k] / 22) ** 2 : 0; return [v, v, v]; });
    tag(g, "base colour", 554, 130, { align: "center", size: 10 }); tag(g, "normal", 554, 226, { align: "center", size: 10 }); tag(g, "depth", 554, 322, { align: "center", size: 10 });
    tag(g, "lighting pass: 16 lights, each pixel lit once", 240, 318, { align: "center", size: 11, color: p.glow });
    vignette(g, 0.15); tag(g, "Deferred shading: G-buffer in, lit image out", 16, 18, { maxW: 440, color: p.glow }); } });
