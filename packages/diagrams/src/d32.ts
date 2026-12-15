import { svg, rect, line, circle, text, title, pline } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
type P = [number, number];
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); const dy = Math.min(19, 222 / rows.length); rows.forEach((t, i) => { o += text(410, 116 + i * dy, t, "mut s"); }); return o; };

// Shadow bias (Godot directional light, MIT): stored depth per texel is a staircase along the light; receivers past the texel centre self-shadow.
D["rendering.shadow-bias-normal-offset"] = { alt: "Left, a side view of flat ground lit by a low sun from the right, with the shadow map's texels drawn as a staircase of stored depths along the light direction. Without bias, the right half of every texel is deeper than the stored step, so the ground shows alternating dark stripes (shadow acne). A small inset shows the two fixes on one receiver point: a constant bias moves the lookup point towards the light, and a normal offset moves it sideways along the surface normal, scaled by the texel size, with the part along the light removed. Right, the steps Godot follows.", svg: () => {
  let o = title("Shadow bias and normal offset", "Move the lookup point so a surface stops shadowing itself");
  o += rect(24, 70, 360, 270, "fl", 10);
  const e = (22 * Math.PI) / 180, L: P = [Math.cos(e), Math.sin(e)], T: P = [-Math.sin(e), Math.cos(e)]; const gy = 230, x0 = 40, x1 = 368, S = 46; // texel size scale in px
  o += line(x0, gy, x1, gy, "sk", 2) + text(x0, gy + 16, "ground (receiver)", "mut s");
  // texel boundaries along the light; in each texel the half further from the light (left) is deeper than the stored depth
  const tw = 36; void S; for (let k = 0; k < 14; k++) { const xa = x1 - 4 - k * tw, xb = xa - tw; if (xb < x0) break; o += rect(xb, gy - 8, tw / 2, 8, "fa3") + rect(xb + tw / 2, gy - 8, tw / 2, 8, "sl2") + line(xa, gy, xa + L[0] * 120, gy - L[1] * 120, "a3", 1, "", "3 3"); }
  o += text(x0, 92, "texels (dashed) each store one depth;", "mut s") + text(x0, 108, "purple = wrongly dark (acne), orange = lit", "a3 s");
  o += line(330, 110, 330 - L[0] * 50, 110 + L[1] * 50, "a2", 2, "ah2") + text(296, 104, "light", "a2 s");
  // inset: receiver point and its two offsets
  const rx = 180, ry = 312; o += text(36, 270, "one receiver point:", "ink s") + line(40, ry, 260, ry, "sk", 1.5) + circle(rx, ry, 4, "fa1");
  o += line(rx, ry, rx + L[0] * 46, ry - L[1] * 46, "a2", 2, "ah2") + text(rx + 48, ry - 12, "depth bias: towards light", "a2 s");
  const nb: P = [0 - L[0] * L[1], 1 - L[1] * L[1]]; o += line(rx, ry, rx + nb[0] * 34, ry - nb[1] * 34, "a1", 2, "ah1") + text(rx - 140, ry - 30, "normal offset", "a1 s") + text(rx - 140, ry - 16, "(1 texel, sideways)", "a1 s");
  o += line(rx, ry, rx, ry - 34, "ln", 1, "", "2 2");
  void T;
  o += steps("Godot directional shadow", ["1 texel = cascade width /", "   shadow map size", "2 normal bias (texels) x texel", "   = world-space offset", "3 depth bias scaled by the", "   cascade's depth range", "4 n = geometric normal x", "   (1 - max(0, L . -N))", "5 remove the part along L", "6 p += L x depth bias + n", "7 project, compare, filter", "tip: raise normal bias first"]);
  return svg("Shadow bias and normal offset", "Flat ground lit at a low angle with shadow-map texels drawn as dashed strips, the far half of each texel wrongly shadowed, and an inset showing a depth bias towards the light and a sideways normal offset, beside Godot's steps.", o, 352);
} };

// Semi-implicit Euler (Box2D v3, MIT): v += h a; x += h v (new v). Explicit Euler uses the old v and spirals outwards.
export function springPath(h: number, n: number, semi: boolean): P[] { let x = 1, v = 0; const out: P[] = [[x, v]]; for (let i = 0; i < n; i++) { if (semi) { v -= x * h; x += v * h; } else { const a = -x; x += v * h; v += a * h; } out.push([x, v]); } return out; }
D["physics.semi-implicit-euler"] = { alt: "Left, a phase plot of a mass on a spring, position across and velocity up. The exact motion is a dashed circle. Explicit Euler, which moves the position with the old velocity, spirals outwards step by step. Semi-implicit Euler, which updates the velocity first and then moves with the new velocity, traces a slightly squashed closed loop that stays on top of the circle. Below, the two update orders are written side by side. Right, the steps Box2D follows in each sub-step.", svg: () => {
  let o = title("Semi-implicit Euler integration", "Update velocity first, then move with the new velocity");
  o += rect(24, 70, 360, 270, "fl", 10);
  const cx = 150, cy = 178, s = 58; const M = (p: P): P => [cx + p[0] * s, cy - p[1] * s];
  o += line(cx - 110, cy, cx + 110, cy, "ln", 1) + line(cx, cy - 100, cx, cy + 100, "ln", 1) + text(cx + 92, cy + 14, "x", "mut s") + text(cx + 6, cy - 88, "v", "mut s");
  const circ: P[] = []; for (let i = 0; i <= 64; i++) circ.push(M([Math.cos((i / 64) * 6.2832), Math.sin((i / 64) * 6.2832)])); o += pline(circ, "sk", 1.2, "", "4 3");
  const ex = springPath(0.25, 22, false).map(M).filter((p) => Math.abs(p[0] - cx) < 180 && Math.abs(p[1] - cy) < 104); o += pline(ex, "a2", 1.8); ex.forEach((p) => { o += circle(p[0], p[1], 2, "fa2"); });
  const se = springPath(0.25, 26, true).map(M); o += pline(se, "a1", 1.8); se.forEach((p) => { o += circle(p[0], p[1], 2, "fa1"); });
  o += text(270, 238, "dashed: exact", "mut s") + text(270, 254, "orange: explicit", "a2 s") + text(270, 270, "blue: semi-implicit", "a1 s") + text(270, 286, "h = 0.25, omega = 1", "mut s");
  o += text(36, 300, "explicit:  x += h v;  v += h a", "a2 s") + text(36, 318, "semi-implicit:  v += h a;  x += h v", "a1 s");
  o += steps("Box2D sub-step", ["1 v += h (invMass F + g)", "2 damping: v /= 1 + h c", "3 warm start, solve contacts", "   and joints on velocities", "4 clamp max speeds", "5 x += h v (new v)", "6 rotation += h w, then", "   renormalise (cos, sin)", "7 relax, restitution", "8 repeat per sub-step", "   with a fixed h"]);
  return svg("Semi-implicit Euler integration", "Phase plot of a spring where explicit Euler spirals outwards and semi-implicit Euler stays on a closed loop near the exact circle, beside the steps of a Box2D sub-step.", o, 352);
} };

// FNV-1a 32 (EnTT hashed_string, MIT): h = 2166136261; for each byte h = (h ^ b) * 16777619 mod 2^32.
export function fnv1a32(s: string) { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i) & 255; h = Math.imul(h, 16777619) >>> 0; } return h; }
const hx = (n: number) => "0x" + n.toString(16).padStart(8, "0");
D["engine.hashed-string-ids"] = { alt: "Left, the word gui/background hashed with 32-bit FNV-1a, shown as a column of steps: the hash starts at the offset basis 0x811c9dc5, and for each character it is XORed with the character's byte and multiplied by the FNV prime 16777619, keeping the low 32 bits; the final value is 0xb09128a5. Below, two known collisions: costarring and liquid both give 0x5e4daa9d. A small curve shows the chance of any collision rising with the number of distinct names: 1 percent near 10,000 names and 50 percent near 77,000 for 32 bits. Right, the steps EnTT follows.", svg: () => {
  let o = title("Hashed string IDs (FNV-1a)", "Readable names in code, 32-bit numbers at run time");
  o += rect(24, 70, 360, 270, "fl", 10);
  const word = "gui/background"; let h = 2166136261 >>> 0; o += text(36, 92, "start  " + hx(h), "ink m") + text(196, 92, "offset basis", "mut s");
  const show = [0, 1, 2, 3, -1, 13]; for (let i = 0; i < word.length; i++) { h ^= word.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; const k = show.indexOf(i); if (k >= 0) o += text(36, 112 + k * 17, "'" + word[i] + "'    " + hx(h), "ink m") + text(196, 112 + k * 17, i === 13 ? "final" : "xor byte, x prime", "mut s"); if (i === 4) o += text(36, 112 + 4 * 17, "   ...", "mut s"); }
  o += text(36, 222, "\"gui/background\"_hs = " + hx(fnv1a32(word)), "a1 s");
  o += text(36, 240, "collision: costarring " + hx(fnv1a32("costarring")), "a2 s") + text(36, 256, "                liquid " + hx(fnv1a32("liquid")), "a2 s");
  // birthday curve, log x from 1e3 to 3e5
  const gx = 230, gw = 140, gy0 = 326, gh = 70; const X = (n: number) => gx + ((Math.log10(n) - 3) / Math.log10(300)) * gw, Y = (p: number) => gy0 - p * gh;
  o += line(gx, gy0, gx + gw, gy0, "ln", 1) + line(gx, gy0, gx, gy0 - gh, "ln", 1); const pts: P[] = []; for (let i = 0; i <= 40; i++) { const n = 1000 * Math.pow(300, i / 40); pts.push([X(n), Y(1 - Math.exp((-n * n) / 2 / 2 ** 32))]); } o += pline(pts, "a3", 1.8);
  o += circle(X(77163), Y(0.5), 3, "fa3") + text(X(77163) - 70, Y(0.5) - 4, "50% at 77k", "a3 s") + text(gx, gy0 + 12, "1k", "mut s") + text(gx + gw - 20, gy0 + 12, "300k", "mut s") + text(36, 300, "chance of any collision", "mut s") + text(36, 316, "vs number of names (32-bit):", "mut s");
  o += steps("EnTT hashed_string", ["1 id type: 32-bit by default,", "   64-bit if configured", "2 h = offset basis", "3 per char: h = (h ^ c) x prime", "4 constexpr / consteval:", "   \"name\"_hs costs nothing", "   at run time", "5 keep a pointer to the text", "   (not a copy) for debugging", "6 == compares numbers only", "7 collision: rename one"]);
  return svg("Hashed string IDs", "FNV-1a hashing of gui/background step by step, a known 32-bit collision, and a curve of collision chance against name count, beside the steps of EnTT's hashed string.", o, 352);
} };

// Screen-space SSS (Godot, MIT): two 1D passes, offsets 3 (i/12)^2 both sides, per-channel weights for skin, stop at pixels with zero strength.
D["rendering.separable-subsurface-scattering"] = { alt: "Left top, a lit skin-coloured strip with a hard shadow edge, before and after the blur: after it, red light bleeds furthest into the shadow, green less and blue least, giving the soft reddish edge typical of skin. Left bottom, the two passes: a horizontal 1D blur writes to an intermediate image, then a vertical 1D blur writes back; samples sit at offsets that bunch near the centre (3 times (i/12) squared) on both sides, and the step shrinks with distance from the camera. A sample on a pixel without subsurface scattering stops the walk. Right, the steps Godot follows.", svg: () => {
  let o = title("Screen-space subsurface scattering", "Blur only the diffuse light of skin, red widest, in two 1D passes");
  o += rect(24, 70, 360, 270, "fl", 10);
  const x0 = 40, w = 328, ex = x0 + w / 2; o += text(x0, 90, "before: hard shadow edge", "mut s") + rect(x0, 96, w / 2, 16, "sl2") + rect(ex, 96, w / 2, 16, "ln");
  o += text(x0, 132, "after: light under the skin spreads into the shadow", "mut s");
  const prof = (x: number, r: number) => 1 / (1 + Math.exp(x / r)); const Yp = (v: number) => 196 - v * 50;
  for (const [cls, r] of [["a2", 14], ["a3", 7], ["a1", 3.5]] as [string, number][]) { const pts: P[] = []; for (let i = 0; i <= 80; i++) { const x = x0 + (i / 80) * w; pts.push([x, Yp(prof(x - ex, r))]); } o += pline(pts, cls, 2); }
  o += text(ex + 40, 172, "red reaches furthest", "a2 s") + text(ex + 40, 186, "green, then blue", "mut s") + line(ex, 140, ex, 200, "ln", 1, "", "3 3");
  // sample offsets
  const sy = 236, cx = 204; o += line(x0, sy, x0 + w, sy, "ln", 1); for (let i = -12; i <= 12; i++) { const off = 3 * (Math.abs(i) / 12) ** 2 * Math.sign(i); o += circle(cx + off * 52, sy, i === 0 ? 4 : 2.4, i === 0 ? "fa2" : "fa1"); }
  o += text(x0, 222, "25 samples, offsets 3 (i/12)^2, bunched at the centre", "mut s") + text(x0, 256, "step = scale x strength / 3; scale = size / depth", "mut s");
  o += rect(40, 276, 100, 38, "sl", 6) + text(90, 299, "horizontal", "ink s", "middle") + line(142, 295, 168, 295, "sk", 1.5, "ah") + rect(170, 276, 90, 38, "fl", 6) + rect(170, 276, 90, 38, "ln", 6) + text(215, 299, "intermediate", "ink s", "middle") + line(262, 295, 288, 295, "sk", 1.5, "ah") + rect(290, 276, 82, 38, "sl", 6) + text(331, 299, "vertical", "ink s", "middle");
  o += text(40, 332, "stop at the first pixel with zero SSS strength", "mut s");
  o += steps("Godot SSS", ["1 forward pass: diffuse RGB,", "   strength in alpha (< 0 =", "   skin); specular separate", "2 linearise depth", "3 step = mix(scale, unit /", "   depth) x strength / 3", "4 sum centre + samples both", "   sides, per-channel for skin", "5 stop at zero-strength pixel", "6 divide by summed weights", "7 run horizontal, then", "   vertical"]);
  return svg("Screen-space subsurface scattering", "A shadow edge before and after a per-channel blur where red spreads furthest, the bunched sample offsets, and the horizontal then vertical passes, beside Godot's steps.", o, 352);
} };

// Deferred command queue (Bevy, MIT OR Apache-2.0): packed [fn pointer | command bytes] entries applied in order at a sync point.
D["ecs.deferred-command-queues"] = { alt: "Left top, two systems running side by side, each with its own command queue; a spawn gets its entity id at once but only appends a command. Below, one queue as a byte buffer: each command is a small header holding a function pointer, followed directly by the command's bytes, packed with no padding. At the sync point the queues are applied to the world in order: each header's function reads its command out, applies it and moves the cursor past it. Right, the steps Bevy follows.", svg: () => {
  let o = title("Deferred command queues", "Record structural changes now, apply them all at the next sync point");
  o += rect(24, 70, 360, 270, "fl", 10);
  o += rect(40, 84, 150, 56, "sl", 6) + text(115, 104, "system A (thread 1)", "ink s", "middle") + text(115, 122, "spawn(Enemy) -> id 42", "mut s", "middle");
  o += rect(218, 84, 150, 56, "sl", 6) + text(293, 104, "system B (thread 2)", "ink s", "middle") + text(293, 122, "despawn(7), insert(3, Hp)", "mut s", "middle");
  o += line(115, 142, 115, 162, "sk", 1.5, "ah") + line(293, 142, 293, 162, "sk", 1.5, "ah") + text(40, 176, "queue A", "mut s") + text(218, 176, "queue B", "mut s");
  // byte buffer for queue B
  const by = 196; const cells: [number, string, string][] = [[8, "fn", "fl"], [8, "entity 7", "sl2"], [8, "fn", "fl"], [8, "entity 3", "sl2"], [4, "Hp", "sl3"]]; let x = 40; const u = 9.5;
  for (const [n, lab, cls] of cells) { const wd = n * u; o += rect(x, by, wd, 30, cls) + rect(x, by, wd, 30, "ln", 0, ' stroke-width="1"') + text(x + wd / 2, by + 19, lab, "ink s", "middle"); x += wd; }
  o += text(40, by + 46, "queue B bytes: [fn ptr | command], packed, no padding", "mut s") + line(40, by + 54, 40 + 16 * u, by + 54, "a2", 1.5, "ah2") + text(40, by + 70, "cursor += 8 + size of command", "a2 s");
  o += rect(40, 292, 328, 34, "sl", 6) + text(204, 314, "sync point: apply A, then B, to the world in order", "ink s", "middle");
  o += steps("Bevy Commands", ["1 each system owns a queue", "2 spawn: reserve the entity", "   id now, queue the rest", "3 push: write fn pointer +", "   command in one write", "4 sync point: exclusive", "   world access", "5 read fn, call it, it applies", "   the command and moves", "   the cursor", "6 commands may queue more:", "   flush them too", "7 dropped unapplied: warn"]);
  return svg("Deferred command queues", "Two parallel systems appending commands to their own queues, one queue drawn as packed function-pointer and command bytes, and a sync point that applies the queues in order, beside Bevy's steps.", o, 352);
} };
