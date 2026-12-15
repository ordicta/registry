// The basket (fit checks, order of work, merged brief, download), leave-alone rules, cold-test records and pack setup prompts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { validateAll } from "../packages/checker/src/check.ts";
import { licenceClass, looksPermissive, fitCheck, composeBasket, basketText, basketZip, BasketInput, type BasketCard } from "../packages/core/src/basket.ts";
import { zip, unzipStored, safeZipPath, crc32 } from "../packages/core/src/zip.ts";
import { ColdTest, validateColdTest, summariseColdTests } from "../packages/core/src/coldtest.ts";
import { packSetupPrompt } from "../packages/core/src/setup.ts";
import { CardFrontMatter } from "../packages/core/src/schema.ts";

const all = await validateAll();
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const S = (o: Record<string, string> = {}) => ({ "Inputs and assumptions": "", "Reference mechanism": "How it works.", "Data contract": "", "Implementation sequence": "1. Do the thing.", "Pitfalls and failure modes": "- A pitfall.", "Performance notes": "", "Test vectors": "None yet.", "Alternatives": "", ...o });
const ref = (repo: string, licence: string, text = "a\nb\nc") => ({ kind: "code" as const, repo, commit: "a".repeat(40), path: "src/x.c", lines: [1, 2] as [number, number], sha256: sha(text.split("\n").slice(0, 2).join("\n")), licence, note: "lines" });
const card = (id: string, o: Partial<BasketCard> = {}): BasketCard => ({ id, title: id.split(".")[1].replace(/-/g, " ") + " technique", summary: "A summary of the card.", status: "draft", contentHash: sha(id), domain: id.split(".")[0], tags: ["thing"], related: [], references: [ref("o/" + id.split(".")[1], "MIT")], sections: S(), ...o });

test("licences: OR needs one permissive option, AND needs all, GPL is copyleft, NOASSERTION is unknown", () => {
  assert.equal(licenceClass("MIT"), "permissive"); assert.equal(licenceClass("MIT OR Apache-2.0"), "permissive"); assert.equal(licenceClass("Public domain or MIT-0"), "permissive");
  assert.equal(licenceClass("GPL-3.0"), "copyleft"); assert.equal(licenceClass("AGPL-3.0"), "copyleft"); assert.equal(licenceClass("LGPL-3.0"), "weak-copyleft");
  assert.equal(licenceClass("MPL-2.0 AND MIT (project LICENSE.spdx)"), "weak-copyleft"); assert.equal(licenceClass("NOASSERTION"), "unknown");
  assert.ok(looksPermissive("Permission is hereby granted, free of charge")); assert.ok(!looksPermissive("GNU GENERAL PUBLIC LICENSE Version 3"));
});

test("fit: a card naming another under its inputs comes after it, whatever the pick order", () => {
  const a = card("rendering.tone-curve", { sections: S({ "Inputs and assumptions": "HDR colour from rendering.bloom-pass, already in linear light." }) });
  const b = card("rendering.bloom-pass");
  const f = fitCheck([a, b]);
  assert.deepEqual(f.order.map((o) => o.id), ["rendering.bloom-pass", "rendering.tone-curve"]);
  assert.deepEqual(f.order[1].after, ["rendering.bloom-pass"]); assert.match(f.order[1].why, /Builds on/);
});
test("fit: foundation layers come before rendering, and a shared pack's order wins inside the pack", () => {
  const f = fitCheck([card("rendering.post-thing"), card("engine.core-thing")]);
  assert.deepEqual(f.order.map((o) => o.id), ["engine.core-thing", "rendering.post-thing"]);
  const g = fitCheck([card("animation.spring-thing"), card("camera.follow-thing")], [{ id: "kit", title: "Kit", cards: ["camera.follow-thing", "animation.spring-thing"], order_of_work: ["x"] }]);
  assert.deepEqual(g.order.map((o) => o.id), ["camera.follow-thing", "animation.spring-thing"]); assert.match(g.order[0].why, /Kit pack/);
});
test("fit: alternatives, overlaps and leave-alone clashes are reported, and fit is not ok", () => {
  const a = card("lighting.probe-gi", { sections: S({ Alternatives: "Voxel cone technique (lighting.cone-gi) costs more memory." }) });
  const b = card("lighting.cone-gi");
  const f = fitCheck([a, b]); assert.equal(f.ok, false); assert.equal(f.conflicts[0].kind, "alternative");
  const c = card("water.wave-a", { tags: ["ocean", "waves", "water"] }), d = card("water.wave-b", { tags: ["ocean", "waves"] });
  assert.equal(fitCheck([c, d]).conflicts[0].kind, "overlap");
  const e = card("camera.arm-thing", { leave_alone: ["The physics world, including physics.char-thing, which the arm only queries."] }), g = card("physics.char-thing");
  assert.ok(fitCheck([e, g]).conflicts.some((x) => x.kind === "leave-alone"));
  assert.equal(fitCheck([card("ai.one-thing"), card("audio.two-thing")]).ok, true);
});
test("fit: shared related cards, shared sources and copyleft licences are listed", () => {
  const a = card("ai.alpha-thing", { related: ["ai.gamma-thing"], references: [ref("o/shared", "GPL-3.0")] });
  const b = card("ai.beta-thing", { related: ["ai.gamma-thing"], references: [ref("o/shared", "GPL-3.0")] });
  const f = fitCheck([a, b]);
  assert.ok(f.shared.some((s) => s.kind === "missing-related" && s.ref === "ai.gamma-thing"));
  assert.ok(f.shared.some((s) => s.kind === "same-source" && s.ref === "o/shared"));
  assert.equal(f.licences[0].bundled, false); assert.ok(f.warnings.some((w) => /GPL/.test(w)));
});

test("basket: one brief in basket order, carrying leave-alone rules, conflicts as checks and links", () => {
  const a = card("voxels.grid-walk", { leave_alone: ["The voxel storage layout, which traversal only reads."] });
  const b = card("rendering.shade-thing");
  const input = BasketInput.parse({ cards: [b.id, a.id], preserve: ["save files"] });
  const k = composeBasket(input, { cards: [b, a], base: "https://example.test" });
  assert.deepEqual(k.brief.sources.map((s) => s.id), [a.id, b.id]);
  assert.deepEqual(k.brief.leave_alone, [{ from: a.id, text: "The voxel storage layout, which traversal only reads." }]);
  assert.equal(k.links.zip, "https://example.test/v1/basket/zip?cards=" + a.id + "," + b.id);
  const t = basketText(k); assert.match(t, /## Order of work/); assert.match(t, /## Fit checks/); assert.match(t, /## Leave alone \(from the cards\)/); assert.match(t, /save files/);
  assert.equal(BasketInput.safeParse({ cards: Array.from({ length: 13 }, (_, i) => "ai.c" + i) }).success, false);
  assert.equal(BasketInput.safeParse({ cards: ["ai.x"], intent: "<script>x</script>" }).success, false);
});

test("zip: stored archive round-trips with valid CRCs, and unsafe paths are refused", () => {
  assert.equal(crc32(new TextEncoder().encode("123456789")), 0xcbf43926);
  const z = zip([{ path: "a.txt", content: "hello" }, { path: "dir/b.md", content: "# hi\n" }]);
  assert.deepEqual(unzipStored(z), [{ path: "a.txt", content: "hello" }, { path: "dir/b.md", content: "# hi\n" }]);
  for (const p of ["../x", "/abs", "a/../../b", "a\\b", ""]) assert.equal(safeZipPath(p), false, p);
  assert.throws(() => zip([{ path: "../evil", content: "" }]));
});

test("download: permissive code is copied with its licence; copyleft, unclear, mismatched and over-limit code is linked", async () => {
  const text = "line one\nline two\nline three";
  const mit = card("ai.mit-thing", { references: [ref("o/mit", "MIT", text)] });
  const gpl = card("ai.gpl-thing", { references: [ref("o/gpl", "GPL-3.0", text)] });
  const none = card("ai.none-thing", { references: [ref("o/none", "NOASSERTION", text)] });
  const bad = card("ai.bad-thing", { references: [{ ...ref("o/bad", "MIT", text), sha256: "0".repeat(64) }] });
  const fake = card("ai.fake-thing", { references: [ref("o/fake", "MIT", text)] });
  const files: Record<string, string> = { "o/mit/LICENSE": "Permission is hereby granted, free of charge", "o/mit/src/x.c": text, "o/bad/LICENSE": "Permission is hereby granted", "o/bad/src/x.c": text, "o/fake/LICENSE": "All rights reserved.", "o/fake/src/x.c": text };
  const fetched: string[] = [];
  const fetchText = async (u: string) => { const m = u.match(/raw\.githubusercontent\.com\/([^/]+\/[^/]+)\/[0-9a-f]{40}\/(.+)$/)!; fetched.push(u); return files[m[1] + "/" + decodeURIComponent(m[2])] ?? null; };
  const cards = [mit, gpl, none, bad, fake]; const k = composeBasket(BasketInput.parse({ cards: cards.map((c) => c.id) }), { cards });
  const r = await basketZip(k, cards, { snippets: true, fetchText, sha256: async (s) => sha(s) });
  const st = Object.fromEntries(r.refs.map((x) => [x.card, x]));
  assert.ok(st["ai.mit-thing"].included); assert.match(st["ai.gpl-thing"].reason, /copyleft/); assert.match(st["ai.none-thing"].reason, /no clear licence/);
  assert.match(st["ai.bad-thing"].reason, /sha256/); assert.match(st["ai.fake-thing"].reason, /does not read as/);
  assert.ok(!fetched.some((u) => u.includes("o/gpl") || u.includes("o/none")), "copyleft and unclear code is never fetched");
  const entries = unzipStored(r.bytes); const names = entries.map((e) => e.path);
  for (const n of ["README.md", "BRIEF.md", "basket.json", "ATTRIBUTION.md"]) assert.ok(names.includes(n), n);
  const snip = entries.find((e) => e.path.startsWith("snippets/ai.mit-thing/"))!; assert.equal(snip.content, "line one\nline two\n");
  assert.ok(names.some((n) => n.startsWith("licences/o__mit-")));
  assert.equal(names.filter((n) => n.startsWith("snippets/")).length, 1);
  const lim = await basketZip(k, cards, { snippets: true, fetchText, sha256: async (s) => sha(s), maxFetches: 1 });
  assert.ok(lim.refs.some((x) => /fetch limit/.test(x.reason))); assert.ok(lim.fetches <= 1);
  const links = await basketZip(k, cards, { snippets: false, fetchText, sha256: async (s) => sha(s) });
  assert.equal(links.fetches, 0); assert.ok(links.refs.every((x) => !x.included));
});

const goodRecord = () => ({ id: "dda-in-a-platformer", card: "voxels.dda-grid-traversal", card_hash: "abcdef123456", date: "2026-12-15", agent: { kind: "coding-agent", name: "Example agent" }, given: ["The card URL", "The game's repository"], hints: "none", game: { name: "A small game", engine: "three.js", description: "A browser platformer the agent had not seen.", unfamiliar: true }, attempts: [{ n: 1, result: "failed", what_happened: "Rays missed cells on negative coordinates.", fix: "Used floor instead of truncation." }, { n: 2, result: "passed", what_happened: "All picking tests passed." }], outcome: "worked", checks_run: ["picking tests"], evidence: ["https://example.com/log"] });
test("cold tests: a full record validates; failed attempts must carry their fix; outcome must match the last attempt; hints must be none", () => {
  const ids = new Set(["voxels.dda-grid-traversal"]);
  assert.deepEqual(validateColdTest(goodRecord(), ids).errors, []);
  const noFix = goodRecord(); delete (noFix.attempts[0] as any).fix; assert.ok(validateColdTest(noFix, ids).errors.some((e) => /fix/.test(e)));
  const wrong = { ...goodRecord(), outcome: "worked", attempts: [{ n: 1, result: "failed", what_happened: "It never worked at all." }] }; assert.ok(validateColdTest(wrong, ids).errors.length);
  assert.ok(validateColdTest({ ...goodRecord(), hints: "the answer" }, ids).errors.length);
  assert.ok(validateColdTest({ ...goodRecord(), game: { ...goodRecord().game, unfamiliar: false } }, ids).errors.length);
  assert.ok(validateColdTest({ ...goodRecord(), evidence: ["http://insecure.example"] }, ids).errors.length);
  assert.ok(validateColdTest({ ...goodRecord(), card: "ai.unknown" }, ids).errors.length);
  const s = summariseColdTests("voxels.dda-grid-traversal", [ColdTest.parse(goodRecord())]); assert.equal(s.count, 1); assert.equal(s.failed_attempts, 1); assert.equal(s.worked, 1);
});
test("cold tests: the registry ships no records it did not run (the folder holds only its README)", () => {
  assert.deepEqual(all.coldTests, []);
  const empty = summariseColdTests("voxels.dda-grid-traversal", all.coldTests); assert.equal(empty.count, 0); assert.match(empty.how_to_submit, /no other hints/);
});

test("leave-alone rules: schema limits, and the real cards carry them", () => {
  const base = all.cards.find((c) => c.id === "voxels.dda-grid-traversal")!; const { body, sections, file, contentHash, diagramSvg, ...fm } = base as any;
  assert.equal(CardFrontMatter.safeParse({ ...fm, leave_alone: ["short"] }).success, false);
  assert.equal(CardFrontMatter.safeParse({ ...fm, leave_alone: Array(7).fill("A rule that is long enough to pass.") }).success, false);
  assert.equal(CardFrontMatter.safeParse({ ...fm, leave_alone: ["Two\nlines are not allowed here."] }).success, false);
  assert.equal(all.errors.length, 0);
  const withRules = all.cards.filter((c) => c.leave_alone?.length);
  assert.ok(withRules.length >= 130, "cards with leave-alone rules: " + withRules.length);
  for (const p of all.packs) for (const id of p.cards) assert.ok(all.cards.find((c) => c.id === id)!.leave_alone?.length, "pack card without rules: " + id);
});

test("setup prompts: every pack gets one with each card in order, the MCP address, leave-alone lines and ground rules", () => {
  for (const p of all.packs) {
    const s = packSetupPrompt(p, all.cards as any, "https://registry.example", "Godot 4");
    assert.match(s.text, /^# Set up: /); assert.match(s.text, /https:\/\/registry\.example\/mcp/); assert.match(s.text, /Godot 4/);
    let at = -1; for (const id of p.cards) { const i = s.text.indexOf("(" + id + ")"); assert.ok(i > at, p.id + " order " + id); at = i; }
    assert.match(s.text, /Leave alone: /); assert.match(s.text, /## Ground rules/); assert.ok(s.text.length < 20000, p.id + " is too long");
    for (const step of p.order_of_work) assert.ok(s.text.includes(step));
  }
});
