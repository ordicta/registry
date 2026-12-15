import { run, C, text, btn, type Demo } from "./kit.ts";
// Single-pass barycentric wireframe as in three.js's webgl_materials_wireframe example (MIT): every triangle corner carries a
// different unit vector (1,0,0), (0,1,0), (0,0,1); interpolated, the smallest component is zero on an edge. The fragment step
// takes w = fwidth(centre), smoothsteps each component from (k-1)w to k w and uses 1 - the smallest result as the edge alpha.
// Here a spinning icosahedron is rasterised in software at reduced resolution; fwidth is the per-triangle screen-space gradient
// of each component (|d/dx| + |d/dy|), which is constant across a flat triangle. The button cycles the thickness k.
type V = [number, number, number];
const t = (1 + Math.sqrt(5)) / 2;
const VS: V[] = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]];
const FS = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
export const edgeAlpha = (b: number[], w: number[], k: number) => { let m = 1; for (let i = 0; i < 3; i++) { const lo = (k - 1) * w[i], hi = k * w[i]; const x = Math.min(1, Math.max(0, (b[i] - lo) / (hi - lo || 1e-9))); m = Math.min(m, x * x * (3 - 2 * x)); } return 1 - m; };
const KS = [1, 1.5, 3, 6];
export default (el: HTMLElement, animated: boolean) => {
  let ki = 1; const N = 360; let img: ImageData | null = null; const off = document.createElement("canvas"); const octx = off.getContext("2d")!;
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "A spinning twenty-sided solid drawn with a single-pass wireframe, the method in the three.js wireframe example. Each triangle's corners get the values (1,0,0), (0,1,0) and (0,0,1). Blended across the triangle, one of the three values falls to zero along each edge, so a pixel is part of a line when its smallest value is within a few pixels' worth of zero. The screen-space rate of change (fwidth) keeps the lines the same width in pixels however near or far the face is. Front faces are pale, back faces show through darker. The button changes the line thickness.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const RW = Math.max(80, Math.round(w / 2)), RH = Math.round(RW * (h / w)); if (!img || img.width !== RW || img.height !== RH) { off.width = RW; off.height = RH; img = octx.createImageData(RW, RH); }
      const D = img.data; D.fill(0); const a = (k / N) * Math.PI * 2, b = 0.5 + 0.25 * Math.sin(a); const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); const S = RH * 0.32;
      const P = VS.map(([x, y, z]) => { const x1 = x * ca + z * sa, z1 = -x * sa + z * ca; const y1 = y * cb - z1 * sb, z2 = y * sb + z1 * cb; const f = 6 / (6 + z2); return [RW / 2 + x1 * S * f, RH / 2 - y1 * S * f, z2]; });
      const K = KS[ki]; const order = FS.map((f, i) => [i, (P[f[0]][2] + P[f[1]][2] + P[f[2]][2]) / 3]).sort((p, q) => q[1] - p[1]);
      for (const [fi] of order) { const [i0, i1, i2] = FS[fi]; const A = P[i0], B = P[i1], Cc = P[i2]; const area = (B[0] - A[0]) * (Cc[1] - A[1]) - (B[1] - A[1]) * (Cc[0] - A[0]); if (Math.abs(area) < 1e-6) continue; const front = area < 0;
        const gx = [(B[1] - Cc[1]) / area, (Cc[1] - A[1]) / area, (A[1] - B[1]) / area], gy = [(Cc[0] - B[0]) / area, (A[0] - Cc[0]) / area, (B[0] - A[0]) / area]; const fw = [0, 1, 2].map((i) => Math.abs(gx[i]) + Math.abs(gy[i]));
        const x0 = Math.max(0, Math.floor(Math.min(A[0], B[0], Cc[0]))), x1 = Math.min(RW - 1, Math.ceil(Math.max(A[0], B[0], Cc[0]))), y0 = Math.max(0, Math.floor(Math.min(A[1], B[1], Cc[1]))), y1 = Math.min(RH - 1, Math.ceil(Math.max(A[1], B[1], Cc[1])));
        const col = front ? [230, 230, 255] : [102, 102, 128];
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5; const l0 = ((B[0] - px) * (Cc[1] - py) - (B[1] - py) * (Cc[0] - px)) / area, l1 = ((Cc[0] - px) * (A[1] - py) - (Cc[1] - py) * (A[0] - px)) / area, l2 = 1 - l0 - l1; if (l0 < 0 || l1 < 0 || l2 < 0) continue;
          const al = edgeAlpha([l0, l1, l2], fw, K); if (al <= 0) continue; const o = (y * RW + x) * 4; D[o] = D[o] * (1 - al) + col[0] * al; D[o + 1] = D[o + 1] * (1 - al) + col[1] * al; D[o + 2] = D[o + 2] * (1 - al) + col[2] * al; D[o + 3] = Math.max(D[o + 3], al * 255); } }
      octx.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, 0, w, h); text(ctx, "thickness " + K + " px (at half resolution)", 8, 15, c.ink, 11); },
    extra(bar, refresh) { const b = btn(bar, "Thickness: " + KS[ki], () => { ki = (ki + 1) % KS.length; b.textContent = "Thickness: " + KS[ki]; refresh(); }); } };
  return run(el, d, animated);
};
