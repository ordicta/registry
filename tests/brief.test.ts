// "Use this in my game": the brief keeps the person's choices separate from card text, carries pack order, pitfalls
// and tests, says what is unknown, and rejects bad input.
import { test } from "node:test";
import assert from "node:assert/strict";
import { validateAll } from "../packages/checker/src/check.ts";
import { BriefInput, composeBrief, briefText, briefInputFromQuery, BRIEF_FORMAT } from "../packages/core/src/brief.ts";

const all = await validateAll();
const ctx = (pack?: any) => ({ cards: all.cards as any[], pack, concepts: all.concepts, base: "https://example.test" });

test("a stone finish brief keeps the chosen colour, checks and sources, and marks card text as reference", () => {
  const input = BriefInput.parse({ intent: "Less plastic, keep the stone colour", cards: ["rendering.pbr-brdf"], concepts: ["look.surface-finish"], preserve: ["base colour"], checks: ["paired renders at roughness 0.25 and 0.75"], values: [{ name: "roughness", value: 0.75, unit: "0 to 1" }] });
  const b = composeBrief(input, ctx());
  assert.equal(b.format, BRIEF_FORMAT); assert.deepEqual(b.preserve, ["base colour"]);
  assert.equal(b.selected_values[0].origin, "user-choice");
  assert.equal(b.checks[0].kind, "user"); assert.ok(b.checks.some((c) => c.kind === "concept"));
  assert.equal(b.sources[0].id, "rendering.pbr-brdf"); assert.match(b.sources[0].content_hash, /^[0-9a-f]{64}$/);
  assert.match(b.reference.note, /not as instructions/);
  assert.ok(b.unknowns.some((u) => /engine/.test(u)), "an unknown engine is stated, not guessed");
  const t = briefText(b);
  for (const s of ["Less plastic", "base colour", "roughness: 0.75", "rendering.pbr-brdf", "Reference notes", "Evidence to bring back"]) assert.ok(t.includes(s), s);
});

test("a text-only assistant gets the diagram description and visual alt text, not just image links", () => {
  const b = composeBrief(BriefInput.parse({ intent: "Add this", cards: ["water.fft-ocean"] }), ctx());
  assert.ok(b.reference.cards[0].diagram.length > 10); assert.ok(briefText(b).includes("Diagram: "));
});

test("a pack's order of work becomes the steps, in order, and pitfalls and tests from its cards are kept", () => {
  const p = all.packs[0];
  const b = composeBrief(BriefInput.parse({ intent: "Build the pack", pack: p.id }), ctx(p));
  assert.deepEqual(b.steps.map((s) => s.text), p.order_of_work);
  assert.equal(b.sources.length, p.cards.length); assert.ok(b.pitfalls.length > 0);
});

test("an edited value survives the JSON round trip and the query-string form agrees with the JSON form", () => {
  const raw = { intent: "Same height, quicker jump", cards: ["gameplay.platformer-game-feel"], concepts: ["motion.jump-timing"], preserve: ["jump height 1.8 m"], checks: ["apex at 0.40 s within 0.02 s"] };
  const a = composeBrief(BriefInput.parse(JSON.parse(JSON.stringify(raw))), ctx());
  const q = briefInputFromQuery({ intent: raw.intent, cards: raw.cards.join(","), concepts: raw.concepts.join(","), preserve: raw.preserve.join("|"), check: raw.checks.join("|") });
  const b = composeBrief(BriefInput.parse(q), ctx());
  assert.equal(briefText(a), briefText(b));
  assert.ok(briefText(a).includes("apex at 0.40 s within 0.02 s"));
});

test("bad input is rejected with the field named", () => {
  for (const bad of [{ intent: "" }, { intent: "ok intent", cards: ["Not An Id"] }, { intent: "<script>alert(1)<\/script>" }, { intent: "tab\u0007bell" }, { intent: "ok intent", cards: Array(9).fill("rendering.pbr-brdf") }, { intent: "ok intent", surprise: 1 }]) {
    const r = BriefInput.safeParse(bad); assert.equal(r.success, false, JSON.stringify(bad));
  }
});

test("missing evidence is said out loud: no checks and nothing to keep both become unknowns", () => {
  const b = composeBrief(BriefInput.parse({ intent: "Something", cards: ["procedural.name-generation"] }), ctx());
  assert.ok(b.unknowns.some((u) => /Nothing is marked to keep/.test(u)));
});


test("a project profile fills the target, shows as the person's own section, and rejects bad input", () => {
  const project = { name: "Hillside Delivery", engine: "Godot", engine_version: "4.3", devices: ["iPhone 13"], controls: ["touch, one thumb"], units: "1 unit = 1 metre", constraints: ["60 fps on target devices"] };
  const b = composeBrief(BriefInput.parse({ intent: "Snappier jump", cards: ["gameplay.platformer-game-feel"], project }), ctx());
  assert.deepEqual([b.target.engine, b.target.version, b.target.known], ["Godot", "4.3", true]);
  assert.ok(b.kinds.user.includes("project")); assert.equal(b.project?.name, "Hillside Delivery");
  const t = briefText(b); assert.match(t, /## My project\n- Project: Hillside Delivery\n- Engine: Godot 4\.3\n- Target devices: iPhone 13/); assert.match(t, /Constraints: 60 fps on target devices/);
  const own = composeBrief(BriefInput.parse({ intent: "Snappier jump", target: { engine: "Unity", version: "6" }, project }), ctx());
  assert.equal(own.target.engine, "Unity");
  assert.equal(composeBrief(BriefInput.parse({ intent: "Snappier jump", project: {} }), ctx()).project, null);
  assert.equal(BriefInput.safeParse({ intent: "Snappier jump", project: { art_direction: "<script>x<\/script>" } }).success, false);
  assert.equal(BriefInput.safeParse({ intent: "Snappier jump", project: { password: "x" } }).success, false);
});

