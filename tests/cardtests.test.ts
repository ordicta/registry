// Agent-runnable tests: every spec validates, every automated case passes with the reference code,
// every deliberately broken case fails, and bad specs are rejected with a clear reason.
import { test } from "node:test";
import assert from "node:assert/strict";
import { validateAll } from "../packages/checker/src/check.ts";
import { validateTestSpec, runTestSpec, compareOutput, RUNNERS } from "../packages/core/src/cardtests.ts";
import { BriefInput, composeBrief } from "../packages/core/src/brief.ts";

const all = await validateAll();
const ids = new Set(all.cards.map((c) => c.id));

test("every test spec validates, passes, and its broken case fails", () => {
  assert.ok(all.tests.length >= 6);
  assert.deepEqual(all.errors.filter((e) => e.code === "E_TEST_SPEC"), []);
  for (const s of all.tests) {
    const r = runTestSpec(s);
    assert.equal(r.status, "passed", s.card + " " + JSON.stringify(r.cases.filter((c) => c.status === "failed")));
    assert.equal(r.broken.failed_as_expected, true, s.card + " broken case passed");
    assert.ok(r.broken.problems.length > 0);
  }
});

test("claim status separates tested, not run and human-eye claims", () => {
  const pf = runTestSpec(all.tests.find((s) => s.card === "gameplay.platformer-game-feel")!);
  const by = Object.fromEntries(pf.claims.map((c) => [c.id, c.status]));
  assert.equal(by["tap-and-hold"], "tested-and-run"); assert.equal(by["coyote"], "tested-and-run");
  assert.equal(by["stepped-heights"], "written-not-run"); assert.equal(by["feels-responsive"], "needs-human-eye");
  assert.equal(pf.counts.cases_not_run, 1);
});

test("reference code reproduces the cards' published numbers", () => {
  assert.equal((RUNNERS.pcg32({ initstate: 42, initseq: 54, count: 1 }) as any).outputs[0], "0xa15c02b7");
  const red = RUNNERS["oklab-from-srgb"]({ srgb: [1, 0, 0] }) as any; assert.ok(Math.abs(red.L - 0.628) < 1e-4 && Math.abs(red.a - 0.2249) < 1e-4);
  assert.deepEqual((RUNNERS["grid-walk-3d"]({ origin: [0.5, 0.5, 0.5], direction: [1, 0.5, 0], cells: 3 }) as any).cells, [[0, 0, 0], [1, 0, 0], [1, 1, 0]]);
  assert.equal((RUNNERS["ray-triangle"]({ origin: [0, 0, -1], direction: [1, 0, 0], triangle: [[0, 0, 0], [1, 0, 0], [0, 1, 0]] }) as any).hit, false);
});

test("bad specs are rejected", () => {
  const base = { version: 1, card: "procedural.pcg-random", summary: "A spec used to test validation.", source: "Made up for this test.", runner: "pcg32", claims: [{ id: "a", text: "Something we check", kind: "automated", cases: ["x"] }], cases: [{ id: "x", about: "A case here", input: { initstate: 1, initseq: 1, count: 1 }, expect: { outputs: ["0x0"] } }], broken: { about: "Wrong on purpose", input: { initstate: 1, initseq: 1, count: 1 }, expect: { outputs: ["0x1"] } } };
  assert.deepEqual(validateTestSpec(base, ids).errors, []);
  const bad = (patch: object) => validateTestSpec({ ...base, ...patch }, ids).errors.join(" ");
  assert.match(bad({ runner: "nope" }), /unknown runner/);
  assert.match(bad({ card: "procedural.nope" }), /no card/);
  assert.match(bad({ runner: null }), /broken case needs a runner/);
  assert.match(bad({ claims: [{ id: "a", text: "Looks right", kind: "human-eye" }] }), /how_to_look/);
  assert.match(bad({ claims: [{ id: "a", text: "Something we check", kind: "automated", cases: ["zzz"] }] }), /unknown case/);
  assert.match(bad({ extra: 1 }), /extra|Unrecognized/i);
});

test("comparison respects tolerance, list lengths and exact strings", () => {
  assert.deepEqual(compareOutput({ a: 1.00004 }, { a: 1 }, 1e-4), []);
  assert.equal(compareOutput({ a: 1.0002 }, { a: 1 }, 1e-4).length, 1);
  assert.equal(compareOutput({ l: [1, 2] }, { l: [1, 2, 3] }, 0).length, 1);
  assert.equal(compareOutput({ s: "0xA" }, { s: "0xa" }, 0).length, 1);
  assert.deepEqual(compareOutput({ hit: true, t: 1, u: 0.3 }, { hit: true, t: 1 }, 0), []);
});

test("a brief for a card with tests points the agent at them", () => {
  const b = composeBrief(BriefInput.parse({ intent: "Add a seeded random generator", cards: ["procedural.pcg-random"] }), { cards: all.cards as any[], concepts: all.concepts, base: "https://example.test", tests: { "procedural.pcg-random": 1 } });
  assert.ok(b.checks.some((c) => c.text.includes("https://example.test/v1/cards/procedural.pcg-random/tests")));
});
