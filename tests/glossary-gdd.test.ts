// Expanded vocabulary, industry pipeline and the game design document generator.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateAll } from "../packages/checker/src/check.ts";
import { validateGlossary, validatePipeline, GLOSSARY_CATEGORIES } from "../packages/core/src/glossary.ts";
import { GDD_SECTIONS, PHASES, PIPELINE, emptyDraft, toMarkdown, suggest, completion, defaultMilestones, sectionsForPhase, fileName } from "../packages/core/src/gdd.ts";

const all = await validateAll();
const glossary = JSON.parse(readFileSync("content/vocabulary/glossary.json", "utf8"));
const pipeline = JSON.parse(readFileSync("content/pipeline/pipeline.json", "utf8"));
const cardIds = new Set(all.cards.map((c) => c.id));
const conceptIds = new Set(all.concepts.map((c) => c.id));
const termIds = new Set<string>(glossary.terms.map((t: any) => t.id));

test("glossary: several hundred terms, unique ids and names, every category covered", () => {
  assert.ok(glossary.terms.length >= 500, "terms: " + glossary.terms.length);
  assert.equal(new Set(glossary.terms.map((t: any) => t.id)).size, glossary.terms.length);
  const names = glossary.terms.map((t: any) => t.term.toLowerCase());
  assert.equal(new Set(names).size, names.length);
  for (const [id] of GLOSSARY_CATEGORIES) assert.ok(glossary.terms.filter((t: any) => t.category === id).length >= 10, id);
});
test("glossary: related terms, cards and merged concepts are valid, and validation reports problems", () => {
  const r = validateGlossary(glossary, cardIds, conceptIds);
  assert.deepEqual(r.errors, []);
  for (const t of glossary.terms) { for (const x of t.related) assert.ok(termIds.has(x), t.id + " -> " + x); }
  const bad = structuredClone(glossary); bad.terms[1].related = ["no-such-term"]; bad.terms[2].cards = ["nope.card"]; bad.terms.push({ ...bad.terms[3] });
  const codes = new Set(validateGlossary(bad, cardIds, conceptIds).errors.map((e) => e.code));
  for (const c of ["E_RELATED", "E_CARD", "E_DUPLICATE_ID"]) assert.ok(codes.has(c), c);
});
test("glossary: related links are symmetric so navigation works both ways", () => {
  const by = new Map<string, any>(glossary.terms.map((t: any) => [t.id, t]));
  for (const t of glossary.terms) for (const r of t.related) assert.ok(by.get(r).related.includes(t.id), r + " should link back to " + t.id);
});
test("pipeline: ten phases in industry order, all tracks present, links valid", () => {
  assert.deepEqual(pipeline.phases.map((p: any) => p.id), ["concept", "pre-production", "prototype", "vertical-slice", "production", "alpha", "beta", "release-candidate", "launch", "live-ops"]);
  for (const id of ["art", "code", "design", "audio", "qa", "vcs"]) assert.ok(pipeline.tracks.some((t: any) => t.id === id), id);
  for (const p of pipeline.phases) { assert.ok(p.outputs.length >= 3 && p.exit.length >= 3 && p.roles.length >= 2, p.id); }
  assert.deepEqual(validatePipeline(pipeline, termIds, cardIds, new Set(GDD_SECTIONS.map((s) => s.id))).errors, []);
});
test("GDD: sections cover the requested topics and every section maps to real pipeline phases", () => {
  const ids = GDD_SECTIONS.map((s) => s.id);
  for (const id of ["pitch", "genre", "pillars", "core-loop", "mechanics", "controls", "progression", "economy", "levels", "narrative", "art", "audio", "tech", "platforms", "monetisation", "scope", "risks"]) assert.ok(ids.includes(id), id);
  const phaseIds = new Set(PHASES.map((p) => p.id));
  for (const s of GDD_SECTIONS) { assert.ok(s.phases.length >= 1, s.id); for (const p of s.phases) assert.ok(phaseIds.has(p), s.id + " -> " + p); }
  for (const p of PHASES) assert.ok(sectionsForPhase(p.id).length >= 1, p.id);
});
test("GDD: Markdown has every section heading, the pitch and a milestone table mapped to pipeline phases", () => {
  const d = emptyDraft();
  d.answers = { title: "Lantern Vale", pitch: "A puzzle platformer about light.", genre: "Platformer", pillars: "Readable jumps\nLight changes the world", loop: "Explore\nSolve\nExit" };
  const md = toMarkdown(d);
  assert.match(md, /^# Lantern Vale: game design document\n/);
  assert.match(md, /^> A puzzle platformer about light\./m);
  GDD_SECTIONS.forEach((s, i) => assert.ok(md.includes("## " + (i + 1) + ". " + s.title), s.title));
  assert.match(md, /### Milestones by pipeline phase/);
  for (const p of PHASES) assert.ok(md.includes("| " + p.name + " |"), p.name);
  assert.ok(md.includes(PHASES[3].outputs[0]));
  assert.ok(md.includes(PHASES[3].exit[0]));
  assert.match(md, /1\. Explore\n2\. Solve\n3\. Exit/);
  assert.match(md, /- Readable jumps/);
  assert.equal(fileName(d), "lantern-vale-gdd.md");
});
test("GDD: edited milestones replace the defaults, and an empty draft still produces a full document", () => {
  const d = emptyDraft();
  d.milestones[0].timing = "Week 1"; d.milestones[0].deliverables = "My pitch";
  const md = toMarkdown(d);
  assert.ok(md.includes("| Concept | Week 1 | My pitch |"));
  assert.match(md, /^# Untitled game: game design document/);
  assert.equal(defaultMilestones().length, PHASES.length);
  assert.equal(completion(d).filled, 0);
});
test("GDD: suggestions follow genre, mechanics and platform, and unknown ids are dropped", () => {
  const d = emptyDraft(); d.answers = { genre: "Roguelike", mechanics: "procedural voxel caves with crafting", platforms: ["Console"] };
  const s = suggest(d, { terms: termIds, cards: cardIds });
  assert.ok(s.terms.includes("roguelike") && s.terms.includes("voxel") && s.terms.includes("crafting") && s.terms.includes("certification"), s.terms.join(","));
  assert.ok(s.cards.length >= 3);
  for (const c of s.cards) assert.ok(cardIds.has(c), c);
  for (const t of s.terms) assert.ok(termIds.has(t), t);
  const md = toMarkdown({ ...d }, undefined, { terms: termIds, cards: cardIds });
  assert.match(md, /## 18\. Suggested vocabulary and registry cards/);
  assert.equal(PIPELINE.variants.length, 2);
});
