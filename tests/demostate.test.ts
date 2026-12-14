// Copy the exact demo state: states validate, round-trip through replay links, describe the same walk the demo draws,
// and fit straight into a brief.
import { test } from "node:test";
import assert from "node:assert/strict";
import { DEMO_SPECS, makeDemoState, validateDemoState, encodeReplay, decodeReplay, ddaTrace, ddaDir, DDA_GRID, DEMO_STATE_FORMAT } from "../packages/core/src/demostate.ts";
import { BriefInput, composeBrief, briefText } from "../packages/core/src/brief.ts";
import { validateAll } from "../packages/checker/src/check.ts";

test("a copied state survives the replay link and reproduces the same underlying walk", () => {
  const s = makeDemoState("dda", { angle: 31.5 }, 5);
  const tok = new URL(s.replay!, "https://x.test").searchParams.get("demo")!;
  const back = decodeReplay(tok); assert.ok(back.ok);
  if (back.ok) { assert.deepEqual(back.state.params, s.params); assert.equal(back.state.frame, 5); assert.equal(back.state.description, s.description); }
  const [dx, dy] = ddaDir(31.5); const a = ddaTrace(0.5, 0.5, dx, dy).map((p) => p.c.join(","));
  assert.ok(s.description.includes(a.slice(0, 6).map((c) => "(" + c + ")").join(" ")));
});

test("fractal noise state keeps octaves, gain and lacunarity, and says it is a simplified demonstration", () => {
  const s = makeDemoState("fbm", { octaves: 3, gain: 0.65, lacunarity: 2.2 }, 120);
  assert.match(s.description, /3 octaves/); assert.match(s.description, /gain 0.65/); assert.match(s.description, /not engine output/);
  const r = decodeReplay(encodeReplay(s)); assert.ok(r.ok && r.state.params.octaves === 3);
});

test("unknown versions, out-of-range values, unknown parameters and damaged links are rejected", () => {
  const base = { format: DEMO_STATE_FORMAT, demo: "fbm", version: 1, frame: 0, params: { octaves: 5, gain: 0.5, lacunarity: 2 } };
  assert.ok(validateDemoState(base).ok);
  for (const bad of [{ ...base, version: 2 }, { ...base, demo: "nope" }, { ...base, frame: 400 }, { ...base, frame: 1.5 }, { ...base, params: { ...base.params, octaves: 9 } }, { ...base, params: { ...base.params, octaves: 2.5 } }, { ...base, params: { ...base.params, secret: 1 } }, { ...base, params: { gain: 0.5, lacunarity: 2 } }, { ...base, format: "x" }])
    assert.equal(validateDemoState(bad).ok, false, JSON.stringify(bad));
  for (const tok of ["", "!!!", "e30", "x".repeat(700)]) assert.equal(decodeReplay(tok).ok, false, tok);
});

test("every demo spec points at a real card that uses that demo", async () => {
  const all = await validateAll();
  for (const [id, spec] of Object.entries(DEMO_SPECS)) { const c = all.cards.find((x) => x.id === spec.card); assert.ok(c, spec.card); assert.equal(c!.demo?.id, id, spec.card); }
  assert.equal(DDA_GRID.cols * DDA_GRID.rows, 84);
});

test("a demo state goes into a brief as user-chosen values with its description and replay link", async () => {
  const all = await validateAll();
  const s = makeDemoState("dda", { angle: 10 }, 3, "https://example.test");
  const b = composeBrief(BriefInput.parse({ intent: "Match this demo state in my game", cards: [s.card], demo_state: s }), { cards: all.cards as any[], concepts: all.concepts });
  assert.equal(b.selected_values[0].name, "angle"); assert.equal(b.selected_values[0].origin, "user-choice");
  assert.ok(b.assumptions.some((a) => /simplified browser demonstration/.test(a)));
  assert.ok(briefText(b).includes("Replay: https://example.test/cards/voxels.dda-grid-traversal?demo="));
});
