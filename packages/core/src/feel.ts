// Tune game feel by playing: the jump model shared by the playable demo, its demo state, briefs and tests.
// Units are pixels and seconds with y pointing up. The jump follows the platformer card: launch speed kept while the
// button is held (up to hold_time), then gravity, with lighter gravity near the top while the button is still held,
// optional heavier gravity when falling, and a capped fall speed. Coyote time and a jump buffer forgive late and early presses.
export interface JumpParams { jump_speed: number; gravity: number; hold_time: number; apex_band: number; apex_gravity: number; fall_gravity: number; max_fall: number; coyote: number; buffer: number; run_speed: number; }
export const JUMP_PARAM_SPECS: Record<keyof JumpParams, { min: number; max: number; step: number; unit: string; label: string }> = {
  jump_speed: { min: 40, max: 260, step: 1, unit: "px/s", label: "jump speed" },
  gravity: { min: 200, max: 3000, step: 10, unit: "px/s^2", label: "gravity" },
  hold_time: { min: 0, max: 0.4, step: 0.01, unit: "s", label: "hold time" },
  apex_band: { min: 0, max: 120, step: 5, unit: "px/s", label: "top band" },
  apex_gravity: { min: 0.2, max: 1, step: 0.05, unit: "ratio", label: "gravity at the top" },
  fall_gravity: { min: 1, max: 3, step: 0.1, unit: "ratio", label: "fall gravity" },
  max_fall: { min: 60, max: 400, step: 5, unit: "px/s", label: "max fall speed" },
  coyote: { min: 0, max: 0.25, step: 0.01, unit: "s", label: "coyote time" },
  buffer: { min: 0, max: 0.25, step: 0.01, unit: "s", label: "jump buffer" },
  run_speed: { min: 30, max: 200, step: 5, unit: "px/s", label: "run speed" },
};
/** The card's starting values (Celeste's constants, as in the card's test cases). Fall gravity 1 means the same gravity up and down. */
export const JUMP_DEFAULTS: JumpParams = { jump_speed: 105, gravity: 900, hold_time: 0.2, apex_band: 40, apex_gravity: 0.5, fall_gravity: 1, max_fall: 160, coyote: 0.1, buffer: 0.08, run_speed: 90 };
/** Illustrative presets for comparison while playing. They are not taken from any game. */
export const JUMP_PRESETS: Record<string, { label: string; params: JumpParams }> = {
  card: { label: "Card values", params: JUMP_DEFAULTS },
  floaty: { label: "Floaty", params: { ...JUMP_DEFAULTS, jump_speed: 80, gravity: 300, hold_time: 0.25, apex_band: 40, apex_gravity: 0.5, fall_gravity: 1, max_fall: 120 } },
  heavy: { label: "Heavy", params: { ...JUMP_DEFAULTS, jump_speed: 150, gravity: 1800, hold_time: 0.12, apex_band: 30, apex_gravity: 0.7, fall_gravity: 2, max_fall: 260 } },
};
export const RUN_ACCEL = 1000, AIR_CONTROL = 0.65, STEP_HZ = 120;

export interface Body { x: number; y: number; vx: number; vy: number; grounded: boolean; hold: number; sinceGround: number; sincePress: number; jumped: boolean; }
export interface Input { left: boolean; right: boolean; jump: boolean; pressed: boolean; }
export type JumpEvent = { kind: "jump"; late: number; early: number } | { kind: "land" } | null;

/** One fixed step of vertical and horizontal motion, before collision. Returns a jump event when a jump starts. */
export function stepBody(b: Body, inp: Input, p: JumpParams, dt: number): JumpEvent {
  let ev: JumpEvent = null;
  const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), accel = RUN_ACCEL * (b.grounded ? 1 : AIR_CONTROL), target = dir * p.run_speed;
  b.vx += Math.max(-accel * dt, Math.min(accel * dt, target - b.vx));
  b.sinceGround = b.grounded ? 0 : b.sinceGround + dt;
  b.sincePress = inp.pressed ? 0 : b.sincePress + dt;
  const canJump = b.grounded || (!b.jumped && b.sinceGround <= p.coyote + 1e-9);
  if (canJump && b.sincePress <= p.buffer + 1e-9) {
    ev = { kind: "jump", late: b.grounded ? 0 : b.sinceGround, early: inp.pressed ? 0 : b.sincePress };
    b.vy = p.jump_speed; b.hold = p.hold_time - dt; b.grounded = false; b.jumped = true; b.sincePress = Infinity;
  } else if (b.hold > 0 && inp.jump) { b.vy = Math.max(b.vy, p.jump_speed); b.hold -= dt; }
  else {
    b.hold = 0;
    const near = inp.jump && Math.abs(b.vy) < p.apex_band;
    const m = near ? p.apex_gravity : b.vy < 0 ? p.fall_gravity : 1;
    b.vy = Math.max(b.vy - p.gravity * m * dt, -p.max_fall);
  }
  b.x += b.vx * dt; b.y += b.vy * dt;
  return ev;
}

const band = (p: JumpParams) => Math.min(p.apex_band, p.jump_speed);
/** Continuous formulas (no time step). With apex_gravity 0.5 they match the card's jump-apex test runner. */
export function jumpHeights(p: JumpParams) {
  const v = p.jump_speed, g = p.gravity, b = band(p), m = p.apex_gravity;
  const tap = (v * v) / (2 * g), hold = v * p.hold_time + (v * v - b * b) / (2 * g) + (b * b) / (2 * g * m);
  return { tap_height: tap, hold_height: hold, tap_time_to_apex: v / g, hold_time_to_apex: p.hold_time + (v - b) / g + b / (g * m) };
}
/** Flies one jump on flat ground with a fine step and returns the time back on the ground and the peak. */
export function simulateJump(p: JumpParams, held: boolean, hz = 2000) {
  const dt = 1 / hz; const b: Body = { x: 0, y: 0, vx: 0, vy: 0, grounded: true, hold: 0, sinceGround: 0, sincePress: Infinity, jumped: false };
  let t = 0, peak = 0, apexAt = 0, first = true;
  for (let i = 0; i < hz * 10; i++) {
    stepBody(b, { left: false, right: false, jump: held || first, pressed: first }, p, dt); first = false; t += dt;
    if (b.y > peak) { peak = b.y; apexAt = t; }
    if (b.y <= 0 && i > 0) break;
  }
  return { airtime: t, peak, time_to_apex: apexAt };
}
export function jumpMetrics(p: JumpParams) {
  const h = jumpHeights(p); const held = simulateJump(p, true), tap = simulateJump(p, false);
  return { ...h, hold_airtime: held.airtime, tap_airtime: tap.airtime, hold_fall_time: held.airtime - held.time_to_apex, reach: p.run_speed * held.airtime, height_ratio: h.tap_height ? h.hold_height / h.tap_height : 0 };
}
/** Plain rules of thumb from the jump timing vocabulary entry. They are hints for a person to judge, not tests. */
export function jumpNotes(p: JumpParams) {
  const m = jumpMetrics(p); const out: string[] = [];
  if (m.hold_time_to_apex > 0.5 && p.fall_gravity <= 1) out.push("Same gravity up and down with " + m.hold_time_to_apex.toFixed(2) + " s to the top: this matches the floaty sign in the jump timing entry.");
  if (m.hold_time_to_apex < 0.2) out.push("Under 0.2 s to the top even when held: the jump may feel abrupt.");
  if (m.height_ratio < 1.5) out.push("A tap and a hold differ by less than 1.5 times, so players get little control over height.");
  if (p.coyote === 0) out.push("No coyote time: a press just after walking off a ledge is lost.");
  if (p.buffer === 0) out.push("No jump buffer: a press just before landing is lost.");
  if (m.hold_fall_time > m.hold_time_to_apex * 1.3) out.push("The fall takes longer than the rise, which reads as floaty. Raise fall gravity or max fall speed.");
  return out;
}
const f = (x: number, d = 2) => String(Math.round(x * 10 ** d) / 10 ** d);
/** Test cases for these exact values, in the card's test format, so an agent can check its own port. */
export function jumpCases(p: JumpParams) {
  const h = jumpHeights(p);
  return [
    { id: "tap", runner: "jump-apex", input: { jump_speed: p.jump_speed, gravity: p.gravity, hold_time: 0, apex_band: p.apex_band, held: false }, expect: { apex: Number(f(h.tap_height)) }, tolerance: 0.05 },
    { id: "full-hold", input: { jump_speed: p.jump_speed, gravity: p.gravity, hold_time: p.hold_time, apex_band: p.apex_band, apex_gravity: p.apex_gravity, held: true }, expect: { apex: Number(f(h.hold_height)) }, tolerance: 0.05 },
    { id: "coyote-in-time", runner: "coyote-time", input: { grace: p.coyote, pressed_after: Number(f(p.coyote * 0.8, 3)) }, expect: { jumps: true } },
  ];
}
export function describeJump(p: JumpParams) {
  const m = jumpMetrics(p); const u = (k: keyof JumpParams) => p[k] + " " + JUMP_PARAM_SPECS[k].unit;
  return "Playable platformer jump, y up, in pixels and seconds, stepped at " + STEP_HZ + " Hz. Jump speed " + u("jump_speed") + ", gravity " + u("gravity") + ", speed kept for up to " + u("hold_time") + " while jump is held, then gravity times " + p.apex_gravity + " while held within " + u("apex_band") + " of the top, gravity times " + p.fall_gravity + " when falling, max fall " + u("max_fall") + ", coyote time " + u("coyote") + ", jump buffer " + u("buffer") + ", run speed " + u("run_speed") + " (acceleration " + RUN_ACCEL + " px/s^2, " + AIR_CONTROL + " of it in the air). From the continuous formulas: a tap rises " + f(m.tap_height, 1) + " px in " + f(m.tap_time_to_apex) + " s; a full hold rises " + f(m.hold_height, 1) + " px in " + f(m.hold_time_to_apex) + " s and is in the air " + f(m.hold_airtime) + " s, covering " + Math.round(m.reach) + " px at full run. A coarser engine step lands a little lower. This is a simplified browser demonstration, not engine output.";
}
export const toJumpParams = (x: Record<string, number>): JumpParams => ({ ...JUMP_DEFAULTS, ...Object.fromEntries(Object.keys(JUMP_DEFAULTS).filter((k) => typeof x[k] === "number").map((k) => [k, x[k]])) }) as JumpParams;
