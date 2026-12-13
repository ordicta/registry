import { svg, rect, line, path, circle, text, pline, box, flow, title, f } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};

D["tooling.fixed-timestep"] = { alt: "A timeline of rendered frames of uneven length above a row of equal fixed simulation steps. Each frame adds its length to an accumulator; while the accumulator holds a whole step, one step runs and the step length is subtracted. The left-over fraction, alpha, blends the previous and current states for drawing.", svg: () => {
  let o = title("Fixed timestep with an accumulator", "Frames vary in length; simulation steps never do");
  const x0 = 84, sc = 26; const frames = [0.6, 1.7, 0.9, 0.4, 2.3, 1.1, 1.0, 1.4]; let t = 0;
  o += text(x0 - 10, 97, "frames", "mut s", "end");
  frames.forEach((d, i) => { o += rect(x0 + t * sc, 80, d * sc - 2, 26, i % 2 ? "sl" : "sl3", 4); t += d; });
  const total = t; o += text(x0 - 10, 157, "fixed steps", "mut s", "end");
  for (let s = 0; s + 1 <= total; s++) o += rect(x0 + s * sc, 140, sc - 2, 26, "sl2", 4);
  o += line(x0, 124, x0 + total * sc, 124, "ln", 1);
  // highlight frame 5 (index 4): accumulator before and after
  const fs = frames.slice(0, 4).reduce((a, b) => a + b, 0), fe = fs + frames[4];
  o += line(x0 + fe * sc, 70, x0 + fe * sc, 176, "a2", 1.5, "", "4 3");
  o += text(x0 + fe * sc + 6, 72, "slow frame: 2 steps run", "ink s");
  const bx = 40, by = 214; o += text(bx, by - 8, "accumulator at the end of each frame (step = 1)", "mut s");
  let acc = 0; frames.forEach((d, i) => { acc += Math.round(d * 10); let n = 0; while (acc >= 10) { acc -= 10; n++; } const x = bx + i * 72; o += rect(x, by, 60, 14, "fl", 3) + (acc ? rect(x, by, 6 * acc, 14, "fa1", 3) : "") + text(x + 30, by + 30, n + (n === 1 ? " step" : " steps"), "ink s", "middle") + text(x + 30, by + 44, "alpha " + (acc / 10).toFixed(1), "mut s", "middle"); });
  o += box(40, 280, 270, 52, "while acc >= step:", "fl", "prev = cur; step(cur); acc -= step");
  o += box(330, 280, 270, 52, "draw lerp(prev, cur, alpha)", "sl", "alpha = acc / step, from 0 to 1");
  return svg("Fixed timestep with an accumulator", "Uneven frames feed an accumulator that is spent in equal steps; the remainder blends the last two states.", o);
} };

D["ai.behaviour-trees"] = { alt: "A guard's behaviour tree. The root is a fallback (question mark) with two children: a sequence (arrow) of 'enemy visible?', 'move to enemy' and 'attack', and a 'patrol' action. Each tick flows from the root; a sequence stops at the first failure, a fallback stops at the first success, and RUNNING returns straight up. A legend shows success, failure and running colours.", svg: () => {
  let o = title("Behaviour tree: one tick", "Sequence (→) stops at the first failure; fallback (?) stops at the first success");
  const n = (x: number, y: number, w: number, l: string, cls: string, sub = "") => box(x - w / 2, y - 20, w, 40, l, cls, sub);
  o += n(320, 96, 92, "?", "sl3", "fallback");
  o += line(320, 116, 200, 156, "sk", 1.2) + line(320, 116, 500, 156, "sk", 1.2);
  o += n(200, 176, 92, "→", "sl2", "sequence");
  o += n(500, 176, 120, "patrol", "sl3", "action");
  o += line(200, 196, 90, 236, "sk", 1.2) + line(200, 196, 210, 236, "sk", 1.2) + line(200, 196, 330, 236, "sk", 1.2);
  o += n(90, 256, 116, "enemy visible?", "sl2", "condition");
  o += n(210, 256, 108, "move to enemy", "fl", "action");
  o += n(330, 256, 92, "attack", "fl", "action");
  o += text(24, 312, "This tick: 'enemy visible?' fails, so the sequence fails and the fallback ticks 'patrol'.", "ink s");
  o += text(24, 330, "Memory nodes resume at the running child next tick; reactive nodes restart from the left.", "mut s");
  const lg = [["SUCCESS", "fa1"], ["FAILURE", "fa2"], ["RUNNING", "fa3"]];
  lg.forEach(([l, c], i) => { o += circle(470, 230 + i * 18, 5, c) + text(482, 234 + i * 18, l, "mut s"); });
  return svg("Behaviour tree: one tick", "A guard tree with a fallback root, a chase sequence and a patrol action.", o);
} };

D["physics.xpbd-distance-constraints"] = { alt: "Two particles joined by a link that is longer than its rest length. Both are pulled towards each other along the link by the length error, the lighter one moving more; the divisor is w0 + w1 + compliance over substep time squared. Below, one substep: predict positions with velocity and gravity, apply each constraint once, rebuild velocity from the movement, repeated n times per frame.", svg: () => {
  let o = title("XPBD distance constraint", "Move particles directly; softness = compliance / dt²");
  const a: [number, number] = [120, 140], b: [number, number] = [420, 140];
  o += line(a[0], a[1], b[0], b[1], "a2", 3);
  o += circle(a[0], a[1], 16, "fa1") + circle(b[0], b[1], 10, "fa3");
  o += text(a[0], a[1] + 38, "heavy: w0 = 0.5", "mut s", "middle") + text(b[0], b[1] + 38, "light: w1 = 1", "mut s", "middle");
  o += line(a[0] + 20, a[1] - 26, a[0] + 70, a[1] - 26, "a1", 2, "ah1") + line(b[0] - 14, b[1] - 26, b[0] - 114, b[1] - 26, "a1", 2, "ah1");
  o += text(270, 100, "error C = length - rest", "ink s", "middle");
  o += line(170, 182, 370, 182, "ln", 1, "", "4 3") + text(270, 198, "rest length", "mut s", "middle");
  o += rect(456, 86, 160, 96, "fl", 10) + text(536, 108, "move by", "mut s", "middle") + text(536, 130, "C / (w0 + w1 + α/dt²)", "m ink", "middle") + text(536, 152, "each end x its own w", "mut s", "middle") + text(536, 170, "α = compliance", "mut s", "middle");
  o += text(24, 236, "one substep (dt = frame step / n), repeated n times per frame", "mut s");
  o += flow([["predict", "v += g dt; x += v dt"], ["constraints", "one pass"], ["collisions"], ["velocity", "v = (x - x_prev) / dt"]], 250, 24, 592, 60, 14);
  o += text(24, 338, "More substeps with one pass each stiffen chains better than more passes in one big step.", "mut s");
  return svg("XPBD distance constraint", "Particles corrected along a link, and the substep loop.", o);
} };

D["procedural.poisson-disk-sampling"] = { alt: "Bridson's Poisson disk sampling. A background grid with cells r divided by the square root of 2 wide holds at most one point per cell. Around an active point a ring between radius r and 2r is shown with candidate points: one inside another point's radius is rejected, one far enough is accepted. The steps are listed: pick an active point, try k candidates in the ring, keep the first valid one, or retire the point after k failures.", svg: () => {
  let o = title("Poisson disk sampling (Bridson)", "Every pair at least r apart, filled outward from active points");
  const X = 30, Y = 70, cs = 28, cols = 10, rows = 9;
  for (let i = 0; i <= cols; i++) o += line(X + i * cs, Y, X + i * cs, Y + rows * cs, "ln", 1);
  for (let j = 0; j <= rows; j++) o += line(X, Y + j * cs, X + cols * cs, Y + j * cs, "ln", 1);
  const r = cs * Math.SQRT2; const pts: [number, number][] = [[2.4, 2.6], [4.1, 1.3], [1.2, 4.3], [5.6, 2.9], [3.3, 4.6], [6.2, 5.1], [1.6, 6.6], [4.4, 6.4]];
  for (const [px, py] of pts) o += circle(X + px * cs, Y + py * cs, 4, "fa1");
  const ax = X + 3.3 * cs, ay = Y + 4.6 * cs;
  o += circle(ax, ay, 2 * r, "sl", ' fill-opacity=".12"') + circle(ax, ay, r, "bg") + circle(ax, ay, r, "a1", ' stroke-width="1.2" stroke-dasharray="4 3"') + circle(ax, ay, 2 * r, "a1", ' stroke-width="1.2"');
  for (const [px, py] of pts) o += circle(X + px * cs, Y + py * cs, 4, "fa1");
  o += circle(ax, ay, 6, "fa2");
  const rej: [number, number] = [ax + r * 1.35, ay - r * 0.55], acc: [number, number] = [ax - r * 0.1, ay + r * 1.9];
  o += circle(rej[0], rej[1], 5, "fa3") + text(rej[0] + 9, rej[1] - 6, "too close: reject", "ink s");
  o += circle(acc[0], acc[1], 5, "fa1") + circle(acc[0], acc[1], 9, "a1", ' stroke-width="1.5"') + text(acc[0] + 12, acc[1] + 4, "keep", "ink s");
  o += text(X, Y + rows * cs + 18, "cell = r / sqrt(2): at most one point per cell", "mut s");
  const L = 352; o += rect(L, 70, 264, 220, "fl", 12);
  const lines = ["1. start: one random point, active", "2. pick an active point (orange)", "3. try k (about 30) candidates", "    in the ring r to 2r", "4. check only nearby grid cells", "5. first far-enough one is kept", "    and becomes active", "6. k failures: retire the point", "N points take 2N - 1 loops"];
  lines.forEach((s, i) => { o += text(L + 14, 96 + i * 22, s, i === 8 ? "mut s" : "ink s"); });
  return svg("Poisson disk sampling (Bridson)", "Grid, active point, ring of candidates and the loop.", o);
} };

D["animation.ccd-inverse-kinematics"] = { alt: "A three-bone arm from a root joint to a tip, and a target point. CCD works from the joint nearest the tip back to the root: at each joint, the direction to the tip and the direction to the target give an angle and axis, the joint turns by that angle, then the next joint up the chain is solved. A faded copy shows the arm after one pass with the tip close to the target.", svg: () => {
  let o = title("CCD inverse kinematics", "Turn one joint at a time, tip first, so the tip swings towards the target");
  const P: [number, number][] = [[110, 290], [230, 250], [340, 270], [440, 240]]; const T: [number, number] = [400, 110];
  const Q: [number, number][] = [[110, 290], [214, 230], [300, 160], [392, 122]]; o += pline(Q, "ln", 3); Q.forEach((p) => { o += circle(p[0], p[1], 4, "fl", ' stroke="var(--d-line,#334150)"'); });
  o += pline(P, "sk", 4); P.forEach((p, i) => { o += circle(p[0], p[1], i === 0 ? 9 : 6, i === 0 ? "fa3" : "fa1"); });
  o += circle(P[3][0], P[3][1], 7, "fa2") + text(P[3][0] + 12, P[3][1] + 4, "tip (effector)", "mut s") + text(P[0][0] - 8, P[0][1] + 26, "root", "mut s", "middle");
  o += circle(T[0], T[1], 8, "a2", ' stroke-width="2"') + circle(T[0], T[1], 2.5, "fa2") + text(T[0] + 14, T[1] + 4, "target", "ink s");
  const J = P[2]; o += line(J[0], J[1], P[3][0], P[3][1], "a1", 1.5, "", "4 3") + line(J[0], J[1], T[0], T[1], "a2", 1.5, "ah2", "4 3");
  const a0 = Math.atan2(P[3][1] - J[1], P[3][0] - J[0]), a1 = Math.atan2(T[1] - J[1], T[0] - J[0]), rr = 46;
  o += path("M" + f(J[0] + Math.cos(a0) * rr) + " " + f(J[1] + Math.sin(a0) * rr) + " A" + rr + " " + rr + " 0 0 0 " + f(J[0] + Math.cos(a1) * rr) + " " + f(J[1] + Math.sin(a1) * rr), "a1", 2, ' marker-end="url(#ah1)"');
  o += text(230, 308, "step 1: turn the joint nearest the tip by the angle", "ink s") + text(230, 324, "between the tip direction and the target direction", "mut s");
  o += text(150, 150, "faded: after one pass", "mut s");
  o += text(24, 348, "order: joint nearest the tip, then up to the root; repeat for a few iterations", "mut s");
  return svg("CCD inverse kinematics", "A bone chain turning joint by joint towards a target.", o);
} };
