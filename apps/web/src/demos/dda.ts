import { run, C, text, type Demo } from "./kit.ts";
// Steps a ray through a grid with the Amanatides-Woo rule. Drag to aim the ray.
export default (el: HTMLElement, animated: boolean) => {
  const N = 12, M = 7; let ox = 0.5, oy = 0.5, dx = 1, dy = 0.42; const solid = new Set(["9,4", "9,5", "10,4", "6,6", "4,0", "7,1"]);
  let path: { c: [number, number]; t: number; axis: string }[] = [];
  const trace = () => { path = []; let cx = Math.floor(ox), cy = Math.floor(oy); const sx = Math.sign(dx), sy = Math.sign(dy); const tdx = dx ? Math.abs(1 / dx) : Infinity, tdy = dy ? Math.abs(1 / dy) : Infinity; let tmx = dx ? ((sx > 0 ? cx + 1 - ox : ox - cx) * tdx) : Infinity, tmy = dy ? ((sy > 0 ? cy + 1 - oy : oy - cy) * tdy) : Infinity; path.push({ c: [cx, cy], t: 0, axis: "-" }); for (let i = 0; i < 40; i++) { let t, axis; if (tmx < tmy) { cx += sx; t = tmx; tmx += tdx; axis = "x"; } else { cy += sy; t = tmy; tmy += tdy; axis = "y"; } if (cx < 0 || cy < 0 || cx >= N || cy >= M) break; path.push({ c: [cx, cy], t, axis }); if (solid.has(cx + "," + cy)) break; } };
  trace();
  const d: Demo = { frames: 24, fps: 4, aspect: 0.62, caption: "Ray stepping through a grid; drag to aim", render(ctx, w, h, k) {
    const c = C(), s = Math.min((w - 20) / N, (h - 40) / M), x0 = (w - s * N) / 2, y0 = 8; const X = (x: number) => x0 + x * s, Y = (y: number) => y0 + (M - y) * s;
    ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = c.line; ctx.lineWidth = 1;
    for (const k2 of solid) { const [a, b] = k2.split(",").map(Number); ctx.fillStyle = c.a3; ctx.globalAlpha = .55; ctx.fillRect(X(a) + 1, Y(b + 1) + 1, s - 2, s - 2); ctx.globalAlpha = 1; }
    const n = Math.min(path.length, k + 1);
    for (let i = 0; i < n; i++) { const [a, b] = path[i].c; ctx.fillStyle = i === n - 1 ? c.a2 : c.a1; ctx.globalAlpha = i === n - 1 ? .55 : .25; ctx.fillRect(X(a) + 2, Y(b + 1) + 2, s - 4, s - 4); ctx.globalAlpha = 1; }
    for (let i = 0; i <= N; i++) { ctx.beginPath(); ctx.moveTo(X(i), Y(0)); ctx.lineTo(X(i), Y(M)); ctx.stroke(); } for (let j = 0; j <= M; j++) { ctx.beginPath(); ctx.moveTo(X(0), Y(j)); ctx.lineTo(X(N), Y(j)); ctx.stroke(); }
    ctx.strokeStyle = c.a2; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(X(ox), Y(oy)); ctx.lineTo(X(ox + dx * 30), Y(oy + dy * 30)); ctx.stroke();
    for (let i = 1; i < n; i++) { const t = path[i].t; ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(X(ox + dx * t), Y(oy + dy * t), 3.5, 0, 7); ctx.fill(); }
    ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(X(ox), Y(oy), 6, 0, 7); ctx.fill();
    const last = path[n - 1]; text(ctx, "step " + (n - 1) + "  cell (" + last.c.join(",") + ")" + (last.axis !== "-" ? "  crossed " + last.axis + " at t=" + last.t.toFixed(2) : "") + (solid.has(last.c.join(",")) ? "  HIT" : ""), 10, h - 10, c.ink, 13);
  }, pointer(px, py, kind) { if (kind === "up") return false; const el2 = el.querySelector("canvas")!; const w = el2.clientWidth, h = el2.clientHeight; const s = Math.min((w - 20) / N, (h - 40) / M), x0 = (w - s * N) / 2; const gx = (px - x0) / s - ox, gy = (M - (py - 8) / s) - oy; const L = Math.hypot(gx, gy); if (L < 0.3) return false; dx = gx / L; dy = gy / L; trace(); return true; } };
  return run(el, d, animated);
};