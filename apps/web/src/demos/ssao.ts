import { run, C, rng, text, slider, type Demo } from "./kit.ts";
// SSAO in 2D, side view: a height-field surface; for a probe point moving along it, a half-disc of kernel samples follows the normal and each sample is blocked if it lies below the surface by less than the range limit. The strip below shows the result for every column.
export default (el: HTMLElement, animated: boolean) => {
  let radius = 0.12, n = 16; const R = rng(5);
  const surf = (x: number) => (x > 0.62 ? 0.25 : 0.72 - 0.08 * Math.sin(x * 14) - (x > 0.3 && x < 0.42 ? 0.18 : 0));
  const kern = () => Array.from({ length: 48 }, (_, i) => { const a = R() * Math.PI, s = 0.1 + 0.9 * (i / 48) ** 2; return [Math.cos(a) * s, Math.sin(a) * s]; }); const K = kern();
  const ao = (x: number) => { const y = surf(x), dl = (surf(x + 0.005) - surf(x - 0.005)) / 0.01; let nx = dl, ny = -1; const l = Math.hypot(nx, ny); nx /= l; ny /= l; const tx = -ny, ty = nx; let b = 0;
    for (let i = 0; i < n; i++) { const [kx, ky] = K[i]; const sx = x + (tx * kx + nx * ky) * radius, sy = y + (ty * kx + ny * ky) * radius; const d = sy - surf(sx); if (d > 0.002 && d < radius * 1.5) b++; } return { y, nx, ny, tx, ty, occ: b / n }; };
  const d: Demo = { frames: 360, fps: 30, aspect: 0.72, caption: "A half-disc of samples follows the surface; samples inside the wall or floor count as blocked", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const H = h - 70;
    ctx.fillStyle = c.line; ctx.beginPath(); ctx.moveTo(0, H); for (let i = 0; i <= 200; i++) { const x = i / 200; ctx.lineTo(x * w, surf(x) * H); } ctx.lineTo(w, H); ctx.closePath(); ctx.fill();
    const px = 0.05 + 0.9 * (0.5 - 0.5 * Math.cos((k / 360) * Math.PI * 2)); const p = ao(px);
    for (let i = 0; i < n; i++) { const [kx, ky] = K[i]; const sx = px + (p.tx * kx + p.nx * ky) * radius, sy = p.y + (p.ty * kx + p.ny * ky) * radius; const dd = sy - surf(sx); ctx.fillStyle = dd > 0.002 && dd < radius * 1.5 ? c.a2 : c.a1; ctx.beginPath(); ctx.arc(sx * w, sy * H, 3, 0, 7); ctx.fill(); }
    ctx.fillStyle = c.a3; ctx.beginPath(); ctx.arc(px * w, p.y * H, 5, 0, 7); ctx.fill();
    for (let i = 0; i < w; i += 2) { const v = 1 - ao(i / w).occ; ctx.fillStyle = "rgb(" + [0, 0, 0].map(() => Math.round(30 + 200 * v)).join(",") + ")"; ctx.fillRect(i, H + 8, 2, 22); }
    text(ctx, "probe: " + Math.round(p.occ * 100) + "% of " + n + " samples blocked (orange); strip: AO per column", 10, h - 12, c.mut, 12); },
    extra(bar, refresh) { slider(bar, "radius", 0.04, 0.25, 0.01, radius, (v) => { radius = v; refresh(); }); slider(bar, "samples", 4, 48, 4, n, (v) => { n = v; refresh(); }); } };
  return run(el, d, animated);
};
