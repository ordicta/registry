// Plain-language search, vocabulary, briefs, agent-runnable tests and the starter kit, for the HTTP API, MCP and CLI.
// The shared logic lives in packages/core; this file only resolves card data from D1 and shapes responses.
import { ApiError, getCard, type Env } from "./index.ts";
import { BriefInput, composeBrief, briefText, briefInputFromQuery } from "../../../packages/core/src/brief.ts";

import { CONCEPTS } from "./generated/ai.ts";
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
  const input = r.data;
  if (!input.cards.length && !input.pack && !input.concepts.length && !input.demo_state) throw new ApiError(400, "E_EMPTY_SELECTION", "choose at least one card, pack, concept or demo state");
  const unknownConcepts = input.concepts.filter((id) => !concepts.some((c) => c.id === id));
  let pack: any = null;
  if (input.pack) { const row = await env.DB.prepare("SELECT json FROM packs WHERE id = ?").bind(input.pack).first<{ json: string }>(); if (!row) throw new ApiError(404, "E_PACK_NOT_FOUND", "no pack with id " + input.pack); pack = JSON.parse(row.json); }
  const ids = [...new Set([...(pack?.cards ?? []), ...input.cards, ...(input.demo_state?.card ? [input.demo_state.card] : [])])];
  const cards: any[] = []; const missing: string[] = [];
  for (const id of ids) { try { cards.push((await getCard(env, id)).card); } catch { missing.push(id); } }
  if (missing.length || unknownConcepts.length) throw new ApiError(404, "E_UNKNOWN_SELECTION", "some ids do not exist", { unknown_cards: missing, unknown_concepts: unknownConcepts });
  if (input.demo_state?.card && !input.cards.includes(input.demo_state.card)) input.cards.push(input.demo_state.card);
  const brief = composeBrief(input, { cards, pack, concepts, base: env.PUBLIC_BASE });
  return { brief, text: briefText(brief), untrusted_content: true };
}
export const briefFromQuery = (env: Env, q: Record<string, string | undefined>) => composeBriefRequest(env, briefInputFromQuery(q));
