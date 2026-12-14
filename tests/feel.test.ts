// Tune game feel by playing: the jump model the playable demo uses agrees with the card's test runner, the stepped
// simulation lands on the formulas, presets read as their names say, and a tuned state carries units into a brief.
import { test } from "node:test";
import assert from "node:assert/strict";
import { JUMP_DEFAULTS, JUMP_PRESETS, JUMP_PARAM_SPECS, jumpHeights, jumpMetrics, jumpNotes, jumpCases, simulateJump, stepBody, type Body } from "../packages/core/src/feel.ts";
import { RUNNERS } from "../packages/core/src/cardtests.ts";
import { makeDemoState, decodeReplay, encodeReplay, validateDemoState } from "../packages/core/src/demostate.ts";
import { BriefInput, composeBrief, briefText } from "../packages/core/src/brief.ts";
import { validateAll } from "../packages/checker/src/check.ts";

test("the card's values give the card's tested heights", () => {
  const h = jumpHeights(JUMP_DEFAULTS);
  assert.ok(Math.abs(h.tap_height - 6.125) < 1e-9); assert.ok(Math.abs(h.hold_height - 28) < 0.05);
  const run = RUNNERS["jump-apex"];
  assert.ok(Math.abs((run({ jump_speed: 105, gravity: 900, hold_time: 0.2, apex_band: 40, held: true }).apex as number) - h.hold_height) < 1e-9);
});

test("the formulas match the test runner for any top gravity, and the fine-step flight lands on them", () => {
  for (const p of [JUMP_DEFAULTS, ...Object.values(JUMP_PRESETS).map((x) => x.params), { ...JUMP_DEFAULTS, apex_gravity: 0.3, apex_band: 80 }]) {
    const h = jumpHeights(p);
    const r = RUNNERS["jump-apex"]({ jump_speed: p.jump_speed, gravity: p.gravity, hold_time: p.hold_time, apex_band: p.apex_band, apex_gravity: p.apex_gravity, held: true }).apex as number;
    assert.ok(Math.abs(r - h.hold_height) < 1e-9);
    const held = simulateJump(p, true), tap = simulateJump(p, false);
    assert.ok(Math.abs(held.peak - h.hold_height) / h.hold_height < 0.02, "held " + held.peak + " vs " + h.hold_height);
    assert.ok(Math.abs(tap.peak - h.tap_height) / h.tap_height < 0.03, "tap " + tap.peak + " vs " + h.tap_height);
    assert.ok(Math.abs(held.time_to_apex - h.hold_time_to_apex) < 0.01);
  }
});

test("coyote time and the jump buffer forgive presses inside their windows only", () => {
  const p = { ...JUMP_DEFAULTS, coyote: 0.1, buffer: 0.08 }, dt = 1 / 120;
  const off = (after: number) => { const b: Body = { x: 0, y: 0, vx: 0, vy: 0, grounded: false, hold: 0, sinceGround: 0, sincePress: Infinity, jumped: false };
    let jumped = false; for (let t = 0; t < 0.3; t += dt) { const press = Math.abs(t - after) < dt / 2; if (stepBody(b, { left: false, right: false, jump: press, pressed: press }, p, dt)?.kind === "jump") jumped = true; } return jumped; };
  assert.equal(off(0.075), true); assert.equal(off(0.15), false);
  const early = (before: number) => { const b: Body = { x: 0, y: 0, vx: 0, vy: 0, grounded: true, hold: 0, sinceGround: 0, sincePress: before - dt, jumped: false };
    return stepBody(b, { left: false, right: false, jump: false, pressed: false }, p, dt)?.kind === "jump"; };
  assert.equal(early(0.05), true); assert.equal(early(0.12), false);
});

test("presets read as named: floaty is flagged, the card values are not", () => {
  assert.equal(jumpNotes(JUMP_DEFAULTS).length, 0);
  assert.ok(jumpNotes(JUMP_PRESETS.floaty.params).some((n) => /floaty/.test(n)));
  assert.ok(jumpMetrics(JUMP_PRESETS.heavy.params).hold_time_to_apex < jumpMetrics(JUMP_DEFAULTS).hold_time_to_apex);
  assert.ok(jumpNotes({ ...JUMP_DEFAULTS, coyote: 0, buffer: 0 }).length >= 2);
});

test("cases for tuned values run and pass on the registry's reference runners", () => {
  const p = { ...JUMP_DEFAULTS, jump_speed: 130, apex_gravity: 0.4 };
  for (const c of jumpCases(p)) { const got = RUNNERS[c.runner ?? "jump-apex"](c.input) as any; for (const [k, v] of Object.entries(c.expect)) typeof v === "number" ? assert.ok(Math.abs(got[k] - v) <= (c.tolerance ?? 0) + 0.006, c.id) : assert.equal(got[k], v, c.id); }
});

test("a tuned jump state survives its replay link and goes into a brief with units", async () => {
  const all = await validateAll();
  const s = makeDemoState("jump", { ...JUMP_DEFAULTS, gravity: 1200, fall_gravity: 2 }, 0, "https://example.test");
  assert.ok(validateDemoState(s).ok); assert.ok(s.description.length <= 1500, String(s.description.length));
  const back = decodeReplay(encodeReplay(s)); assert.ok(back.ok && back.state.params.gravity === 1200);
  assert.equal(validateDemoState({ ...s, params: { ...s.params, gravity: 9000 } }).ok, false);
  assert.ok(Object.keys(JUMP_PARAM_SPECS).every((k) => k in s.params));
  const b = composeBrief(BriefInput.parse({ intent: "Make my platformer jump feel like these tuned values", cards: [s.card], concepts: ["motion.jump-timing"], demo_state: s }), { cards: all.cards as any[], concepts: all.concepts });
  const g = b.selected_values.find((v) => v.name === "gravity")!; assert.equal(g.value, 1200); assert.equal(g.unit, "px/s^2");
  const t = briefText(b); assert.match(t, /gravity: 1200 px\/s\^2/); assert.match(t, /a full hold rises/); assert.ok(t.includes("/cards/gameplay.platformer-game-feel?demo="));
});
