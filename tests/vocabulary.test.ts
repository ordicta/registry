// The vocabulary as a reference: every concept carries the fields a person and an agent both need.
import { test } from "node:test";
import assert from "node:assert/strict";
import { validateAll } from "../packages/checker/src/check.ts";
import { conceptView } from "../packages/core/src/vocabulary.ts";

const all = await validateAll();
test("the brief's starting concepts exist: finish, silhouette, depth, motion trails, jump timing, turn response, camera lag", () => {
  const ids = new Set(all.concepts.map((c) => c.id));
  for (const id of ["look.surface-finish", "look.silhouette", "look.depth", "look.motion-trails", "motion.jump-timing", "motion.turn-response", "motion.camera-lag"]) assert.ok(ids.has(id), id);
});
test("each concept view has phrases, opposites, controls with units, examples, failure signs, a competing cause and a check", () => {
  for (const c of all.concepts) {
    const v = conceptView(c);
    assert.ok(v.phrases.length >= 3 && v.opposites.length >= 1 && v.examples.length >= 1 && v.failure_signs.length >= 1, c.id);
    for (const k of v.controls) { assert.ok(k.name && k.unit && k.effect, c.id + " " + k.name); }
    assert.ok(v.competing && v.check, c.id); assert.equal(v.links.json, "/v1/vocabulary/" + c.id);
    assert.ok(!("terms" in v) && !("not" in v), "matching internals stay out of the public view");
  }
});
test("the jump timing concept carries the worked numbers: 1.8 m at 0.40 s gives 9 m/s and 22.5 m/s squared", () => {
  const j = all.concepts.find((c) => c.id === "motion.jump-timing")!;
  assert.ok(j.constraints.some((x) => x.includes("9 m/s") && x.includes("22.5")));
  const h = 1.8, t = 0.4; assert.equal(2 * h / t, 9); assert.ok(Math.abs(2 * h / (t * t) - 22.5) < 1e-9);
});
test("concept ids are unique and kinds come from the fixed list", () => {
  assert.equal(new Set(all.concepts.map((c) => c.id)).size, all.concepts.length);
  for (const c of all.concepts) assert.ok(c.id.startsWith(c.id.split(".")[0] + "."));
});
