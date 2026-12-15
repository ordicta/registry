import { run, C, text, slider, type Demo } from "./kit.ts";
// Depth-aware bilateral upsampling following FidelityFX CACAO's upsample (ffx_cacao.hlsl, MIT): an AO-like signal is
// made at half resolution, then each full-resolution pixel averages a 5 x 5 window of half-resolution samples weighted by
// exp(-d^2 / 5) x exp(-dz^2 / depthSigma), seeded with a 0.001 weight on the nearest sample. A divider sweeps across the
// image: plain bilinear on the left, depth-aware on the right. The slider widens the depth term to show it losing the edge.
const FW = 120, FH = 72;
function scene() { const depth = new Float32Array(FW * FH), ao = new Float32Array(FW * FH); const cx = 52, cy = 38, r = 20;
  for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const i = y * FW + x; const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy); const pole = x >= 92 && x < 95 && y > 8;
    if (pole) { depth[i] = 3; ao[i] = 0.9; } else if (d < r) { depth[i] = 4 + (d / r) * 0.5; ao[i] = 0.95 - 0.35 * (d / r) ** 3; } else { depth[i] = 10; const e = d - r; ao[i] = 1 - 0.75 * Math.exp(-e / 3) - (y > 60 ? 0.15 : 0); } }
  return { depth, ao }; }
export default (el: HTMLElement, animated: boolean) => {
  const S = scene(); const LW = FW / 2, LH = FH / 2; const lowAO = new Float32Array(LW * LH), lowZ = new Float32Array(LW * LH);
  for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) { let a = 0; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) a += S.ao[(2 * y + j) * FW + 2 * x + i]; lowAO[y * LW + x] = a / 4; lowZ[y * LW + x] = S.depth[2 * y * FW + 2 * x]; }
  let zSig = 0.01; let bil = new Float32Array(FW * FH); const lin = new Float32Array(FW * FH);
  const at = (a: Float32Array, x: number, y: number) => a[Math.min(LH - 1, Math.max(0, y)) * LW + Math.min(LW - 1, Math.max(0, x))];
  for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const u = (x + 0.5) / 2 - 0.5, v = (y + 0.5) / 2 - 0.5; const x0 = Math.floor(u), y0 = Math.floor(v), fx = u - x0, fy = v - y0;
    lin[y * FW + x] = (at(lowAO, x0, y0) * (1 - fx) + at(lowAO, x0 + 1, y0) * fx) * (1 - fy) + (at(lowAO, x0, y0 + 1) * (1 - fx) + at(lowAO, x0 + 1, y0 + 1) * fx) * fy; }
  const upsample = () => { bil = new Float32Array(FW * FH); for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const z = S.depth[y * FW + x]; const bx = x >> 1, by = y >> 1; const ox = (x & 1) * 0.5, oy = (y & 1) * 0.5;
      let sw = 0.001, sa = 0.001 * at(lowAO, bx, by); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const d2 = (i - ox) * (i - ox) + (j - oy) * (j - oy); const dz = z - at(lowZ, bx + i, by + j); const w = Math.exp(-d2 / 5) * Math.exp(-(dz * dz) / zSig); sw += w; sa += w * at(lowAO, bx + i, by + j); }
      bil[y * FW + x] = sa / sw; } };
  upsample(); const off = document.createElement("canvas"); off.width = FW; off.height = FH; const octx = off.getContext("2d")!; const img = octx.createImageData(FW, FH);
  const N = 96; const d: Demo = { frames: N, fps: 24, aspect: 0.66, caption: "Bilateral upsampling: a half-resolution occlusion image of a ball and a thin pole in front of a wall is scaled up; left of the moving divider plain bilinear filtering lets the dark ring around the ball leak onto it, right of the divider the depth-aware weights keep the edges sharp",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const t = k / (N - 1); const div = Math.round((0.15 + 0.7 * (0.5 - 0.5 * Math.cos(t * Math.PI * 2))) * FW);
      for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const v = x < div ? lin[y * FW + x] : bil[y * FW + x]; const g = Math.round(Math.max(0, Math.min(1, v)) * 235); const o = (y * FW + x) * 4; img.data[o] = g; img.data[o + 1] = g; img.data[o + 2] = Math.min(255, g + 12); img.data[o + 3] = 255; }
      octx.putImageData(img, 0, 0); const top = 24, dw = w - 16, dh = Math.min(h - top - 24, (dw * FH) / FW), dww = (dh * FW) / FH, ox = (w - dww) / 2; ctx.imageSmoothingEnabled = false; ctx.drawImage(off, ox, top, dww, dh);
      const dx = ox + (div / FW) * dww; ctx.strokeStyle = c.a2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(dx, top); ctx.lineTo(dx, top + dh); ctx.stroke();
      text(ctx, "bilinear", dx - 6, top + 14, c.a2, 11, "right"); text(ctx, "depth-aware", dx + 6, top + 14, c.a2, 11);
      text(ctx, "half-res AO " + LW + " x " + LH + " -> " + FW + " x " + FH + ", 5 x 5 window, spatial sigma^2 5, depth sigma " + zSig, 8, 14, c.ink, 11);
      text(ctx, "watch the ball's rim and the thin pole on the right", 8, h - 8, c.mut, 11); },
    extra(bar, refresh) { const steps = [0.01, 0.1, 1, 10, 100]; slider(bar, "depth sigma step", 0, 4, 1, 0, (v) => { zSig = steps[v]; upsample(); refresh(); }); } };
  return run(el, d, animated);
};
