// Finding gaps in the library: searches that found nothing, failed builds and stale flags become candidate topics
// for the research run. Only a normalised form of a search is ever stored: lower-case words, no numbers longer than
// four digits, nothing that looks like an address, a link or contact details. A topic is a suggestion, never a card:
// any card written from it starts as a draft and needs a person's review before it is marked reviewed.
import { z } from "zod";

export const GAPS_FORMAT = "subsystem-registry.gaps.v1";
export const GAP_SOURCES = ["search", "interpret", "volunteered"] as const;
export const GAP_STATES = ["open", "queued", "covered", "rejected"] as const;
export const GAP_STATE_LABEL: Record<(typeof GAP_STATES)[number], string> = { open: "Waiting for review", queued: "Queued for research", covered: "Now covered by a card", rejected: "Not a fit for the registry" };
/** Words that carry no topic. Kept in step with the API's search stopwords, plus a few filler words people type. */
const STOP = new Set(["a", "an", "and", "are", "as", "at", "be", "by", "can", "do", "does", "for", "from", "how", "i", "in", "is", "it", "me", "my", "of", "on", "or", "should", "that", "the", "this", "to", "we", "what", "when", "which", "with", "you", "your", "our", "get", "make", "way", "want", "need", "like", "some", "into", "about", "just", "really", "very", "so", "too", "not", "no", "but", "if", "then", "there", "its", "game", "games"]);
const LOOKS_PERSONAL = /@|https?:|www\.|\.(com|net|org|io|dev|co)\b|\d{5,}|\+\d|\b(password|passwd|token|secret|apikey|api_key)\b/i;
const stem = (w: string) => (w.length > 4 && w.endsWith("ies") ? w.slice(0, -3) + "y" : w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);

export interface NormalisedGap { key: string; text: string; terms: string[]; }
/** Returns null when the text is too short, too long, has no topic words, or looks like it holds personal details. */
export function normaliseGap(raw: unknown): NormalisedGap | null {
  if (typeof raw !== "string") return null;
  const s = raw.normalize("NFKC").trim();
  if (s.length < 3 || s.length > 160 || LOOKS_PERSONAL.test(s)) return null;
  const words = (s.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => w.length >= 2 && w.length <= 24 && !STOP.has(w) && !/^\d+$/.test(w));
  const seen = new Set<string>(); const terms: string[] = [];
  for (const w of words) { const k = stem(w); if (!seen.has(k)) { seen.add(k); terms.push(w); } if (terms.length === 8) break; }
  if (!terms.length || (terms.length === 1 && terms[0].length < 4)) return null;
  return { key: [...seen].sort().join(" "), text: terms.join(" "), terms };
}

export const VolunteeredGap = z.object({
  query: z.string().min(3).max(160),
  /** what the person was trying to build, in their own words; stored only after the same checks as the query */
  wanted: z.string().max(300).optional(),
}).strict();

export interface GapRow { key: string; text: string; source: string; hits: number; volunteered: number; state: string; first_seen: string; last_seen: string; wanted?: string | null; note?: string | null; }
export interface Candidate { kind: "missing-card" | "retest"; topic: string; why: string; evidence: { searches?: number; volunteered?: number; failed_reports?: number; stale_flags?: number; last_seen?: string }; card?: string; state: string; key?: string; }

/** Orders candidate topics for the research run: volunteered and repeated searches first, then failed builds and stale flags as retests. */
export function candidates(gaps: GapRow[], failures: { card_id: string; n: number; last: string }[], flags: { card_id: string; n: number; last: string }[]): Candidate[] {
  const out: Candidate[] = [];
  for (const g of gaps.filter((x) => x.state === "open" || x.state === "queued")) out.push({ kind: "missing-card", topic: g.text, key: g.key, state: g.state, why: (g.volunteered ? g.volunteered + " person" + (g.volunteered === 1 ? "" : "s") + " said a card is missing" : "searched " + g.hits + " time" + (g.hits === 1 ? "" : "s") + " with no card found") + (g.wanted ? "; wanted: " + g.wanted : ""), evidence: { searches: g.hits, volunteered: g.volunteered, last_seen: g.last_seen } });
  const byCard = new Map<string, Candidate>();
  for (const f of failures) byCard.set(f.card_id, { kind: "retest", topic: f.card_id, card: f.card_id, state: "open", why: f.n + " failed build report" + (f.n === 1 ? "" : "s"), evidence: { failed_reports: f.n, last_seen: f.last } });
  for (const f of flags) { const c = byCard.get(f.card_id); if (c) { c.why += ", " + f.n + " stale flag" + (f.n === 1 ? "" : "s"); c.evidence.stale_flags = f.n; } else byCard.set(f.card_id, { kind: "retest", topic: f.card_id, card: f.card_id, state: "open", why: f.n + " stale flag" + (f.n === 1 ? "" : "s"), evidence: { stale_flags: f.n, last_seen: f.last } }); }
  out.push(...byCard.values());
  const weight = (c: Candidate) => (c.state === "queued" ? 1000 : 0) + (c.evidence.volunteered ?? 0) * 5 + (c.evidence.searches ?? 0) + (c.evidence.failed_reports ?? 0) * 4 + (c.evidence.stale_flags ?? 0) * 3;
  return out.sort((a, b) => weight(b) - weight(a) || a.topic.localeCompare(b.topic));
}
