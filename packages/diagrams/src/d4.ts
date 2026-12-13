import { svg, rect, line, path, circle, text, poly, pline, box, flow, title, grid, hull, rng, f } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};

D["physics.dynamic-aabb-tree"] = { alt: "Fattened bounding boxes A, B and C in a binary tree. A new leaf D is inserted next to the sibling that increases the total internal node area least, found by a branch-and-bound search; then the tree is rebalanced with rotations up the path.", svg: () => {
  let o = title("Dynamic AABB tree", "Insert next to the sibling that grows total internal area least");
  o += rect(40, 90, 120, 80, "a1", 4, ' stroke-width="1.5"') + rect(52, 102, 96, 56, "sl", 4) + text(100, 135, "A", "ink", "middle");
  o += rect(190, 80, 110, 90, "a1", 4, ' stroke-width="1.5"') + rect(202, 92, 86, 66, "sl", 4) + text(245, 130, "B", "ink", "middle");
  o += rect(110, 210, 120, 80, "a1", 4, ' stroke-width="1.5"') + rect(122, 222, 96, 56, "sl", 4) + text(170, 255, "C", "ink", "middle");
  o += rect(250, 200, 70, 60, "sl2", 4) + text(285, 235, "D", "ink", "middle") + text(40, 320, "outer box = fat margin; reinsert only when an object leaves it", "mut s");
  const n = (x: number, y: number, l: string, c = "fl") => box(x - 26, y - 16, 52, 32, l, c);
  o += n(480, 90, "root") + n(420, 160, "n1") + n(560, 160, "C") + n(390, 230, "A") + n(450, 230, "B") + n(560, 230, "D?", "sl2");
  for (const [a, b, c, d] of [[480, 106, 420, 144], [480, 106, 560, 144], [420, 176, 390, 214], [420, 176, 450, 214]]) o += line(a, b, c, d, "sk", 1.2);
  o += line(560, 176, 560, 214, "a2", 1.5, "", "4 3") + text(470, 280, "cost(sibling) = new area + area growth of ancestors", "mut s", "middle") + text(470, 298, "prune branches whose lower bound is already worse", "mut s", "middle");
  return svg("Dynamic AABB tree", "Boxes and insertion.", o);
} };
D["physics.contact-solver"] = { alt: "Each physics step runs several substeps: integrate velocities, warm start with last impulses, solve contacts as soft spring-damper constraints, integrate positions. After the substeps a relax pass removes overshoot, then restitution is applied and impulses are stored for the next step.", svg: () => {
  let o = title("Soft-step contact solver", "Substeps with soft constraints, then relax");
  o += rect(24, 76, 592, 120, "fl", 12) + text(40, 98, "repeat for each substep", "mut s");
  o += flow([["integrate v"], ["warm start"], ["solve (soft)"], ["integrate x"]], 112, 40, 560, 60, 14);
  o += path("M590 172 C620 210 40 210 40 172", "a1", 1.5, ' marker-end="url(#ah1)" fill="none"');
  o += flow([["relax", "no bias"], ["restitution"], ["store impulses", "warm start next"]], 230, 120, 400, 60, 14);
  o += text(24, 330, "soft constraint = spring-damper set by contact hertz and damping ratio; friction <= mu x normal impulse", "mut s");
  return svg("Contact solver", "Substep loop.", o);
} };
D["physics.gjk-closest-point"] = (() => {
  const A: [number, number][] = [[0, 0], [3, 0], [3.5, 2], [1, 3]]; const B: [number, number][] = [[4.5, 1], [6.5, 1.5], [5.5, 3.5]];
  return { alt: "Two convex shapes and their Minkowski difference A minus B. The shapes overlap only if the difference contains the origin. GJK builds a simplex from support points, keeps the part closest to the origin and searches the opposite way; here the closest point stays outside, so the shapes are separated.", svg: () => {
  let o = title("GJK distance", "Shapes overlap if A - B contains the origin; walk a simplex toward it");
  const S = 26, ox = 30, oy = 300; const P = ([x, y]: [number, number]): [number, number] => [ox + x * S, oy - y * S];
  o += poly(A.map(P), "sl", 0) + poly(A.map(P), "a1", 2) + poly(B.map(P), "sl2", 0) + poly(B.map(P), "a2", 2) + text(P([1.3, 1.2])[0], P([1.3, 1.2])[1], "A", "ink", "middle") + text(P([5.5, 2])[0], P([5.5, 2])[1], "B", "ink", "middle");
  const md: [number, number][] = []; for (const a of A) for (const b of B) md.push([a[0] - b[0], a[1] - b[1]]); const h = hull(md);
  const cx = 470, cy = 200, S2 = 22; const Q = ([x, y]: [number, number]): [number, number] => [cx + x * S2, cy - y * S2];
  o += line(cx - 140, cy, cx + 140, cy, "ln", 1) + line(cx, cy - 130, cx, cy + 130, "ln", 1) + circle(cx, cy, 4, "fa2") + text(cx + 6, cy + 16, "origin", "ink s");
  o += poly(h.map(Q), "sl3", 0) + poly(h.map(Q), "a3", 2) + text(Q(h[0])[0] - 4, Q(h[0])[1] + 16, "A - B", "ink s", "end");
  let best = h[0], bd = 1e9; for (let i = 0; i < h.length; i++) { const p = h[i], q = h[(i + 1) % h.length]; const dx = q[0] - p[0], dy = q[1] - p[1]; let t = -(p[0] * dx + p[1] * dy) / (dx * dx + dy * dy); t = Math.max(0, Math.min(1, t)); const c: [number, number] = [p[0] + t * dx, p[1] + t * dy]; const d = Math.hypot(c[0], c[1]); if (d < bd) { bd = d; best = c; } }
  o += line(cx, cy, Q(best)[0], Q(best)[1], "a2", 2.5, "ah2") + text(Q(best)[0] + 8, Q(best)[1] - 6, "distance " + f(bd), "ink s");
  o += text(24, 340, "support(d) = farthest point of A along d minus farthest of B along -d", "mut s");
  return svg("GJK", "Shapes and Minkowski difference.", o);
} }; })();
D["physics.vehicle-suspension"] = { alt: "A car body with a wheel. A cast goes from the wheel attachment along the suspension direction to the ground. Compression drives a spring-damper force; longitudinal and lateral friction act at the contact point, limited by slip curves; an anti-roll bar links left and right.", svg: () => {
  let o = title("Raycast vehicle suspension", "Cast per wheel; spring-damper along the suspension; friction at the contact");
  o += rect(120, 90, 360, 80, "sl", 18) + rect(120, 90, 360, 80, "a1", 18, ' stroke-width="1.5"') + text(300, 135, "chassis", "ink", "middle");
  for (const x of [190, 410]) { o += pline([[x, 170], [x - 10, 182], [x + 10, 194], [x - 10, 206], [x + 10, 218], [x, 230]], "a2", 2) + circle(x, 262, 32, "fl") + circle(x, 262, 32, "sk", ' stroke-width="2" fill="none"') + line(x, 170, x, 294, "a3", 1.5, "ah", "4 3"); }
  o += line(40, 296, 600, 296, "sk", 2) + circle(410, 294, 4, "fa2") + line(410, 294, 470, 294, "a2", 2, "ah2") + text(474, 290, "friction (slip curve)", "ink s");
  o += text(200, 200, "spring + damper", "ink s") + text(420, 330, "cast hit -> compression -> force", "mut s", "middle") + text(24, 330, "soft constraint: frequency + damping", "mut s");
  return svg("Vehicle suspension", "Wheel cast and forces.", o);
} };
D["physics.character-controller"] = { alt: "A capsule moves toward a wall. Its desired velocity points into the wall; contacts become planes, and the velocity is projected onto the wall plane so the character slides along it. A small ledge is climbed by moving up, forward and down within the step height.", svg: () => {
  let o = title("Kinematic character controller", "Contacts -> planes; remove the velocity part that goes into a plane");
  o += rect(400, 70, 30, 230, "sl3", 2) + line(40, 300, 600, 300, "sk", 2) + rect(150, 50, 26, 0, "fl");
  o += rect(200, 180, 50, 110, "sl", 25) + rect(200, 180, 50, 110, "a1", 25, ' stroke-width="2"');
  o += line(250, 230, 390, 150, "a2", 2.5, "ah2") + text(330, 150, "desired", "ink s", "end") + line(250, 230, 390, 230, "ln", 1, "", "3 3") + line(395, 230, 395, 150, "a1", 2.5, "ah1") + text(380, 120, "slide along the wall", "ink s", "end");
  o += rect(470, 270, 100, 30, "sl3", 2) + pline([[450, 290], [450, 260], [480, 260], [480, 268]], "a2", 1.5, "ah2") + text(520, 255, "step up", "ink s", "middle");
  o += text(24, 334, "steeper than max slope -> treat as wall; sweep, move to contact, repeat with remaining time", "mut s");
  return svg("Character controller", "Collide and slide.", o);
} };
D["audio.node-graph-mixing"] = { alt: "Sources feed effects, which feed a mixer and the endpoint. The audio callback reads from the endpoint, which reads its inputs recursively, so data is pulled backwards through the graph one block at a time; a guard stops a shared node from processing twice per block.", svg: () => {
  let o = title("Audio node graph", "The device callback pulls blocks from the endpoint back to the sources");
  o += box(30, 80, 120, 44, "music", "sl") + box(30, 150, 120, 44, "footsteps", "sl") + box(30, 220, 120, 44, "voice", "sl");
  o += box(210, 115, 120, 44, "reverb", "sl3") + box(210, 210, 120, 44, "low-pass", "sl3") + box(390, 160, 110, 50, "mixer", "fl") + box(530, 160, 90, 50, "endpoint", "sl2");
  for (const [a, b, c, d] of [[150, 102, 210, 130], [150, 172, 210, 145], [150, 242, 210, 232], [330, 137, 390, 178], [330, 232, 390, 195], [500, 185, 530, 185]]) o += line(a, b, c, d, "sk", 1.5, "ah");
  o += path("M575 220 C560 320 120 320 90 270", "a2", 1.5, ' fill="none" stroke-dasharray="6 4" marker-end="url(#ah2)"') + text(330, 316, "read(N frames) recurses toward the sources", "ink s", "middle");
  o += text(24, 346, "no allocation or locks in the callback; routing changes are atomic", "mut s");
  return svg("Audio graph", "Pull-based mixing.", o);
} };
D["audio.lookahead-scheduling"] = { alt: "A timeline of the audio clock. A JavaScript timer wakes at irregular times; on each wake it schedules every musical event that falls before now plus the lookahead window at its exact audio time, so late wakes still play notes on time.", svg: () => {
  let o = title("Lookahead scheduling", "Coarse timer wakes; precise audio-clock scheduling");
  const X = 40, Wd = 560, y = 160; o += line(X, y, X + Wd, y, "sk", 2, "ah") + text(X + Wd, y + 22, "audio time", "mut s", "end");
  for (let i = 0; i < 12; i++) { const x = X + 20 + i * 46; o += line(x, y - 10, x, y + 10, "a1", 2) + circle(x, y, 4, "fa1"); }
  const wakes = [40, 175, 270, 420]; wakes.forEach((w, k) => { o += line(X + w, 80, X + w, y - 14, "a2", 1.5, "ah2") + text(X + w, 74, "wake " + (k + 1), "ink s", "middle") + rect(X + w, y + 24 + k * 14, 100, 10, "sl2", 3); });
  o += text(X, y + 100, "orange bars: now -> now + lookahead (~100 ms); every note inside is scheduled with start(when)", "mut s");
  o += text(X, y + 120, "wake 3 is late, but its notes were already scheduled by wake 2", "mut s");
  o += text(X, y + 150, "120 BPM at 192 PPQ: one tick = 2.604 ms", "ink m");
  return svg("Lookahead", "Timer wakes and scheduled events.", o);
} };
D["audio.adaptive-music-as-code"] = { alt: "Four lanes of a score: drums, bass, pads and melody. A game intensity curve rises over time; layers switch on and sections change only at bar lines, so changes stay in time.", svg: () => {
  let o = title("Adaptive music as code", "Game state changes layers and sections at musical boundaries");
  const X = 110, Wd = 500; const lanes = ["melody", "pads", "bass", "drums"]; lanes.forEach((l, i) => { const y = 80 + i * 44; o += text(X - 10, y + 22, l, "ink s", "end") + rect(X, y + 6, Wd, 28, "fl", 6); });
  const on = [[2, 4], [1, 4], [1, 4], [0, 4]]; for (let i = 0; i < 4; i++) for (let b = on[i][0]; b < on[i][1]; b++) o += rect(X + b * 125 + 3, 86 + i * 44, 119, 28, ["sl2", "sl3", "sl", "sl"][i], 5);
  for (let b = 0; b <= 4; b++) o += line(X + b * 125, 76, X + b * 125, 262, "ln", 1, "", "3 3");
  let d = "M" + X + " 320"; for (let x = 0; x <= Wd; x += 10) d += " L" + (X + x) + " " + f(320 - 40 * (1 / (1 + Math.exp(-(x - 200) / 60)))); o += path(d, "a2", 2.5) + text(X - 10, 312, "intensity", "ink s", "end");
  o += text(X, 345, "bar lines: changes wait for the next boundary", "mut s");
  return svg("Adaptive music", "Layers and intensity.", o);
} };
D["audio.binaural-hrtf"] = { alt: "Top view of a listener's head with a sound source at an angle. The source is filtered with the left-ear and right-ear head-related transfer functions for that direction, interpolated from measured directions, giving a stereo pair; direction changes crossfade between filters.", svg: () => {
  let o = title("Binaural audio with HRTFs", "Filter a mono source with the left and right ear responses for its direction");
  o += circle(160, 200, 50, "fl") + circle(160, 200, 50, "sk", ' fill="none" stroke-width="2"') + path("M150 150 L160 135 L170 150", "sk", 2) + rect(104, 190, 8, 20, "fa1") + rect(208, 190, 8, 20, "fa1");
  o += circle(60, 95, 14, "fa2") + line(72, 105, 125, 160, "a2", 1.5, "ah2", "4 3") + text(56, 74, "source (azimuth, elevation)", "ink s");
  o += box(290, 110, 130, 50, "HRTF left", "sl") + box(290, 230, 130, 50, "HRTF right", "sl") + box(470, 170, 140, 50, "stereo out", "sl2");
  o += line(220, 190, 290, 140, "sk", 1.5, "ah") + line(220, 210, 290, 252, "sk", 1.5, "ah") + line(420, 135, 470, 185, "sk", 1.5, "ah") + line(420, 255, 470, 205, "sk", 1.5, "ah");
  o += text(24, 330, "FFT convolution per block (overlap-add); bilinear between measured directions; crossfade on change", "mut s");
  return svg("HRTF", "Head, source and filters.", o);
} };
D["networking.reliable-udp"] = { alt: "Sender and receiver timelines. Packets with sequence numbers 1, 2 and 3 are sent; packet 2 is lost. The receiver acknowledges 1 and 3 but holds 3 until 2 arrives. After a timeout based on round-trip time the sender resends 2, and messages are delivered in order.", svg: () => {
  let o = title("Reliable, ordered messages over UDP", "Sequence numbers, acks, resend on timeout, in-order delivery per channel");
  const sx = 120, rx = 520; o += line(sx, 70, sx, 330, "sk", 2) + line(rx, 70, rx, 330, "sk", 2) + text(sx, 62, "sender", "ink", "middle") + text(rx, 62, "receiver", "ink", "middle");
  const pk = (y1: number, y2: number, l: string, cls: string, lost = false) => line(sx, y1, lost ? (sx + rx) / 2 : rx, lost ? (y1 + y2) / 2 : y2, cls, 2, lost ? "" : "ah1") + text(sx + 30, y1 - 4, l, "ink s");
  o += pk(90, 120, "seq 1", "a1") + pk(110, 140, "seq 2", "a1", true) + text((sx + rx) / 2 + 6, 132, "lost", "ink s") + pk(130, 160, "seq 3", "a1");
  o += line(rx, 130, sx, 170, "a3", 1.5, "", "4 3") + text(rx - 10, 152, "ack 1", "mut s", "end") + line(rx, 165, sx, 205, "a3", 1.5, "", "4 3") + text(rx - 10, 190, "ack 3", "mut s", "end");
  o += rect(rx + 10, 160, 90, 26, "sl2", 5) + text(rx + 55, 177, "hold 3", "ink s", "middle");
  o += line(sx, 240, rx, 270, "a2", 2.5, "ah2") + text(sx + 30, 236, "resend seq 2 (timeout from RTT)", "ink s") + rect(rx + 10, 262, 100, 26, "sl", 5) + text(rx + 60, 279, "deliver 2, 3", "ink s", "middle");
  o += text(24, 348, "unreliable channels skip resends and only drop older packets", "mut s");
  return svg("Reliable UDP", "Loss, ack and resend.", o);
} };
D["networking.rollback"] = { alt: "A row of frames. Frames 4 to 6 ran with a predicted remote input. During frame 6 the real input for frame 4 arrives and differs, so the game loads the state saved at frame 4 and resimulates frames 4, 5 and 6 with the correct input before showing the next frame.", svg: () => {
  let o = title("Rollback netcode", "Predict, save every frame, roll back and resimulate when real input disagrees");
  const X = 40, s = 70, y = 110; for (let i = 0; i < 8; i++) { const pred = i >= 3 && i <= 5; o += rect(X + i * s + 3, y, s - 6, 54, pred ? "sl2" : i < 3 ? "sl" : "fl", 8) + text(X + i * s + s / 2, y + 24, "f" + (i + 1), "ink", "middle") + text(X + i * s + s / 2, y + 42, pred ? "predicted" : i < 3 ? "confirmed" : "", "mut s", "middle"); }
  o += line(X + 5.5 * s, 80, X + 5.5 * s, y - 4, "a3", 2, "ah") + text(X + 5.5 * s, 74, "real input for f4 arrives", "ink s", "middle");
  o += path("M" + (X + 5.5 * s) + " " + (y + 60) + " C" + (X + 5 * s) + " 240 " + (X + 3.5 * s) + " 240 " + (X + 3.5 * s) + " " + (y + 62), "a2", 2, ' fill="none" marker-end="url(#ah2)"') + text(X + 4.5 * s, 236, "load state f4", "ink s", "middle");
  for (let i = 3; i <= 5; i++) o += rect(X + i * s + 3, 260, s - 6, 30, "sl", 6) + text(X + i * s + s / 2, 280, "re-sim", "ink s", "middle");
  o += text(24, 330, "needs bit-exact deterministic simulation; input delay of 1-2 frames shortens rollbacks", "mut s");
  return svg("Rollback", "Prediction and resimulation timeline.", o);
} };
D["ecs.archetype-storage"] = { alt: "Two tables: one for entities with Position and Velocity, one for entities with only Position. Each component is a column and each entity a row. Adding Velocity to entity 7 moves its row from the Position table to the Position-Velocity table along a cached graph edge; the hole is filled by swap-remove.", svg: () => {
  let o = title("Archetype ECS storage", "One table per exact component set; columns are components, rows are entities");
  const tbl = (x: number, y: number, name: string, cols: string[], rows: string[], hi = -1) => { let q = text(x, y - 10, name, "ink t"); cols.forEach((c, i) => q += rect(x + i * 90, y, 88, 28, "sl3", 4) + text(x + i * 90 + 44, y + 19, c, "ink s", "middle")); rows.forEach((r, j) => cols.forEach((c, i) => q += rect(x + i * 90, y + 32 + j * 30, 88, 26, j === hi ? "sl2" : "fl", 4) + text(x + i * 90 + 44, y + 50 + j * 30, i === 0 ? r : c.slice(0, 3).toLowerCase() + "[" + r.slice(1) + "]", "mut s", "middle"))); return q; };
  o += tbl(40, 100, "[Position]", ["Entity", "Position"], ["e3", "e7", "e9"], 1) + tbl(340, 100, "[Position, Velocity]", ["Entity", "Position", "Velocity"].slice(0, 3), ["e1", "e4", "e7"], 2);
  o += path("M220 177 C280 260 330 260 345 225", "a2", 2, ' fill="none" marker-end="url(#ah2)"') + text(250, 280, "add Velocity: move row (cached edge)", "ink s");
  o += text(24, 330, "queries match tables, not entities, then walk dense columns", "mut s");
  return svg("Archetypes", "Tables and a row move.", o);
} };
D["ecs.sparse-set-storage"] = { alt: "A sparse array indexed by entity id points into a dense array of entities, with a parallel array of component data. Removing entity 5 swaps the last element, entity 2, into its slot and updates sparse[2], so every operation is constant time.", svg: () => {
  let o = title("Sparse set storage", "sparse[entity] -> index in dense; remove = swap with last, pop");
  const X = 60, s = 48; o += text(X - 10, 110, "sparse", "ink s", "end"); for (let i = 0; i < 10; i++) { const v = i === 5 ? "0" : i === 9 ? "1" : i === 2 ? "2" : "-"; o += rect(X + i * s, 90, s - 4, 32, v === "-" ? "fl" : "sl", 4) + text(X + i * s + 22, 111, v, "ink m", "middle") + text(X + i * s + 22, 138, String(i), "mut s", "middle"); }
  o += text(X - 10, 196, "dense", "ink s", "end"); ["5", "9", "2"].forEach((e, i) => o += rect(X + i * s, 176, s - 4, 32, i === 0 ? "sl2" : "sl", 4) + text(X + i * s + 22, 197, "e" + e, "ink m", "middle"));
  o += text(X - 10, 246, "data", "ink s", "end"); ["c5", "c9", "c2"].forEach((e, i) => o += rect(X + i * s, 226, s - 4, 32, "sl3", 4) + text(X + i * s + 22, 247, e, "ink m", "middle"));
  for (const [i, d] of [[5, 0], [9, 1], [2, 2]]) o += line(X + i * s + 22, 124, X + d * s + 22, 174, "ln", 1.2, "ah");
  o += path("M" + (X + 2 * s + 22) + " 212 C" + (X + 2 * s) + " 300 " + (X + 22) + " 300 " + (X + 22) + " 212", "a2", 2, ' fill="none" marker-end="url(#ah2)"') + text(X + 220, 290, "remove e5: e2 moves to slot 0, sparse[2] = 0", "ink s");
  return svg("Sparse set", "Arrays and swap-remove.", o);
} };
D["tooling.job-system"] = { alt: "A parallel range is split into chunks and pushed onto the calling thread's queue. Each worker thread pops from its own queue and steals chunks from another thread's queue when empty. A thread waiting for a task runs other tasks instead of blocking.", svg: () => {
  let o = title("Task scheduler with range splitting", "Split, push to own pipe, steal when idle, run tasks while waiting");
  o += rect(40, 80, 560, 34, "sl", 6) + text(320, 102, "task set: range 0..1024", "ink", "middle"); for (let i = 1; i < 8; i++) o += line(40 + i * 70, 80, 40 + i * 70, 114, "bg", 2, "", "");
  for (let t = 0; t < 3; t++) { const y = 160 + t * 60; o += text(40, y + 22, "thread " + t, "ink s"); for (let c = 0; c < (t === 0 ? 5 : t === 1 ? 1 : 0); c++) o += rect(130 + c * 54, y, 50, 32, "sl", 4); o += rect(130, y, 420, 32, "ln", 6, ' stroke-width="1"'); }
  o += path("M180 244 C220 280 220 300 140 285", "a2", 2, ' fill="none" marker-end="url(#ah2)"') + text(240, 290, "steal from thread 0's pipe", "ink s");
  o += text(24, 340, "WaitforTask runs other work while waiting; idle workers sleep on a semaphore", "mut s");
  return svg("Job system", "Queues and stealing.", o);
} };
D["ai.navmesh-pathfinding"] = { alt: "Convex polygons of a navigation mesh. A* over polygons finds a corridor from start to goal. The funnel algorithm pulls a string through the shared edges (portals), giving a short path that bends only at portal corners.", svg: () => {
  let o = title("Navmesh pathfinding", "A* over polygons, then pull the string through the portals");
  const polys: [number, number][][] = [[[40, 280], [140, 300], [170, 200], [60, 170]], [[170, 200], [140, 300], [280, 300], [270, 190]], [[270, 190], [280, 300], [380, 260], [360, 150]], [[360, 150], [380, 260], [500, 240], [470, 110]], [[470, 110], [500, 240], [610, 200], [590, 80]], [[60, 170], [170, 200], [200, 90], [80, 70]]];
  polys.forEach((p, i) => o += poly(p, i < 5 ? "sl" : "fl", 0) + poly(p, "ln", 1.2));
  for (const [a, b] of [[[170, 200], [140, 300]], [[270, 190], [280, 300]], [[360, 150], [380, 260]], [[470, 110], [500, 240]]] as [number, number][][]) o += line(a[0], a[1], b[0], b[1], "a1", 2.5);
  const st: [number, number] = [90, 250], gl: [number, number] = [570, 150]; o += pline([st, [170, 200], [270, 190], [360, 150], gl], "a2", 3, "ah2") + circle(st[0], st[1], 6, "fa2") + circle(gl[0], gl[1], 6, "fa3");
  o += pline([st, [155, 250], [225, 245], [320, 220], [420, 200], [535, 165], gl], "ln", 1, "", "3 4");
  o += text(24, 340, "blue: portals; dashed: polygon-centre path from A*; orange: funnel (string-pulled) path", "mut s");
  return svg("Navmesh pathfinding", "Corridor, portals and funnel path.", o);
} };
D["ai.navmesh-building"] = { alt: "The build pipeline: rasterise level triangles into a voxel heightfield, keep walkable spans and erode by the agent radius, compute each span's distance to a border, grow watershed regions from the highest distance down, trace and simplify region contours, then triangulate them into convex polygons.", svg: () => {
  let o = title("Navmesh building (Recast)", "Voxelise, filter, distance field, watershed regions, contours, polygons");
  o += flow([["rasterise"], ["walkable", "erode radius"], ["distance", "to border"], ["watershed", "regions"], ["contours"], ["polygons"]], 80, 24, 592, 56, 10);
  const X = 40, Y = 170, s = 16; for (let a = 0; a < 16; a++) for (let b = 0; b < 9; b++) { const d = Math.min(a, b, 15 - a, 8 - b, Math.abs(a - 8) + 1); o += rect(X + a * s, Y + b * s, s - 1, s - 1, "fa1", 0, ' fill-opacity="' + f(0.1 + d * 0.16) + '"'); }
  o += text(X, Y + 9 * s + 18, "distance to border (brighter = farther)", "mut s");
  const X2 = 340; for (let a = 0; a < 16; a++) for (let b = 0; b < 9; b++) o += rect(X2 + a * s, Y + b * s, s - 1, s - 1, a < 8 ? (b < 5 ? "sl" : "sl3") : "sl2");
  o += text(X2, Y + 9 * s + 18, "regions flooded from the peaks", "mut s");
  return svg("Navmesh building", "Pipeline and fields.", o);
} };
