// Plain-language search, vocabulary, briefs, agent-runnable tests and the starter kit, for the HTTP API, MCP and CLI.
// The shared logic lives in packages/core; this file only resolves card data from D1 and shapes responses.
import { ApiError, getCard, type Env } from "./index.ts";
import { BriefInput, composeBrief, briefText, briefInputFromQuery, withBoard, withLook, withSlice, LookChoice } from "../../../packages/core/src/brief.ts";
import { HandoffInput, composeHandoff, handoffText } from "../../../packages/core/src/handoff.ts";
import { sliceList, sliceView, getSliceDef, SLICE_FORMAT } from "../../../packages/core/src/slice.ts";
import { LOOKS_FORMAT, compareLooks, lookText, lookList } from "../../../packages/core/src/looks.ts";

import { CONCEPTS } from "./generated/ai.ts";
import { TESTS } from "./generated/tests.ts";
import { BUILD } from "./generated/buildinfo.ts";
import { TESTS_FORMAT, CLAIM_LABEL, type TestSpec, type TestRun } from "../../../packages/core/src/cardtests.ts";
import { interpret, suggestedCards, conceptView, VOCABULARY_VERSION, type Concept } from "../../../packages/core/src/vocabulary.ts";

const concepts = CONCEPTS as unknown as Concept[];

async function cardRows(env: Env, ids: string[]) {
  if (!ids.length) return new Map<string, any>();
  const rows = (await env.DB.prepare("SELECT id, title, summary, domain, status, visual FROM cards WHERE id IN (" + ids.map(() => "?").join(",") + ")").bind(...ids).all<any>()).results;
  return new Map(rows.map((r: any) => [r.id, { id: r.id, title: r.title, summary: r.summary, domain: r.domain, status: r.status, thumb: r.visual && r.visual !== "null" ? JSON.parse(r.visual).thumb.url : null, links: { page: "/cards/" + r.id, json: "/cards/" + r.id + ".json", markdown: "/cards/" + r.id + ".md" } }]));
}

/** Reads a plain-language request ("my rocks look like shiny plastic") as vocabulary concepts and suggests cards. */
export async function interpretRequest(env: Env, q: string | undefined) {
  if (!q || !q.trim()) throw new ApiError(400, "E_QUERY_REQUIRED", "q is required: describe what you see or what you want the player to feel");
  const r = interpret(q, concepts);
  const ids = [...new Set(r.matches.flatMap((m) => m.concept.cards))];
  const byId = await cardRows(env, ids);
  return {
    query: r.query, abstained: r.abstained, reason: r.reason, ambiguous: r.ambiguous,
    readings: r.matches.map((m) => ({
      concept: { id: m.concept.id, label: m.concept.label, kind: m.concept.kind, meaning: m.concept.meaning },
      score: m.score, matched_words: m.matched, matched_example: m.phrase,
      why: "Matched " + m.matched.map((w) => '"' + w + '"').join(", ") + (m.phrase ? ', close to the example "' + m.phrase + '"' : "") + ".",
      cards: m.concept.cards.map((id) => byId.get(id)).filter(Boolean),
      competing: m.concept.competing, check: m.concept.check, gap: m.concept.gap ?? null,
      links: { concept: "/v1/vocabulary/" + m.concept.id },
    })),
    suggested_cards: suggestedCards(r),
    fallback: r.abstained ? { keyword_search: "/v1/cards?q=" + encodeURIComponent(r.query) } : null,
    method: "Deterministic match against the curated vocabulary (version " + VOCABULARY_VERSION + "). No model is involved. Readings below the confidence threshold are not shown.",
    untrusted_content: true,
  };
}

/** A compact reading attached to keyword search results; null when the vocabulary has nothing confident to say. */
export function searchInterpretation(q: string | undefined) {
  if (!q || !q.trim()) return null;
  const r = interpret(q, concepts);
  if (r.abstained) return null;
  return { ambiguous: r.ambiguous, concepts: r.matches.map((m) => ({ id: m.concept.id, label: m.concept.label })), suggested_cards: suggestedCards(r), details: "/v1/interpret?q=" + encodeURIComponent(r.query) };
}

export function listVocabulary(kind?: string) {
  const items = concepts.filter((c) => !kind || c.kind === kind).map(conceptView);
  return { version: VOCABULARY_VERSION, count: items.length, kinds: [...new Set(concepts.map((c) => c.kind))], items };
}
export function getConcept(id: string) {
  const c = concepts.find((x) => x.id === id);
  if (!c) throw new ApiError(404, "E_CONCEPT_NOT_FOUND", "no concept with id " + id, { see: "/v1/vocabulary" });
  return { version: VOCABULARY_VERSION, ...conceptView(c) };
}

// ---------- use this in my game ----------
export async function composeBriefRequest(env: Env, raw: unknown) {
  const r = BriefInput.safeParse(raw);
  if (!r.success) throw new ApiError(400, "E_BAD_BRIEF", "the brief request is not valid", { issues: r.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })) });
  const input = r.data; const merged = withBoard(withLook(withSlice(input)));
  if (!merged.cards.length && !input.pack && !merged.concepts.length && !input.demo_state) throw new ApiError(400, "E_EMPTY_SELECTION", "choose at least one card, pack, concept, demo state, board item, look or slice");
  const unknownConcepts = merged.concepts.filter((id) => !concepts.some((c) => c.id === id));
  let pack: any = null;
  if (input.pack) { const row = await env.DB.prepare("SELECT json FROM packs WHERE id = ?").bind(input.pack).first<{ json: string }>(); if (!row) throw new ApiError(404, "E_PACK_NOT_FOUND", "no pack with id " + input.pack); pack = JSON.parse(row.json); }
  const ids = [...new Set([...(pack?.cards ?? []), ...merged.cards, ...(input.demo_state?.card ? [input.demo_state.card] : [])])];
  const cards: any[] = []; const missing: string[] = [];
  for (const id of ids) { try { cards.push((await getCard(env, id)).card); } catch { missing.push(id); } }
  if (missing.length || unknownConcepts.length) throw new ApiError(404, "E_UNKNOWN_SELECTION", "some ids do not exist", { unknown_cards: missing, unknown_concepts: unknownConcepts });
  if (input.demo_state?.card && !input.cards.includes(input.demo_state.card)) input.cards.push(input.demo_state.card);
  const brief = composeBrief(input, { cards, pack, concepts, base: env.PUBLIC_BASE, tests: Object.fromEntries(tests.map((t) => [t.spec.card, t.spec.cases.length])) });
  return { brief, text: briefText(brief), untrusted_content: true };
}
// ---------- hand off between agents ----------
export async function composeHandoffRequest(env: Env, raw: unknown) {
  const r = HandoffInput.safeParse(raw);
  if (!r.success) throw new ApiError(400, "E_BAD_HANDOFF", "the handoff is not valid", { issues: r.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })) });
  const input = r.data;
  const brief = input.brief ? (await composeBriefRequest(env, { ...input.brief, ...(input.brief.project || !input.project ? {} : { project: input.project }) })).brief : null;
  const handoff = composeHandoff(input, brief);
  return { handoff, text: handoffText(handoff), untrusted_content: !!brief };
}
export const briefFromQuery = (env: Env, q: Record<string, string | undefined>) => composeBriefRequest(env, briefInputFromQuery(q));

// Agent-runnable tests. Results come from the build that produced this Worker, which runs every case with the
// registry's reference code and refuses to ship if a case fails or a deliberately broken case passes.
const tests = TESTS as unknown as { spec: TestSpec; run: TestRun }[];
const ran = () => ({ by: "the registry build, with its own reference code", commit: BUILD.commit, at: BUILD.built });
const HOW_TO_USE = "Turn each case into a test in your own project: feed input to your implementation and compare every field in expect, within tolerance (exact when there is none; floats within 1e-9). Claims marked needs-human-eye cannot be checked by code, so follow how_to_look and say you did. Cases marked not-run have no reference code yet, so treat their numbers as targets to confirm. Add the broken case too: it must fail, and if it passes your comparison is not checking anything.";
export function listTests() {
  return { format: TESTS_FORMAT, ran: ran(), count: tests.length, items: tests.map(({ spec, run }) => ({ card: spec.card, summary: spec.summary, status: run.status, counts: run.counts, url: "/v1/cards/" + spec.card + "/tests" })) };
}
export function getCardTests(id: string) {
  const t = tests.find((x) => x.spec.card === id);
  if (!t) throw new ApiError(404, "E_NO_TESTS", "no agent-runnable tests for " + id + " yet; the card's Test vectors section may still have numbers to check", { see: "/v1/tests" });
  const { spec, run } = t; const res = new Map(run.cases.map((c) => [c.id, c]));
  return {
    format: TESTS_FORMAT, card: spec.card, summary: spec.summary, source: spec.source, status: run.status, ran: ran(), how_to_use: HOW_TO_USE,
    claims: run.claims.map((c) => ({ ...c, label: CLAIM_LABEL[c.status], cases: spec.claims.find((x) => x.id === c.id)?.cases ?? [] })),
    cases: spec.cases.map((c) => ({ id: c.id, about: c.about, input: c.input, expect: c.expect, tolerance: c.tolerance ?? null, status: res.get(c.id)!.status, reference_runner: res.get(c.id)!.runner })),
    broken: { about: spec.broken.about, input: spec.broken.input, expect: spec.broken.expect, tolerance: spec.broken.tolerance ?? null, failed_as_expected: run.broken.failed_as_expected, why_it_fails: run.broken.problems },
    counts: run.counts,
  };
}
export const testCountFor = (id: string) => { const t = tests.find((x) => x.spec.card === id); return t ? t.spec.cases.length : 0; };

// ---------- compare looks ----------
export const listLooks = () => ({ format: LOOKS_FORMAT, items: lookList() });
export function getLook(id: string) {
  const l = lookList().find((x) => x.id === id); if (!l) throw new ApiError(404, "E_LOOK_NOT_FOUND", "no look with id " + String(id).slice(0, 60), { known: lookList().map((x) => x.id) });
  return l;
}
/** Checks a comparison against the catalogue and returns what differs, what every candidate shares and what was held fixed. Writes nothing. */
export function compareLooksRequest(raw: unknown) {
  const r = LookChoice.safeParse(raw);
  if (!r.success) throw new ApiError(400, "E_BAD_LOOKS", "the comparison is not valid", { issues: r.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })) });
  const comparison = compareLooks(r.data);
  return { comparison, text: lookText(comparison), brief_input: { look: r.data } };
}

// ---------- playable slice ----------
export const listSlices = () => ({ format: SLICE_FORMAT, items: sliceList() });
/** One slice with its pieces in build order, what covers each, and the gaps. */
export function getSlice(id: string) {
  const d = getSliceDef(id); if (!d) throw new ApiError(404, "E_SLICE_NOT_FOUND", "no slice with id " + String(id).slice(0, 60), { known: sliceList().map((s) => s.id) });
  return sliceView(d);
}
