// A design board with locks: locked items become things to keep and checks, open notes become things to change,
// the board's cards and concepts join the brief, a handoff lists locked items as locked decisions, and bad items fail.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Board, boardToBrief, boardLine } from "../packages/core/src/board.ts";
import { BriefInput, composeBrief, briefText, withBoard } from "../packages/core/src/brief.ts";
import { HandoffInput, composeHandoff, handoffText } from "../packages/core/src/handoff.ts";
import { validateAll } from "../packages/checker/src/check.ts";

const board = { format: "subsystem-registry.board.v1", title: "Hillside jump", items: [
  { kind: "card", ref: "gameplay.platformer-game-feel", name: "Platformer game feel", locked: true },
  { kind: "concept", ref: "motion.jump-timing", name: "Jump timing" },
  { kind: "value", name: "full-hold height", value: 28, unit: "px", locked: true },
  { kind: "value", name: "coyote time", value: 0.1, unit: "s" },
  { kind: "note", name: "Make the fall quicker", note: "it reads as floaty" },
  { kind: "note", name: "No double jump", locked: true },
] };

test("locked items are kept and checked; open notes are free to change", () => {
  const b = boardToBrief(Board.parse(board));
  assert.deepEqual(b.cards, ["gameplay.platformer-game-feel"]); assert.deepEqual(b.concepts, ["motion.jump-timing"]);
  assert.ok(b.preserve.includes("full-hold height stays at 28 px (locked on the design board)")); assert.ok(b.preserve.includes("No double jump (locked on the design board)"));
  assert.ok(b.preserve.some((p) => /^Keep using Platformer game feel \(gameplay.platformer-game-feel\)/.test(p)));
  assert.equal(b.preserve.length, 3); assert.deepEqual(b.checks, ["full-hold height is still 28 px after the change"]);
  assert.deepEqual(b.change, ["Make the fall quicker. it reads as floaty (open on the design board)"]);
  assert.equal(b.values.find((v) => v.name === "coyote time")!.source, "design board, open to change");
  assert.equal(boardLine(Board.parse(board).items[2]), "full-hold height: 28 px");
});

test("a board in a brief adds its cards, values, keeps and checks, and shows locked and open items", async () => {
  const all = await validateAll();
  const input = BriefInput.parse({ intent: "Build the hillside jump", board });
  assert.equal(withBoard(input).cards[0], "gameplay.platformer-game-feel");
  const br = composeBrief(input, { cards: all.cards as any[], concepts: all.concepts });
  assert.equal(br.sources[0].id, "gameplay.platformer-game-feel"); assert.equal(br.concepts[0].id, "motion.jump-timing");
  assert.ok(br.preserve.length === 3 && br.checks.some((c) => c.kind === "user" && /28 px after the change/.test(c.text)));
  assert.ok(!br.unknowns.some((u) => /Nothing is marked to keep/.test(u)));
  const t = briefText(br); assert.match(t, /## Design board: Hillside jump\n- \[locked\] Platformer game feel/); assert.match(t, /- \[open\] coyote time: 0.1 s/);
  const h = composeHandoff(HandoffInput.parse({ goal: "Hillside jump", brief: input }), br);
  assert.ok(h.locked.some((d) => d.text === "full-hold height: 28 px" && /design board/.test(d.why)));
  assert.match(handoffText(h), /## Locked decisions \(do not change\)\n- Platformer game feel/);
  assert.ok(!h.unknowns.some((u) => /Nothing is locked/.test(u)));
});

test("bad board items are rejected", () => {
  for (const it of [{ kind: "card", name: "x" }, { kind: "value", name: "x" }, { kind: "card", ref: "Not An Id", name: "x" }, { kind: "note", name: "" }, { kind: "note", name: "<script>x</script>" }, { kind: "sound", name: "x" }, { kind: "note", name: "x", extra: 1 }])
    assert.equal(Board.safeParse({ items: [it] }).success, false, JSON.stringify(it));
  assert.equal(Board.safeParse({ items: Array.from({ length: 41 }, () => ({ kind: "note", name: "x" })) }).success, false);
});
