import { run, C, text, slider, btn, rng, type Demo } from "./kit.ts";
// Recursive shadowcasting, ported line for line from rot.js 2.2.1 (src/fov/recursive-shadowcasting.ts). The view is
// split into eight 45-degree wedges; each wedge is scanned row by row outwards between a start and an end slope.
// Meeting a wall starts a new scan one row further whose light ends at that wall; leaving a wall moves the start
// slope past it. rot.js scans to radius + 1 and reports cells with dx^2 + dy^2 below (radius + 1)^2. The viewer walks
// a route through the map; cells seen once stay dimly remembered. Tap an open cell to put the viewer there.
const GW = 40, GH = 24, F = 360;
export function fov(pass: (x: number, y: number) => boolean, sx: number, sy: number, radius: number, cb: (x: number, y: number) => void) {
  cb(sx, sy); const R = radius + 1; const OCT = [[-1, 0, 0, 1], [0, -1, 1, 0], [0, -1, -1, 0], [-1, 0, 0, -1], [1, 0, 0, -1], [0, 1, -1, 0], [0, 1, 1, 0], [1, 0, 0, 1]];
  const cast = (row: number, vs: number, ve: number, xx: number, xy: number, yx: number, yy: number) => { if (vs < ve) return;
    for (let i = row; i <= R; i++) { let dx = -i - 1; const dy = -i; let blocked = false, ns = 0;
      while (dx <= 0) { dx += 1; const mx = sx + dx * xx + dy * xy, my = sy + dx * yx + dy * yy; const ss = (dx - 0.5) / (dy + 0.5), se = (dx + 0.5) / (dy - 0.5);
        if (se > vs) continue; if (ss < ve) break; if (dx * dx + dy * dy < R * R) cb(mx, my);
        if (!blocked) { if (!pass(mx, my) && i < R) { blocked = true; cast(i + 1, vs, ss, xx, xy, yx, yy); ns = se; } }
        else { if (!pass(mx, my)) { ns = se; continue; } blocked = false; vs = ns; } }
      if (blocked) break; } };
  for (const o of OCT) cast(1, 1, 0, o[0], o[1], o[2], o[3]);
}
export default (el: HTMLElement, animated: boolean) => {
  let seed = 5, radius = 10; let wall = new Uint8Array(GW * GH); let route: number[] = []; let seenAt: Uint16Array = new Uint16Array(0); let manual = -1;
  const inb = (x: number, y: number) => x >= 0 && y >= 0 && x < GW && y < GH; const pass = (x: number, y: number) => inb(x, y) && !wall[y * GW + x];
  const bfs = (a: number, b: number) => { const par = new Int32Array(GW * GH).fill(-2); par[a] = -1; const q = [a]; for (let h = 0; h < q.length; h++) { const c = q[h]; if (c === b) break; const x = c % GW, y = (c / GW) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (pass(X, Y) && par[Y * GW + X] === -2) { par[Y * GW + X] = c; q.push(Y * GW + X); } } } if (par[b] === -2) return null; const p: number[] = []; for (let c = b; c !== -1; c = par[c]) p.push(c); return p.reverse(); };
  const build = () => { const R = rng(seed); wall = new Uint8Array(GW * GH);
    for (let i = 0; i < GW * GH; i++) { const x = i % GW, y = (i / GW) | 0; wall[i] = x === 0 || y === 0 || x === GW - 1 || y === GH - 1 || R() < 0.16 ? 1 : 0; }
    for (let r = 0; r < 4; r++) { const x = 3 + Math.floor(R() * (GW - 12)), y = 3 + Math.floor(R() * (GH - 9)), ww = 4 + Math.floor(R() * 5), hh = 3 + Math.floor(R() * 3); for (let yy = y; yy < y + hh; yy++) for (let xx = x; xx < x + ww; xx++) if (xx === x || yy === y || xx === x + ww - 1 || yy === y + hh - 1) wall[yy * GW + xx] = 1; else wall[yy * GW + xx] = 0; const dx = x + 1 + Math.floor(R() * (ww - 2)); wall[y * GW + dx] = 0; wall[(y + hh - 1) * GW + x + 1 + Math.floor(R() * (ww - 2))] = 0; }
    let cur = -1; for (let i = GW + 1; i < GW * GH; i++) if (!wall[i]) { cur = i; break; } route = [cur];
    for (let t = 0; t < 40 && route.length < 140; t++) { const g = Math.floor(R() * GW * GH); if (wall[g]) continue; const p = bfs(cur, g); if (!p || p.length < 6) continue; route.push(...p.slice(1)); cur = g; }
    seenAt = new Uint16Array(GW * GH).fill(65535); for (let k = 0; k < F; k++) { const c = route[Math.floor((k * route.length) / F)]; fov(pass, c % GW, (c / GW) | 0, radius, (x, y) => { if (inb(x, y) && seenAt[y * GW + x] > k) seenAt[y * GW + x] = k; }); } };
  build(); let geo = { x0: 0, y0: 0, cs: 1 };
  const d: Demo = { frames: F, fps: 30, aspect: 0.72, caption: "A viewer walks through a walled map; recursive shadowcasting lights the cells it can see, and cells seen before stay dimly remembered", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const cs = Math.min((w - 16) / GW, (h - 56) / GH), x0 = (w - cs * GW) / 2, y0 = 24; geo = { x0, y0, cs };
      const v = manual >= 0 ? manual : route[Math.floor((k * route.length) / F)]; const vx = v % GW, vy = (v / GW) | 0; const vis = new Uint8Array(GW * GH); let calls = 0; fov(pass, vx, vy, radius, (x, y) => { calls++; if (inb(x, y)) vis[y * GW + x] = 1; });
      let nv = 0; for (let i = 0; i < GW * GH; i++) { const x = i % GW, y = (i / GW) | 0, mem = manual < 0 && seenAt[i] <= k; if (vis[i]) nv++;
        if (wall[i]) { ctx.fillStyle = vis[i] ? c.a3 : c.line; ctx.globalAlpha = vis[i] ? 0.95 : mem ? 0.75 : 0.35; } else if (vis[i]) { ctx.fillStyle = c.a1; const dd = Math.hypot(x - vx, y - vy) / (radius + 1); ctx.globalAlpha = 0.65 - 0.4 * dd; } else if (mem) { ctx.fillStyle = c.a1; ctx.globalAlpha = 0.1; } else continue;
        ctx.fillRect(x0 + x * cs, y0 + y * cs, cs - 0.5, cs - 0.5); }
      ctx.globalAlpha = 1; ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(x0 + (vx + 0.5) * cs, y0 + (vy + 0.5) * cs, cs * 0.42, 0, 6.283); ctx.fill();
      text(ctx, nv + " cells visible, radius " + radius + (manual >= 0 ? " (your spot)" : ""), x0, 15, c.ink, 11);
      text(ctx, "blue: visible now; purple: lit walls; faint: seen before", x0, y0 + GH * cs + 15, c.mut, 10);
      text(ctx, calls - nv + " repeat reports this frame (cells on wedge borders)", x0, y0 + GH * cs + 29, c.mut, 10); },
    pointer(x, y, kind) { if (kind !== "down") return false; const gx = Math.floor((x - geo.x0) / geo.cs), gy = Math.floor((y - geo.y0) / geo.cs); if (!pass(gx, gy)) return false; manual = gy * GW + gx; return true; },
    extra(bar, refresh) { btn(bar, "New map", () => { seed++; manual = -1; build(); refresh(); }); btn(bar, "Walk", () => { manual = -1; refresh(); }); slider(bar, "radius", 3, 16, 1, radius, (v) => { radius = v; build(); refresh(); }); } };
  return run(el, d, animated);
};
