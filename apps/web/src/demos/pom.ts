import { run, C, text, slider, type Demo } from "./kit.ts";
// Parallax occlusion mapping, in software. A brick height map (256 x 256, wrapping) is drawn on a flat patch while the
// view direction circles. The right side runs the Godot-style loop per pixel: the layer count blends from max to min as
// the view faces the surface, the texture coordinate steps along the view's xy until the layer depth reaches
// 1 - height, and the last two steps are blended. The left side samples the same textures with no offset. The strip
// below is a side cut through the patch's middle row showing the steps for the centre pixel.
const N = 256; const HM = new Float32Array(N * N), COL = new Float32Array(N * N * 3);
{ const hh = (x: number, y: number) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const row = Math.floor(y / 32), bx = (x + (row % 2) * 32) % N, col = Math.floor(bx / 64); const ex = Math.min(bx % 64, 63 - (bx % 64)), ey = Math.min(y % 32, 31 - (y % 32)); const e = Math.min(ex, ey); const brick = Math.min(1, Math.max(0, (e - 3) / 4)); const r = hh(col, row); const hgt = brick * (0.82 + 0.12 * r + 0.06 * hh(x >> 2, y >> 2)); const i = y * N + x; HM[i] = hgt;
    const m = brick > 0 ? 1 : 0; COL[i * 3] = m ? 0.55 + 0.25 * r : 0.42; COL[i * 3 + 1] = m ? 0.22 + 0.1 * r : 0.4; COL[i * 3 + 2] = m ? 0.16 + 0.06 * r : 0.38; } }
const samp = (u: number, v: number) => { const x = (((u * N) % N) + N) % N, y = (((v * N) % N) + N) % N; const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, x1 = (x0 + 1) % N, y1 = (y0 + 1) % N; return (HM[y0 * N + x0] * (1 - fx) + HM[y0 * N + x1] * fx) * (1 - fy) + (HM[y1 * N + x0] * (1 - fx) + HM[y1 * N + x1] * fx) * fy; };
type Steps = { pts: [number, number][]; u: number };
function pom(u: number, v: number, vx: number, vy: number, vz: number, scale: number, minL: number, maxL: number, keep?: Steps) {
  const layers = maxL + (minL - maxL) * Math.abs(vz), ld = 1 / layers; const du = (vx * scale) / layers, dv = (vy * scale) / layers;
  let ou = u, ov = v, depth = 1 - samp(ou, ov), cur = 0; keep?.pts.push([ou, cur]);
  let guard = 0; while (cur < depth && guard++ < 128) { ou -= du; ov -= dv; depth = 1 - samp(ou, ov); cur += ld; keep?.pts.push([ou, cur]); }
  const pu = ou + du, pv = ov + dv; const after = depth - cur, before = 1 - samp(pu, pv) - cur + ld; const wgt = after / (after - before || 1e-6);
  const fu = ou + (pu - ou) * wgt, fv = ov + (pv - ov) * wgt; if (keep) keep.u = fu; return [fu, fv, guard] as const;
}
export default (el: HTMLElement, animated: boolean) => {
  let maxL = 32; const minL = 8, scale = 0.06, GW = 112, GH = 64;
  const cv = document.createElement("canvas"); cv.width = GW; cv.height = GH; const g = cv.getContext("2d")!; const img = g.createImageData(GW, GH);
  const d: Demo = { frames: 480, fps: 30, aspect: 0.92, caption: "A flat brick patch: the left side has no parallax, the right side steps a ray through the height map per pixel; the strip below shows the steps for one pixel as the view swings round", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h);
    const a = (k / 480) * Math.PI * 2, tilt = 0.55 + 0.4 * Math.sin(a * 2) * 0.5 + 0.2; const vx = Math.cos(a) * Math.sin(tilt), vy = Math.sin(a) * Math.sin(tilt) * 0.6, vz = Math.cos(tilt);
    const Lx = -0.5, Ly = -0.6, Lz = 0.62; let steps = 0, px = 0;
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const u = x / GW * 1.4, v = y / GH * 0.8; let su = u, sv = v; if (x >= GW / 2) { const r = pom(u, v, vx, vy, vz, scale, minL, maxL); su = r[0]; sv = r[1]; steps += r[2]; px++; }
      const tx = ((Math.floor(su * N) % N) + N) % N, ty = ((Math.floor(sv * N) % N) + N) % N, ti = ty * N + tx; const gx = samp(su + 1 / N, sv) - samp(su - 1 / N, sv), gy = samp(su, sv + 1 / N) - samp(su, sv - 1 / N); const nx = -gx * 6, ny = -gy * 6, nz = 1, nl = Math.hypot(nx, ny, nz); const lam = Math.max(0, (nx * Lx + ny * Ly + nz * Lz) / nl) * 0.85 + 0.25; const o = (y * GW + x) * 4;
      img.data[o] = Math.min(255, COL[ti * 3] * lam * 255); img.data[o + 1] = Math.min(255, COL[ti * 3 + 1] * lam * 255); img.data[o + 2] = Math.min(255, COL[ti * 3 + 2] * lam * 255); img.data[o + 3] = 255; }
    g.putImageData(img, 0, 0); const pw = w - 20, ph = Math.round(pw * GH / GW); ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, 10, 22, pw, ph);
    ctx.fillStyle = c.a2; ctx.fillRect(10 + pw / 2 - 1, 22, 2, ph); text(ctx, "no parallax", 12, 16, c.mut, 11); text(ctx, "parallax occlusion", w - 12, 16, c.mut, 11, "right");
    const sy = 22 + ph + 14, sh = h - sy - 34, keep: Steps = { pts: [], u: 0 }; const u0 = 0.98; pom(u0, 0.4, vx, vy, vz, scale, minL, maxL, keep);
    const span = 0.22, X = (u: number) => 10 + ((u - (u0 - span)) / (span * 2)) * pw, Y = (dd: number) => sy + dd * sh;
    ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.strokeRect(10, sy, pw, sh); ctx.strokeStyle = c.a3; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 120; i++) { const u = u0 - span + (i / 120) * span * 2; const yy = Y(1 - samp(u, 0.4)); i ? ctx.lineTo(X(u), yy) : ctx.moveTo(X(u), yy); } ctx.stroke();
    const show = keep.pts.length; ctx.strokeStyle = c.a1; ctx.lineWidth = 1.5; ctx.beginPath(); keep.pts.slice(0, show).forEach(([u, dd], i) => (i ? ctx.lineTo(X(u), Y(dd)) : ctx.moveTo(X(u), Y(dd)))); ctx.stroke();
    keep.pts.forEach(([u, dd], i) => { ctx.fillStyle = i === keep.pts.length - 1 ? c.a2 : c.a1; ctx.beginPath(); ctx.arc(X(u), Y(dd), 3, 0, 6.283); ctx.fill(); });
    ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(keep.u), sy); ctx.lineTo(X(keep.u), sy + sh); ctx.stroke();
    text(ctx, "purple: surface, dots: steps, white: hit", 10, sy + sh + 14, c.mut, 11);
    text(ctx, Math.round(maxL + (minL - maxL) * Math.abs(vz)) + " layers here, " + (steps / Math.max(1, px)).toFixed(1) + " steps per pixel", 10, h - 6, c.mut, 11); },
    extra(bar, refresh) { slider(bar, "max layers", 8, 64, 4, maxL, (v) => { maxL = v; refresh(); }); } };
  return run(el, d, animated);
};
