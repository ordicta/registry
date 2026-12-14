import { define, backdrop, tag, vignette, pal, pixels, W, H, type RGB } from "../../../packages/visuals/src/kit.ts";
// Screen-space contact shadows as in Filament's surface_shadowing.fs. A small scene (pebbles, a ball, a crate and a thin
// post on a floor) is ray cast into a 720 x 405 depth buffer with reversed depth (1 near, 0 far). The regular shadow is
// a stand-in for a shadow map: an exact shadow ray started 0.25 m along the light, the way a depth bias loses contact.
// Left half: that shadow only. Right half: plus contact shadows - 8 samples towards the light over 0.3 m in screen space,
// first sample jittered by interleaved gradient noise, hit when 0 < sceneDepth - rayDepth < 2 x tolerance.
type V = [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a: V, s: number): V => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = (a: V): V => mul(a, 1 / Math.hypot(a[0], a[1], a[2])), cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
type Prim = { s?: [V, number]; b?: [V, V]; col: V };
const SC: Prim[] = [{ b: [[-1.6, 0, 0.2], [-0.9, 0.6, 0.9]], col: [0.78, 0.56, 0.38] }, { s: [[0.7, 0.42, 0.35], 0.42], col: [0.5, 0.62, 0.86] }, { b: [[0.05, 0, 1.3], [0.14, 1.4, 1.39]], col: [0.82, 0.82, 0.8] },
  ...[[-0.35, -0.5], [0.15, -0.85], [1.45, -0.45], [-1.0, -0.75], [0.4, -0.25], [-0.6, -1.1], [1.0, -1.0]].map(([x, z], i) => ({ s: [[x, 0.08 + 0.03 * (i % 3), z] as V, 0.09 + 0.03 * (i % 3)] as [V, number], col: [0.72, 0.7, 0.64] as V }))];
function hit(o: V, d: V) { let best: { t: number; n: V; col: V } | null = null; if (d[1] < -1e-6) { const t = -o[1] / d[1]; if (t > 1e-4) best = { t, n: [0, 1, 0], col: [0.44, 0.5, 0.42] }; }
  for (const p of SC) { if (p.s) { const [c, r] = p.s; const oc = sub(o, c), b = dot(oc, d), h = b * b - (dot(oc, oc) - r * r); if (h < 0) continue; const t = -b - Math.sqrt(h); if (t > 1e-4 && (!best || t < best.t)) best = { t, n: norm(sub(add(o, mul(d, t)), c)), col: p.col }; }
    else if (p.b) { const [lo, hi] = p.b; let t0 = -1e9, t1 = 1e9, ax = 0, sg = 1; for (let a = 0; a < 3; a++) { const inv = 1 / (d[a] || 1e-9); let ta = (lo[a] - o[a]) * inv, tb = (hi[a] - o[a]) * inv; const s = ta > tb ? 1 : -1; if (ta > tb) [ta, tb] = [tb, ta]; if (ta > t0) { t0 = ta; ax = a; sg = s; } t1 = Math.min(t1, tb); } if (t0 < t1 && t0 > 1e-4 && (!best || t0 < best.t)) { const n: V = [0, 0, 0]; n[ax] = sg; best = { t: t0, n, col: p.col }; } } }
  return best; }
const ign = (x: number, y: number) => { const f = (v: number) => v - Math.floor(v); return f(52.9829189 * f(x * 0.06711056 + y * 0.00583715)); };
export default define<null>({ domain: "rendering", seed: 47, params: { steps: 8, maxDistance: 0.3, bias: 0.25, resolution: "720x405" }, illustrative: true, animated: false,
  alt: "A small outdoor scene of pebbles, a blue ball, a wooden crate and a thin white post on a green floor under a low sun, split down the middle. On the left, shadows come only from a biased shadow-map stand-in, so the pebbles and the ball seem to float with a pale gap where they meet the floor. On the right, screen-space contact shadows add thin dark lines and small dark patches right where each object touches the ground.",
  setup: () => null,
  draw(g) { backdrop(g, "rendering", false); const p = pal("rendering"); const RW = 720, RH = 405, A = RW / RH, FOV = 0.85, tf = Math.tan(FOV / 2), NEAR = 0.1, STEPS = 8, DIST = 0.3;
    const EYE: V = [0.1, 2.7, -2.9], FWD = norm(sub([0, 0.15, 0.05], EYE)), RIGHT = norm(cross([0, 1, 0], FWD)), UP = cross(FWD, RIGHT); const L = norm([0.75, 0.42, 0.5]);
    const proj = (q: V): V => { const d = sub(q, EYE), z = dot(d, FWD); return [0.5 + dot(d, RIGHT) / (z * tf * A) * 0.5, 0.5 - dot(d, UP) / (z * tf) * 0.5, NEAR / z]; };
    const depth = new Float32Array(RW * RH), img = new Float32Array(RW * RH * 3); const P: (V | null)[] = new Array(RW * RH), N: V[] = new Array(RW * RH), Al: V[] = new Array(RW * RH);
    for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { const i = y * RW + x, u = ((x + 0.5) / RW) * 2 - 1, v = 1 - ((y + 0.5) / RH) * 2; const d = norm(add(FWD, add(mul(RIGHT, u * tf * A), mul(UP, v * tf)))); const h = hit(EYE, d);
      if (h) { const q = add(EYE, mul(d, h.t)); P[i] = q; N[i] = h.n; Al[i] = h.col; depth[i] = NEAR / dot(sub(q, EYE), FWD); } else { P[i] = null; depth[i] = 0; } }
    for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { const i = y * RW + x, q = P[i]; if (!q) { const t = y / RH; img[i * 3] = 0.45 + 0.2 * t; img[i * 3 + 1] = 0.58 + 0.15 * t; img[i * 3 + 2] = 0.78; continue; }
      const nl = Math.max(0, dot(N[i], L)); let vis = nl > 0 && !hit(add(q, mul(L, 0.25)), L) ? 1 : 0;
      if (x >= RW / 2 && vis > 0) { const s = proj(q), e = proj(add(q, mul(L, DIST))), zs = dot(sub(q, EYE), FWD), ve = NEAR / Math.max(zs - DIST, NEAR); const dt = 1 / STEPS, tol = Math.abs(ve - s[2]) * dt; let t = dt * (ign(x, y) - 0.5) + dt, occ = 0, qx = s[0], qy = s[1];
        for (let k = 0; k < STEPS; k++, t += dt) { qx = s[0] + (e[0] - s[0]) * t; qy = s[1] + (e[1] - s[1]) * t; const qz = s[2] + (e[2] - s[2]) * t; const px = Math.floor(qx * RW), py = Math.floor(qy * RH); if (px < 0 || py < 0 || px >= RW || py >= RH) break; const dz = depth[py * RW + px] - qz; if (Math.abs(tol - dz) < tol) { occ = 1; break; } }
        const fx = Math.max(12 * Math.abs(qx - 0.5) - 5, 0), fy = Math.max(12 * Math.abs(qy - 0.5) - 5, 0); vis *= 1 - occ * Math.min(1, Math.max(0, 1 - (fx * fx + fy * fy))); }
      const lit = 0.24 + 0.95 * nl * vis; for (let c = 0; c < 3; c++) img[i * 3 + c] = Al[i][c] * lit; }
    // 2 x 2 box filter stands in for the temporal smoothing a renderer would apply to the jittered result
    pixels(g, 10, 30, 620, 300, (u, v, o: RGB) => { const x = Math.min(RW - 2, Math.floor(u * RW)), y = Math.min(RH - 2, Math.floor(v * RH)); for (let c = 0; c < 3; c++) o[c] = (img[(y * RW + x) * 3 + c] + img[(y * RW + x + 1) * 3 + c] + img[((y + 1) * RW + x) * 3 + c] + img[((y + 1) * RW + x + 1) * 3 + c]) / 4; });
    const { ctx } = g; ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(320, 30); ctx.lineTo(320, 330); ctx.stroke(); ctx.setLineDash([]);
    tag(g, "shadow-map stand-in only (0.25 m bias)", 165, 342, { align: "center", size: 10, maxW: 300 }); tag(g, "plus contact shadows: 8 steps, 0.3 m", 475, 342, { align: "center", size: 10, maxW: 300 });
    vignette(g, 0.15); tag(g, "Screen-space contact shadows put back the dark lines where things touch", 16, 16, { maxW: 600, color: p.glow }); } });
