import { define, backdrop, tag, rrect, rng, clamp, mix, ease, hex, css } from "../../../packages/visuals/src/kit.ts";
// Genome-driven pixel creatures, run for real. A genome is a vector of genes in 0..1 (plus one choice gene, ears). The body is built from the genes with the source's proportion
// formulas (base length 11..40 px, torso, radius, hip height with a repair that keeps the belly off the ground) as ellipsoids, rasterised orthographically with a depth buffer,
// four shading bands and a dark outline. Each generation Mutate() makes four children with the source's per-gene rules (three random draws per gene taken before any lock check,
// gaussian float step, rare choice change, locked genes untouched). The biggest child becomes the next parent.
const FW = 64, FH = 40, PS = 5, CS = 1.78;
const GENES = ["size", "mass", "torso", "chest", "legs", "neck", "head", "snout", "tail", "hue"], LOCK = 4, EARS = ["pointed", "floppy", "round"];
type Genome = { v: number[]; ears: number };
const STRENGTH = 0.7, SIGMA = 0.1;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
function hash(g: Genome) { let h = 2166136261; for (const x of g.v) { h ^= Math.round(x * 1000); h = Math.imul(h, 16777619); } h ^= g.ears; return Math.imul(h, 16777619) >>> 0; }
function mutate(p: Genome, seed: number): Genome { const r = rng((hash(p) ^ Math.imul(seed, 2654435761)) >>> 0); const v = p.v.slice(); let ears = p.ears;
  for (let i = 0; i < v.length; i++) { const r1 = r(); const r2 = Math.sqrt(-2 * Math.log(Math.max(1e-9, r()))) * Math.cos(6.2831853 * r()); const r3 = r(); if (i === LOCK) continue;
    if (i === 9) { let nv = v[i] + r2 * SIGMA * STRENGTH * 1.6 + (r3 < 0.18 * STRENGTH ? (r1 - 0.5) * 0.9 * STRENGTH : 0); nv = nv - Math.floor(nv); v[i] = nv; } else v[i] = clamp(v[i] + r2 * SIGMA * STRENGTH); 
    if (i === 0) { /* choice draw happens after the float genes in the real schema; here it uses the next numbers */ } }
  const c1 = r(), c3 = r(); if (c1 < SIGMA * STRENGTH * 1.5) { let pick = Math.floor(c3 * 2); if (pick >= ears) pick++; ears = pick; }
  return { v, ears }; }
type Prim = { cx: number; cy: number; rx: number; ry: number; far?: boolean; eye?: boolean };
function build(g: Genome) { const [size, mass, tl, chest, legs, neck, head, snout, tail] = g.v;
  const baseL = lerp(11, 40, Math.pow(size, 1.05)), L = baseL * lerp(0.8, 1.32, tl), R = baseL * lerp(0.18, 0.33, mass), chestR = R * lerp(0.9, 1.25, chest), hipR = R * lerp(1.02, 0.78, chest);
  let hipH = baseL * lerp(0.42, 1.08, legs); const minHip = hipR * 0.92 + 1.5; let repaired = false; if (hipH < minHip) { hipH = minHip; repaired = true; }
  const shH = Math.max(hipH, chestR * 0.92 + 1.5); const P = [-L / 2, hipH], C = [L / 2, shH]; const prims: Prim[] = [];
  const leg = (x: number, hipY: number, r: number, far: boolean, back: number) => { const kx = x + back, ky = hipY * 0.52; const seg = (ax: number, ay: number, bx: number, by: number, r0: number, r1: number) => { const n = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) / (r1 * 0.7))); for (let i = 0; i <= n; i++) { const t = i / n; prims.push({ cx: mix(ax, bx, t), cy: mix(ay, by, t), rx: mix(r0, r1, t), ry: mix(r0, r1, t), far }); } };
    seg(x, hipY, kx, ky, r, r * 0.7); seg(kx, ky, x + back * 0.2, r * 0.6, r * 0.7, r * 0.6); prims.push({ cx: x + back * 0.2 + r * 0.6, cy: r * 0.6, rx: r * 1.1, ry: r * 0.6, far }); };
  const lr = Math.max(1.2, R * 0.42);
  leg(P[0] + 1.6, P[1] - hipR * 0.3, lr, true, -lr * 1.2); leg(C[0] + 1.6, C[1] - chestR * 0.3, lr, true, -lr * 0.4);
  prims.push({ cx: P[0], cy: P[1], rx: hipR * 1.15, ry: hipR }); prims.push({ cx: (P[0] + C[0]) / 2, cy: (P[1] + C[1]) / 2 - R * 0.1, rx: L * 0.43 + R * 0.4, ry: R * lerp(0.8, 1.08, 0.35) }); prims.push({ cx: C[0], cy: C[1], rx: chestR * 1.18, ry: chestR * 1.04 });
  leg(P[0], P[1] - hipR * 0.3, lr, false, -lr * 1.2); leg(C[0], C[1] - chestR * 0.3, lr, false, -lr * 0.4);
  const nl = baseL * lerp(0.15, 0.5, neck), ang = 0.96; const nx = C[0] + Math.cos(ang) * nl, ny = C[1] + Math.sin(ang) * nl; const nr0 = chestR * 0.72, nr1 = chestR * 0.5;
  for (let i = 0; i <= 4; i++) { const t = i / 4; prims.push({ cx: mix(C[0] + chestR * 0.3, nx, t), cy: mix(C[1] + chestR * 0.2, ny, t), rx: mix(nr0, nr1, t), ry: mix(nr0, nr1, t) }); }
  const hr = baseL * lerp(0.12, 0.24, head); const hx = nx + hr * 0.7, hy = ny + hr * 0.1; prims.push({ cx: hx, cy: hy, rx: hr * 1.1, ry: hr }); const sl = hr * (0.55 + snout * 0.9);
  prims.push({ cx: hx + hr * 0.9 + sl * 0.4, cy: hy - hr * 0.25, rx: sl, ry: hr * 0.46 }); prims.push({ cx: hx + hr * 0.45, cy: hy + hr * 0.3, rx: 0.5, ry: 0.5, eye: true });
  if (g.ears === 0) prims.push({ cx: hx - hr * 0.35, cy: hy + hr * 1.15, rx: hr * 0.3, ry: hr * 0.75 }); else if (g.ears === 1) prims.push({ cx: hx - hr * 0.55, cy: hy - hr * 0.2, rx: hr * 0.35, ry: hr * 0.7 }); else prims.push({ cx: hx - hr * 0.3, cy: hy + hr * 0.95, rx: hr * 0.45, ry: hr * 0.45 });
  const tlen = baseL * lerp(0.2, 0.7, tail); for (let i = 0; i < 5; i++) { const t = i / 4; prims.push({ cx: P[0] - hipR * 0.6 - t * tlen * 0.9, cy: P[1] + hipR * 0.3 + t * tlen * 0.45, rx: mix(R * 0.42, R * 0.14, t), ry: mix(R * 0.42, R * 0.14, t) }); }
  let x0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of prims) { x0 = Math.min(x0, p.cx - p.rx); x1 = Math.max(x1, p.cx + p.rx); y1 = Math.max(y1, p.cy + p.ry); }
  const f = Math.min(1, (FW - 6) / (x1 - x0), (FH - 5) / y1); const ox = FW / 2 - ((x0 + x1) / 2) * f; return { prims: prims.map((p) => ({ ...p, cx: p.cx * f + ox, cy: FH - 2 - p.cy * f, rx: p.rx * f, ry: p.ry * f })), repaired, f }; }
function raster(g: Genome) { const { prims, repaired, f } = build(g); const z = new Float32Array(FW * FH).fill(-1e9), lv = new Int8Array(FW * FH).fill(-1), far = new Uint8Array(FW * FH), eye = new Uint8Array(FW * FH); const Lg = [-0.45, -0.7, 0.55]; const ln = Math.hypot(Lg[0], Lg[1], Lg[2]);
  prims.forEach((p, k) => { if (p.eye) return; const rz = Math.min(p.rx, p.ry) * 0.9 + 0.5; for (let y = Math.max(0, Math.floor(p.cy - p.ry)); y <= Math.min(FH - 1, Math.ceil(p.cy + p.ry)); y++) for (let x = Math.max(0, Math.floor(p.cx - p.rx)); x <= Math.min(FW - 1, Math.ceil(p.cx + p.rx)); x++) { const dx = (x + 0.5 - p.cx) / p.rx, dy = (y + 0.5 - p.cy) / p.ry; const q = dx * dx + dy * dy; if (q >= 1) continue; const zz = Math.sqrt(1 - q) * rz + (p.far ? -50 : 0) + k * 0.001; const i = y * FW + x; if (zz <= z[i]) continue; z[i] = zz;
      let nx = dx / p.rx, ny = dy / p.ry, nz = Math.sqrt(1 - q) / rz; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl; const d = (nx * Lg[0] + -ny * Lg[1] + nz * Lg[2]) / ln; lv[i] = d > 0.62 ? 3 : d > 0.4 ? 2 : d > 0.15 ? 1 : 0; far[i] = p.far ? 1 : 0; } });
  const out = new Int8Array(FW * FH).fill(-1); let covered = 0; for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const i = y * FW + x; if (lv[i] < 0) continue; covered++; out[i] = lv[i]; }
  for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const i = y * FW + x; if (lv[i] < 0) continue; const edge = x === 0 || y === 0 || x === FW - 1 || y === FH - 1 || lv[i - 1] < 0 || lv[i + 1] < 0 || lv[i - FW] < 0 || lv[i + FW] < 0; if (edge) out[i] = -2; }
  for (const p of prims) if (p.eye) eye[Math.floor(p.cy) * FW + Math.floor(p.cx)] = 1;
  return { out, far, eye, covered, repaired, f }; }
const hsl = (h: number, s: number, l: number) => { const a = s * Math.min(l, 1 - l); const fn = (n: number) => { const k = (n + h * 12) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return "rgb(" + Math.round(fn(0) * 255) + "," + Math.round(fn(8) * 255) + "," + Math.round(fn(4) * 255) + ")"; };
function drawC(ctx: any, g: Genome, x: number, y: number, ps: number, alpha: number) { const R = raster(g); const hue = g.v[9]; ctx.globalAlpha = alpha; ctx.fillStyle = "rgba(255,255,255,0.05)"; ctx.fillRect(x, y, FW * ps, FH * ps); const L = [0.2, 0.34, 0.5, 0.66];
  const colAt = (k: number) => { const v = R.out[k]; if (v === -1) return ""; return R.eye[k] ? "#0b0f14" : v === -2 ? hsl(hue, 0.55, 0.1) : hsl(hue, 0.55, L[v] * (R.far[k] ? 0.75 : 1)); };
  for (let j = 0; j < FH; j++) { let i = 0; while (i < FW) { const c = colAt(j * FW + i); if (!c) { i++; continue; } let e = i + 1; while (e < FW && colAt(j * FW + e) === c) e++; ctx.fillStyle = c; ctx.fillRect(x + i * ps, y + j * ps, (e - i) * ps, ps); i = e; } }
  ctx.globalAlpha = 1; return R; }
export default define<any>({ domain: "procedural", seed: 23, params: { frame: FW + "x" + FH, strength: STRENGTH, children: 4, lockedGene: GENES[LOCK] }, illustrative: true, animated: true, seconds: 14, stillAt: 0.175,
  alt: "A pixel-art quadruped drawn from a gene vector sits on the left with ten gene bars below it, one marked locked. On the right four mutated children are drawn from the same parent: their body proportions, colour and ears differ slightly while the locked leg length does not change. Each generation the largest child is chosen and becomes the next parent.",
  setup() { const gens: { parent: Genome; kids: Genome[]; pick: number; cover: number[] }[] = []; let p: Genome = { v: [0.5, 0.45, 0.5, 0.55, 0.55, 0.4, 0.45, 0.6, 0.5, 0.08], ears: 0 };
    for (let n = 0; n < 4; n++) { const kids = [0, 1, 2, 3].map((k) => mutate(p, 100 + n * 7 + k)); const cover = kids.map((k) => raster(k).covered); let pick = 0; cover.forEach((c, i) => { if (c > cover[pick]) pick = i; }); gens.push({ parent: p, kids, pick, cover }); p = kids[pick]; }
    return { gens, final: p }; },
  draw(g, S) { backdrop(g, "procedural", false); const { ctx } = g; const T = g.still ? 14 * 0.175 : g.t * 14; const n = Math.min(3, Math.floor(T / 3.5)); const ph = (T - n * 3.5) / 3.5; const G = S.gens[n]; const next: Genome = n < 3 ? S.gens[n + 1].parent : S.final;
    const m = ph > 0.78 ? ease(clamp((ph - 0.78) / 0.2)) : 0; const par: Genome = { v: G.parent.v.map((x: number, i: number) => (i === 9 ? G.parent.v[i] + (((next.v[i] - G.parent.v[i] + 1.5) % 1) - 0.5) * m : mix(x, next.v[i], m))), ears: m > 0.5 ? next.ears : G.parent.ears };
    ctx.fillStyle = "rgba(255,255,255,0.035)"; rrect(ctx, 10, 12, 346, 338, 8); ctx.fill(); rrect(ctx, 366, 12, 264, 338, 8); ctx.fill();
    tag(g, "parent, generation " + (n + 1), 20, 30, { size: 11, align: "left", maxW: 200 }); tag(g, "ears: " + EARS[par.ears], 346, 30, { size: 9, align: "right", maxW: 120, color: "#8b9bb0" });
    const R = drawC(ctx, par, 18, 42, 5.3, 1); if (R.repaired) tag(g, "leg length repaired: belly kept off the ground", 20, 270, { size: 9, align: "left", maxW: 320, color: "#fbbf24" });
    const pick = G.kids[G.pick] as Genome; const cw = FW * CS, ch = FH * CS; const show = ph < 0.1 ? ease(ph / 0.1) : 1;
    G.kids.forEach((k: Genome, i: number) => { const x = 380 + (i % 2) * (cw + 8), y = 42 + Math.floor(i / 2) * (ch + 34); const chosen = i === G.pick && ph > 0.55; drawC(ctx, k, x, y, CS, show * (ph > 0.55 && !chosen ? 0.4 : 1));
      if (chosen) { ctx.strokeStyle = "#6ee7b7"; ctx.lineWidth = 2; ctx.strokeRect(x - 2, y - 2, cw + 4, ch + 4); ctx.lineWidth = 1; }
      tag(g, "child " + (i + 1) + ": " + G.cover[i] + " px", x + cw / 2, y + ch + 16, { size: 9, align: "center", maxW: cw, color: chosen ? "#6ee7b7" : "#c8d4e3" }); });
    tag(g, "strength " + STRENGTH + "; keep the child with the most pixels", 380, 260, { size: 9, align: "left", maxW: 240, color: "#8b9bb0" });
    // gene bars
    ctx.textAlign = "left"; GENES.forEach((nme, i) => { const cx = 20 + (i % 5) * 67, cy = 296 + Math.floor(i / 5) * 28; ctx.fillStyle = i === LOCK ? "#fbbf24" : "#c8d4e3"; ctx.font = "700 9px ui-sans-serif, system-ui, sans-serif"; ctx.fillText(nme + (i === LOCK ? " (locked)" : ""), cx, cy);
      ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.fillRect(cx, cy + 4, 58, 6); ctx.fillStyle = i === 9 ? hsl(par.v[9], 0.55, 0.5) : "#60a5fa"; ctx.fillRect(cx, cy + 4, 58 * par.v[i], 6); const cv = pick.v[i]; ctx.fillStyle = "#6ee7b7"; if (ph > 0.3) ctx.fillRect(cx + 58 * cv - 1, cy + 1, 2, 12); });
    tag(g, "bars: parent genes; green tick: the chosen child", 20, 346, { size: 9, align: "left", maxW: 330, color: "#8b9bb0" }); } });
