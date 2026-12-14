// Playable slice: pieces build in dependency order, gaps are flagged honestly, bad choices are rejected, and a
// slice reaches the brief and the handoff with its values, order and unknowns.
import { test } from "node:test";
import assert from "node:assert/strict";
import { SLICES, buildOrder, sliceView, sliceToBrief, checkSlice, getSliceDef } from "../packages/core/src/slice.ts";
import { JUMP_DEFAULTS, JUMP_PARAM_SPECS } from "../packages/core/src/feel.ts";
import { BriefInput, SliceChoice, composeBrief, briefText, withSlice } from "../packages/core/src/brief.ts";
import { HandoffInput, composeHandoff, handoffText } from "../packages/core/src/handoff.ts";
import { validateAll } from "../packages/checker/src/check.ts";

test("every slice is well formed: cards and concepts exist, needs resolve, coverage matches the cards, order respects needs", async () => {
  const all = await validateAll(); const cards = new Set((all.cards as any[]).map((c) => c.id)); const concepts = new Set(all.concepts.map((c: any) => c.id));
  for (const s of SLICES) {
    const ids = new Set(s.pieces.map((p) => p.id)); assert.equal(ids.size, s.pieces.length);
    for (const c of s.concepts) assert.ok(concepts.has(c));
    for (const p of s.pieces) {
      for (const n of p.needs) assert.ok(ids.has(n) && n !== p.id, p.id + " needs " + n); for (const c of p.cards) assert.ok(cards.has(c), p.id + " card " + c);
      assert.equal(p.coverage === "missing", p.cards.length === 0, p.id + " coverage and cards disagree"); assert.ok(p.note.length > 20 && p.in_playable.length > 10);
    }
    const order = buildOrder(s).map((p) => p.id); assert.equal(order.length, s.pieces.length);
    for (const p of s.pieces) for (const n of p.needs) assert.ok(order.indexOf(n) < order.indexOf(p.id), n + " must come before " + p.id);
  }
  assert.throws(() => buildOrder({ ...SLICES[0], pieces: [{ ...SLICES[0].pieces[0], needs: ["traversal"] }, SLICES[0].pieces[1]] }), /cycle/);
});

test("the hillside slice flags what no card covers", () => {
  const v = sliceView(getSliceDef("hillside-delivery")!);
  assert.deepEqual(v.order.map((p) => p.id), ["terrain", "traversal", "camera", "pickup", "delivery", "scoring", "sound", "restart"]);
  assert.deepEqual(v.gaps.map((g) => g.id + ":" + g.coverage), ["pickup:missing", "delivery:missing", "scoring:missing", "sound:partial", "restart:missing"]);
  assert.deepEqual(v.cards, ["procedural.fractal-noise", "gameplay.platformer-game-feel", "camera.platformer-camera", "audio.lookahead-scheduling"]);
});

test("bad slice choices are rejected with the field named", () => {
  const bad = (c: any) => checkSlice(c).map((i) => i.path.join("."));
  assert.deepEqual(bad({ slice: "nope" }), ["slice"]); assert.deepEqual(bad({ slice: "hillside-delivery", jump: { gravity: 99999, wings: 1 }, camera_lag: 9 }), ["jump.gravity", "jump.wings", "camera_lag"]);
  assert.equal(SliceChoice.safeParse({ slice: "hillside-delivery", last_run: { seconds: -1, points: 5 } }).success, false);
  assert.equal(SliceChoice.safeParse({ slice: "hillside-delivery", note: "<script>x<\/script>" }).success, false);
  assert.equal(SliceChoice.safeParse({ slice: "hillside-delivery", extra: 1 }).success, false);
  assert.equal(SliceChoice.safeParse({ slice: "hillside-delivery", jump: JUMP_DEFAULTS, camera_lag: 0.2 }).success, true);
  for (const [k, s] of Object.entries(JUMP_PARAM_SPECS)) assert.equal(checkSlice({ slice: "hillside-delivery", jump: { [k]: s.max } }).length, 0);
});

test("a slice reaches the brief and the handoff with order, values, measured run and unknowns", async () => {
  const all = await validateAll();
  const slice = { slice: "hillside-delivery", jump: { ...JUMP_DEFAULTS, jump_speed: 120 }, camera_lag: 0.3, last_run: { seconds: 21.4, points: 345 } };
  const input = BriefInput.parse({ intent: "Build the hillside delivery slice", slice });
  assert.deepEqual(withSlice(input).cards, ["procedural.fractal-noise", "gameplay.platformer-game-feel", "camera.platformer-camera", "audio.lookahead-scheduling"]);
  const b = sliceToBrief(SliceChoice.parse(slice)); assert.equal(b.change.length, 8); assert.match(b.change[0], /^1\. Terrain: a hillside to cross: use procedural.fractal-noise$/); assert.match(b.change[3], /^4\. Pickup: collect the crate \(after traversal\): no card covers this/);
  assert.ok(b.values.some((v) => v.name === "jump jump speed" && v.value === 120 && v.unit === "px/s")); assert.ok(b.values.some((v) => v.name === "camera lag" && v.value === 0.3 && v.unit === "s"));
  assert.ok(b.values.some((v) => v.name === "last delivery time" && v.origin === "measured" && /browser demo, not your engine/.test(v.source!)));
  assert.equal(b.unknowns.length, 5);
  const br = composeBrief(input, { cards: all.cards as any[], concepts: all.concepts });
  assert.equal(br.slice!.gaps.length, 5); assert.ok(br.unknowns.some((u) => /^No card covers pickup/.test(u))); assert.ok(br.assumptions.some((a) => /small browser version/.test(a)));
  const t = briefText(br); assert.match(t, /## Playable slice: Hillside delivery\n- Goal: Carry a crate/); assert.match(t, /- Build order: 1\. terrain \[covered\]; 2\. traversal/);
  const h = composeHandoff(HandoffInput.parse({ goal: "Slice", brief: input }), br);
  assert.ok(h.decisions.some((d) => /^Playable slice Hillside delivery: build in this order/.test(d.text) && /pickup \(missing\)/.test(d.why))); assert.match(handoffText(h), /Playable slice Hillside delivery/);
  const defaulted = sliceToBrief(SliceChoice.parse({ slice: "hillside-delivery" })); assert.equal(defaulted.values.length, 0); assert.equal(defaulted.summary.jump_values_defaulted, true);
  assert.equal(BriefInput.safeParse({ intent: "slice please", slice: { slice: "nope" } }).success, false);
});
