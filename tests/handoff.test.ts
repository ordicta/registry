// Hand off between agents: the handoff keeps locked decisions apart, never counts an unrun test as a pass, reuses
// the brief and project formats, rejects unsafe input, and round-trips through its saved JSON.
import { test } from "node:test";
import assert from "node:assert/strict";
import { HandoffInput, composeHandoff, handoffText, handoffInputFrom, HANDOFF_FORMAT } from "../packages/core/src/handoff.ts";
import { BriefInput, composeBrief, PROJECT_FORMAT } from "../packages/core/src/brief.ts";
import { parseTestLine } from "../apps/web/src/handoff.ts";
import { validateAll } from "../packages/checker/src/check.ts";

const base = { goal: "A jump that feels snappy on phones", from: "Agent A", to: "Agent B", done: ["Jump uses the tuned values"], next: ["Add the jump buffer", "Port the jump tests"],
  decisions: [{ text: "Full-hold height stays at 28 px", why: "the owner tuned it by playing", locked: true }, { text: "Gravity runs in the fixed step", locked: false }],
  tests: [{ name: "tap reaches 6.1 px", status: "passed" }, { name: "coyote at 0.08 s", status: "not-run" }, { name: "feels snappy", status: "needs-human-eye" }, { name: "lands on ledge", status: "failed", note: "falls through at 30 fps" }],
  files: ["src/player/jump.gd"] };

test("locked decisions, next steps and honest test status come out in order", () => {
  const h = composeHandoff(HandoffInput.parse(base), null);
  assert.equal(h.format, HANDOFF_FORMAT); assert.deepEqual(h.locked.map((d) => d.text), ["Full-hold height stays at 28 px"]); assert.equal(h.decisions.length, 1);
  assert.deepEqual(h.test_counts, { passed: 1, failed: 1, "not-run": 1, "needs-human-eye": 1 });
  assert.ok(h.unknowns.some((u) => /Not verified yet: coyote at 0.08 s \(not run\); feels snappy \(needs a human eye\)/.test(u)));
  assert.ok(h.unknowns.some((u) => /failing: lands on ledge/.test(u)));
  const t = handoffText(h);
  assert.ok(t.indexOf("## Locked decisions (do not change)") < t.indexOf("## Done")); assert.match(t, /1\. Add the jump buffer\n2\. Port the jump tests/);
  assert.match(t, /\[not run\] coyote at 0.08 s/); assert.match(t, /\[FAILED\] lands on ledge\. Note: falls through at 30 fps/); assert.doesNotMatch(t, /\[passed\] coyote/);
});

test("an empty handoff says what is missing instead of pretending", () => {
  const h = composeHandoff(HandoffInput.parse({ goal: "Something" }), null);
  assert.ok(h.unknowns.some((u) => /No tests are recorded/.test(u))); assert.ok(h.unknowns.some((u) => /No next step/.test(u))); assert.ok(h.unknowns.some((u) => /Nothing is locked/.test(u)));
});

test("bad input is rejected: absolute paths, markup, unknown status, unknown fields", () => {
  for (const bad of [{ ...base, files: ["/home/x/a.gd"] }, { ...base, files: ["~/a"] }, { ...base, files: ["C:\\game\\a.gd"] }, { ...base, goal: "<script>x</script>" }, { ...base, tests: [{ name: "x", status: "probably" }] }, { ...base, extra: 1 }, { goal: "x" }])
    assert.equal(HandoffInput.safeParse(bad).success, false, JSON.stringify(bad).slice(0, 80));
});

test("the brief and project travel inside the handoff in their own formats", async () => {
  const all = await validateAll();
  const project = { format: PROJECT_FORMAT, engine: "Godot", engine_version: "4.3", devices: ["phones"] };
  const input = HandoffInput.parse({ ...base, project, brief: { intent: "Make my jump snappy", cards: ["gameplay.platformer-game-feel"], concepts: ["motion.jump-timing"] } });
  const brief = composeBrief(BriefInput.parse({ ...input.brief, project }), { cards: all.cards as any[], concepts: all.concepts });
  const h = composeHandoff(input, brief); const t = handoffText(h);
  assert.equal(h.brief!.target.engine, "Godot"); assert.match(t, /## The brief/); assert.match(t, /### Steps, in order/); assert.match(t, /Engine: Godot 4.3/);
  assert.ok(h.unknowns.some((u) => /Nothing is marked to keep/.test(u)));
});

test("a saved handoff.json imports back to the same input", () => {
  const h = composeHandoff(HandoffInput.parse(base), null);
  const back = handoffInputFrom(JSON.parse(JSON.stringify(h))); assert.ok(back.success);
  assert.equal(handoffText(composeHandoff(back.data!, null)), handoffText(h));
});

test("test lines from the page read their status, and unknown ones count as not run", () => {
  assert.deepEqual(parseTestLine("passed: tap 6.1 px"), { name: "tap 6.1 px", status: "passed" });
  assert.deepEqual(parseTestLine("Needs eye - feels snappy"), { name: "feels snappy", status: "needs-human-eye" });
  assert.deepEqual(parseTestLine("probably fine"), { name: "probably fine", status: "not-run" });
});
