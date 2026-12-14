import { run, C, text, slider, type Demo } from "./kit.ts";
// Cascaded shadow maps from above: the camera turns, the frustum is cut by the practical split scheme, and each slice gets a square, texel-snapped shadow camera.
export default (el: HTMLElement, animated: boolean) => {
  let n = 4, lambda = 0.5; const near = 1, far = 100, fov = 0.9, map = 32;
  const splits = () => { const o = [near]; for (let i = 1; i <= n; i++) { const u = near + (far - near) * i / n, l = near * (far / near) ** (i / n); o.push(i === n ? far : u + (l - u) * lambda); } return o; };
  const d: Demo = { frames: 360, fps: 24, aspect: 0.8, caption: "Cascaded shadow maps following a turning camera", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const s = Math.min(w, h - 40) / 220, ox = w / 2, oy = (h - 40) / 2 + 4; const yaw = Math.sin(k / 360 * Math.PI * 2) * 0.9 - Math.PI / 2, cx = Math.sin(k / 360 * Math.PI * 4) * 10, cy = 60;
    const P = (x: number, y: number): [number, number] => [ox + x * s, oy + y * s]; const sp = splits(); const t = Math.tan(fov / 2); const cols = [c.a1, c.a2, c.a3, c.ink, c.a1, c.a2];
    for (let i = 0; i < n; i++) { const a = sp[i], b = sp[i + 1]; const cs = [[a, -a * t], [a, a * t], [b, b * t], [b, -b * t]].map(([z, x]) => [cx + Math.cos(yaw) * z - Math.sin(yaw) * x, cy + Math.sin(yaw) * z + Math.cos(yaw) * x]);
      ctx.fillStyle = cols[i]; ctx.globalAlpha = 0.18; ctx.beginPath(); cs.forEach((q, j) => { const [X, Y] = P(q[0], q[1]); j ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.fill(); ctx.globalAlpha = 1;
      const side = Math.max(2 * b * t, Math.hypot(b - a, a * t + b * t)); const tex = side / map; let mx = 0, my = 0; cs.forEach((q) => { mx += q[0] / 4; my += q[1] / 4; }); mx = Math.floor(mx / tex) * tex; my = Math.floor(my / tex) * tex;
      ctx.strokeStyle = cols[i]; ctx.lineWidth = 1.5; const [X, Y] = P(mx - side / 2, my - side / 2); ctx.strokeRect(X, Y, side * s, side * s); text(ctx, "C" + (i + 1), X + 3, Y + 12, cols[i], 11); }
    const [CX, CY] = P(cx, cy); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(CX, CY, 4, 0, 7); ctx.fill();
    text(ctx, "splits " + sp.slice(1).map((v) => v.toFixed(1)).join(", ") + " (near 1, far 100)", 10, h - 24, c.ink, 12); text(ctx, "squares = one shadow map each, snapped to texels", 10, h - 8, c.mut, 11); },
    extra(bar, refresh) { slider(bar, "cascades", 2, 6, 1, n, (v) => { n = v; refresh(); }); slider(bar, "lambda", 0, 1, 0.1, lambda, (v) => { lambda = v; refresh(); }); } };
  return run(el, d, animated);
};
