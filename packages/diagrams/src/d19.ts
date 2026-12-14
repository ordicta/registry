import { svg, rect, line, circle, text, title, poly, path } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
type P = [number, number];
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); rows.forEach((t, i) => { o += text(410, 116 + i * 19, t, "mut s"); }); return o; };

D["engine.generational-slot-map"] = { alt: "Left, a row of six slots. Slot 0 is a grey sentinel. Occupied slots have odd version numbers and hold a value; vacant slots have even version numbers and are linked into a free list that starts at free_head. A key (index 1, version 1) points at slot 1, which now holds version 3 after a delete and a reuse, so the old key is rejected and the new key (1, 3) is accepted. Right, the slotmap rules: insert takes the free-list head and sets the version to odd, remove bumps the version to even and pushes the slot on the free list, get compares the key's version with the slot's.", svg: () => {
  let o = title("Generational slot map", "Keys are (index, version); a removed slot's version moves on, so old keys stop working");
  o += rect(24, 70, 360, 270, "fl", 10);
  const cells: [string, string, string][] = [["sentinel", "v0", "ln"], ["coin", "v3", "sl"], ["rock", "v1", "sl"], ["free", "v2", "fl"], ["ufo", "v1", "sl"], ["free", "v4", "fl"]];
  cells.forEach(([lab, v, cls], i) => { const x = 36 + i * 56; o += rect(x, 120, 50, 54, cls, 6) + rect(x, 120, 50, 54, "ln", 6) + text(x + 25, 112, "slot " + i, "mut s", "middle") + text(x + 25, 144, lab, i === 0 || lab === "free" ? "mut s" : "ink s", "middle") + text(x + 25, 162, v, lab === "free" ? "mut s" : "ink s", "middle"); });
  o += path("M204 178 Q260 206 316 178", "a3", 1.5) + text(176, 222, "free list: free_head = 3, next = 5", "mut s");
  o += text(36, 252, "old key (1, v1)", "ink s") + line(130, 248, 82, 180, "a2", 1.5, "ah2") + text(150, 252, "slot says v3: rejected", "mut s");
  o += text(36, 280, "new key (1, v3)", "ink s") + text(150, 280, "versions match: coin", "mut s");
  o += text(36, 318, "odd version = in use, even = free", "mut s");
  o += steps("orlp/slotmap", ["1 slot = value or next_free,", "   plus a 32-bit version", "2 insert: pop free_head,", "   version |= 1 (odd)", "3 or append a slot, version 1", "4 remove: version += 1 (even),", "   push slot on the free list", "5 get: slot.version must equal", "   key.version, else nothing", "6 O(1) everything, no hashing"]);
  return svg("Generational slot map", "Slots with odd and even versions, a free list, and an old key rejected after its slot was reused, beside slotmap's rules.", o, 352);
} };

D["geometry.ray-triangle-intersection"] = { alt: "Left, a triangle with corners v0, v1 and v2, edges e1 = v1 - v0 and e2 = v2 - v0, and a ray from an origin hitting the triangle at a point labelled (u, v). Lines inside the triangle show u measured along e1 and v along e2. Below, the hit point formula: origin + t times direction = (1 - u - v) v0 + u v1 + v v2. Right, the glm steps: p = dir x e2, det = e1 . p, reject if det is 0; s = origin - v0, u = s . p, reject outside 0..det; q = s x e1, v = dir . q, reject if v < 0 or u + v > det; t = e2 . q, divide u, v and t by det.", svg: () => {
  let o = title("Möller–Trumbore ray-triangle test", "Solve origin + t dir = (1-u-v) v0 + u v1 + v v2 with cross and dot products; reject early, divide once");
  o += rect(24, 70, 360, 270, "fl", 10);
  const v0: P = [70, 270], v1: P = [330, 250], v2: P = [170, 110]; o += '<polygon points="70,270 330,250 170,110" class="sl"/>' + poly([v0, v1, v2], "a1", 2);
  o += text(52, 290, "v0", "ink s") + text(334, 268, "v1", "ink s") + text(170, 102, "v2", "ink s", "middle");
  o += line(70, 270, 200, 260, "a2", 2, "ah2") + text(120, 284, "e1", "mut s") + line(70, 270, 120, 190, "a3", 2) + text(80, 216, "e2", "mut s");
  const hit: P = [190, 220]; o += line(318, 96, hit[0] + 4, hit[1] - 4, "sk", 1.5, "ah") + circle(318, 96, 4, "fa2") + text(300, 88, "origin", "mut s") + circle(hit[0], hit[1], 5, "fa2") + text(200, 214, "hit (u, v)", "ink s");
  o += text(36, 322, "hit = (1-u-v) v0 + u v1 + v v2, u, v >= 0, u + v <= 1", "mut s");
  o += steps("glm intersectRayTriangle", ["1 e1 = v1-v0, e2 = v2-v0", "2 p = dir x e2, det = e1 . p", "   det = 0: parallel, miss", "3 s = orig-v0, u = s . p", "   outside 0..det: miss", "4 q = s x e1, v = dir . q", "   v < 0 or u+v > det: miss", "5 t = e2 . q, then u, v, t / det", "6 both faces hit; glm does not", "   reject t < 0: check it"]);
  return svg("Möller–Trumbore ray-triangle test", "A ray hitting a triangle at barycentric (u, v), the edge vectors, and glm's early-out steps.", o, 352);
} };

D["procedural.pcg-random"] = { alt: "Left, a 64-bit state box feeding two paths. One path multiplies by 6364136223846793005 and adds an odd increment to make the next state. The other takes the old state, xors it with itself shifted right by 18, shifts right by 27 to keep 32 bits, then rotates right by the top 5 bits of the state, giving the 32-bit output. A note says the top bits of an LCG are the good ones, so they choose the rotation. Right, the steps of pcg32_random_r and the seeding and bounded-number rules.", svg: () => {
  let o = title("PCG32 random numbers", "A cheap LCG step for the state; a shift, xor and data-chosen rotation hide its weak low bits");
  o += rect(24, 70, 360, 270, "fl", 10);
  o += rect(40, 96, 150, 40, "sl", 6) + rect(40, 96, 150, 40, "ln", 6) + text(115, 121, "state (64 bits)", "ink s", "middle");
  o += line(190, 116, 236, 116, "sk", 1.5, "ah") + rect(240, 96, 132, 40, "fl", 6) + rect(240, 96, 132, 40, "ln", 6) + text(306, 112, "x 6364136223846793005", "mut s", "middle") + text(306, 128, "+ odd increment", "mut s", "middle");
  o += path("M306 136 Q306 160 190 150 Q120 146 115 138", "a3", 1.5, ' marker-end="url(#ah)"') + text(250, 168, "next state", "mut s");
  o += line(115, 136, 115, 186, "a1", 1.5, "ah1") + rect(40, 190, 332, 32, "sl", 6) + text(52, 211, "x = ((old >> 18) ^ old) >> 27   (32 bits)", "ink s");
  o += line(115, 222, 115, 244, "a1", 1.5, "ah1") + rect(40, 248, 332, 32, "sl2", 6) + text(52, 269, "rotate x right by old >> 59 (top 5 bits)", "ink s");
  o += line(115, 280, 115, 300, "a2", 1.5, "ah2") + text(40, 318, "32-bit output; LCG top bits are the strong ones", "mut s");
  o += steps("pcg-c-basic", ["1 old = state", "2 state = old x mult + inc", "3 output from old: xorshift", "   high, random rotation", "4 seed: inc = (seq << 1) | 1,", "   step, add seed, step", "5 bounded: reject r below", "   2^32 mod bound, then r % bound", "6 period 2^64, 2^63 streams,", "   16 bytes of state"]);
  return svg("PCG32 random numbers", "The PCG32 state update and XSH-RR output path, beside pcg-c-basic's steps.", o, 352);
} };

D["rendering.oklab-colour-space"] = { alt: "Top left, the conversion pipeline as boxes: sRGB, undo the sRGB curve to linear light, a 3 by 3 matrix to XYZ, a matrix to cone-like LMS, a cube root on each channel, then a second matrix to L, a and b. Under it, polar form: chroma C is the length of (a, b) and hue h is its angle. Bottom left, two gradients from blue to white: blending in sRGB passes through purple, blending in Oklab keeps the blue hue. Right, the steps from color.js and the note that the blend's middle can land slightly outside sRGB and must be clipped.", svg: () => {
  let o = title("Oklab colour space", "Lightness, chroma and hue that match what people see, from two small matrices and a cube root");
  o += rect(24, 70, 360, 270, "fl", 10);
  const lab = ["sRGB", "linear", "XYZ", "LMS", "cbrt", "Lab"]; lab.forEach((s, i) => { const x = 34 + i * 58; o += rect(x, 92, 48, 30, i === 5 ? "sl" : "fl", 6) + rect(x, 92, 48, 30, "ln", 6) + text(x + 24, 112, s, "ink s", "middle"); if (i < 5) o += line(x + 48, 107, x + 58, 107, "sk", 1.2, "ah"); });
  o += text(36, 142, "curve, matrix, matrix, cube root, matrix", "mut s");
  o += text(36, 166, "C = sqrt(a^2 + b^2)   h = atan2(b, a)", "ink s");
  o += '<defs><linearGradient id="okA" x1="0" x2="1"><stop offset="0" stop-color="#0000ff"/><stop offset=".5" stop-color="#8080ff"/><stop offset="1" stop-color="#ffffff"/></linearGradient><linearGradient id="okB" x1="0" x2="1"><stop offset="0" stop-color="#0000ff"/><stop offset=".5" stop-color="#73a3ff"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs>';
  o += text(36, 194, "blue to white, mixed in sRGB: drifts to purple", "mut s") + '<rect x="36" y="200" width="336" height="26" rx="4" fill="url(#okA)"/>';
  o += text(36, 246, "mixed in Oklab: stays blue", "mut s") + '<rect x="36" y="252" width="336" height="26" rx="4" fill="url(#okB)"/>';
  o += text(36, 304, "middle of the Oklab blend: blue = 1.036,", "mut s") + text(36, 320, "just outside sRGB, so clip by lowering chroma", "mut s");
  o += steps("color.js", ["1 sRGB to linear: 2.4 power", "   curve, linear near black", "2 linear RGB to XYZ (D65)", "3 XYZ to LMS matrix", "4 cube root per channel", "5 LMS to Lab matrix", "6 work in L, a, b or L, C, h", "7 back: inverse matrices,", "   cube, sRGB curve, clip"]);
  return svg("Oklab colour space", "The sRGB to Oklab pipeline, the polar form, and blue-to-white blends in sRGB and Oklab, beside color.js's steps.", o, 352);
} };

D["engine.spsc-ring-buffer"] = { alt: "Left, a ring of eight slots, filled from the read index to just before the write index; one slot always stays empty so read equal to write means empty. Two boxes show each side's cache line: the producer's write index with a cached read index, the consumer's read index with a cached write index. Right, the rigtorp steps: write the slot, then publish the write index with a release store; reload the other side's index with an acquire load only when the cached copy says full or empty.", svg: () => {
  let o = title("SPSC ring buffer", "One writer, one reader, two indices, no locks; each side caches the other's index");
  o += rect(24, 70, 360, 270, "fl", 10);
  const cx = 120, cy = 200, R = 70, r = 42, n = 8; const filled = [2, 3, 4, 5];
  for (let i = 0; i < n; i++) { const a0 = (i / n) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2; const p = (a: number, rr: number) => (cx + Math.cos(a) * rr).toFixed(1) + " " + (cy + Math.sin(a) * rr).toFixed(1);
    o += path("M" + p(a0, R) + " A" + R + " " + R + " 0 0 1 " + p(a1, R) + " L" + p(a1, r) + " A" + r + " " + r + " 0 0 0 " + p(a0, r) + "Z", filled.includes(i) ? "sl" : "fl", 1, ""); o += path("M" + p(a0, R) + " A" + R + " " + R + " 0 0 1 " + p(a1, R) + " L" + p(a1, r) + " A" + r + " " + r + " 0 0 0 " + p(a0, r) + "Z", "ln", 1); }
  const at = (i: number, rr: number): P => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; };
  const [wx, wy] = at(6, R + 26), [wx2, wy2] = at(6, R + 2); o += line(wx, wy, wx2, wy2, "a2", 2, "ah2") + text(wx - 30, wy + 4, "write", "ink s");
  const [rx, ry] = at(2, r - 22), [rx2, ry2] = at(2, r - 2); o += line(rx, ry, rx2, ry2, "a3", 2) + text(rx - 26, ry + 14, "read", "ink s");
  o += text(36, 98, "filled: read up to write - 1", "mut s");
  o += rect(214, 104, 158, 64, "sl2", 6) + text(222, 122, "producer cache line", "ink s") + text(222, 140, "writeIdx, readIdxCache", "mut s") + text(222, 156, "(own 128-byte block)", "mut s");
  o += rect(214, 182, 158, 64, "sl3", 6) + text(222, 200, "consumer cache line", "ink s") + text(222, 218, "readIdx, writeIdxCache", "mut s") + text(222, 234, "(own 128-byte block)", "mut s");
  o += text(36, 300, "one slot always empty:", "mut s") + text(36, 316, "read == write means empty", "mut s") + text(214, 300, "next write == read", "mut s") + text(214, 316, "means full", "mut s");
  o += steps("rigtorp/SPSCQueue", ["1 slots = capacity + 1", "2 push: next = write + 1 (wrap)", "   if next == cached read:", "   reload read (acquire)", "3 write slot, then store", "   write = next (release)", "4 pop: if read == cached write,", "   reload write (acquire)", "5 read slot, store read + 1", "   (release)"]);
  return svg("SPSC ring buffer", "A ring of slots with write and read indices, each side's cache line, and rigtorp's push and pop steps.", o, 352);
} };
