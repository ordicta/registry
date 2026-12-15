import { svg, rect, line, circle, text, title, pline, poly } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
type P = [number, number];
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); const dy = Math.min(19, 222 / rows.length); rows.forEach((t, i) => { o += text(410, 116 + i * dy, t, "mut s"); }); return o; };

// One Euro filter (casiez/OneEuroFilter, BSD-3-Clause): the cutoff rises with the smoothed speed of the signal.
D["gameplay.one-euro-filter"] = { alt: "Left, a graph of a noisy input over time: flat and shaking at first, then a fast rise, then flat again. A fixed heavy smoother removes the shake but trails far behind the rise; the One Euro output stays flat when the input is still and follows the rise closely. Below it, the cutoff frequency used at each moment: low when still, jumping up during the fast move. Right, the steps the filter runs for every new sample.", svg: () => {
  let o = title("One Euro filter", "A low-pass filter whose cutoff rises with speed: little jitter when still, little lag when moving");
  o += rect(24, 70, 360, 270, "fl", 10);
  // simulate: 0 for 60 samples, ramp to 1 over 15, hold; deterministic wobble
  const n = 150, raw: number[] = [], sig = (i: number) => (i < 60 ? 0 : i < 75 ? (i - 60) / 15 : 1);
  for (let i = 0; i < n; i++) raw.push(sig(i) + 0.05 * Math.sin(i * 2.7) + 0.04 * Math.sin(i * 5.3 + 1));
  const alpha = (fc: number) => 1 / (1 + 60 / (2 * Math.PI * fc));
  const ema: number[] = []; let e = raw[0]; for (const v of raw) { e = alpha(0.6) * v + (1 - alpha(0.6)) * e; ema.push(e); }
  const oe: number[] = [], cut: number[] = []; let x = raw[0], d = 0; raw.forEach((v, i) => { const dv = i ? (v - x) * 60 : 0; d = alpha(1) * dv + (1 - alpha(1)) * d; const fc = 0.6 + 3 * Math.abs(d); cut.push(fc); x = alpha(fc) * v + (1 - alpha(fc)) * x; oe.push(x); });
  const X = (i: number) => 40 + (i / (n - 1)) * 330, Y = (v: number) => 230 - v * 120, YC = (c: number) => 326 - Math.min(c, 14) * 5;
  o += line(40, 230, 370, 230, "ln", 1) + line(40, 326, 370, 326, "ln", 1);
  o += pline(raw.map((v, i) => [X(i), Y(v)] as P), "ln", 1.2) + pline(ema.map((v, i) => [X(i), Y(v)] as P), "a3", 2) + pline(oe.map((v, i) => [X(i), Y(v)] as P), "a1", 2.2);
  o += pline(cut.map((c, i) => [X(i), YC(c)] as P), "a2", 1.6);
  o += text(40, 92, "grey: raw input with jitter", "mut s") + text(40, 108, "purple: fixed smoother (lags)", "a3 s") + text(220, 92, "blue: One Euro output", "a1 s");
  o += text(40, 252, "cutoff used per sample (orange)", "a2 s") + text(238, 270, "rises while moving", "mut s") + text(44, 298, "low when still", "mut s");
  o += steps("Each sample", ["1 rate = 1 / (t - last t)", "2 speed = (x - last output)", "   x rate", "3 smooth the speed with a", "   fixed 1 Hz cutoff", "4 cutoff = mincutoff", "   + beta x |speed|", "5 alpha = 1 / (1 + tau / te),", "   tau = 1 / (2 pi cutoff)", "6 output = alpha x +", "   (1 - alpha) last output", "tune: beta 0, lower", "mincutoff until still is calm;", "then raise beta for lag"]);
  return svg("One Euro filter", "A noisy signal with a fast move, smoothed by a fixed filter that lags and by the One Euro filter that follows, the cutoff it used over time, and the per-sample steps.", o, 352);
} };

// Double-buffered messages (Bevy bevy_ecs/src/message, MIT OR Apache-2.0): two buffers swapped per update, per-reader cursors.
D["ecs.double-buffered-messages"] = { alt: "Left, three frames in a row. In each frame, writers append numbered messages to buffer B while buffer A still holds the previous frame's messages; at the frame boundary the two buffers swap, and the one that becomes B is emptied. Two readers are drawn as pointers into the running message numbers: one reads every frame and sees every message, one reads every third frame and finds that the oldest messages have already been dropped. Right, the steps Bevy runs for writing, reading and updating.", svg: () => {
  let o = title("Double-buffered event messages", "Two buffers swap each frame; each reader keeps its own count of what it has read");
  o += rect(24, 70, 360, 270, "fl", 10);
  const frames = [[0, 1, 2], [3, 4], [5, 6, 7, 8]];
  let prev: number[] = [];
  frames.forEach((cur, f) => { const x = 36 + f * 116; o += text(x, 92, "frame " + (f + 1), "ink s");
    o += text(x, 112, "A (older)", "mut s"); prev.forEach((id, k) => { o += rect(x + k * 26, 118, 22, 22, "sl3", 4) + text(x + k * 26 + 11, 133, String(id), "ink s", "middle"); });
    o += text(x, 162, "B (this frame)", "mut s"); cur.forEach((id, k) => { o += rect(x + k * 26, 168, 22, 22, "sl", 4) + text(x + k * 26 + 11, 183, String(id), "ink s", "middle"); });
    if (f < 2) o += line(x + 100, 150, x + 112, 150, "a2", 1.5, "ah2");
    prev = cur; });
  o += text(36, 214, "update at each frame end: swap, clear new B", "a2 s");
  // id strip with reader cursors
  for (let i = 0; i < 9; i++) o += rect(40 + i * 34, 236, 30, 20, i < 3 ? "fl" : "sl", 3) + text(55 + i * 34, 250, String(i), i < 3 ? "mut s" : "ink s", "middle");
  o += text(40, 230, "message ids (0-2 already dropped by frame 3)", "mut s");
  o += line(40 + 9 * 34 - 2, 290, 40 + 9 * 34 - 2, 260, "a1", 2, "ah1") + text(206, 304, "every-frame reader: last = 9", "a1 s");
  o += line(40 + 0 * 34, 290, 40, 260, "a3", 2) + text(40, 304, "slow reader at 0:", "a3 s") + text(40, 320, "misses 0-2 (A.start = 3)", "a3 s");
  o += steps("Bevy Messages<M>", ["write: push (count, m) on B,", "   count += 1", "read: start at last - A.start", "   in A, last - B.start in B", "   (never below 0), oldest", "   first; last = count", "update once per frame:", "   swap A and B, clear B,", "   B.start = count", "readers never consume, so", "   many can read in parallel", "read at least once per", "   update or lose messages", "fixed loop holds the update"]);
  return svg("Double-buffered event messages", "Three frames of two swapping message buffers, a strip of message ids with two reader cursors, and Bevy's write, read and update steps.", o, 352);
} };

// Point light cube shadows (three.js WebGLShadowMap.js and shadowmap_pars_fragment.glsl.js, MIT).
D["rendering.point-light-cube-shadows"] = { alt: "Left, a top-down view of a point light at the centre of a square split by its diagonals into four 90-degree faces (the 2D slice of a cube's six faces). Two boxes stand near the light and cast shadow wedges outwards. A shaded point is marked: the vector from the light to it has its largest component along +X, so it uses the +X face, and its depth along that face's axis is compared with the depth stored for that direction. Right, the steps three.js runs to render and sample the cube shadow map.", svg: () => {
  let o = title("Point light shadows with cube maps", "Six 90-degree depth renders around the light; each point uses the face of its largest axis");
  o += rect(24, 70, 360, 270, "fl", 10);
  const c: P = [204, 205], R = 118;
  const sq: P[] = [[c[0] - R, c[1] - R], [c[0] + R, c[1] - R], [c[0] + R, c[1] + R], [c[0] - R, c[1] + R]];
  o += poly([c, sq[1], sq[2]], "sl", 0) + poly([c, sq[0], sq[1]], "sl3", 0) + poly([c, sq[2], sq[3]], "sl3", 0) + poly([c, sq[3], sq[0]], "sl", 0);
  o += poly(sq, "ln", 1) + line(...sq[0], ...sq[2], "ln", 1, "", "4 3") + line(...sq[1], ...sq[3], "ln", 1, "", "4 3");
  o += text(c[0] + R - 22, c[1] + 4, "+X", "a1 s") + text(c[0] - R + 6, c[1] + 4, "-X", "a1 s") + text(c[0] - 8, c[1] - R + 16, "-Z", "a3 s") + text(c[0] - 8, c[1] + R - 8, "+Z", "a3 s");
  // occluder box and its shadow wedge on +X side
  const b: P[] = [[250, 168], [268, 168], [268, 196], [250, 196]];
  // extend a ray from the light through p to the edge of the square
  const ext = (p: P): P => { const dx = p[0] - c[0], dy = p[1] - c[1]; const t = Math.min(dx ? R / Math.abs(dx) : 1e9, dy ? R / Math.abs(dy) : 1e9); return [c[0] + dx * t, c[1] + dy * t]; };
  o += poly([b[0], b[2], ext(b[2]), ext(b[0])], "sl2", 0) + poly(b, "sk", 1.5);
  const b2: P[] = [[150, 250], [176, 250], [176, 266], [150, 266]];
  o += poly([b2[2], ext(b2[2]), [c[0] - R, c[1] + R], ext(b2[0]), b2[0]], "sl2", 0) + poly(b2, "sk", 1.5);
  o += circle(c[0], c[1], 7, "fa2") + text(c[0] - 16, c[1] - 12, "light", "a2 s");
  const q: P = [300, 172]; o += line(c[0], c[1], q[0], q[1], "a1", 1.6, "ah1") + circle(q[0], q[1], 4, "fa1") + text(q[0] - 40, q[1] - 10, "point in shadow", "ink s");
  o += line(c[0], c[1] + 2, q[0], c[1] + 2, "a2", 1.2, "", "3 3") + text(c[0] + 28, c[1] + 16, "axis depth = max |x|,|y|,|z|", "a2 s");
  o += text(36, 92, "2D slice: 4 of the 6 faces", "mut s") + text(36, 330, "orange wedge: shadow behind the box", "mut s");
  o += steps("three.js, per light", ["1 cube depth target, N x N", "   per face", "2 camera: 90 deg, aspect 1,", "   far = light distance", "3 for each of 6 faces: look", "   along +-X, +-Y, +-Z, cull,", "   render depth", "4 shader: v = point - light", "5 z = max(|v.x|, |v.y|, |v.z|)", "6 depth = far (z - near) /", "   (z (far - near)) + bias", "7 sample cube along v and", "   compare (5 jittered taps", "   for soft edges)"]);
  return svg("Point light shadows with cube maps", "A top-down slice of a point light's cube shadow map with four faces, an occluder's shadow wedge, a shaded point using the face of its largest axis, and three.js's steps.", o, 352);
} };

// Bounded MPMC queue (crossbeam-queue array_queue.rs, MIT OR Apache-2.0; Vyukov's design): per-slot stamps.
D["engine.bounded-mpmc-queue"] = { alt: "Left, a ring of four slots drawn as a row, each with a value box and a stamp number underneath. Head and tail are drawn as counters made of a lap number and an index. A producer whose tail equals the slot's stamp claims the slot with a compare-and-swap on the tail, writes the value, then sets the stamp to tail plus one. A consumer whose head plus one equals the stamp claims it with a compare-and-swap on the head, reads the value, then sets the stamp to head plus one lap. Right, the steps crossbeam's ArrayQueue follows for push and pop, including how it detects full and empty.", svg: () => {
  let o = title("Bounded MPMC queue with per-slot stamps", "Each slot's stamp says whether a producer or a consumer may use it next");
  o += rect(24, 70, 360, 270, "fl", 10);
  // capacity 4, one_lap 8; head = 1, tail = 3 (slots 1, 2 hold values)
  const vals = ["", "b", "c", ""], stamps = [8, 2, 3, 3], x0 = 60, w = 66;
  vals.forEach((v, i) => { const x = x0 + i * (w + 8); o += rect(x, 140, w, 46, v ? "sl" : "fl", 6) + rect(x, 140, w, 46, "ln", 6, ' stroke-width="1"') + text(x + w / 2, 168, v || "empty", v ? "ink" : "mut s", "middle");
    o += text(x + w / 2, 206, "stamp " + stamps[i], "a2 s", "middle") + text(x + w / 2, 132, "slot " + i, "mut s", "middle"); });
  o += line(x0 + 1 * (w + 8) + w / 2, 104, x0 + 1 * (w + 8) + w / 2, 128, "a3", 1.8, "") + text(x0 + 1 * (w + 8) + w / 2, 100, "head = 1", "a3 s", "middle");
  o += line(x0 + 3 * (w + 8) + w / 2, 104, x0 + 3 * (w + 8) + w / 2, 128, "a1", 1.8, "") + text(x0 + 3 * (w + 8) + w / 2, 100, "tail = 3", "a1 s", "middle");
  o += text(36, 236, "capacity 4, one lap = 8: counter = lap x 8 + index", "mut s");
  o += text(36, 258, "push at slot 3: stamp 3 == tail, so CAS tail 3 -> 8,", "a1 s") + text(36, 274, "   write value, then stamp = tail + 1 = 4", "a1 s");
  o += text(36, 296, "pop at slot 1: stamp 2 == head + 1, so CAS head,", "a3 s") + text(36, 312, "   read value, then stamp = head + lap = 9", "a3 s");
  o += text(36, 332, "slot 0 stamp 8: free for the producer on lap 1", "mut s");
  o += steps("crossbeam ArrayQueue", ["push: load tail, slot stamp", "  stamp == tail: CAS tail,", "    write, stamp = tail + 1", "  stamp one lap behind:", "    full if head + lap == tail", "  else: back off, retry", "pop: load head, slot stamp", "  stamp == head + 1: CAS head,", "    read, stamp = head + lap", "  stamp == head: empty if", "    tail == head", "  else: back off, retry", "1 CAS per op, no locks,", "head and tail on own lines"]);
  return svg("Bounded MPMC queue with per-slot stamps", "Four slots with values and stamps, head and tail counters, a push and a pop each explained by their stamp checks, and crossbeam's steps.", o, 352);
} };

// Biquad filters (miniaudio.h, public domain or MIT-0; Audio EQ Cookbook): response curves and the transposed direct form II.
D["audio.biquad-filters"] = { alt: "Left top, frequency response curves on a logarithmic frequency axis from 20 Hz to 20 kHz: a low-pass curve flat until 1 kHz and falling steeply after it, a high-pass curve that is its mirror image, and a peaking curve with a 6 dB bump centred on 1 kHz. The point 3 dB down at the cutoff is marked. Left bottom, the transposed direct form II structure: input, three multiplies by b0, b1 and b2, two delay registers, and feedback multiplies by a1 and a2. Right, the steps miniaudio runs to turn settings into coefficients and process each sample.", svg: () => {
  let o = title("Biquad filters (Audio EQ Cookbook)", "Five coefficients from frequency, Q and gain; two state values per channel");
  o += rect(24, 70, 360, 270, "fl", 10);
  const fs = 48000;
  const coef = (type: string, f0: number, q: number, db = 0) => { const w = (2 * Math.PI * f0) / fs, s = Math.sin(w), c = Math.cos(w), a = s / (2 * q), A = Math.pow(10, db / 40);
    const k = type === "lp" ? [(1 - c) / 2, 1 - c, (1 - c) / 2, 1 + a, -2 * c, 1 - a] : type === "hp" ? [(1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + a, -2 * c, 1 - a] : [1 + a * A, -2 * c, 1 - a * A, 1 + a / A, -2 * c, 1 - a / A];
    return k.map((v) => v / k[3]); };
  const mag = (k: number[], f: number) => { const w = (2 * Math.PI * f) / fs; const nr = k[0] + k[1] * Math.cos(w) + k[2] * Math.cos(2 * w), ni = -k[1] * Math.sin(w) - k[2] * Math.sin(2 * w), dr = 1 + k[4] * Math.cos(w) + k[5] * Math.cos(2 * w), di = -k[4] * Math.sin(w) - k[5] * Math.sin(2 * w); return 20 * Math.log10(Math.hypot(nr, ni) / Math.hypot(dr, di)); };
  const X = (f: number) => 44 + ((Math.log10(f) - Math.log10(20)) / 3) * 324, Y = (db: number) => 120 - Math.max(-36, Math.min(12, db)) * 2.2;
  o += line(44, Y(0), 368, Y(0), "ln", 1) + text(372, Y(0) + 4, "0", "mut s") + text(44, 214, "20 Hz", "mut s") + text(336, 214, "20 kHz", "mut s") + text(196, 214, "1 kHz", "mut s");
  const curve = (k: number[], cls: string) => { const pts: P[] = []; for (let i = 0; i <= 80; i++) { const f = 20 * Math.pow(1000, i / 80); pts.push([X(f), Y(mag(k, f))]); } return pline(pts, cls, 2); };
  o += curve(coef("lp", 1000, Math.SQRT1_2), "a1") + curve(coef("hp", 1000, Math.SQRT1_2), "a3") + curve(coef("pk", 1000, 1, 6), "a2");
  o += circle(X(1000), Y(-3.01), 3.5, "fa1") + text(X(1000) + 6, Y(-3.01) + 14, "-3 dB at cutoff", "a1 s");
  o += text(40, 92, "blue low-pass, purple high-pass,", "mut s") + text(40, 106, "orange peak +6 dB (1 kHz)", "mut s");
  // Transposed direct form II: adders C, B, A with a one-sample delay between each; x feeds forward, y feeds back.
  const ya = 284, xb = 244, fb = 324, xs = [96, 206, 316]; o += text(30, xb + 4, "x", "ink") + line(44, xb, 330, xb, "sk", 1.2);
  xs.forEach((x, i) => { o += line(x, xb, x, ya - 9, "sk", 1.2, "ah") + text(x + 4, xb + 22, ["b2", "b1", "b0"][i], "a2 s") + circle(x, ya, 9, "fl") + circle(x, ya, 9, "ln") + text(x, ya + 4, "+", "ink s", "middle"); });
  o += rect(130, ya - 11, 42, 22, "sl", 4) + text(151, ya + 4, "z-1", "ink s", "middle") + rect(240, ya - 11, 42, 22, "sl", 4) + text(261, ya + 4, "z-1", "ink s", "middle");
  o += line(105, ya, 130, ya, "a1", 1.3, "ah1") + line(172, ya, 197, ya, "a1", 1.3, "ah1") + line(215, ya, 240, ya, "a1", 1.3, "ah1") + line(282, ya, 307, ya, "a1", 1.3, "ah1");
  o += text(151, ya - 16, "r2", "a1 s", "middle") + text(261, ya - 16, "r1", "a1 s", "middle");
  o += line(325, ya, 356, ya, "sk", 1.4, "ah") + text(362, ya + 4, "y", "ink") + line(346, ya, 346, fb, "a3", 1.2) + line(346, fb, 96, fb, "a3", 1.2);
  o += line(96, fb, 96, ya + 9, "a3", 1.2, "") + line(206, fb, 206, ya + 9, "a3", 1.2, "") + text(100, fb - 8, "-a2", "a3 s") + text(210, fb - 8, "-a1", "a3 s");
  o += text(36, 338, "two state values (r1, r2) per channel", "mut s");
  o += steps("miniaudio, per filter", ["1 w = 2 pi f / sample rate", "2 alpha = sin w / (2 Q)", "3 low-pass: b0 = b2 =", "   (1 - cos w) / 2, b1 = 1 - cos w", "   a0 = 1 + alpha, a1 = -2 cos w,", "   a2 = 1 - alpha", "4 peak: A = 10^(dB / 40)", "5 divide all by a0 once", "per sample, per channel:", "6 y = b0 x + r1", "7 r1 = b1 x - a1 y + r2", "8 r2 = b2 x - a2 y", "Q 0.7071: flat, Butterworth"]);
  return svg("Biquad filters (Audio EQ Cookbook)", "Low-pass, high-pass and peaking responses on a log frequency axis, the transposed direct form II structure with two state values, and miniaudio's steps.", o, 352);
} };
