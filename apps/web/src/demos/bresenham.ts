import { run, C, text, btn, rng, type Demo } from "./kit.ts";
// Ray-cast field of view with Bresenham lines, as libtcod does it (src/libtcod/bresenham_c.c and fov_circular_raycasting.c,
// BSD-3-Clause). Line setup: steps are the signs of dx and dy, error = |major delta|, then both deltas are doubled. Each step
// moves one cell on the major axis, subtracts |2 x minor| from the error, and when it goes negative also moves on the minor
// axis and adds |2 x major|. The viewer casts one line to every cell on the border of the square around it (radius 9),
// marking transparent cells visible and stopping at the first wall. The animation casts the rays one after another.
const GW = 25, GH = 15, R = 9;
export function line(x0: number, y0: number, x1: number, y1: number) { let dx = x1 - x0, dy = y1 - y0; const sx = Math.sign(dx), sy = Math.sign(dy); const xMajor = sx * dx > sy * dy; let e = xMajor ? sx * dx : sy * dy; dx *= 2; dy *= 2;
  const out: [number, number][] = []; let x = x0, y = y0;
  for (;;) { if (xMajor) { if (x === x1) break; x += sx; e -= sy * dy; if (e < 0) { y += sy; e += sx * dx; } } else { if (y === y1) break; y += sy; e -= sx * dx; if (e < 0) { x += sx; e += sy * dy; } } out.push([x, y]); }
  return out; }
function border(px: number, py: number) { const x0 = px - R, y0 = py - R, x1 = px + R + 1, y1 = py + R + 1; const b: [number, number][] = [];
  for (let x = x0; x < x1; x++) b.push([x, y0]); for (let y = y0 + 1; y < y1; y++) b.push([x1 - 1, y]); for (let x = x1 - 2; x >= x0; x--) b.push([x, y1 - 1]); for (let y = y1 - 2; y > y0; y--) b.push([x0, y]); return b; }
export default (el: HTMLElement, animated: boolean) => {
  let seed = 4, wall: Uint8Array, vx = 12, vy = 7;
  const make = () => { const r = rng(seed); wall = new Uint8Array(GW * GH); for (let i = 0; i < GW * GH; i++) wall[i] = r() < 0.16 ? 1 : 0; for (let k = 0; k < 4; k++) { const x = 2 + Math.floor(r() * (GW - 6)), y = 1 + Math.floor(r() * (GH - 3)); for (let j = 0; j < 4; j++) wall[y * GW + x + j] = 1; } wall[vy * GW + vx] = 0; };
  make(); const rays = () => border(vx, vy); const N = 4 * 2 * R + 30;
  const d: Demo = { frames: N, fps: 20, aspect: 0.7, caption: "Field of view by casting Bresenham lines, as libtcod does. The viewer (orange) casts a straight grid line to each cell on the border of the square around it, one after another. Each line steps one cell along its longer axis every time and sideways only when its error counter goes negative; cells it crosses light up until it hits a wall (dark). The current line is drawn with its cells outlined. Far from the viewer some cells fall between neighbouring lines and stay dark, which is a known weakness of this method.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const top = 20, cs = Math.min((w - 16) / GW, (h - top - 8) / GH), ox = (w - cs * GW) / 2;
      const B = rays(), n = Math.min(B.length, k); const vis = new Uint8Array(GW * GH); vis[vy * GW + vx] = 1; let cur: [number, number][] = [];
      for (let i = 0; i < n; i++) { const L = line(vx, vy, B[i][0], B[i][1]); const seen: [number, number][] = []; for (const [x, y] of L) { if (x < 0 || y < 0 || x >= GW || y >= GH) break; if ((x - vx) ** 2 + (y - vy) ** 2 > R * R) break; seen.push([x, y]); vis[y * GW + x] = 1; if (wall[y * GW + x]) break; } if (i === n - 1) cur = seen; }
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x; ctx.fillStyle = wall[i] ? (vis[i] ? c.mut : c.line) : vis[i] ? c.a1 : c.bg; ctx.globalAlpha = wall[i] ? 1 : vis[i] ? 0.35 : 1; ctx.fillRect(ox + x * cs + 0.5, top + y * cs + 0.5, cs - 1, cs - 1); }
      ctx.globalAlpha = 1; ctx.strokeStyle = c.line; ctx.lineWidth = 1; for (let y = 0; y <= GH; y++) { ctx.beginPath(); ctx.moveTo(ox, top + y * cs); ctx.lineTo(ox + GW * cs, top + y * cs); ctx.stroke(); }
      ctx.strokeStyle = c.a2; ctx.lineWidth = 1.5; for (const [x, y] of cur) ctx.strokeRect(ox + x * cs + 2, top + y * cs + 2, cs - 4, cs - 4);
      if (n > 0 && n <= B.length) { const [tx, ty] = B[n - 1]; ctx.beginPath(); ctx.moveTo(ox + (vx + 0.5) * cs, top + (vy + 0.5) * cs); ctx.lineTo(ox + (tx + 0.5) * cs, top + (ty + 0.5) * cs); ctx.stroke(); }
      ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(ox + (vx + 0.5) * cs, top + (vy + 0.5) * cs, cs * 0.35, 0, Math.PI * 2); ctx.fill();
      let lit = 0; for (let i = 0; i < GW * GH; i++) lit += vis[i]; text(ctx, "rays cast " + n + " / " + B.length + ", cells seen " + lit, 8, 14, c.ink, 11); },
    extra(bar, refresh) { btn(bar, "New map", () => { seed++; make(); refresh(); }); btn(bar, "Move viewer", () => { const r = rng(seed * 7 + vx); for (let t = 0; t < 50; t++) { const x = 2 + Math.floor(r() * (GW - 4)), y = 2 + Math.floor(r() * (GH - 4)); if (!wall[y * GW + x]) { vx = x; vy = y; break; } } refresh(); }); } };
  return run(el, d, animated);
};
