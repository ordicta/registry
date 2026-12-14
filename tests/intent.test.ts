// Plain-language search: the curated vocabulary must find the right cards for everyday wording, say when it is unsure,
// and abstain on unrelated requests. Queries live in evals/intent.json and are kept out of the vocabulary itself.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateAll } from "../packages/checker/src/check.ts";
import { interpret, suggestedCards, words, validateVocabulary } from "../packages/core/src/vocabulary.ts";

const all = await validateAll();
const ev = JSON.parse(readFileSync("evals/intent.json", "utf8"));
const top3 = (q: string) => suggestedCards(interpret(q, all.concepts), 3);
const hit = (q: string, expect: string[]) => top3(q).some((id) => expect.includes(id));

test("vocabulary validates and every concept points at real cards or names its gap", () => {
  assert.equal(all.errors.length, 0, JSON.stringify(all.errors.slice(0, 3)));
  assert.ok(all.concepts.length >= 15);
  for (const c of all.concepts) { assert.ok(c.cards.length || c.gap, c.id); assert.ok(c.controls.every((k) => k.unit.length > 0), c.id); }
  const ids = new Set(all.cards.map((c) => c.id));
  const bad = validateVocabulary({ version: 1, concepts: [{ ...all.concepts[0], cards: ["rendering.not-a-card"] }] }, ids);
  assert.ok(bad.errors.some((e) => e.code === "E_CONCEPT_CARD"));
});

test("eval queries are not copied into the vocabulary's example phrases", () => {
  const phrases = new Set(all.concepts.flatMap((c) => c.phrases.map((p) => p.toLowerCase())));
  for (const t of [...ev.acceptance, ...ev.unseen, ...ev.unseen_round2]) assert.ok(!phrases.has(t.query.toLowerCase()), t.query);
});

test("acceptance queries from the brief find the intended card in the top three", () => {
  for (const t of ev.acceptance) assert.ok(hit(t.query, t.expect), t.query + " -> " + top3(t.query).join(", "));
});

test("unseen paraphrases: at least 12 of 16 find an intended card in the top three", () => {
  const misses = ev.unseen.filter((t: any) => !hit(t.query, t.expect)).map((t: any) => t.query + " -> " + top3(t.query).join(", "));
  assert.ok(ev.unseen.length - misses.length >= 12, "misses: " + misses.join(" | "));
});

test("ambiguous wording returns a competing explanation and a check that separates them", () => {
  for (const t of ev.ambiguous) {
    const r = interpret(t.query, all.concepts);
    assert.equal(r.abstained, false, t.query);
    assert.ok(r.matches.some((m) => t.any_of.includes(m.concept.id)), t.query);
    for (const m of r.matches) { assert.ok(m.concept.competing.length > 10); assert.ok(m.concept.check.length > 10); }
  }
});

test("unrelated or empty requests abstain with a reason instead of guessing", () => {
  for (const t of ev.abstain) { const r = interpret(t.query, all.concepts); assert.equal(r.abstained, true, t.query + " -> " + r.matches.map((m) => m.concept.id)); assert.ok(r.reason); }
  assert.equal(interpret("", all.concepts).abstained, true);
  assert.equal(interpret("x".repeat(5000), all.concepts).query.length, 300);
});

test("matching is deterministic and ignores filler words and word endings", () => {
  const a = JSON.stringify(interpret("rain should carve gullies into hills", all.concepts).matches.map((m) => [m.concept.id, m.score]));
  assert.equal(a, JSON.stringify(interpret("rain should carve gullies into hills", all.concepts).matches.map((m) => [m.concept.id, m.score])));
  assert.deepEqual(words("The Jumps are FLOATING"), ["jump", "float"]);
});

test("a floaty jump reaches the game-feel card, not only the collision controller", () => {
  const r = interpret("the jump feels floaty", all.concepts);
  assert.equal(r.matches[0].concept.id, "motion.jump-timing");
  assert.equal(suggestedCards(r)[0], "gameplay.platformer-game-feel");
});

test("requests the first head-to-head missed now find an intended card", () => {
  const misses = ev.tuned.filter((t: any) => !hit(t.query, t.expect)).map((t: any) => t.query + " -> " + top3(t.query).join(", "));
  assert.deepEqual(misses, []);
});

test("second-round paraphrases: at least 4 of 5 find an intended card in the top three", () => {
  const misses = ev.unseen_round2.filter((t: any) => !hit(t.query, t.expect)).map((t: any) => t.query + " -> " + top3(t.query).join(", "));
  assert.ok(ev.unseen_round2.length - misses.length >= 4, "misses: " + misses.join(" | "));
});

test("camera lag with jitter offers both the camera and stutter readings", () => {
  for (const t of ev.ambiguous.filter((x: any) => x.wants_all)) { const ids = interpret(t.query, all.concepts).matches.map((m) => m.concept.id); for (const id of t.wants_all) assert.ok(ids.includes(id), t.query + " -> " + ids.join(", ")); }
});
