import { run, C, text, slider, btn, type Demo } from "./kit.ts";
// Triplanar mapping, in software. A sphere and a cube (both ray traced, no UVs at all) turn slowly. Texture
// coordinates come from the object-space position: the x projection samples (z, y), the y projection (x, z) and the
// z projection (x, y), as in Godot's generated triplanar_texture(). Weights are |normal| raised to the blend
// sharpness, divided by their sum. "Top only" uses the y projection alone, which smears on steep sides; "Weights"
// paints the three weights as red, green and blue.
const GW = 136, GH = 76;
const brick = (u: number, v: number): [number, number, number] => { const row = Math.floor(v * 4); const uu = u * 2 + (row & 1) * 0.5; const fu = uu - Math.floor(uu), fv = v * 4 - row; const mortar = fu < 0.06 || fv < 0.1; const t = Math.sin(Math.floor(uu) * 12.9 + row * 78.2) * 43758.5; const r = t - Math.floor(t);
  return mortar ? [0.78, 0.76, 0.7] : [0.55 + 0.25 * r, 0.24 + 0.08 * r, 0.16 + 0.04 * r]; };
export default (el: HTMLElement, animated: boolean) => {
  let sharp = 4, mode = 0; const modes = ["Triplanar", "Top only", "Weights"]; let mb: HTMLButtonElement | null = null;
  const cv = document.createElement("canvas"); cv.width = GW; cv.height = GH; const g = cv.getContext("2d")!; const img = g.createImageData(GW, GH);
  const d: Demo = { frames: 600, fps: 30, aspect: 0.66, caption: "A sphere and a cube with no texture coordinates, textured by projecting bricks along x, y and z and blending by the surface normal", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const a = (k / 600) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), tb = 0.45, cb = Math.cos(tb), sb = Math.sin(tb);
    const L = [-0.5, 0.7, 0.5]; const ll = Math.hypot(L[0], L[1], L[2]); const lx = L[0] / ll, ly = L[1] / ll, lz = L[2] / ll;
    const rot = (x: number, y: number, z: number) => { const x1 = x * ca - z * sa, z1 = x * sa + z * ca; return [x1, y * cb - z1 * sb, y * sb + z1 * cb]; };
    const rd = rot(0, 0, 1), Lo = rot(lx, ly, -lz);
    for (let py = 0; py < GH; py++) for (let px = 0; px < GW; px++) { const o = (py * GW + px) * 4; const sx = ((px + 0.5) / GH) * 2 - GW / GH, sy = 1 - ((py + 0.5) / GH) * 2;
      let col: number[] = [0.07, 0.09, 0.12]; let best = 1e9, P: number[] | null = null, Nn: number[] | null = null;
      for (const obj of [0, 1]) { const ox = obj ? 0.85 : -0.85; const ro = rot(sx - ox, sy, -4); // ray in the object's own space
        if (obj === 0) { const b = ro[0] * rd[0] + ro[1] * rd[1] + ro[2] * rd[2], cc = ro[0] ** 2 + ro[1] ** 2 + ro[2] ** 2 - 0.36, hh = b * b - cc; if (hh > 0) { const t = -b - Math.sqrt(hh); if (t > 0 && t < best) { best = t; P = [ro[0] + rd[0] * t, ro[1] + rd[1] * t, ro[2] + rd[2] * t]; Nn = [P[0] / 0.6, P[1] / 0.6, P[2] / 0.6]; } } }
        else { let t0 = -1e9, t1 = 1e9, ax = 0; for (let i = 0; i < 3; i++) { const inv = 1 / (rd[i] || 1e-9); let ta = (-0.42 - ro[i]) * inv, tc = (0.42 - ro[i]) * inv; if (ta > tc) { const q = ta; ta = tc; tc = q; } if (ta > t0) { t0 = ta; ax = i; } t1 = Math.min(t1, tc); } if (t0 < t1 && t0 > 0 && t0 < best) { best = t0; P = [ro[0] + rd[0] * t0, ro[1] + rd[1] * t0, ro[2] + rd[2] * t0]; Nn = [0, 0, 0]; Nn[ax] = -Math.sign(rd[ax]); } } }
      if (P && Nn) { const S = 1.6; let wx = Math.pow(Math.abs(Nn[0]), sharp), wy = Math.pow(Math.abs(Nn[1]), sharp), wz = Math.pow(Math.abs(Nn[2]), sharp); const sum = wx + wy + wz || 1; wx /= sum; wy /= sum; wz /= sum;
        if (mode === 2) col = [wx, wy, wz];
        else if (mode === 1) col = brick(P[0] * S, P[2] * S);
        else { const A = brick(-P[2] * S, P[1] * S), B = brick(P[0] * S, P[2] * S), Q = brick(P[0] * S, P[1] * S); col = [A[0] * wx + B[0] * wy + Q[0] * wz, A[1] * wx + B[1] * wy + Q[1] * wz, A[2] * wx + B[2] * wy + Q[2] * wz]; }
        const lam = mode === 2 ? 1 : 0.3 + 0.8 * Math.max(0, Nn[0] * Lo[0] + Nn[1] * Lo[1] + Nn[2] * Lo[2]); col = [col[0] * lam, col[1] * lam, col[2] * lam]; }
      img.data[o] = Math.min(255, col[0] * 255); img.data[o + 1] = Math.min(255, col[1] * 255); img.data[o + 2] = Math.min(255, col[2] * 255); img.data[o + 3] = 255; }
    g.putImageData(img, 0, 0); const pw = w - 20, ph = Math.round((pw * GH) / GW); ctx.imageSmoothingEnabled = true; ctx.drawImage(cv, 10, 22, pw, ph);
    text(ctx, modes[mode] + (mode === 1 ? ": one projection from above, sides smear" : mode === 2 ? ": red x, green y, blue z" : ": three projections blended by the normal"), 10, 15, c.ink, 11);
    text(ctx, "weight = |normal| ^ " + sharp + ", divided by the sum of the three", 10, 22 + ph + 18, c.mut, 11); },
    extra(bar, refresh) { mb = btn(bar, "Top only", () => { mode = (mode + 1) % 3; if (mb) mb.textContent = modes[(mode + 1) % 3]; refresh(); }); slider(bar, "sharpness", 1, 16, 1, sharp, (v) => { sharp = v; refresh(); }); } };
  return run(el, d, animated);
};
