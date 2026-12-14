import { run, C, text, slider, type Demo } from "./kit.ts";
// Marching squares, the 2D version of marching cubes: three moving blobs make a density field; each grid cell builds a 4-bit case from its corners and places edge points by linear interpolation.
export default (el: HTMLElement, animated: boolean) => {
  let level = 1, N = 28;
  const d: Demo = { frames: 360, fps: 30, aspect: 0.7, caption: "Marching squares, the 2D version of marching cubes, tracing blobs", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const t = (k / 360) * Math.PI * 2;
    const B = [[0.35 + 0.15 * Math.cos(t), 0.5 + 0.2 * Math.sin(2 * t), 0.012], [0.65 + 0.12 * Math.sin(t), 0.45 + 0.15 * Math.cos(t), 0.01], [0.5, 0.5 + 0.25 * Math.sin(t + 1), 0.008]];
    const S = Math.min(w, h - 34), ox = (w - S) / 2, cs = S / N; const f = (i: number, j: number) => { const x = i / N, y = j / N; let v = 0; for (const [bx, by, r] of B) v += r / ((x - bx) ** 2 + (y - by) ** 2 + 1e-4); return v; };
    const F: number[][] = []; for (let i = 0; i <= N; i++) { F.push([]); for (let j = 0; j <= N; j++) F[i].push(f(i, j)); }
    ctx.fillStyle = c.a1; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { ctx.globalAlpha = F[i][j] >= level ? 0.9 : 0.18; ctx.fillRect(ox + i * cs - 1.5, j * cs - 1.5, 3, 3); } ctx.globalAlpha = 1;
    const lp = (a: number, b: number) => (level - a) / (b - a); ctx.strokeStyle = c.a2; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = F[i][j], b = F[i + 1][j], e = F[i + 1][j + 1], g = F[i][j + 1]; const P: [number, number][] = [];
      if ((a >= level) !== (b >= level)) P.push([i + lp(a, b), j]); if ((b >= level) !== (e >= level)) P.push([i + 1, j + lp(b, e)]); if ((g >= level) !== (e >= level)) P.push([i + lp(g, e), j + 1]); if ((a >= level) !== (g >= level)) P.push([i, j + lp(a, g)]);
      for (let q = 0; q + 1 < P.length; q += 2) { ctx.moveTo(ox + P[q][0] * cs, P[q][1] * cs); ctx.lineTo(ox + P[q + 1][0] * cs, P[q + 1][1] * cs); } }
    ctx.stroke(); ctx.lineWidth = 1; text(ctx, "bright dots: inside; orange: surface at level " + level.toFixed(1) + ", " + N + " x " + N + " cells", 10, h - 10, c.mut, 12); },
    extra(bar, refresh) { slider(bar, "surface level", 0.5, 3, 0.1, level, (v) => { level = v; refresh(); }); slider(bar, "grid cells", 8, 48, 4, N, (v) => { N = v; refresh(); }); } };
  return run(el, d, animated);
};
