import { run, C, text, btn, type Demo } from "./kit.ts";
// Matcap shading with the lookup from three.js's MeshMatcapMaterial (src/renderers/shaders/ShaderLib/meshmatcap.glsl.js, MIT):
// viewDir = normalize(-viewPosition); x = normalize(viewDir.z, 0, -viewDir.x); y = cross(viewDir, x);
// uv = (dot(x, n), dot(y, n)) * 0.495 + 0.5; colour = matcap(uv). A small ray-traced scene (a ball and a ring seen face-on)
// gives each pixel its view-space position and normal; the ball slides across a wide (90 degree) view. The matcaps are painted
// procedurally once into 64 x 64 tables. "Naive lookup" uses the normal's x and y directly, for comparison.
const MS = 64;
type Cap = Float32Array;
function paint(kind: number): Cap { const t = new Float32Array(MS * MS * 3); const L1 = [-0.5, 0.6, 0.62], L2 = [0.7, -0.3, 0.64];
  for (let j = 0; j < MS; j++) for (let i = 0; i < MS; i++) { const x = ((i + 0.5) / MS) * 2 - 1, y = ((j + 0.5) / MS) * 2 - 1, r2 = x * x + y * y; const o = (j * MS + i) * 3; if (r2 > 1) { t[o] = t[o + 1] = t[o + 2] = 0.1; continue; }
    const z = Math.sqrt(1 - r2); const d1 = Math.max(0, x * L1[0] + y * L1[1] + z * L1[2]), d2 = Math.max(0, x * L2[0] + y * L2[1] + z * L2[2]);
    const h1 = Math.pow(Math.max(0, (x * L1[0] + y * L1[1] + (z + 1) * L1[2]) / Math.hypot(L1[0], L1[1], L1[2] + 1) / Math.hypot(x, y, z)), 40);
    let c: number[];
    if (kind === 0) c = [0.75 * d1 + 0.18 * d2 + 0.08 + 0.5 * h1, 0.55 * d1 + 0.16 * d2 + 0.06 + 0.45 * h1, 0.42 * d1 + 0.2 * d2 + 0.06 + 0.4 * h1];
    else if (kind === 1) { const band = d1 > 0.75 ? 1 : d1 > 0.35 ? 0.62 : 0.3; c = [0.35 * band + 0.05, 0.75 * band + 0.05, 0.6 * band + 0.08]; if (z < 0.28) c = [0.05, 0.08, 0.1]; }
    else { const ry = y * 0.5 + 0.5; c = [0.15 + 0.6 * ry + 0.9 * h1 + 0.3 * Math.pow(1 - z, 3), 0.18 + 0.6 * ry + 0.9 * h1 + 0.3 * Math.pow(1 - z, 3), 0.25 + 0.65 * ry + 0.9 * h1 + 0.35 * Math.pow(1 - z, 3)]; }
    t[o] = c[0]; t[o + 1] = c[1]; t[o + 2] = c[2]; } return t; }
const NAMES = ["clay", "toon", "chrome-like"];
export function lookup(vp: number[], n: number[]) { const l = Math.hypot(vp[0], vp[1], vp[2]); const v = [vp[0] / l, vp[1] / l, vp[2] / l]; const xl = Math.hypot(v[2], v[0]) || 1; const x = [v[2] / xl, 0, -v[0] / xl];
  const y = [v[1] * x[2] - v[2] * x[1], v[2] * x[0] - v[0] * x[2], v[0] * x[1] - v[1] * x[0]]; return [(x[0] * n[0] + x[1] * n[1] + x[2] * n[2]) * 0.495 + 0.5, (y[0] * n[0] + y[1] * n[1] + y[2] * n[2]) * 0.495 + 0.5]; }
export default (el: HTMLElement, animated: boolean) => {
  let cap = 0, naive = false; const caps: (Cap | null)[] = [null, null, null]; const N = 240; const LW = 168, LH = 84;
  const off = document.createElement("canvas"); off.width = LW; off.height = LH; const og = off.getContext("2d")!; const img = og.createImageData(LW, LH);
  const disc = document.createElement("canvas"); disc.width = MS; disc.height = MS; const dg = disc.getContext("2d")!; let discFor = -1;
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "Matcap shading. The ball picture in the corner is the only lighting: every pixel of the scene looks up a spot on it from the surface's direction as seen by the camera, using the same formula as three.js's MeshMatcapMaterial. A ball slides across a wide view next to a ring seen face-on. With the three.js lookup, the part of the ball facing the camera always reads the centre of the picture, even near the edge of the view. Switch to the naive lookup (the normal's x and y only) to see the ball look lit from the side as it moves off-centre. Change the matcap to restyle everything at once.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const M = caps[cap] ?? (caps[cap] = paint(cap));
      const t = (k / N) * Math.PI * 2, bx = Math.sin(t) * 2.2, f = 1 / Math.tan(Math.PI / 4), asp = LW / LH; const D = img.data;
      for (let py = 0; py < LH; py++) for (let px = 0; px < LW; px++) { const sx = ((px + 0.5) / LW * 2 - 1) * asp / f, sy = (1 - (py + 0.5) / LH * 2) / f; const dl = Math.hypot(sx, sy, 1); const dx = sx / dl, dy = sy / dl, dz = -1 / dl;
        let best = 1e9, n: number[] | null = null;
        { const cx = bx, cy = 0, cz = -4, r = 0.8; const b = dx * cx + dy * cy + dz * cz, cc = cx * cx + cy * cy + cz * cz - r * r, hh = b * b - cc; if (hh > 0) { const tt = b - Math.sqrt(hh); if (tt > 0 && tt < best) { best = tt; n = [(dx * tt - cx) / r, (dy * tt - cy) / r, (dz * tt - cz) / r]; } } }
        { const cz = -5.5, R = 0.9, rr = 0.32, cx = -bx * 0.5; for (let it = 0, tt = 3; it < 40; it++) { const X = dx * tt - cx, Y = dy * tt, Z = dz * tt - cz; const q = Math.hypot(X, Y) - R; const dd = Math.hypot(q, Z) - rr; if (dd < 0.002) { if (tt < best) { best = tt; const qx = Math.hypot(X, Y) || 1; const nx = (q * X) / qx, ny = (q * Y) / qx; const nl = Math.hypot(nx, ny, Z); n = [nx / nl, ny / nl, Z / nl]; } break; } tt += dd; if (tt > 9) break; } }
        const o = (py * LW + px) * 4; if (!n) { D[o] = 18; D[o + 1] = 24; D[o + 2] = 32; D[o + 3] = 255; continue; }
        const P = [dx * best, dy * best, dz * best]; const uv = naive ? [n[0] * 0.495 + 0.5, n[1] * 0.495 + 0.5] : lookup([-P[0], -P[1], -P[2]], n);
        const mi = Math.min(MS - 1, Math.max(0, Math.floor(uv[0] * MS))), mj = Math.min(MS - 1, Math.max(0, Math.floor(uv[1] * MS))); const m = (mj * MS + mi) * 3;
        D[o] = Math.min(255, M[m] * 255); D[o + 1] = Math.min(255, M[m + 1] * 255); D[o + 2] = Math.min(255, M[m + 2] * 255); D[o + 3] = 255; }
      og.putImageData(img, 0, 0); const top = 20, sw = w - 16, shh = Math.min(h - top - 8, sw / 2); ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 8, top, sw, shh);
      if (discFor !== cap) { const di = dg.createImageData(MS, MS); for (let j = 0; j < MS; j++) for (let i = 0; i < MS; i++) { const s = ((MS - 1 - j) * MS + i) * 3, o = (j * MS + i) * 4; di.data[o] = M[s] * 255; di.data[o + 1] = M[s + 1] * 255; di.data[o + 2] = M[s + 2] * 255; di.data[o + 3] = 255; } dg.putImageData(di, 0, 0); discFor = cap; }
      const ds = Math.min(64, shh * 0.42); ctx.drawImage(disc, w - ds - 12, top + 4, ds, ds); ctx.strokeStyle = c.line; ctx.strokeRect(w - ds - 12, top + 4, ds, ds);
      text(ctx, "matcap: " + NAMES[cap] + (naive ? ", naive lookup (normal x, y)" : ", three.js lookup"), 8, 14, c.ink, 11); },
    extra(bar, refresh) { btn(bar, "Next matcap", () => { cap = (cap + 1) % 3; refresh(); }); const b = btn(bar, "Lookup: three.js", () => { naive = !naive; b.textContent = "Lookup: " + (naive ? "naive" : "three.js"); refresh(); }); } };
  return run(el, d, animated);
};
