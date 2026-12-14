import { define, backdrop, vignette, tag, pal, clamp, mix, ease, rrect, dot, glowLine, W, H } from "../../../packages/visuals/src/kit.ts";
// 2D platformer camera modes run on the same player track: centre lock, smooth follow (exponential approach) and the push box
// (the camera moves only when the player leaves a box covering the middle 20% of the screen). One lane per mode shows the
// player, that camera's frame and the path the frame centre took over the last two seconds.
export default define({ domain: "camera", seed: 7, params: { pushBox: 0.2, smoothRate: 1.6, frames: 600 }, illustrative: true, animated: true, seconds: 10, stillAt: 0.47,
  alt: "Three stacked lanes show one jumping player moving right, stopping and turning back. In the centre-lock lane the camera frame stays glued to the player; in the smooth-follow lane the frame trails behind and overshoots less; in the push-box lane the frame holds still while the player moves inside the shaded middle box and only slides once the player pushes against its edge. A faint trail shows where each frame centre has been.",
  setup() { const N = 600, dt = 1 / 60; const px: number[] = [], py: number[] = []; let x = 0, v = 0;
    for (let i = 0; i < N; i++) { const t = i / N; const target = t < 0.3 ? 1 : t < 0.38 ? 0 : t < 0.55 ? -0.6 : t < 0.62 ? 0 : 1; v = mix(v, target * 300, 0.06); x += v * dt; px.push(x); py.push(Math.max(0, Math.sin(i * 0.06)) * 34); }
    const lock: number[] = [], smooth: number[] = [], push: number[] = []; let s = px[0], b = px[0]; const half = (0.2 * 360) / 2;
    for (let i = 0; i < N; i++) { lock.push(px[i]); s += (px[i] - s) * (1 - Math.exp(-1.6 * dt)); smooth.push(s); if (px[i] > b + half) b = px[i] - half; if (px[i] < b - half) b = px[i] + half; push.push(b); }
    return { px, py, lock, smooth, push, N }; },
  draw(g, s) {
    backdrop(g, "camera", false); const { ctx } = g; const p = pal("camera"); const N = s.N; const i = Math.min(N - 1, Math.floor((g.still ? 0.47 : g.t) * N));
    const view = 360, sc = 0.5, focus = s.px[i]; const sx = (x: number) => 380 + (x - focus) * sc;
    const lanes: [string, number[], string][] = [["centre lock", s.lock, "rgba(235,240,245,.85)"], ["smooth follow", s.smooth, "#7cc4ff"], ["push box (middle 20%)", s.push, p.glow]];
    lanes.forEach(([name, arr, col], L) => {
      const top = 14 + L * 116, ground = top + 92; ctx.save(); ctx.beginPath(); ctx.rect(150, top, 480, 104); ctx.clip();
      ctx.fillStyle = "rgba(255,255,255,.03)"; ctx.fillRect(150, top, 480, 104); ctx.fillStyle = "rgba(120,160,120,.28)"; ctx.fillRect(150, ground, 480, 6);
      for (let k = -40; k < 80; k++) { const wx = k * 60; const X = sx(wx); if (X < 140 || X > 640) continue; ctx.fillStyle = "rgba(255,255,255,.07)"; ctx.fillRect(X, ground - 26 - ((k + 40) % 3) * 16, 30, 8); }
      const trail: [number, number][] = []; for (let k = Math.max(0, i - 120); k <= i; k++) trail.push([sx(arr[k]), top + 52]); glowLine(ctx, trail, col, 1.5, 0);
      if (L === 2) { ctx.fillStyle = "rgba(120,230,170,.10)"; ctx.fillRect(sx(arr[i]) - 0.1 * view * sc, top + 8, 0.2 * view * sc, 88); }
      ctx.strokeStyle = col; ctx.lineWidth = 2; rrect(ctx, sx(arr[i]) - (view * sc) / 2, top + 6, view * sc, 92, 6); ctx.stroke();
      dot(ctx, sx(s.px[i]), ground - 7 - s.py[i], 6, "#ffb454", 10); ctx.restore();
      tag(g, name, 12, top + 40, { color: col, maxW: 134, size: 10 });
      tag(g, "lag " + Math.round(Math.abs(s.px[i] - arr[i])) + " px", 12, top + 66, { size: 9, maxW: 134 });
    });
    vignette(g, 0.3);
  } });
