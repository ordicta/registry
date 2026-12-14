import { run, C, rng, text, slider, type Demo } from "./kit.ts";
// Frustum culling, top-down: a camera turns; each box is tested against the left, right, near and far planes using the corner furthest along each plane normal.
export default (el: HTMLElement, animated: boolean) => {
  let fov = 60; const R = rng(9); const boxes = Array.from({ length: 60 }, () => [R() * 2 - 1, R() * 2 - 1, 0.02 + R() * 0.05]);
  const d: Demo = { frames: 480, fps: 30, aspect: 0.75, caption: "A turning camera keeps only the boxes inside its view", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const S = Math.min(w, h - 34) / 2.1, cx = w / 2, cy = (h - 34) / 2; const yaw = (k / 480) * Math.PI * 2, hf = (fov * Math.PI) / 360, near = 0.08, far = 0.9;
    const fx = Math.cos(yaw), fy = Math.sin(yaw); const nL: [number, number] = [Math.cos(yaw + hf - Math.PI / 2), Math.sin(yaw + hf - Math.PI / 2)], nR: [number, number] = [Math.cos(yaw - hf + Math.PI / 2), Math.sin(yaw - hf + Math.PI / 2)];
    const planes: [number, number, number][] = [[nL[0], nL[1], 0], [nR[0], nR[1], 0], [fx, fy, -near], [-fx, -fy, far]];
    let kept = 0; for (const [x, y, r] of boxes) { let ok = true; for (const [nx, ny, dd] of planes) { const px = nx > 0 ? x + r : x - r, py = ny > 0 ? y + r : y - r; if (nx * px + ny * py + dd < 0) { ok = false; break; } } if (ok) kept++;
      ctx.fillStyle = ok ? c.a1 : c.line; ctx.fillRect(cx + (x - r) * S, cy + (y - r) * S, 2 * r * S, 2 * r * S); }
    ctx.strokeStyle = c.a2; ctx.lineWidth = 2; ctx.beginPath(); const e = (a: number, d0: number) => [cx + Math.cos(a) * d0 * S / Math.cos(hf), cy + Math.sin(a) * d0 * S / Math.cos(hf)];
    const [ax, ay] = e(yaw - hf, near), [bx, by] = e(yaw - hf, far), [qx, qy] = e(yaw + hf, far), [dx, dy] = e(yaw + hf, near); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(qx, qy); ctx.lineTo(dx, dy); ctx.closePath(); ctx.stroke(); ctx.lineWidth = 1;
    ctx.fillStyle = c.a3; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 7); ctx.fill(); text(ctx, "drawn " + kept + " of " + boxes.length + " boxes (blue); grey ones skipped", 10, h - 10, c.mut, 12); },
    extra(bar, refresh) { slider(bar, "field of view", 30, 120, 5, fov, (v) => { fov = v; refresh(); }); } };
  return run(el, d, animated);
};
