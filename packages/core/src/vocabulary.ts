// Visual and gameplay vocabulary, and plain-language matching.
// A concept links what a person says ("my rocks look like shiny plastic") to what an agent can change (controls with
// units) and what both should look for (failure signs, one check that separates competing explanations).
// Concepts are curated and versioned in content/vocabulary/. Matching is deterministic: no model, no network.
import { z } from "zod";

export const VOCABULARY_VERSION = 1;
const cardId = z.string().regex(/^[a-z]+\.[a-z0-9]+(?:-[a-z0-9]+)*$/);
const line = z.string().min(3).max(400);

export const Control = z.object({
  name: z.string().min(2).max(60),
  unit: z.string().min(1).max(40),
  range: z.string().min(1).max(80).optional(),
  effect: line,
}).strict();

export const Concept = z.object({
  id: z.string().regex(/^[a-z]+\.[a-z0-9]+(?:-[a-z0-9]+)*$/, "concept id must look like kind.slug-words"),
  label: z.string().min(3).max(60),
  kind: z.enum(["look", "motion", "feel", "behaviour", "performance", "sound"]),
  meaning: z.string().min(20).max(500),
  /** example sentences people actually type; used for matching and shown as examples */
  phrases: z.array(z.string().min(3).max(120)).min(3),
  /** single words that point at this concept; strong ones count double */
  terms: z.object({ strong: z.array(z.string().regex(/^[a-z0-9]+$/)).min(1), weak: z.array(z.string().regex(/^[a-z0-9]+$/)).default([]) }).strict(),
  /** sentences that share words with this concept but mean something else */
  not: z.array(z.string().min(3).max(120)).default([]),
  opposites: z.array(z.string().min(2).max(80)).min(1),
  controls: z.array(Control).min(1),
  constraints: z.array(line).default([]),
  examples: z.array(line).min(1),
  failure_signs: z.array(line).min(1),
  cards: z.array(cardId).default([]),
  competing: line,
  check: line,
  /** set when no card covers the concept well yet */
  gap: line.optional(),
}).strict();
export type Concept = z.infer<typeof Concept>;

export const VocabularyFile = z.object({ version: z.literal(VOCABULARY_VERSION), concepts: z.array(Concept).min(1) }).strict();

/** Checks a parsed vocabulary file against the schema and the set of real card ids. */
export function validateVocabulary(data: unknown, cardIds: Set<string>, file = "content/vocabulary/concepts.yaml") {
  const errors: { file: string; code: string; field?: string; message: string }[] = [];
  const r = VocabularyFile.safeParse(data);
  if (!r.success) { for (const i of r.error.issues) errors.push({ file, code: "E_SCHEMA", field: i.path.join("."), message: i.message }); return { concepts: [] as Concept[], errors }; }
  const seen = new Set<string>();
  for (const c of r.data.concepts) {
    if (seen.has(c.id)) errors.push({ file, code: "E_DUPLICATE_ID", field: c.id, message: "duplicate concept " + c.id }); seen.add(c.id);
    for (const id of c.cards) if (!cardIds.has(id)) errors.push({ file, code: "E_CONCEPT_CARD", field: c.id, message: "unknown card " + id });
    if (!c.cards.length && !c.gap) errors.push({ file, code: "E_CONCEPT_EMPTY", field: c.id, message: "a concept with no cards must say what is missing in gap" });
  }
  return { concepts: r.data.concepts, errors };
}

// ---------- matching ----------
const STOP = new Set("a an and are as at be been but by can could do does doing for from get gets getting go goes had has have how i if in into is it its just like look looks looking make makes making me more most much my no not of off on or our out over really should so some still than that the their them then there these they thing things this those through to too up us very want was way we were what when where which while who why will with without would you your feel feels feeling game player players seem seems kind sort bit lot lots".split(" "));
/** Lower-cases, splits into words, drops filler words and trims common endings so "carving" matches "carve". */
export function stem(w: string) {
  if (w.length > 5 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  for (const suf of ["ing", "ed", "es", "s"]) if (w.length > suf.length + 3 && w.endsWith(suf)) { w = w.slice(0, -suf.length); if (suf === "ing" || suf === "ed") w = w.replace(/([^aeiouls])\1$/, "$1"); break; }
  return w.length > 4 && w.endsWith("e") ? w.slice(0, -1) : w;
}
export function words(text: string) { return ((text ?? "").toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => !STOP.has(w)).map(stem); }

export interface ConceptMatch { concept: Concept; score: number; matched: string[]; phrase: string | null; }
export interface Interpretation { query: string; words: string[]; abstained: boolean; reason: string | null; ambiguous: boolean; matches: ConceptMatch[]; }

const MIN_SCORE = 3; const AMBIGUOUS_RATIO = 0.75; const MAX_QUERY = 300;
const termIndex = new WeakMap<Concept, { strong: Set<string>; weak: Set<string>; phrases: string[][]; not: string[][] }>();
function indexOf(c: Concept) {
  let ix = termIndex.get(c);
  if (!ix) { ix = { strong: new Set(c.terms.strong.map(stem)), weak: new Set([...c.terms.weak, ...c.phrases.flatMap(words)].map(stem)), phrases: c.phrases.map(words), not: c.not.map(words) }; termIndex.set(c, ix); }
  return ix;
}
const overlap = (a: string[], b: string[]) => { const B = new Set(b); return a.filter((x) => B.has(x)).length; };

/** Scores every concept against a plain-language query. Abstains when nothing scores well enough. */
export function interpret(query: string, concepts: Concept[]): Interpretation {
  const q = String(query ?? "").slice(0, MAX_QUERY).trim();
  const ws = [...new Set(words(q))];
  if (!ws.length) return { query: q, words: ws, abstained: true, reason: "The request has no words to match.", ambiguous: false, matches: [] };
  const scored: ConceptMatch[] = [];
  for (const c of concepts) {
    const ix = indexOf(c); const matched: string[] = []; let s = 0;
    for (const w of ws) { if (ix.strong.has(w)) { s += 2; matched.push(w); } else if (ix.weak.has(w)) { s += 1; matched.push(w); } }
    if (!matched.length) continue;
    // A close match to an example sentence adds confidence; a close match to a "not this" sentence removes it.
    let best = 0, bestPhrase: string | null = null;
    ix.phrases.forEach((p, i) => { const o = overlap(ws, p) / Math.max(p.length, 1); if (o > best) { best = o; bestPhrase = c.phrases[i]; } });
    if (best >= 0.5) s += 1; if (best >= 0.99) s += 1;
    const worst = Math.max(0, ...ix.not.map((p) => overlap(ws, p) / Math.max(p.length, 1)));
    if (worst >= 0.75) s -= 3;
    const coverage = matched.length / ws.length; s = Math.round(s * (0.6 + 0.4 * coverage) * 100) / 100;
    if (s > 0) scored.push({ concept: c, score: s, matched, phrase: best >= 0.5 ? bestPhrase : null });
  }
  scored.sort((a, b) => b.score - a.score || a.concept.id.localeCompare(b.concept.id));
  const good = scored.filter((m) => m.score >= MIN_SCORE);
  if (!good.length) return { query: q, words: ws, abstained: true, reason: scored.length ? "Some words overlap with known concepts, but not enough to be confident. Try describing what you see or what the player does." : "No concept in the vocabulary matches these words.", ambiguous: false, matches: [] };
  const top = good[0].score; const kept = good.filter((m) => m.score >= top * AMBIGUOUS_RATIO).slice(0, 3);
  return { query: q, words: ws, abstained: false, reason: null, ambiguous: kept.length > 1, matches: kept };
}

/** Card ids suggested by an interpretation, best first, without duplicates. */
export function suggestedCards(r: Interpretation, limit = 6) {
  // Round-robin across readings so an ambiguous request shows the lead card of each reading first.
  const out: string[] = []; const lists = r.matches.map((m) => m.concept.cards);
  for (let i = 0; out.length < limit && lists.some((l) => i < l.length); i++) for (const l of lists) if (i < l.length && !out.includes(l[i])) out.push(l[i]);
  return out.slice(0, limit);
}

/** The public JSON view of a concept (no matching internals). */
export const conceptView = (c: Concept) => ({ id: c.id, label: c.label, kind: c.kind, meaning: c.meaning, phrases: c.phrases, opposites: c.opposites, controls: c.controls, constraints: c.constraints, examples: c.examples, failure_signs: c.failure_signs, cards: c.cards, competing: c.competing, check: c.check, gap: c.gap ?? null, links: { json: "/v1/vocabulary/" + c.id, page: "/vocabulary#" + c.id } });
