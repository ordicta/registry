import { define, backdrop, tag, pal, rrect, clamp, mix, ramp, pixels, dot, type G } from "../../../packages/visuals/src/kit.ts";
// Occlusion and transmission run for real on a small floor plan seen from above. Walls are treated as endlessly tall, so the 3D ray tests reduce to
// 2D ones. Points spread in a ball around the radio are tested for sight of the listener; one centre line collects what the walls let through.
type P = [number, number]; type Wall = { x0: number; y0: number; x1: number; y1: number; T: number[]; n: string };
const M = 40, SRC: P = [128, 150], RAD = 1 * M, N = 32, RAYS = 2; // 40 drawing units to the metre
const A = [0.5, 0.2, 0.05], B = [0.4, 0.1, 0.02];
const WALLS: Wall[] = [{ x0: 215, y0: 37, x1: 223, y1: 132, T: A, n: "A" }, { x0: 215, y0: 188, x1: 223, y1: 343, T: A, n: "A" }, { x0: 300, y0: 236, x1: 306, y1: 343, T: B, n: "B" }];
const inv = (p: number, i: number) => { let n = 1, r = 0; while (i) { r = r * p + (i % p); n /= p; i = Math.floor(i / p); } return r * n; };
const BALL: P[] = Array.from({ length: N }, (_, i) => { const ph = 2 * Math.PI * inv(2, i), th = Math.acos(2 * inv(3, i) - 1), r = Math.cbrt(inv(5, i)); return [r * Math.sin(th) * Math.cos(ph), r * Math.sin(th) * Math.sin(ph)]; });
function near(o: P, d: P, mn: number, mx: number) { let best = Infinity, w: Wall | null = null; for (const b of WALLS) { let a = -Infinity, z = Infinity, ok = true;
  for (const [p, v, lo, hi] of [[o[0], d[0], b.x0, b.x1], [o[1], d[1], b.y0, b.y1]]) { if (Math.abs(v) < 1e-9) { if (p < lo || p > hi) ok = false; continue; } const s = (lo - p) / v, t = (hi - p) / v; a = Math.max(a, Math.min(s, t)); z = Math.min(z, Math.max(s, t)); }
  if (ok && a <= z) for (const t of [a, z]) if (t >= mn && t <= mx && t < best) { best = t; w = b; } } return w ? { t: best, w } : null; }
const blocked = (a: P, b: P) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return l > 1e-6 && !!near(a, [(b[0] - a[0]) / l, (b[1] - a[1]) / l], 0, l); };
const PTS: P[] = BALL.map(([x, y]) => [SRC[0] + x * RAD, SRC[1] + y * RAD] as P).filter((p) => !blocked(SRC, p));
function through(l: P) { const mx = Math.hypot(SRC[0] - l[0], SRC[1] - l[1]) || 1, d: P = [(SRC[0] - l[0]) / mx, (SRC[1] - l[1]) / mx], rays: [P, P][] = [[l, d], [SRC, [-d[0], -d[1]]]], mn = [0, 0]; let c = 0, acc = [1, 1, 1]; const hit: Wall[] = [];
  for (let i = 0; i < RAYS; i++) { const h = near(rays[c][0], rays[c][1], mn[c], mx); if (!h) break; hit.push(h.w); acc = acc.map((x, j) => x * h.w.T[j]); mn[c] = h.t + 0.01 * M; if (mn[c] >= mx || mn[0] + mn[1] >= mx) break; c = 1 - c; }
  return { hit, T: hit.length > 1 ? acc.map(Math.sqrt) : acc }; }
function hear(l: P) { const seen = PTS.map((p) => !blocked(l, p)), vis = seen.filter(Boolean).length / PTS.length, t = through(l); return { seen, vis, hit: t.hit, g: t.T.map((x) => vis + (1 - vis) * x) }; }
const dB = (x: number) => 20 * Math.log10(x);
const X0 = 14, Y0 = 36, FW = 440, FH = 308, NX = 440, NY = 308, FLOOR = -18;
const COL = ramp([[0, "#0b1022"], [0.3, "#2a2358"], [0.6, "#7a3b86"], [0.85, "#d9776a"], [1, "#f7c873"]]);
type S = { f: Float32Array };
const font = (ctx: G["ctx"], w: number, s: number) => { ctx.font = w + " " + s + "px ui-sans-serif, system-ui, sans-serif"; };
export default define<S>({ domain: "audio", seed: 1, params: { points: N, radiusMetres: 1, surfaces: RAYS, wallA: A.join(" / "), wallB: B.join(" / ") }, illustrative: true, animated: true, seconds: 12, stillAt: 0.352,
  alt: "A floor plan seen from above. A radio stands in the left room, and a wall with a doorway separates it from the room on the right. The floor is coloured by how loud the middle frequencies stay: bright where the radio is in plain sight through the doorway, darker in a band beside it, and darkest behind the walls. Lines run from a listener in the right room to points around the radio, some reaching it and some stopped by the wall. A side panel shows the share of points seen and the loss in low, middle and high frequencies.",
  setup: () => { const f = new Float32Array(NX * NY); for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) f[y * NX + x] = clamp(1 - dB(hear([X0 + ((x + 0.5) / NX) * FW, Y0 + ((y + 0.5) / NY) * FH]).g[1]) / FLOOR); return { f }; },
  draw(g, s) { backdrop(g, "audio"); const { ctx } = g, p = pal("audio");
    pixels(g, X0, Y0, FW, FH, (u, v, o) => { const x = clamp(u * NX - 0.5, 0, NX - 1.001), y = clamp(v * NY - 0.5, 0, NY - 1.001), i = Math.floor(x), j = Math.floor(y), k = j * NX + i, c = COL(mix(mix(s.f[k], s.f[k + 1], x - i), mix(s.f[k + NX], s.f[k + NX + 1], x - i), y - j)); o[0] = c[0] * 0.82; o[1] = c[1] * 0.82; o[2] = c[2] * 0.82; });
    for (const w of WALLS) { ctx.fillStyle = w.n === "A" ? "#e8edf4" : "#a9b8cc"; ctx.fillRect(w.x0, w.y0, w.x1 - w.x0, w.y1 - w.y0); }
    ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 1; ctx.strokeRect(X0, Y0, FW, FH);
    const L: P = [394, 190 - 122 * Math.cos(g.t * 2 * Math.PI)], h = hear(L);
    PTS.forEach((q, i) => { let e = q; if (!h.seen[i]) { const l = Math.hypot(q[0] - L[0], q[1] - L[1]), d: P = [(q[0] - L[0]) / l, (q[1] - L[1]) / l], k = near(L, d, 0, l)!; e = [L[0] + d[0] * k.t, L[1] + d[1] * k.t]; }
      ctx.strokeStyle = h.seen[i] ? "rgba(255,255,255,0.62)" : "rgba(125,211,252,0.42)"; ctx.lineWidth = h.seen[i] ? 1 : 0.8; ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.lineTo(e[0], e[1]); ctx.stroke(); if (!h.seen[i]) dot(ctx, e[0], e[1], 1.8, "#7dd3fc"); });
    ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(SRC[0], SRC[1], RAD, 0, 7); ctx.stroke(); ctx.restore();
    PTS.forEach((q, i) => dot(ctx, q[0], q[1], 2.6, h.seen[i] ? "#ffffff" : "#1b2440")); dot(ctx, L[0], L[1], 7, "#06090e"); dot(ctx, L[0], L[1], 5.2, "#7dd3fc");
    tag(g, "Radio", SRC[0], SRC[1] - RAD - 13, { align: "center" }); tag(g, "Listener", L[0] + 14, L[1] - 18, { align: "center", size: 10 }); tag(g, "Wall A", 230, 60, { size: 10 }); tag(g, "Wall B", 312, 332, { size: 10 });
    const X = 468, R = 624, txt = (t: string, x: number, y: number, c = "#eaf1f8", w = 600, z = 11, al: "left" | "right" = "left") => { font(ctx, w, z); ctx.textAlign = al; ctx.textBaseline = "middle"; ctx.fillStyle = c; ctx.fillText(t, x, y); };
    const n = h.seen.filter(Boolean).length; txt("Points in sight", X, 50, "#c3cedb"); txt(n + " of " + PTS.length, X, 70, "#ffffff", 700, 17);
    ctx.fillStyle = "rgba(255,255,255,0.14)"; rrect(ctx, X, 84, R - X, 8, 4); ctx.fill(); if (n) { ctx.fillStyle = "#ffffff"; rrect(ctx, X, 84, Math.max(8, (R - X) * h.vis), 8, 4); ctx.fill(); }
    const names = [...new Set(h.hit.map((w) => w.n))]; txt("Centre line", X, 116, "#c3cedb"); txt(names.length ? "through " + names.sort().join(" and ") : "clear", R, 116, "#7dd3fc", 700, 11, "right");
    txt("Level after the walls", X, 148, "#c3cedb");
    ["Low", "Middle", "High"].forEach((t, i) => { const y = 170 + i * 36, d = dB(h.g[i]); txt(t, X, y); txt((d > -0.05 ? 0 : d).toFixed(1).replace("-", "−") + " dB", R, y, "#eaf1f8", 700, 11, "right"); ctx.fillStyle = "rgba(255,255,255,0.14)"; rrect(ctx, X, y + 9, R - X, 9, 4.5); ctx.fill(); ctx.fillStyle = [p.a, p.b, p.glow][i]; rrect(ctx, X, y + 9, Math.max(9, (R - X) * clamp(1 + d / 36)), 9, 4.5); ctx.fill(); });
    txt("Middle band on the floor", X, 290, "#c3cedb", 600, 10); for (let i = 0; i < 52; i++) { const c = COL(i / 51); ctx.fillStyle = "rgb(" + c.map((q) => Math.round(q * 209)).join(",") + ")"; ctx.fillRect(X + i * 3, 301, 3.4, 9); } txt("−18 dB", X, 322, "#9fb0c3", 500, 10); txt("0 dB", R, 322, "#9fb0c3", 500, 10, "right");
    txt("Fading with distance is left out", X, 338, "#9fb0c3", 500, 9.5);
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; tag(g, "Sound behind walls", 14, 18, { maxW: 420, color: p.glow }); } });
