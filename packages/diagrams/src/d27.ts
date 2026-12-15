import { svg, rect, line, circle, text, title, path, pline } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
type P = [number, number];
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); rows.forEach((t, i) => { o += text(410, 116 + i * 19, t, "mut s"); }); return o; };

// 2D port of voxel-aabb-sweep's walk (fenomas/voxel-aabb-sweep, MIT): ray-walk the leading corner, test the new layer
// of cells on the stepped axis, and on a hit zero that axis of the remaining move and continue (sliding).
export function sweep2(solid: (x: number, y: number) => boolean, base: number[], max: number[], vec: number[], layer?: (cells: P[], hit: boolean) => void) {
  const b = base.slice(), m = max.slice(); let v = vec.slice(); const eps = 1e-10; const hits: { axis: number; at: number[] }[] = [];
  for (let guard = 0; guard < 6; guard++) {
    const len = Math.hypot(v[0], v[1]); if (len === 0) break;
    const st: number[] = [], tr: number[] = [], ld: number[] = [], ti: number[] = [], n: number[] = [], tD: number[] = [], tN: number[] = [];
    for (let i = 0; i < 2; i++) { const pos = v[i] >= 0; st[i] = pos ? 1 : -1; const lead = pos ? m[i] : b[i]; tr[i] = pos ? b[i] : m[i]; ld[i] = Math.floor(lead - st[i] * eps); ti[i] = Math.floor(tr[i] + st[i] * eps); n[i] = v[i] / len; tD[i] = Math.abs(1 / n[i]); const d = pos ? ld[i] + 1 - lead : lead - ld[i]; tN[i] = tD[i] < Infinity ? tD[i] * d : Infinity; }
    let t = 0, hit = false;
    for (;;) {
      const ax = tN[0] < tN[1] ? 0 : 1; const dt = tN[ax] - t; t = tN[ax]; if (t > len) break;
      ld[ax] += st[ax]; tN[ax] += tD[ax]; for (let i = 0; i < 2; i++) { tr[i] += dt * n[i]; ti[i] = Math.floor(tr[i] + st[i] * eps); }
      const cells: P[] = []; let any = false;
      for (let x = ax === 0 ? ld[0] : ti[0]; x !== ld[0] + st[0]; x += st[0]) for (let y = ax === 1 ? ld[1] : ti[1]; y !== ld[1] + st[1]; y += st[1]) { cells.push([x, y]); if (solid(x, y)) any = true; }
      layer?.(cells, any);
      if (any) { const k = t / len; for (let i = 0; i < 2; i++) { b[i] += v[i] * k; m[i] += v[i] * k; } const sz = m[ax] - b[ax]; if (st[ax] > 0) { m[ax] = Math.round(m[ax]); b[ax] = m[ax] - sz; } else { b[ax] = Math.round(b[ax]); m[ax] = b[ax] + sz; }
        hits.push({ axis: ax, at: b.slice() }); v = [v[0] * (1 - k), v[1] * (1 - k)]; v[ax] = 0; hit = true; break; }
    }
    if (!hit) { b[0] += v[0]; b[1] += v[1]; m[0] += v[0]; m[1] += v[1]; break; }
  }
  return { base: b, max: m, hits };
}

D["voxels.voxel-aabb-sweep"] = { alt: "Left, a 2D voxel grid with solid cells shaded. A box sits on the left and its movement vector points down and to the right. A dashed ray runs from the box's leading corner; every time the ray crosses a vertical or horizontal grid line, the cells along the box's leading face on that side are outlined and checked. The first outlined cell that is solid stops the box on that axis, and the remaining movement continues along the other axis, so the box ends up sliding along the floor. Below, the per-axis step rule tNext and tDelta. Right, the steps of the voxel-aabb-sweep library.", svg: () => {
  let o = title("Swept box against a voxel grid", "Ray-walk the leading corner; at each boundary test only the layer the leading face enters");
  o += rect(24, 70, 360, 270, "fl", 10);
  const s = 30, x0 = 44, y0 = 84, C = 11, R = 6; const solid = (x: number, y: number) => y >= 4 || (x >= 10 && y >= 1) || x < 0 || x >= C;
  for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) if (solid(x, y)) o += rect(x0 + x * s, y0 + y * s, s, s, "sl3");
  for (let i = 0; i <= C; i++) o += line(x0 + i * s, y0, x0 + i * s, y0 + R * s, "ln", 1);
  for (let j = 0; j <= R; j++) o += line(x0, y0 + j * s, x0 + C * s, y0 + j * s, "ln", 1);
  const tested: P[] = []; let hitCell: P | null = null;
  const r = sweep2(solid, [0.4, 0.9], [1.4, 1.9], [8, 2.6], (cells, hit) => { for (const c of cells) tested.push(c); if (hit && !hitCell) hitCell = cells.find(([x, y]) => solid(x, y)) ?? null; });
  for (const [x, y] of tested) if (x >= 0 && y >= 0 && x < C && y < R) o += rect(x0 + x * s + 2, y0 + y * s + 2, s - 4, s - 4, "a1", 0, ' stroke-width="1" stroke-dasharray="3 2"');
  const X = (u: number) => x0 + u * s, Y = (v: number) => y0 + v * s;
  o += rect(X(0.4), Y(0.9), s, s, "sl", 2) + rect(X(0.4), Y(0.9), s, s, "sk", 2, ' stroke-width="1.2"') + text(X(0.4) + 2, Y(0.9) - 4, "start", "mut s");
  const h0 = r.hits[0]; if (h0) o += rect(X(h0.at[0]), Y(h0.at[1]), s, s, "a2", 2, ' stroke-width="1.2" stroke-dasharray="3 2"') + text(X(h0.at[0]) + s / 2, Y(h0.at[1]) - 4, "contact", "mut s", "middle");
  o += rect(X(r.base[0]), Y(r.base[1]), s, s, "sl2", 2) + rect(X(r.base[0]), Y(r.base[1]), s, s, "a2", 2, ' stroke-width="2"') + text(X(r.base[0]) + s / 2, Y(r.base[1]) - 4, "end", "mut s", "middle");
  const pts: P[] = [[X(1.4), Y(1.9)]]; if (h0) pts.push([X(h0.at[0] + 1), Y(h0.at[1] + 1)]); pts.push([X(r.max[0]), Y(r.max[1])]);
  o += line(X(1.4), Y(1.9), X(9.4), Y(4.5), "sk", 1, "ah", "2 3") + text(X(9.4), Y(4.5) + 14, "requested", "ink s", "middle") + pline(pts, "a2", 1.8, "ah2", "5 3");
  o += text(36, 292, "dashed cells: layers tested as the corner crosses lines", "mut s");
  o += text(36, 310, "hit on y: zero y of what is left, keep sliding on x", "mut s");
  o += text(36, 328, "step axis = smallest tNext; tNext += tDelta = 1/|dir|", "mut s");
  o += steps("voxel-aabb-sweep", ["1 per axis: step sign, lead", "   and trail voxel indices", "2 tDelta = 1/|dir|, tNext to", "   first boundary", "3 step the axis with the", "   smallest tNext", "4 test the new layer on the", "   leading face only", "5 hit: move to contact, snap", "   edge, callback edits rest", "6 restart with what is left"]);
  return svg("Swept box against a voxel grid", "A box moved diagonally through a 2D voxel grid lands on the floor and slides into a wall, with the cell layers the sweep tested, beside the library's steps.", o, 352);
} };

D["rendering.histogram-auto-exposure"] = { alt: "Left top, a histogram of scene brightness in EV100 from -8 to 20, with bars for a dark interior around 2 and a bright sky and sun around 15 and 19; the darkest 10 percent and brightest 10 percent of pixels are drawn as outlines only and a marker shows the average of the rest. Left bottom, a graph of the adapted exposure over time moving towards the target: a straight ramp at a fixed number of stops per second while far away, then an exponential ease once within 1.5 stops. Right, the steps of Bevy's auto exposure shader.", svg: () => {
  let o = title("Histogram auto exposure", "Meter log brightness, drop the extremes, ease the exposure towards the average");
  o += rect(24, 70, 360, 270, "fl", 10);
  const BIN = 64, lo = -8, hi = 20; const h = new Array(BIN).fill(0); const g = (mu: number, sd: number, w: number) => { for (let i = 0; i < BIN; i++) { const ev = lo + ((i + 0.5) / BIN) * (hi - lo); h[i] += w * Math.exp(-0.5 * ((ev - mu) / sd) ** 2); } };
  g(2, 1.6, 80); g(15, 0.8, 22); g(19, 0.4, 9);
  const tot = h.reduce((a, b) => a + b, 0), mx = Math.max(...h); let run = 0, sum = 0, cnt = 0; const lowN = tot * 0.1, highN = tot * 0.9;
  const bx = 40, bw = 320 / BIN, by = 186;
  for (let i = 0; i < BIN; i++) { const a = run, b2 = run + h[i]; run = b2; const inc = Math.max(0, Math.min(b2, highN) - Math.max(a, lowN)); const ev = lo + ((i + 0.5) / BIN) * (hi - lo); sum += inc * ev; cnt += inc; const hh = (h[i] / mx) * 90; const frac = h[i] > 0 ? inc / h[i] : 0;
    o += rect(bx + i * bw, by - hh, bw - 0.6, hh, frac > 0.5 ? "sl" : "ln", 0, frac > 0.5 ? "" : ' stroke-width="0.8"'); }
  const avg = sum / cnt; const ax = (ev: number) => bx + ((ev - lo) / (hi - lo)) * 320;
  o += line(bx, by, bx + 320, by, "sk", 1); for (const e of [-8, 0, 10, 20]) o += text(ax(e), by + 13, String(e), "mut s", "middle");
  o += line(ax(avg), by - 96, ax(avg), by, "a2", 2) + text(ax(avg) + 4, by - 86, "average of middle 80%: " + avg.toFixed(1), "ink s");
  o += text(ax(15), by - 50, "sky", "mut s", "middle") + text(ax(19), by - 36, "sun", "mut s", "middle") + text(bx, by - 98, "EV100 histogram (outlined: dropped)", "mut s");
  const gx = 40, gy = 214, gw = 320, gh = 60; o += line(gx, gy + gh, gx + gw, gy + gh, "ln", 1) + line(gx, gy, gx, gy + gh, "ln", 1);
  const tgt = 0, from = 6; let ev = from; const pts: P[] = []; const dt = 1 / 30; for (let f = 0; f <= 300; f++) { pts.push([gx + (f / 300) * gw, gy + ((from - ev) / from) * gh]); const d = tgt - ev, sp = 1 * dt, ex = Math.min(sp / 1.5, 1); ev += Math.max(-sp, Math.min(sp, d * ex)); }
  o += pline(pts, "a1", 2) + line(gx, gy + gh, gx + gw, gy + gh, "a2", 1, "", "4 3") + text(gx + gw, gy + 12, "adapted exposure, darkening at 1 stop/s", "mut s", "end");
  const kx = gx + ((from - 1.5) / from) * (gw / 10) * 1; void kx; o += text(gx + gw, gy + gh - 4, "target", "mut s", "end");
  o += text(36, 292, "linear ramp while far, exponential within 1.5 stops", "mut s");
  o += text(36, 310, "brighten 3 stops/s, darken 1 stop/s by default", "mut s");
  o += text(36, 328, "EV100 = log2(L) + 3; metered average shown at 1.0", "mut s");
  o += steps("Bevy auto exposure", ["1 per pixel: luminance,", "   undo view exposure, EV100", "2 bin into 128 (ends hold", "   under/over range)", "3 shared-memory atomics,", "   merge into global bins", "4 one thread: clamp running", "   sum to 10..90 percentile", "5 average, compensate", "6 step to target, capped;", "   ease when close; clamp", "7 add to colour grading"]);
  return svg("Histogram auto exposure", "A brightness histogram with the extremes dropped and its average marked, and the adapted exposure easing towards the target, beside Bevy's steps.", o, 352);
} };

// LUT entry from a port of the IBL sampler's GGX LUT integration (KhronosGroup/glTF-IBL-Sampler, Apache-2.0).
const radInv = (b: number) => { b = ((b << 16) | (b >>> 16)) >>> 0; b = (((b & 0x55555555) << 1) | ((b & 0xaaaaaaaa) >>> 1)) >>> 0; b = (((b & 0x33333333) << 2) | ((b & 0xcccccccc) >>> 2)) >>> 0; b = (((b & 0x0f0f0f0f) << 4) | ((b & 0xf0f0f0f0) >>> 4)) >>> 0; b = (((b & 0x00ff00ff) << 8) | ((b & 0xff00ff00) >>> 8)) >>> 0; return b * 2.3283064365386963e-10; };
export function lutAB(NoV: number, r: number, N = 64): [number, number] { const V = [Math.sqrt(1 - NoV * NoV), 0, NoV]; let A = 0, B = 0; const a = r * r;
  for (let i = 0; i < N; i++) { const x0 = i / N, x1 = radInv(i); const ct = Math.min(1, Math.sqrt((1 - x1) / (1 + (a * a - 1) * x1))), st = Math.sqrt(1 - ct * ct), ph = 2 * Math.PI * x0; const H = [st * Math.cos(ph), st * Math.sin(ph), ct]; const vh = V[0] * H[0] + V[2] * H[2]; const Lz = 2 * vh * H[2] - V[2];
    const NoL = Math.max(0, Math.min(1, Lz)), NoH = Math.max(0, Math.min(1, H[2])), VoH = Math.max(0, Math.min(1, vh)); if (NoL > 0) { const a2 = r ** 4; const vis = 0.5 / (NoL * Math.sqrt(NoV * NoV * (1 - a2) + a2) + NoV * Math.sqrt(NoL * NoL * (1 - a2) + a2)); const vp = (vis * VoH * NoL) / NoH; const Fc = (1 - VoH) ** 5; A += (1 - Fc) * vp; B += Fc * vp; } }
  return [(4 * A) / N, (4 * B) / N]; }

D["lighting.split-sum-ibl"] = { alt: "Left top, a row of five cube-map mip levels from sharp to very blurred, labelled roughness 0, 0.25, 0.5, 0.75 and 1, showing that each smaller mip stores the environment pre-blurred for a rougher surface. Left bottom, a square lookup table with view angle NdotV across and roughness up, drawn as a gradient, with its red channel the Fresnel scale A and green channel the bias B. Below, the runtime formula: specular equals prefiltered colour at lod roughness times (mips minus 1), times F0 times A plus B. Right, the steps of the Khronos IBL sampler and sample renderer.", svg: () => {
  let o = title("Split-sum image-based lighting", "Prefiltered environment by roughness, times a 2D table of BRDF scale and bias");
  o += rect(24, 70, 360, 270, "fl", 10);
  o += text(36, 92, "prefiltered cube map: mip m has roughness m/(N-1)", "ink s");
  for (let k = 0; k < 5; k++) { const r = k / 4, sz = 58 - k * 8, x = 40 + k * 68, y = 104; o += rect(x, y, sz, sz, "bg", 4) + rect(x, y, sz, sz * 0.55, "sl", 4);
    const rad = Math.min(3 + r * 10, sz * 0.28); for (let q = 3; q >= 1; q--) o += circle(x + sz * 0.55, y + sz * 0.3, rad * (q / 2.4), "fa2", ' fill-opacity="' + (0.9 / (1 + r * 6) / q).toFixed(2) + '"');
    o += text(x + sz / 2, y + sz + 13, "r " + r.toFixed(2), "mut s", "middle"); }
  o += text(36, 196, "BRDF table (NdotV across, roughness up)", "ink s");
  const n = 8, cs = 10, lx = 40, ly = 204; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const [A, B] = lutAB((i + 0.5) / n, 1 - (j + 0.5) / n); o += rect(lx + i * cs, ly + j * cs, cs, cs, "fa1", 0, ' fill-opacity="' + A.toFixed(2) + '"') + rect(lx + 90 + i * cs, ly + j * cs, cs, cs, "fa2", 0, ' fill-opacity="' + Math.min(1, B * 6).toFixed(2) + '"'); }
  o += text(lx + 40, ly + 94, "A (scale)", "mut s", "middle") + text(lx + 130, ly + 94, "B (bias, x6)", "mut s", "middle");
  o += text(232, 222, "per pixel at runtime:", "mut s") + text(232, 240, "lod = rough x (mips-1)", "ink s") + text(232, 258, "c = env(R, lod)", "ink s") + text(232, 276, "spec = c x (F0 A + B)", "ink s");
  o += text(36, 318, "assumes view = normal while filtering: no stretched", "mut s");
  o += text(36, 334, "reflections at grazing angles", "mut s");
  o += steps("Khronos IBL sampler", ["1 panorama to cube map", "   with a full mip chain", "2 mip m: roughness m/(N-1)", "3 per texel N = V; GGX", "   samples (Hammersley)", "4 read each from a mip by", "   its solid angle", "5 weight by NdotL, average", "6 LUT: integrate visibility,", "   F0 split into A and B", "7 runtime: 2 texture reads"]);
  return svg("Split-sum image-based lighting", "Five prefiltered environment mips from sharp to rough and the two-channel BRDF table, with the runtime formula, beside the steps of the Khronos IBL sampler.", o, 352);
} };

D["networking.ping-clock-estimation"] = { alt: "Left top, a timing diagram with a client and a server timeline. A ping leaves the client at time c carrying c, reaches the server at server time s after the upstream delay, and the server replies with c and the error s minus c. Round-trip time is the client's arrival time minus c; predicted time is the client clock plus the averaged error. Left bottom, noisy samples with a smoother moving-average line through them. Right, the steps of Mirror's NetworkTime.", svg: () => {
  let o = title("Round-trip time and server clock estimation", "Ping with local time; the server returns how far ahead its clock is");
  o += rect(24, 70, 360, 270, "fl", 10);
  const cy = 104, sy = 176; o += line(40, cy, 368, cy, "sk", 1.2) + line(40, sy, 368, sy, "sk", 1.2) + text(40, cy - 8, "client clock", "ink s") + text(40, sy + 18, "server clock (offset)", "ink s");
  const c0 = 80, s1 = 170, c2 = 300;
  o += line(c0, cy, s1, sy, "a1", 1.8, "ah1") + text(c0 - 4, cy + 16, "ping: c", "mut s", "end") + line(s1, sy, c2, cy, "a2", 1.8, "ah2") + text(262, 152, "pong: c, s - c", "mut s");
  o += circle(c0, cy, 3.5, "fa1") + circle(s1, sy, 3.5, "fa1") + circle(c2, cy, 3.5, "fa2") + text(s1 + 10, sy - 6, "s", "ink s") + text(c2, cy - 8, "now", "ink s", "middle");
  o += text(70, 150, "upstream", "mut s") + text(262, 166, "downstream", "mut s");
  o += line(c0, 120 - 30, c2, 120 - 30, "ln", 1) + text((c0 + c2) / 2, 86, "RTT = now - c", "mut s", "middle");
  let seed = 3; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const gx = 40, gy = 214, gw = 320, gh = 56; o += line(gx, gy + gh, gx + gw, gy + gh, "ln", 1); let v = 0; const raw: P[] = [], av: P[] = []; const al = 2 / 21;
  for (let k = 0; k < 60; k++) { const sm = (k < 30 ? 0.3 : 0.7) + (r() - 0.5) * 0.3; v = k ? v + al * (sm - v) : sm; const x = gx + (k / 59) * gw; raw.push([x, gy + gh - sm * gh]); av.push([x, gy + gh - v * gh]); }
  for (const [x, y] of raw) o += circle(x, y, 1.8, "fa3"); o += pline(av, "a1", 2) + text(gx + 4, gy - 4, "samples (dots) and moving average, weight 2/(n+1)", "mut s");
  o += text(36, 292, "s - c = clock offset + upstream delay", "mut s");
  o += text(36, 310, "predicted = local clock + average(s - c)", "mut s");
  o += text(36, 328, "= server time when an input sent now arrives", "mut s");
  o += steps("Mirror NetworkTime", ["1 every 0.1 s: ping with", "   local time (unreliable)", "2 server: reply with c and", "   its time minus c", "3 client: drop pongs from", "   the future", "4 RTT = now - c into a", "   50-sample average", "5 s - c into a 20-sample", "   average", "6 predicted = local + avg"]);
  return svg("Round-trip time and server clock estimation", "A ping and pong between client and server clocks with the round-trip time and the server's reported error, and noisy samples smoothed by a moving average, beside Mirror's steps.", o, 352);
} };

const E: Record<string, (t: number) => number> = {
  quadratic: (t) => t * (2 - t), cubic: (t) => (t - 1) ** 3 + 1, sine: (t) => Math.sin((t * Math.PI) / 2),
  back: (t) => { const s = 1.70158; return t === 0 ? 0 : (t - 1) * (t - 1) * ((s + 1) * (t - 1) + s) + 1; },
  elastic: (t) => (t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t - 0.1) * 5 * Math.PI) + 1),
  bounce: (t) => (t < 1 / 2.75 ? 7.5625 * t * t : t < 2 / 2.75 ? 7.5625 * (t -= 1.5 / 2.75) * t + 0.75 : t < 2.5 / 2.75 ? 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375 : 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375),
};
D["animation.easing-functions"] = { alt: "Left, a grid of six small graphs of eased value against time from 0 to 1, for quadratic, cubic, sine, back, elastic and bounce Out curves; each starts at 0 and ends at 1, back overshoots to about 1.1 before settling, elastic wobbles above and below 1, and bounce hits 1 four times with shrinking hops. Below, how In, Out and InOut relate: Out is In flipped, out(t) = 1 - in(1 - t), and InOut runs In for the first half and Out for the second. Right, the steps of a tween update in tween.js.", svg: () => {
  let o = title("Easing functions", "Progress t in, eased amount out: 0 maps to 0 and 1 maps to 1");
  o += rect(24, 70, 360, 270, "fl", 10);
  Object.entries(E).forEach(([name, f], i) => { const gx = 44 + (i % 3) * 114, gy = 96 + Math.floor(i / 3) * 96, w = 92, h = 56; o += rect(gx, gy, w, h, "bg", 3) + line(gx, gy, gx + w, gy, "ln", 0.8, "", "3 3");
    const pts: P[] = []; for (let k = 0; k <= 60; k++) { const t = k / 60; pts.push([gx + t * w, gy + h - f(t) * h]); } o += pline(pts, "a1", 1.8) + text(gx, gy + h + 14, name + " Out", "mut s"); });
  o += text(36, 292, "Out(t) = 1 - In(1 - t); InOut: In then Out, halves", "mut s");
  o += text(36, 310, "back overshoots ~10%, elastic wobbles, bounce lands 4x", "mut s");
  o += text(36, 328, "value = start + (end - start) x ease(t)", "mut s");
  o += steps("tween.js update", ["1 elapsed = now - start", "2 t = elapsed / duration,", "   within this repeat, cap 1", "3 reversed: t = 1 - t", "4 amount = easing(t)", "5 each number: start +", "   (end - start) x amount", "6 objects recurse; arrays", "   interpolate; '+10' is", "   relative to start", "7 repeat, yoyo, callbacks"]);
  return svg("Easing functions", "Six easing curves (quadratic, cubic, sine, back, elastic and bounce Out) from 0 to 1, with the In, Out and InOut relation, beside the steps of a tween.js update.", o, 352);
} };
