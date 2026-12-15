import { run, C, text, type Demo } from "./kit.ts";
// Slab test following three.js Ray.intersectBox (MIT), in 2D: per axis the ray's entry and exit distances for the two
// planes, ordered by the sign of 1 / direction; tmin = latest entry, tmax = earliest exit; hit if tmin <= tmax and
// tmax >= 0. A ray sweeps around a point (or drag to aim it); the slabs and the t-axis intervals update live.
export function slab2(o: [number, number], d: [number, number], mn: [number, number], mx: [number, number]) { let tmin = -Infinity, tmax = Infinity; const per: [number, number][] = [];
  for (let a = 0; a < 2; a++) { const inv = 1 / d[a]; let t0: number, t1: number; if (inv >= 0) { t0 = (mn[a] - o[a]) * inv; t1 = (mx[a] - o[a]) * inv; } else { t0 = (mx[a] - o[a]) * inv; t1 = (mn[a] - o[a]) * inv; } per.push([t0, t1]);
    if (a === 0) { tmin = t0; tmax = t1; } else { if (tmin > t1 || t0 > tmax) return { hit: false, per, tmin, tmax }; if (t0 > tmin || isNaN(tmin)) tmin = t0; if (t1 < tmax || isNaN(tmax)) tmax = t1; } }
  if (tmax < 0) return { hit: false, per, tmin, tmax }; return { hit: true, per, tmin, tmax, t: tmin >= 0 ? tmin : tmax }; }
export default (el: HTMLElement, animated: boolean) => {
  let aim: [number, number] | null = null; let origin: [number, number] = [1.2, 1.4]; const mn: [number, number] = [4, 2.2], mx: [number, number] = [6.6, 4.2]; const WX = 10, WY = 6;
  let geo = { ox: 0, oy: 0, s: 1 };
  const N = 180; const d: Demo = { frames: N, fps: 30, aspect: 0.78, caption: "Slab test: a ray sweeps around its origin; the x slab and y slab of the box are shaded, the bars below show each slab's entry-to-exit interval along the ray, and the ray hits the box only where the two intervals overlap. Drag to move the ray's origin.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const top = 26, sh = h * 0.62; const s = Math.min((w - 16) / WX, (sh - top) / WY); const ox = (w - s * WX) / 2, oy = top; geo = { ox, oy, s };
      const X = (x: number) => ox + x * s, Y = (y: number) => oy + (WY - y) * s;
      ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.strokeRect(X(0), Y(WY), WX * s, WY * s);
      ctx.fillStyle = c.a1; ctx.globalAlpha = 0.14; ctx.fillRect(X(mn[0]), Y(WY), (mx[0] - mn[0]) * s, WY * s); ctx.fillStyle = c.a3; ctx.fillRect(X(0), Y(mx[1]), WX * s, (mx[1] - mn[1]) * s); ctx.globalAlpha = 1;
      ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.strokeRect(X(mn[0]), Y(mx[1]), (mx[0] - mn[0]) * s, (mx[1] - mn[1]) * s);
      const ang = aim ? Math.atan2(aim[1] - origin[1], aim[0] - origin[0]) : -0.2 + 1.1 * Math.sin((k / N) * Math.PI * 2); const dir: [number, number] = [Math.cos(ang), Math.sin(ang)];
      const r = slab2(origin, dir, mn, mx); const L = 14;
      ctx.strokeStyle = c.mut; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(origin[0]), Y(origin[1])); ctx.lineTo(X(origin[0] + dir[0] * L), Y(origin[1] + dir[1] * L)); ctx.stroke();
      if (r.hit) { const a = Math.max(0, r.tmin), b = r.tmax; ctx.strokeStyle = c.a2; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X(origin[0] + dir[0] * a), Y(origin[1] + dir[1] * a)); ctx.lineTo(X(origin[0] + dir[0] * b), Y(origin[1] + dir[1] * b)); ctx.stroke();
        ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(X(origin[0] + dir[0] * r.t!), Y(origin[1] + dir[1] * r.t!), 5, 0, 7); ctx.fill(); }
      ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(X(origin[0]), Y(origin[1]), 5, 0, 7); ctx.fill();
      const by = sh + 14, T0 = -2, T1 = 12; const TX = (t: number) => 60 + ((Math.max(T0, Math.min(T1, t)) - T0) / (T1 - T0)) * (w - 76);
      ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(TX(T0), by + 44); ctx.lineTo(TX(T1), by + 44); ctx.stroke(); ctx.beginPath(); ctx.moveTo(TX(0), by - 4); ctx.lineTo(TX(0), by + 48); ctx.stroke(); text(ctx, "t = 0", TX(0) + 3, by + 58, c.mut, 10);
      const bar = (iv: [number, number], y: number, col: string, lab: string) => { text(ctx, lab, 8, y + 4, c.ink, 11); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(TX(iv[0]), y); ctx.lineTo(TX(iv[1]), y); ctx.stroke(); };
      bar(r.per[0], by, c.a1, "x slab"); bar(r.per[1], by + 14, c.a3, "y slab"); if (r.hit) bar([r.tmin, r.tmax], by + 30, c.a2, "both"); else text(ctx, "both: no overlap or behind, miss", 8, by + 34, c.mut, 11);
      text(ctx, r.hit ? "hit: tmin " + r.tmin.toFixed(2) + ", tmax " + r.tmax.toFixed(2) + (r.tmin < 0 ? " (origin inside, use exit)" : "") : "miss", 8, 16, c.ink, 12); },
    pointer(x, y, kind) { const { ox, oy, s } = geo; const p: [number, number] = [(x - ox) / s, WY - (y - oy) / s]; if (kind === "down") { origin = [Math.max(0, Math.min(WX, p[0])), Math.max(0, Math.min(WY, p[1]))]; aim = null; return true; } if (kind === "move") { aim = p; return true; } return false; } };
  return run(el, d, animated);
};
