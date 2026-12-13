import { svg, rect, line, path, circle, text, poly, pline, box, flow, title, grid, hull, rng, f } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => { const p = (a: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return "M" + f(x0) + " " + f(y0) + " A" + r + " " + r + " 0 0 1 " + f(x1) + " " + f(y1); };

D["atmosphere.precomputed-scattering"] = { alt: "A planet surface arc with an atmosphere shell above it. A view ray from altitude r at view cosine mu runs to the top of the atmosphere. Transmittance depends only on r and mu and is baked into a 2D table; scattering is baked into a 4D table indexed by r, mu, mu_s and nu.", svg: () => {
  let o = title("Precomputed atmospheric scattering", "Bake once, then look up sky colour and aerial perspective");
  o += path(arc(320, 900, 640, -2.2, -0.94), "fl", 0, ' style="fill:var(--d-fill,#18212a)"') + path(arc(320, 900, 640, -2.2, -0.94), "a1", 2) + path(arc(320, 900, 760, -2.1, -1.04), "a3", 1.5, ' stroke-dasharray="6 5"');
  o += text(612, 120, "top of atmosphere", "mut s", "end") + text(470, 300, "ground", "mut s");
  const cx = 230, cy = 268; o += circle(cx, cy, 5, "fa2") + line(cx, cy, 380, 148, "a2", 2.5, "ah2") + line(cx, cy, cx, 190, "sk", 1, "", "4 4") + text(cx - 8, 230, "r", "ink", "end") + text(cx + 40, 262, "mu = cos(view, up)", "ink s");
  o += circle(560, 80, 14, "fa2") + line(548, 90, 420, 150, "a2", 1, "", "3 4") + text(520, 66, "sun (mu_s)", "mut s", "end");
  o += box(24, 300, 190, 46, "Transmittance(r, mu)", "sl", "2D texture") + box(228, 300, 220, 46, "Scattering(r, mu, mu_s, nu)", "sl3", "4D table, built order by order") + box(462, 300, 154, 46, "Irradiance(r, mu_s)", "fl", "2D");
  return svg("Precomputed scattering", "Geometry and lookup tables.", o);
} };
D["atmosphere.sky-atmosphere-luts"] = { alt: "The per-frame pipeline: transmittance lookup table, then a small multiple-scattering table, then a sky-view table around the camera, then a froxel volume for aerial perspective, then compositing sky and geometry.", svg: () => {
  let o = title("Scalable sky and atmosphere LUTs", "Small tables recomputed every frame, each built from the one before");
  o += flow([["Transmittance", "LUT (r, mu)"], ["Multi-scatter", "LUT (r, mu_s)"], ["Sky-view", "around camera"], ["Aerial persp.", "froxel volume"], ["Composite", "sky + scene"]], 120);
  const g = (x: number, y: number, w: number, h: number, n: number, c: string) => { let q = ""; for (let i = 0; i < n; i++) q += rect(x + i * (w / n), y, w / n - 1, h, c, 0, ' fill-opacity="' + (0.15 + 0.6 * i / n) + '"'); return q; };
  o += g(30, 210, 100, 40, 8, "fa1") + g(152, 210, 100, 40, 6, "fa3") + g(274, 210, 100, 40, 10, "fa1");
  for (let i = 0; i < 4; i++) o += rect(400 + i * 10, 210 + i * 6, 70 - i * 8, 40 - i * 6, "a3", 0, ' stroke-width="1"');
  o += text(24, 300, "Multiple scattering assumes higher orders are isotropic, so it fits in a tiny 2D table.", "mut s") + text(24, 320, "Parameters (time of day, planet, haze) can change every frame.", "mut s");
  return svg("Sky LUT pipeline", "Per-frame tables.", o);
} };
D["atmosphere.volumetric-clouds"] = { alt: "A cloud layer between two curved altitudes. A view ray enters and leaves the layer and is sampled at steps; at one dense sample a short light march heads toward the sun to estimate how much light reaches it. Colour and transmittance accumulate front to back.", svg: () => {
  let o = title("Ray-marched volumetric clouds", "Density = coverage x height gradient, eroded by noise");
  o += path(arc(320, 1100, 900, -2.0, -1.14), "a1", 1.5) + path(arc(320, 1100, 980, -1.95, -1.19), "a1", 1.5);
  const R2 = rng(7); for (let i = 0; i < 26; i++) { const x = 60 + R2() * 520, y = 140 + R2() * 70; o += circle(x, y, 10 + R2() * 18, "sl", ' style="fill:var(--d-ink,#e6edf3);fill-opacity:.1"'); }
  o += line(70, 330, 520, 70, "a2", 2, "ah2"); const pts = [0.3, 0.38, 0.46, 0.54, 0.62]; for (const t of pts) o += circle(70 + 450 * t, 330 - 260 * t, 4, "fa2");
  const sx = 70 + 450 * 0.46, sy = 330 - 260 * 0.46; o += line(sx, sy, sx + 90, sy - 70, "a3", 1.5, "", "4 3") + circle(560, 60, 16, "fa2") + text(540, 98, "sun", "mut s");
  o += text(sx + 30, sy + 20, "light march (Beer-Lambert)", "ink s");
  o += text(24, 300, "enter shell", "mut s") + text(24, 340, "early out when transmittance ~ 0; usually quarter resolution + reprojection", "mut s");
  return svg("Volumetric clouds", "Cloud shell, samples and light march.", o);
} };
D["water.fft-ocean"] = { alt: "Pipeline: an initial spectrum h0(k) on a frequency grid shaped by wind, advanced each frame by phase omega(k) times t using the dispersion relation, then inverse FFTs give height and choppy displacement, tiled in several cascades.", svg: () => {
  let o = title("FFT ocean", "Fill a spectrum in frequency space, rotate phases, inverse FFT");
  const X = 30, Y = 80, s = 14; const R2 = rng(3);
  for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) { const kx = a - 4.5, ky = b - 4.5, k = Math.hypot(kx, ky); const dir = Math.max(0, (kx * 0.8 + ky * 0.6) / (k || 1)); const v = Math.exp(-((k - 2.5) ** 2) / 2) * dir ** 2 * (0.5 + R2()); o += rect(X + a * s, Y + b * s, s - 1, s - 1, "fa1", 0, ' fill-opacity="' + f(Math.min(0.9, 0.06 + v)) + '"'); }
  o += line(X + 70, Y + 70, X + 120, Y + 108, "a2", 2, "ah2") + text(X, Y + 162, "h0(k): wind-aligned spectrum", "mut s");
  o += line(186, 150, 224, 150, "sk", 2, "ah");
  o += box(232, 110, 170, 80, "h(k,t)", "sl3", "") + text(317, 172, "omega = sqrt(g k tanh(k d))", "mut s", "middle");
  o += line(408, 150, 440, 150, "sk", 2, "ah") + text(424, 140, "IFFT", "mut s", "middle");
  let w = "M448 150"; for (let x = 448; x <= 616; x += 4) { const y = 150 - 14 * Math.sin((x - 448) / 13) - 6 * Math.sin((x - 448) / 5.3 + 1); w += " L" + x + " " + f(y); } o += path(w, "a1", 2);
  o += text(448, 196, "height + choppy x, z", "mut s");
  o += box(24, 250, 592, 70, "", "fl") + text(40, 276, "per frame: h(k,t) = h0(k) e^(i omega t) + conj(h0(-k)) e^(-i omega t)", "ink m") + text(40, 302, "several cascades (patch sizes) hide tiling; Jacobian < 0 marks folds for foam", "mut s");
  return svg("FFT ocean", "Spectrum to heights.", o);
} };
D["terrain.particle-hydraulic-erosion"] = { alt: "Contour lines of a hill with a droplet path running downhill. Where the droplet speeds up on steep ground it erodes with a radial brush; where it slows or the slope flattens it deposits sediment. Capacity is the larger of minus height change times speed times water times a factor, and a minimum.", svg: () => {
  let o = title("Particle hydraulic erosion", "One droplet: follow the gradient, carry sediment up to capacity");
  for (let i = 1; i < 8; i++) o += path("M" + (60 - i * 4) + " " + (320 - i * 8) + " C" + (160 + i * 10) + " " + (60 + i * 28) + " " + (360 - i * 6) + " " + (90 + i * 20) + " " + (600) + " " + (60 + i * 30), "ln", 1);
  const P: [number, number][] = [[110, 70], [150, 105], [190, 150], [235, 190], [290, 222], [350, 245], [420, 262], [500, 275]]; o += pline(P, "a1", 2.5, "ah1");
  P.forEach(([x, y], i) => { if (i > 0 && i < 4) o += circle(x, y, 9, "sl2") + circle(x, y, 3, "fa2"); if (i >= 5 && i < 7) o += circle(x, y, 6, "fa3"); });
  o += text(170, 90, "erode (brush)", "ink s") + text(360, 300, "deposit as it slows", "ink s");
  o += box(24, 300, 300, 46, "", "fl") + text(36, 320, "cap = max(-dh * speed * water * k, minCap)", "ink m") + text(36, 338, "sediment > cap or uphill: deposit; else erode", "mut s");
  return svg("Droplet erosion", "Droplet path with erosion and deposition.", o);
} };
D["terrain.drainage-graph-erosion"] = { alt: "A grid of nodes where each node drains to its steepest lower neighbour, forming a tree that ends at an outlet. Drainage area grows toward the outlet. Heights update by uplift minus k times area to the m times slope to the n, solved from the outlet upward.", svg: () => {
  let o = title("Drainage-graph erosion", "Each cell drains to its steepest lower neighbour; area accumulates downstream");
  const X = 50, Y = 80, s = 48, N = 5; const rec: Record<string, [number, number]> = {};
  for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { let ta: number, tb: number; if (a === 2 && b === 4) continue; if (b === 4) { ta = a < 2 ? a + 1 : a - 1; tb = 4; } else { ta = a < 2 ? a + 1 : a > 2 ? a - 1 : 2; tb = a === 2 ? b + 1 : b; if (a !== 2 && (b + a) % 2 === 0) { tb = b + 1; ta = a; } } rec[a + "," + b] = [ta, tb]; }
  const area: Record<string, number> = {}; const A = (k: string): number => area[k] ?? (area[k] = 1 + Object.entries(rec).filter(([, v]) => v.join(",") === k).reduce((s2, [kk]) => s2 + A(kk), 0));
  for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) A(a + "," + b);
  for (const [k, [ta, tb]] of Object.entries(rec)) { const [a, b] = k.split(",").map(Number); o += line(X + a * s, Y + b * s, X + ta * s - (ta - a) * 9, Y + tb * s - (tb - b) * 9, "a1", 1 + Math.sqrt(area[k]) * 0.6, "ah1"); }
  for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const k = a + "," + b; o += circle(X + a * s, Y + b * s, 9, a === 2 && b === 4 ? "fa2" : "fl", ' style="stroke:var(--d-line,#334150)"') + text(X + a * s, Y + b * s + 4, String(area[k]), "ink s", "middle"); }
  o += text(X + 2 * s, Y + 4 * s + 30, "outlet", "ink s", "middle");
  const tx = 330; o += text(tx, 100, "dh/dt = U - k A^m S^n", "ink m") + text(tx, 126, "U uplift, A drainage area (numbers),", "mut s") + text(tx, 144, "S slope to the receiver", "mut s");
  o += flow([["receivers"], ["fill pits"], ["area"], ["implicit"]], 180, tx, 290, 50, 10);
  o += text(tx, 262, "implicit update from outlet upward is stable", "mut s") + text(tx, 280, "for large time steps; FastFlow does it on GPU", "mut s");
  return svg("Drainage graph", "Flow tree with accumulated area.", o);
} };
D["lighting.voxel-cone-tracing"] = { alt: "From a surface point several cones open over the hemisphere. Along each cone the sample footprint grows with distance, so samples read coarser mip levels of the voxel radiance texture: mip 0, 1, 2, 3. Colour accumulates front to back until opacity reaches one.", svg: () => {
  let o = title("Voxel cone tracing", "Wider footprint -> coarser mip: level = log2(diameter / voxel size)");
  o += line(40, 300, 600, 300, "sk", 2) + circle(320, 300, 5, "fa2");
  for (const ang of [-1.1, -0.45, 0.2, 0.85]) { const a = -Math.PI / 2 + ang; const dx = Math.cos(a), dy = Math.sin(a); const px = -dy, py = dx; const L = 230, h = Math.tan(0.28) * L; o += poly([[320, 300], [320 + dx * L + px * h, 300 + dy * L + py * h], [320 + dx * L - px * h, 300 + dy * L - py * h]], "a1", 1); o += path("", "a1"); for (let i = 1; i <= 4; i++) { const d = i * 50; o += circle(320 + dx * d, 300 + dy * d, Math.tan(0.28) * d, "sl", ' style="stroke:var(--d-accent,#5cc8ff);stroke-width:1"'); } }
  for (let i = 1; i <= 4; i++) o += text(320 + 8, 300 - i * 50 + 4, "mip " + (i - 1), "ink s");
  o += text(24, 330, "diffuse: 5-9 wide cones; specular: one narrow cone along the reflection", "mut s");
  return svg("Voxel cone tracing", "Cones and mip levels.", o);
} };
D["lighting.ddgi-probes"] = { alt: "A grid of light probes around a room with a wall. A shaded point blends its four nearest probes in 2D (eight in 3D); a probe behind the wall gets almost no weight because its stored depth shows the point is not visible from it. Probes trace a few rays each frame.", svg: () => {
  let o = title("Dynamic diffuse GI probes", "Blend nearby probes, weighted by visibility from each probe's depth map");
  const X = 80, Y = 90, s = 110; for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) o += circle(X + a * s, Y + b * s, 8, "fa1", ' fill-opacity=".8"');
  o += rect(X + 2.45 * s, Y - 30, 10, 2.6 * s, "fa3"); o += text(X + 2.45 * s + 16, Y - 14, "wall", "mut s");
  const px = X + 2.25 * s, py = Y + 0.6 * s; o += circle(px, py, 6, "fa2");
  for (const [a, b, ok] of [[2, 0, 1], [2, 1, 1], [3, 0, 0], [3, 1, 0]]) o += line(px, py, X + a * s, Y + b * s, ok ? "a2" : "ln", ok ? 2 : 1.2, "", ok ? "" : "4 4");
  o += text(px - 10, py + 24, "shaded point", "ink s", "end") + text(X + 3 * s + 12, Y + 0.5 * s, "weight ~ 0 (occluded)", "mut s");
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.3; o += line(X, Y + 2 * s, X + Math.cos(a) * 40, Y + 2 * s + Math.sin(a) * 40, "a1", 1); } o += text(X + 48, Y + 2 * s + 4, "probe rays (rotated each frame)", "mut s");
  o += text(24, 344, "per probe: small octahedral irradiance map + depth (mean, mean^2) for a Chebyshev visibility test", "mut s");
  return svg("DDGI probes", "Probe blending with visibility.", o);
} };
