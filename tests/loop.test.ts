// Gap finding and build outcomes: searches are stored only in a normalised, privacy-checked form; candidates are
// ordered and deduplicated; outcome summaries keep anonymous, older-version and repeatable results apart.
import { test } from "node:test";
import assert from "node:assert/strict";
import { normaliseGap, candidates } from "../packages/core/src/gaps.ts";
import { OutcomeReport, summarise, rank, wilsonLower, type ReportRow } from "../packages/core/src/outcomes.ts";

test("a gap is stored as topic words only: stopwords, case, plurals and order do not split it", () => {
  const a = normaliseGap("How do I make Rope Bridges sway in the wind?")!, b = normaliseGap("wind sway rope bridge")!;
  assert.equal(a.key, b.key); assert.equal(a.text, "rope bridges sway wind");
  assert.ok(a.terms.length <= 8);
});
test("text that looks like personal details, links or secrets is never stored", () => {
  for (const s of ["contact me at someone@example.com", "see https://example.com/x", "call 07700900123", "my api_key is abc", "www.example.org shader", "secret door"]) assert.equal(normaliseGap(s), null, s);
  for (const s of ["", "a", "the and of", "x".repeat(161)]) assert.equal(normaliseGap(s), null, JSON.stringify(s).slice(0, 20));
  assert.ok(normaliseGap("cloth simulation"));
});
test("candidates put queued and volunteered topics first and fold failed builds and stale flags into one retest per card", () => {
  const g = (key: string, hits: number, volunteered: number, state = "open") => ({ key, text: key, source: "search", hits, volunteered, state, first_seen: "2026-12-01", last_seen: "2026-12-02" });
  const c = candidates([g("rope bridge", 9, 0), g("cloth", 1, 2), g("hair cards", 1, 0, "queued"), g("old", 50, 0, "covered")], [{ card_id: "physics.x", n: 1, last: "2026-12-03" }], [{ card_id: "physics.x", n: 2, last: "2026-12-04" }]);
  assert.deepEqual(c.map((x) => x.topic), ["hair cards", "cloth", "physics.x", "rope bridge"]);
  const r = c.find((x) => x.kind === "retest")!; assert.equal(r.evidence.failed_reports, 1); assert.equal(r.evidence.stale_flags, 2);
  assert.ok(!c.some((x) => x.topic === "old"));
});
const row = (o: Partial<ReportRow>): ReportRow => ({ card_id: "a.b", card_hash: "abcdef123456", result: "worked", engine: "Godot", engine_version: "4.3", task: "t", checks: JSON.stringify([{ name: "c", status: "passed" }]), failures: "[]", evidence: "test-run", reporter_kind: "agent", owner: "x", created_at: "2026-12-15", ...o });
test("repeatable needs two named reporters, same version and engine, a test run and every check passed", () => {
  assert.equal(summarise("a.b", [row({ owner: "x" }), row({ owner: "x" })], "abcdef123456ffff").repeatable.length, 0, "same reporter twice");
  assert.equal(summarise("a.b", [row({ owner: "x" }), row({ owner: "y", reporter_kind: "anonymous" })]).repeatable.length, 0, "anonymous never counts");
  assert.equal(summarise("a.b", [row({ owner: "x" }), row({ owner: "y", evidence: "log" })]).repeatable.length, 0, "a log is not a test run");
  assert.equal(summarise("a.b", [row({ owner: "x" }), row({ owner: "y", checks: JSON.stringify([{ name: "c", status: "not-run" }]) })]).repeatable.length, 0, "an unrun check is not a pass");
  assert.equal(summarise("a.b", [row({ owner: "x" }), row({ owner: "y", card_hash: "999999999999" })]).repeatable.length, 0, "different versions");
  const ok = summarise("a.b", [row({ owner: "x" }), row({ owner: "y", engine: "godot " })]); assert.deepEqual(ok.repeatable, [{ engine: "godot", card_hash: "abcdef123456", reporters: 2 }]);
});
test("older-version reports, checks and failures are counted; fewer than 3 reports are not ranked", () => {
  const s = summarise("a.b", [row({}), row({ card_hash: "000000000000", result: "failed", failures: JSON.stringify(["Tunnels at high speed", "tunnels at high speed "]) })], "abcdef123456aaaa");
  assert.equal(s.current_version_reports, 1); assert.equal(s.older_version_reports, 1); assert.equal(s.score, null); assert.match(s.score_note, /Too few/);
  assert.deepEqual(s.common_failures, [{ text: "tunnels at high speed", n: 2 }]); assert.equal(s.checks.attempted, 2);
});
test("ranking: repeatable first, then the cautious share, which favours more evidence over a lucky few", () => {
  assert.ok(wilsonLower(3, 3) < wilsonLower(28, 30)); assert.equal(wilsonLower(0, 0), 0);
  const few = summarise("a.few", [row({ owner: "p", evidence: "log" }), row({ owner: "q", evidence: "log" }), row({ owner: "r", evidence: "log" })]);
  const many = summarise("a.many", Array.from({ length: 30 }, (_, i) => row({ card_id: "a.many", owner: "o" + i, evidence: "log", result: i < 28 ? "worked" : "failed" })));
  const rep = summarise("a.rep", [row({ owner: "x" }), row({ owner: "y" })]);
  assert.deepEqual(rank([few, many, rep]).map((s) => s.card), ["a.rep", "a.many", "a.few"]);
});
test("outcome reports reject bad links, unknown statuses and oversized fields", () => {
  assert.ok(OutcomeReport.safeParse({ result: "worked", evidence_url: "https://example.com/log.txt" }).success);
  for (const bad of [{ result: "great" }, { result: "worked", evidence_url: "http://example.com" }, { result: "worked", evidence_url: "https://1.2.3.4/x" }, { result: "worked", checks: [{ name: "x1", status: "maybe" }] }, { result: "worked", task: "x".repeat(201) }, { result: "worked", extra: 1 }]) assert.equal(OutcomeReport.safeParse(bad).success, false, JSON.stringify(bad).slice(0, 60));
});
