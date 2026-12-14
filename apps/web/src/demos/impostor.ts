import { run, C, text, btn, type Demo } from "./kit.ts";
// Octahedral impostors, in software. A small "tree" (trunk plus three leaf spheres) is baked once into an atlas of
// 8 x 8 views. Each view's direction comes from a hemisphere octahedral fold of its grid cell, and each view is an
// orthographic ray-cast picture of the object. While the camera orbits, the camera direction is folded back to a
// grid position; the three frames of the grid triangle it falls in are blended with the add-on's weights. The left
// panel is the real object ray cast from the current direction, the right is the impostor. "Nearest frame" turns the
// blend off so the popping between views shows.
type V = [number, number, number];
const FR = 8, RES = 28, OUT = 56;
const SPH: { c: V; r: number; col: V }[] = [{ c: [0, 1.05, 0], r: 0.55, col: [0.3, 0.72, 0.38] }, { c: [0.32, 0.72, 0.18], r: 0.42, col: [0.36, 0.8, 0.42] }, { c: [-0.3, 0.68, -0.2], r: 0.4, col: [0.26, 0.62, 0.34] }, { c: [0.05, 0.62, 0.38], r: 0.3, col: [0.9, 0.55, 0.3] }];
const norm = (v: V): V => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
// grid (0..1) to direction, hemisphere fold, as in the add-on's octa_hemisphere_enc
const gridToDir = (u: number, v: number): V => { const x = u - v, z = -1 + u + v; return norm([x, 1 - Math.abs(x) - Math.abs(z), z]); };
// direction to grid, hemisphere, as in VecToHemiSphereOct then bias to 0..1
const dirToGrid = (d: V): [number, number] => { const y = Math.max(d[1], 0.001); const n = norm([d[0], y, d[2]]); const s = Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2]); const ox = n[0] / s, oz = n[2] / s; return [(ox + oz + 1) / 2, (oz - ox + 1) / 2]; };
function shoot(o: V, d: V): V | null { let best = 1e9, col: V | null = null, nrm: V = [0, 1, 0];
  for (const s of SPH) { const oc: V = [o[0] - s.c[0], o[1] - s.c[1], o[2] - s.c[2]]; const b = oc[0] * d[0] + oc[1] * d[1] + oc[2] * d[2], cc = oc[0] ** 2 + oc[1] ** 2 + oc[2] ** 2 - s.r * s.r, hh = b * b - cc; if (hh < 0) continue; const t = -b - Math.sqrt(hh); if (t > 0 && t < best) { best = t; col = s.col; nrm = norm([o[0] + d[0] * t - s.c[0], o[1] + d[1] * t - s.c[1], o[2] + d[2] * t - s.c[2]]); } }
  // trunk: vertical cylinder radius 0.09 from y 0 to 0.7
  const a = d[0] ** 2 + d[2] ** 2, bb = o[0] * d[0] + o[2] * d[2], cc = o[0] ** 2 + o[2] ** 2 - 0.0081, hh = bb * bb - a * cc; if (a > 1e-9 && hh >= 0) { const t = (-bb - Math.sqrt(hh)) / a, y = o[1] + d[1] * t; if (t > 0 && t < best && y > 0 && y < 0.7) { best = t; col = [0.45, 0.3, 0.2]; nrm = norm([o[0] + d[0] * t, 0, o[2] + d[2] * t]); } }
  if (!col) return null; const L = norm([0.5, 0.8, 0.3]); const lam = Math.max(0, nrm[0] * L[0] + nrm[1] * L[1] + nrm[2] * L[2]) * 0.75 + 0.3; return [col[0] * lam, col[1] * lam, col[2] * lam]; }
// orthographic picture of the object seen from direction dir (pointing from object to camera)
function view(dir: V, res: number, out: Float32Array, off: number) { const f: V = [-dir[0], -dir[1], -dir[2]]; let r = norm([f[2], 0, -f[0]]); if (Math.abs(f[1]) > 0.999) r = [1, 0, 0]; const u: V = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
  for (let y = 0; y < res; y++) for (let x = 0; x < res; x++) { const sx = ((x + 0.5) / res * 2 - 1) * 0.95, sy = (1 - (y + 0.5) / res * 2) * 0.95; const o: V = [0 + dir[0] * 3 + r[0] * sx + u[0] * sy, 0.7 + dir[1] * 3 + r[1] * sx + u[1] * sy, dir[2] * 3 + r[2] * sx + u[2] * sy]; const c = shoot(o, f); const i = off + (y * res + x) * 4; if (c) { out[i] = c[0]; out[i + 1] = c[1]; out[i + 2] = c[2]; out[i + 3] = 1; } else out[i + 3] = 0; } }
export default (el: HTMLElement, animated: boolean) => {
  const atlas = new Float32Array(FR * FR * RES * RES * 4); for (let j = 0; j < FR; j++) for (let i = 0; i < FR; i++) view(gridToDir(i / (FR - 1), j / (FR - 1)), RES, atlas, (j * FR + i) * RES * RES * 4);
  const acv = document.createElement("canvas"); acv.width = FR * RES; acv.height = FR * RES; const ag = acv.getContext("2d")!; const aimg = ag.createImageData(FR * RES, FR * RES);
  for (let j = 0; j < FR; j++) for (let i = 0; i < FR; i++) for (let y = 0; y < RES; y++) for (let x = 0; x < RES; x++) { const s = ((j * FR + i) * RES * RES + y * RES + x) * 4, o = ((j * RES + y) * FR * RES + i * RES + x) * 4; aimg.data[o] = atlas[s] * 255; aimg.data[o + 1] = atlas[s + 1] * 255; aimg.data[o + 2] = atlas[s + 2] * 255; aimg.data[o + 3] = atlas[s + 3] ? 255 : 40; }
  ag.putImageData(aimg, 0, 0);
  const real = new Float32Array(OUT * OUT * 4); const rcv = document.createElement("canvas"); rcv.width = OUT; rcv.height = OUT; const rg = rcv.getContext("2d")!; const rimg = rg.createImageData(OUT, OUT);
  const icv = document.createElement("canvas"); icv.width = OUT; icv.height = OUT; const ig = icv.getContext("2d")!; const iimg = ig.createImageData(OUT, OUT);
  let blend = true; let bBtn: HTMLButtonElement | null = null;
  const d: Demo = { frames: 720, fps: 30, aspect: 1.02, caption: "A camera circles a small tree; the left view is the real object, the right is an impostor blended from the three nearest of 64 baked views shown in the atlas", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const a = (k / 720) * Math.PI * 2, el2 = 0.35 + 0.3 * Math.sin(a * 2); const dir = norm([Math.cos(a) * Math.cos(el2), Math.sin(el2), Math.sin(a) * Math.cos(el2)]);
    view(dir, OUT, real, 0); for (let i = 0; i < OUT * OUT; i++) { rimg.data[i * 4] = real[i * 4] * 255; rimg.data[i * 4 + 1] = real[i * 4 + 1] * 255; rimg.data[i * 4 + 2] = real[i * 4 + 2] * 255; rimg.data[i * 4 + 3] = real[i * 4 + 3] * 255; } rg.putImageData(rimg, 0, 0);
    const [gu, gv] = dirToGrid(dir); const gx = Math.min(FR - 1, Math.max(0, gu * (FR - 1))), gy = Math.min(FR - 1, Math.max(0, gv * (FR - 1))); const fx0 = Math.min(Math.floor(gx), FR - 1), fy0 = Math.min(Math.floor(gy), FR - 1), tx = gx - fx0, ty = gy - fy0;
    let wts = [Math.min(1 - tx, 1 - ty), Math.abs(tx - ty), Math.min(tx, ty)]; const flip = Math.ceil(tx - ty) > 0; const f2: [number, number] = [Math.min(FR - 1, fx0 + (flip ? 1 : 0)), Math.min(FR - 1, fy0 + (flip ? 0 : 1))]; const f3: [number, number] = [Math.min(FR - 1, fx0 + 1), Math.min(FR - 1, fy0 + 1)]; const frames: [number, number][] = [[fx0, fy0], f2, f3];
    if (!blend) { const m = wts.indexOf(Math.max(...wts)); wts = wts.map((_, i) => (i === m ? 1 : 0)); }
    for (let y = 0; y < OUT; y++) for (let x = 0; x < OUT; x++) { const sx = Math.min(RES - 1, Math.floor((x / OUT) * RES)), sy = Math.min(RES - 1, Math.floor((y / OUT) * RES)); let r = 0, g = 0, b = 0, al = 0;
      for (let q = 0; q < 3; q++) { if (wts[q] <= 0) continue; const s = ((frames[q][1] * FR + frames[q][0]) * RES * RES + sy * RES + sx) * 4; r += atlas[s] * wts[q]; g += atlas[s + 1] * wts[q]; b += atlas[s + 2] * wts[q]; al += atlas[s + 3] * wts[q]; }
      const o = (y * OUT + x) * 4; const cut = al > 0.5 ? 1 / al : 0; iimg.data[o] = r * cut * 255; iimg.data[o + 1] = g * cut * 255; iimg.data[o + 2] = b * cut * 255; iimg.data[o + 3] = al > 0.5 ? 255 : 0; }
    ig.putImageData(iimg, 0, 0);
    const half = (w - 30) / 2, vs = Math.min(half, h * 0.36); ctx.imageSmoothingEnabled = true; ctx.drawImage(rcv, 10, 24, vs, vs); ctx.drawImage(icv, w - 10 - vs, 24, vs, vs); text(ctx, "real object", 10, 16, c.mut, 11); text(ctx, blend ? "impostor, 3 views blended" : "impostor, nearest view", w - 10, 16, c.mut, 11, "right");
    const ay = 24 + vs + 14, as = Math.min(w - 20, h - ay - 46), ax = (w - as) / 2; ctx.drawImage(acv, ax, ay, as, as); const cs = as / FR;
    ctx.lineWidth = 2; frames.forEach((f, q) => { if (wts[q] <= 0) return; ctx.strokeStyle = q === 0 ? c.a2 : c.a1; ctx.globalAlpha = 0.4 + 0.6 * wts[q]; ctx.strokeRect(ax + f[0] * cs + 1, ay + f[1] * cs + 1, cs - 2, cs - 2); }); ctx.globalAlpha = 1;
    ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(ax + (gx + 0.5) * cs, ay + (gy + 0.5) * cs, 4, 0, 6.283); ctx.fill();
    text(ctx, "atlas of 64 baked views; dot = camera direction", 10, ay + as + 16, c.mut, 10);
    text(ctx, "weights " + wts.map((v) => v.toFixed(2)).join(" + ") + " = 1", 10, ay + as + 32, c.ink, 11); },
    extra(bar, refresh) { bBtn = btn(bar, "Nearest frame", () => { blend = !blend; if (bBtn) bBtn.textContent = blend ? "Nearest frame" : "Blend 3"; refresh(); }); } };
  return run(el, d, animated);
};
