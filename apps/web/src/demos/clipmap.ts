import { run, C, text, slider, type Demo } from "./kit.ts";
// Geometry clipmaps, top-down. A camera flies over a height map. Each level is a square grid of 16 x 16 cells centred on the camera; level l has cells 2^l times the finest size. Each level snaps its centre to a step of twice its own cell size, so its vertices always line up with the next coarser level, and only the ring outside the finer level is drawn. The orange band near each level's outer edge is where heights blend towards the coarser level. The counter compares the vertices drawn with a full-detail grid over the same area.
export default (el: HTMLElement, animated: boolean) => {
  let levels = 4; const N = 128; const hm = new Float32Array(N * N);
  { const h = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }; const vn = (x: number, y: number) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let s = 0, a = 0.5, f = 1 / 16; for (let o = 0; o < 5; o++) { s += a * vn(i * f, j * f); a *= 0.5; f *= 2; } hm[j * N + i] = s; } }
  let img: HTMLCanvasElement | null = null; const bake = () => { const cv = document.createElement("canvas"); cv.width = N; cv.height = N; const g = cv.getContext("2d")!; const id = g.createImageData(N, N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const z = hm[j * N + i], zx = hm[j * N + Math.min(N - 1, i + 1)] - z, zy = hm[Math.min(N - 1, j + 1) * N + i] - z; const sh = Math.max(0, Math.min(1, 0.6 - (zx + zy) * 6)); const k = (j * N + i) * 4; const base = z < 0.38 ? [40, 70, 110] : z < 0.5 ? [70, 110, 70] : z < 0.62 ? [110, 120, 80] : [150, 145, 140]; id.data[k] = base[0] * (0.5 + sh); id.data[k + 1] = base[1] * (0.5 + sh); id.data[k + 2] = base[2] * (0.5 + sh); id.data[k + 3] = 255; }
    g.putImageData(id, 0, 0); return cv; };
  const d: Demo = { frames: 600, fps: 30, aspect: 1.0, caption: "A camera flies over a height map; nested grids, each twice as coarse as the one inside, follow it and snap to their own grid step", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); img ??= bake();
    const t = (k / 600) * Math.PI * 2, camX = 64 + Math.cos(t) * 26 + Math.sin(t * 2) * 6, camY = 64 + Math.sin(t) * 18;
    const view = 128, S = Math.min(w, h - 26) / view, ox = (w - view * S) / 2, oy = 4; const X = (x: number) => ox + x * S, Y = (y: number) => oy + y * S;
    ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 0.85; ctx.drawImage(img, X(0), Y(0), view * S, view * S); ctx.globalAlpha = 1;
    const base = 1, cells = 16, half = cells / 2; let verts = 0; const snapped: [number, number][] = [];
    for (let l = 0; l < levels; l++) { const sp = base * 2 ** l, step = 2 * sp; const fx = Math.floor(camX / base) * base, fy = Math.floor(camY / base) * base; snapped.push([Math.round(fx / step) * step, Math.round(fy / step) * step]); }
    ctx.save(); ctx.beginPath(); ctx.rect(X(0), Y(0), view * S, view * S); ctx.clip();
    for (let l = levels - 1; l >= 0; l--) { const sp = base * 2 ** l, [cx, cy] = snapped[l], x0 = cx - half * sp, y0 = cy - half * sp, ext = cells * sp;
      const inner = l > 0 ? (() => { const s2 = base * 2 ** (l - 1), [ix, iy] = snapped[l - 1]; return [ix - half * s2, iy - half * s2, cells * s2]; })() : null;
      const band = sp * 1.6; ctx.fillStyle = c.a2; ctx.globalAlpha = 0.22; ctx.fillRect(X(x0), Y(y0), ext * S, band * S); ctx.fillRect(X(x0), Y(y0 + ext - band), ext * S, band * S); ctx.fillRect(X(x0), Y(y0), band * S, ext * S); ctx.fillRect(X(x0 + ext - band), Y(y0), band * S, ext * S); ctx.globalAlpha = 1;
      ctx.strokeStyle = [c.a1, c.a3, c.ink, c.mut, c.a2][l % 5]; ctx.lineWidth = l === 0 ? 0.6 : 0.9; ctx.globalAlpha = 0.75; ctx.beginPath();
      for (let i = 0; i <= cells; i++) { const gx = x0 + i * sp; for (let j = 0; j < cells; j++) { const gy = y0 + j * sp; if (inner && gx > inner[0] && gx < inner[0] + inner[2] && gy >= inner[1] && gy + sp <= inner[1] + inner[2]) continue; ctx.moveTo(X(gx), Y(gy)); ctx.lineTo(X(gx), Y(gy + sp)); } }
      for (let j = 0; j <= cells; j++) { const gy = y0 + j * sp; for (let i = 0; i < cells; i++) { const gx = x0 + i * sp; if (inner && gy > inner[1] && gy < inner[1] + inner[2] && gx >= inner[0] && gx + sp <= inner[0] + inner[2]) continue; ctx.moveTo(X(gx), Y(gy)); ctx.lineTo(X(gx + sp), Y(gy)); } }
      ctx.stroke(); ctx.globalAlpha = 1; ctx.lineWidth = 2; ctx.strokeRect(X(x0), Y(y0), ext * S, ext * S);
      verts += (cells + 1) * (cells + 1) - (inner ? (cells / 2 - 1) * (cells / 2 - 1) : 0); }
    ctx.restore(); ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(X(camX), Y(camY), 5, 0, 6.283); ctx.fill(); ctx.strokeStyle = c.bg; ctx.lineWidth = 1.5; ctx.stroke();
    const area = cells * 2 ** (levels - 1); const full = (area + 1) * (area + 1);
    text(ctx, "about " + verts + " vertices drawn vs " + full.toLocaleString() + " at full detail", 8, h - 8, c.mut, 12); },
    extra(bar, refresh) { slider(bar, "levels", 2, 5, 1, levels, (v) => { levels = v; refresh(); }); } };
  return run(el, d, animated);
};
