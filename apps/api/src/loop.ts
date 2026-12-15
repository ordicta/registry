// Closing the loop: searches that found nothing, volunteered gaps, build outcome reports and rankings from them.
// Writes here are small, validated and rate limited per client. Nothing that identifies a person is stored: no IP
// address, and searches only in a normalised word form (see packages/core/src/gaps.ts).
import { ApiError, requireScope, type Env, type Auth } from "./index.ts";
import { normaliseGap, VolunteeredGap, GAPS_FORMAT, GAP_STATE_LABEL, candidates, type GapRow } from "../../../packages/core/src/gaps.ts";
import { OutcomeReport, OUTCOMES_FORMAT, EVIDENCE_LABEL, summarise, rank, MIN_TO_RANK, type ReportRow } from "../../../packages/core/src/outcomes.ts";

const now = () => new Date().toISOString();
const MAX_GAPS = 5000;
const issues = (e: any) => ({ issues: e.issues.map((i: any) => ({ field: i.path.join("."), message: i.message })) });

/** A tighter limit for anonymous writes, per client IP (the IP is only used as a limiter key and never stored). */
export async function writeLimit(env: Env, ip: string, perMinute = 6, perDay = 60) {
  const stub = env.LIMITER.get(env.LIMITER.idFromName("w:" + ip));
  const r = await stub.fetch("https://limiter/hit", { method: "POST", body: JSON.stringify({ perMinute, perDay }) });
  const lim = (await r.json()) as { ok: boolean; retryAfter: number };
  if (!lim.ok) throw new ApiError(429, "E_RATE_LIMITED", "too many reports from this connection; try again later", { retry_after: lim.retryAfter });
}

// ---------- gaps ----------
/** Records a search that found nothing. Silently ignores text that fails the privacy checks. Returns whether it was kept. */
export async function logGap(env: Env, raw: string, source: "search" | "interpret" | "volunteered", wanted?: string) {
  const g = normaliseGap(raw); if (!g) return null;
  const w = wanted && normaliseGap(wanted) ? wanted.normalize("NFKC").replace(/\s+/g, " ").trim().slice(0, 300) : null;
  const t = now(); const vol = source === "volunteered" ? 1 : 0;
  await env.DB.prepare("INSERT INTO search_gaps (key, text, source, hits, volunteered, state, first_seen, last_seen, wanted) SELECT ?, ?, ?, ?, ?, 'open', ?, ?, ? WHERE (SELECT COUNT(*) FROM search_gaps) < ? OR EXISTS (SELECT 1 FROM search_gaps WHERE key = ?) ON CONFLICT(key) DO UPDATE SET hits = hits + excluded.hits, volunteered = volunteered + excluded.volunteered, last_seen = excluded.last_seen, wanted = COALESCE(search_gaps.wanted, excluded.wanted)")
    .bind(g.key, g.text, source, vol ? 0 : 1, vol, t, t, w, MAX_GAPS, g.key).run();
  return g;
}
export async function volunteerGap(env: Env, ip: string, body: any) {
  const r = VolunteeredGap.safeParse(body); if (!r.success) throw new ApiError(400, "E_BAD_GAP", "send { query, wanted? }: the search that found nothing and, optionally, what you were trying to build", issues(r.error));
  await writeLimit(env, ip);
  const g = await logGap(env, r.data.query, "volunteered", r.data.wanted);
  if (!g) return { ok: false, kept: false, reason: "Not stored: the text was too short, had no topic words, or looked like it held personal details such as an address, a link or a long number." };
  return { ok: true, kept: true, topic: g.text, next: "Topics people say are missing are read by the registry's research run. A card written from one starts as a draft, and a person reviews it before it is marked reviewed." };
}
/** Logs a zero-result search from the website after the person stopped typing. Counted as a search, not as volunteered. */
export async function settledEmptySearch(env: Env, ip: string, q: unknown) {
  if (typeof q !== "string") throw new ApiError(400, "E_BAD_GAP", "query must be a string");
  await writeLimit(env, ip, 10, 200);
  return { ok: true, kept: !!(await logGap(env, q, "search")) };
}
/** Public view: counts, the topics a maintainer queued or that a card now covers, and open topics searched at least 3 times. */
export async function listGaps(env: Env) {
  const counts = (await env.DB.prepare("SELECT state, COUNT(*) AS n, SUM(hits) AS hits, SUM(volunteered) AS vol FROM search_gaps GROUP BY state").all<any>()).results;
  const rows = (await env.DB.prepare("SELECT key, text, state, hits, volunteered, first_seen, last_seen, note FROM search_gaps WHERE state IN ('queued', 'covered') OR (state = 'open' AND hits + volunteered * 3 >= 3) ORDER BY CASE state WHEN 'queued' THEN 0 WHEN 'open' THEN 1 ELSE 2 END, hits + volunteered * 3 DESC, last_seen DESC LIMIT 100").all<GapRow>()).results;
  const fails = (await env.DB.prepare("SELECT card_id, COUNT(*) AS n, MAX(created_at) AS last FROM outcome_reports WHERE result = 'failed' GROUP BY card_id ORDER BY n DESC LIMIT 50").all<any>()).results;
  return {
    format: GAPS_FORMAT,
    counts: Object.fromEntries(["open", "queued", "covered", "rejected"].map((s) => { const c = counts.find((x: any) => x.state === s); return [s, { topics: c?.n ?? 0, searches: c?.hits ?? 0, volunteered: c?.vol ?? 0 }]; })),
    items: rows.map((g) => ({ topic: g.text, state: g.state, label: (GAP_STATE_LABEL as any)[g.state], searches: g.hits, volunteered: g.volunteered, first_seen: g.first_seen.slice(0, 10), last_seen: g.last_seen.slice(0, 10), note: g.note ?? null, search: "/v1/cards?q=" + encodeURIComponent(g.text) })),
    retests: fails.map((f: any) => ({ card: f.card_id, failed_reports: f.n, last: f.last.slice(0, 10), page: "/cards/" + f.card_id })),
    how_it_works: "Searches that find no card are stored as normalised words only. People can also say a card is missing. A maintainer's research run reads the open topics, checks they are not already covered, and writes sourced cards. Each new card starts as a draft and needs a person's review before it is marked reviewed. Failed build reports and stale flags become retests of the card.",
    untrusted_content: true,
  };
}
/** The research run's queue (maintainers only: it is read from D1 directly by scripts/gaps.ts, not served publicly). */
export async function researchQueue(env: Env) {
  const gaps = (await env.DB.prepare("SELECT * FROM search_gaps WHERE state IN ('open', 'queued') ORDER BY last_seen DESC LIMIT 500").all<GapRow>()).results;
  const fails = (await env.DB.prepare("SELECT card_id, COUNT(*) AS n, MAX(created_at) AS last FROM outcome_reports WHERE result = 'failed' GROUP BY card_id").all<any>()).results;
  const flags = (await env.DB.prepare("SELECT card_id, COUNT(*) AS n, MAX(created_at) AS last FROM flags GROUP BY card_id").all<any>()).results;
  return candidates(gaps, fails, flags);
}

// ---------- outcomes ----------
export async function reportOutcomeV2(env: Env, a: Auth | null, ip: string, id: string, body: any) {
  if (a) requireScope(a, "report"); else await writeLimit(env, ip, 4, 30);
  const r = OutcomeReport.safeParse(body ?? {}); if (!r.success) throw new ApiError(400, "E_BAD_OUTCOME", "the outcome report is not valid", issues(r.error));
  const card = await env.DB.prepare("SELECT content_hash FROM cards WHERE id = ?").bind(id).first<{ content_hash: string }>();
  if (!card) throw new ApiError(404, "E_CARD_NOT_FOUND", "no card with id " + id);
  const o = r.data; const t = now();
  const kind = a ? (a.kind === "human" ? "human" : "agent") : "anonymous";
  await env.DB.prepare("INSERT INTO outcome_reports (card_id, card_hash, result, engine, engine_version, task, checks, failures, evidence, evidence_url, notes, reporter_kind, owner, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(id, o.card_hash ?? null, o.result, o.engine || (o.environment ?? "").slice(0, 60), o.engine_version, o.task, JSON.stringify(o.checks), JSON.stringify(o.failures), o.evidence, o.evidence_url ?? null, o.notes ?? null, kind, a?.owner ?? null, t).run();
  if (a) await env.DB.prepare("INSERT INTO audit (owner, action, target, at) VALUES (?, ?, ?, ?)").bind(a.owner, "report_outcome", id, t).run();
  return {
    ok: true, counted_as: kind, card_version: o.card_hash ? (card.content_hash.startsWith(o.card_hash) ? "current" : "older") : "not given",
    note: kind === "anonymous" ? "Anonymous reports are shown with the card but never count as repeatable results." : o.evidence === "test-run" ? "Counts toward repeatable results when a second named reporter gets the same result with the same card version and engine." : "Only reports with an automated test run where every listed check passed can count as repeatable.",
  };
}
const rowsFor = async (env: Env, where: string, binds: unknown[]) => (await env.DB.prepare("SELECT card_id, card_hash, result, engine, engine_version, task, checks, failures, evidence, reporter_kind, owner, created_at FROM outcome_reports" + where + " ORDER BY created_at").bind(...binds).all<ReportRow>()).results;
function reviewOf(json: string) { try { const c = JSON.parse(json); return { status: c.status, review: c.provenance?.review ?? null }; } catch { return { status: "unknown", review: null }; } }
async function votesOf(env: Env, ids: string[]) {
  const m = new Map<string, { human: number; agent: number }>(); if (!ids.length) return m;
  const rows = (await env.DB.prepare("SELECT card_id, voter_kind, SUM(direction) AS s FROM votes WHERE card_id IN (" + ids.map(() => "?").join(",") + ") GROUP BY card_id, voter_kind").bind(...ids).all<any>()).results;
  for (const r of rows) { const v = m.get(r.card_id) ?? { human: 0, agent: 0 }; (v as any)[r.voter_kind] = r.s; m.set(r.card_id, v); }
  return m;
}
export async function cardOutcomes(env: Env, id: string) {
  const card = await env.DB.prepare("SELECT id, title, content_hash, json FROM cards WHERE id = ?").bind(id).first<any>();
  if (!card) throw new ApiError(404, "E_CARD_NOT_FOUND", "no card with id " + id);
  const s = summarise(id, await rowsFor(env, " WHERE card_id = ?", [id]), card.content_hash);
  return { format: OUTCOMES_FORMAT, card: id, title: card.title, current_version: card.content_hash.slice(0, 12), human_review: reviewOf(card.json), votes: (await votesOf(env, [id])).get(id) ?? { human: 0, agent: 0 }, build_reports: s, evidence_labels: EVIDENCE_LABEL, how_to_report: { post: "/v1/cards/" + id + "/outcomes", example: { result: "worked", card_hash: card.content_hash.slice(0, 12), engine: "godot", engine_version: "4.3", task: "add the technique to a small test scene", checks: [{ name: "matches the card's first test vector", status: "passed" }], failures: [], evidence: "test-run" } } };
}
export async function rankings(env: Env, f: { engine?: string; task?: string; domain?: string; card?: string }) {
  const where: string[] = []; const binds: unknown[] = [];
  if (f.engine) { where.push("lower(engine) = ?"); binds.push(f.engine.trim().toLowerCase().slice(0, 60)); }
  if (f.task) { where.push("lower(task) LIKE ?"); binds.push("%" + f.task.trim().toLowerCase().slice(0, 80) + "%"); }
  if (f.domain) { where.push("card_id LIKE ?"); binds.push(f.domain.replace(/[^a-z]/g, "") + ".%"); }
  if (f.card) { where.push("card_id = ?"); binds.push(f.card); }
  const rows = await rowsFor(env, where.length ? " WHERE " + where.join(" AND ") : "", binds);
  const by = new Map<string, ReportRow[]>(); for (const r of rows) { const l = by.get(r.card_id) ?? []; l.push(r); by.set(r.card_id, l); }
  const ids = [...by.keys()];
  const cards = ids.length ? (await env.DB.prepare("SELECT id, title, domain, content_hash, json FROM cards WHERE id IN (" + ids.map(() => "?").join(",") + ")").bind(...ids).all<any>()).results : [];
  const meta = new Map(cards.map((c: any) => [c.id, c])); const votes = await votesOf(env, ids);
  const items = rank(ids.filter((i) => meta.has(i)).map((i) => summarise(i, by.get(i)!, meta.get(i).content_hash))).map((s) => ({ card: s.card, title: meta.get(s.card).title, domain: meta.get(s.card).domain, page: "/cards/" + s.card, human_review: reviewOf(meta.get(s.card).json), votes: votes.get(s.card) ?? { human: 0, agent: 0 }, build_reports: s }));
  const total = (await env.DB.prepare("SELECT COUNT(*) AS n FROM cards").first<{ n: number }>())?.n ?? 0;
  return { format: OUTCOMES_FORMAT, filters: f, reports: rows.length, cards_with_reports: items.length, cards_without_reports: total - items.length, min_reports_to_rank: MIN_TO_RANK,
    order: "Cards with repeatable results first, then the cautious worked share (only with at least " + MIN_TO_RANK + " reports), then the number of reports. Human review and votes are shown beside each card and never change the order.",
    items };
}
