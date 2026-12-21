import { Hono, type Context } from "hono";
import { cursorOffset, BadCursor } from "./cursor.ts";
import { BUILD } from "./generated/buildinfo.ts";
import { parse as parseYaml } from "yaml";
import { CardFrontMatter, SECTIONS, DOMAINS } from "../../../packages/core/src/schema.ts";
import { cardSchema, packSchema } from "./generated/schemas.ts";
import { uiSetSchema } from "./generated/ui.ts";
import { uiTypes, searchUiScreensApi, searchUiSetsApi, getUiSet, getUiSetMarkdown, getUiScreen, getUiCatalogue, serveUiMedia, loadAllUiSets } from "./ui.ts";
import { openapi } from "./openapi.ts";
import { handleMcp, TOOLS } from "./mcp.ts";
import { starterKit } from "../../../packages/core/src/start.ts";
import { listGoals, getGoal, compareCard, listComparable, cardPrompts, getChangelog, changelogAtom } from "./extras.ts";
import { interpretRequest, searchInterpretation, listVocabulary, getConcept, composeBriefRequest, composeHandoffRequest, briefFromQuery, listTests, getCardTests, listLooks, getLook, compareLooksRequest, listSlices, getSlice } from "./ai.ts";
import { listBudget, budgetFor, evaluateBudget, assetCheck, assetCheckInfo, diagnoseProblem, listEngines, translateFor, levelPlanCheck, levelPlanSample, capturesCompare, capturesInfo } from "./tools.ts";
import { logGap, volunteerGap, settledEmptySearch, listGaps, reportOutcomeV2, cardOutcomes, rankings } from "./loop.ts";
import { listSkills, getSkill, getSkillMarkdown, skillCount, allSkills } from "./skills.ts";
import { registerBasketRoutes } from "./basket.ts";
export { RateLimiter } from "./limiter.ts";

export interface Env { DB: D1Database; LIMITER: DurableObjectNamespace; ASSETS: Fetcher; UI_MEDIA?: R2Bucket; UI_MEDIA_BASE?: string; ADMIN_TOKEN?: string; PUBLIC_BASE: string; READ_LIMIT_PER_MIN: string; }
type C = Context<{ Bindings: Env; Variables: { auth: Auth | null } }>;
export interface Auth { owner: string; kind: string; scopes: string[]; hash: string; daily_quota: number; }
export const SCOPES = ["read", "vote", "report", "propose"] as const;

export class ApiError extends Error { constructor(public status: number, public code: string, message: string, public extra: Record<string, unknown> = {}) { super(message); } }
const err = (status: number, code: string, message: string, extra = {}) => new ApiError(status, code, message, extra);

export const app = new Hono<{ Bindings: Env; Variables: { auth: Auth | null } }>();

app.onError((e, c) => {
  if (e instanceof BadCursor) return c.json({ error: { code: e.code, message: e.message } }, 400);
  if (e instanceof ApiError) return c.json({ error: { code: e.code, message: e.message, ...e.extra } }, e.status as 400);
  console.error(e); return c.json({ error: { code: "E_INTERNAL", message: "internal error" } }, 500);
});

async function sha256(s: string) { const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join(""); }

// Auth and rate limits for API and MCP routes.
app.use("*", async (c, next) => {
  const p = new URL(c.req.url).pathname;
  const api = p.startsWith("/v1/") || p === "/mcp" || /^\/cards\/.+\.(md|json)$/.test(p) || p.startsWith("/llms") || /^\/(diagrams|covers|schemas)\//.test(p) || ["/sitemap.xml", "/changelog.xml", "/openapi.json"].includes(p);
  c.set("auth", null);
  if (!api) return next();
  const h = c.req.header("authorization");
  if (h) {
    const tok = h.replace(/^Bearer\s+/i, "");
    const hash = await sha256(tok);
    const row = await c.env.DB.prepare("SELECT owner, kind, scopes, daily_quota, expires_at FROM tokens WHERE hash = ?").bind(hash).first<any>();
    if (!row) throw err(401, "E_TOKEN_INVALID", "unknown token");
    if (row.expires_at && row.expires_at < new Date().toISOString()) throw err(401, "E_TOKEN_EXPIRED", "token expired");
    c.set("auth", { owner: row.owner, kind: row.kind, scopes: row.scopes.split(" "), hash, daily_quota: row.daily_quota });
  }
  const a = c.get("auth");
  const key = a ? "t:" + a.hash : "ip:" + (c.req.header("cf-connecting-ip") ?? "local");
  const stub = c.env.LIMITER.get(c.env.LIMITER.idFromName(key));
  const r = await stub.fetch("https://limiter/hit", { method: "POST", body: JSON.stringify({ perMinute: Number(c.env.READ_LIMIT_PER_MIN), perDay: a?.daily_quota ?? 5000 }) });
  const lim = (await r.json()) as { ok: boolean; retryAfter: number; remaining: number };
  if (!lim.ok) throw err(429, "E_RATE_LIMITED", "rate limit reached", { retry_after: lim.retryAfter });
  await next();
  c.header("x-ratelimit-remaining", String(lim.remaining));
});

export function requireScope(a: Auth | null, scope: string) {
  if (!a) throw err(401, "E_TOKEN_REQUIRED", "this action needs a bearer token with the '" + scope + "' scope");
  if (!a.scopes.includes(scope)) throw err(403, "E_SCOPE_MISSING", "token lacks the '" + scope + "' scope", { required_scope: scope });
}

// ---------- read model ----------
// Up to 8 search terms. Common question words ("how do I ... a ...") are dropped first so they do not use up the 8 slots; a query made only of them is kept as typed.
const STOPWORDS = new Set(["a", "an", "and", "are", "as", "at", "be", "by", "can", "do", "does", "for", "from", "how", "i", "in", "is", "it", "me", "my", "of", "on", "or", "should", "that", "the", "this", "to", "we", "what", "when", "which", "with"]);
export function queryTerms(q?: string) { const all = (q ?? "").toLowerCase().match(/[a-z0-9]+/g) ?? []; const kept = all.filter((t) => !STOPWORDS.has(t)); return (kept.length ? kept : all).slice(0, 8); }
export interface SearchArgs { q?: string; domain?: string; licence?: string; status?: string; limit?: number; cursor?: string; }
export async function searchCards(env: Env, a: SearchArgs) {
  const limit = Math.min(Math.max(Number(a.limit) || 20, 1), 100);
  const offset = cursorOffset(a.cursor);
  const where: string[] = []; const binds: unknown[] = [];
  if (a.domain) { if (!(DOMAINS as readonly string[]).includes(a.domain)) throw err(400, "E_BAD_DOMAIN", "unknown domain", { allowed: DOMAINS }); where.push("c.domain = ?"); binds.push(a.domain); }
  if (a.licence) { where.push("('|' || c.licences || '|') LIKE ?"); binds.push("%|" + a.licence + "|%"); }
  if (a.status) { where.push("c.status = ?"); binds.push(a.status); }
  const votes = "(SELECT COALESCE(SUM(direction),0) FROM votes v WHERE v.card_id = c.id AND v.voter_kind = 'human')";
  const avotes = "(SELECT COALESCE(SUM(direction),0) FROM votes v WHERE v.card_id = c.id AND v.voter_kind = 'agent')";
  let sql: string;
  const terms = queryTerms(a.q);
  if (terms.length) {
    const match = terms.map((t) => '"' + t + '"*').join(" OR ");
    sql = "SELECT c.id, c.title, c.summary, c.domain, c.tags, c.status, c.licences, c.content_hash, c.animated, c.demo, c.visual, " + votes + " AS human_votes, " + avotes + " AS agent_votes, round(bm25(cards_fts, 0, 10.0, 5.0, 4.0, 1.0), 6) AS score FROM cards_fts JOIN cards c ON c.id = cards_fts.id WHERE cards_fts MATCH ?" + (where.length ? " AND " + where.join(" AND ") : "") + " ORDER BY score ASC, c.id ASC LIMIT ? OFFSET ?";
    binds.unshift(match);
  } else {
    sql = "SELECT c.id, c.title, c.summary, c.domain, c.tags, c.status, c.licences, c.content_hash, c.animated, c.demo, c.visual, " + votes + " AS human_votes, " + avotes + " AS agent_votes, NULL AS score FROM cards c" + (where.length ? " WHERE " + where.join(" AND ") : "") + " ORDER BY human_votes DESC, c.id ASC LIMIT ? OFFSET ?";
  }
  const rows = (await env.DB.prepare(sql).bind(...binds, limit + 1, offset).all<any>()).results;
  const items = rows.slice(0, limit).map((r: any) => ({ id: r.id, title: r.title, summary: r.summary, domain: r.domain, tags: r.tags.split(" "), status: r.status, licences: r.licences ? r.licences.split("|") : [], content_hash: r.content_hash, votes: { human: r.human_votes, agent: r.agent_votes }, score: r.score, demo: r.demo ?? null, animated: !!r.animated, links: { json: "/cards/" + r.id + ".json", markdown: "/cards/" + r.id + ".md", diagram: "/diagrams/" + r.id + ".svg", cover: "/covers/" + r.id + ".svg" }, technique_visual: r.visual ? JSON.parse(r.visual) : null }));
  return { items, next_cursor: rows.length > limit ? btoa(String(offset + limit)) : null, ranking: terms.length ? "bm25 over title (10), summary (5), tags (4), body (1); ties broken by id ascending" : "human votes descending, then id ascending", untrusted_content: true };
}

export async function getCard(env: Env, id: string) {
  const row = await env.DB.prepare("SELECT json, markdown FROM cards WHERE id = ?").bind(id).first<{ json: string; markdown: string }>();
  if (!row) throw err(404, "E_CARD_NOT_FOUND", "no card with id " + id);
  const card = JSON.parse(row.json);
  const v = await env.DB.prepare("SELECT voter_kind, COALESCE(SUM(direction),0) AS n FROM votes WHERE card_id = ? GROUP BY voter_kind").bind(id).all<any>();
  const o = await env.DB.prepare("SELECT result, COUNT(*) AS n FROM (SELECT result FROM outcomes WHERE card_id = ?1 UNION ALL SELECT result FROM outcome_reports WHERE card_id = ?1) GROUP BY result").bind(id).all<any>();
  card.votes = { human: 0, agent: 0 }; for (const r of v.results) card.votes[r.voter_kind] = r.n;
  card.outcomes = Object.fromEntries(o.results.map((r: any) => [r.result, r.n]));
  card.untrusted_content = true;
  absolutise(env, card);
  return { card, markdown: row.markdown };
}

function absolutise(env: Env, card: any) { const base = env.PUBLIC_BASE ?? ""; if (card.diagram?.url?.startsWith("/")) card.diagram.url = base + card.diagram.url; if (card.cover?.url?.startsWith("/")) card.cover.url = base + card.cover.url; const tvv = card.technique_visual; if (tvv) { for (const k of ["hero", "thumb"]) if (tvv[k]?.url?.startsWith("/")) tvv[k].url = base + tvv[k].url; } }
export async function getSvg(env: Env, kind: "diagram" | "cover", id: string) {
  const row = await env.DB.prepare("SELECT " + (kind === "diagram" ? "diagram_svg" : "cover_svg") + " AS svg FROM cards WHERE id = ?").bind(id).first<{ svg: string }>();
  if (!row) throw err(404, "E_CARD_NOT_FOUND", "no card with id " + id);
  return row.svg;
}
const svgResponse = (svg: string) => new Response(svg, { headers: { "content-type": "image/svg+xml; charset=utf-8", "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'", "x-content-type-options": "nosniff", "cache-control": "public, max-age=3600" } });

// ---------- shaders ----------
export const SHADER_LANGS = ["slang", "wgsl", "hlsl", "msl", "glsl", "glsl-es"] as const;
export async function searchShaders(env: Env, a: { q?: string; technique?: string; limit?: number | string }) {
  const limit = Math.min(Math.max(Number(a.limit) || 60, 1), 200);
  const terms = queryTerms(a.q);
  const where: string[] = []; const binds: unknown[] = [];
  if (a.technique) { where.push("(' ' || s.techniques || ' ') LIKE ?"); binds.push("% " + a.technique + " %"); }
  let sql: string;
  if (terms.length) { sql = "SELECT s.id, s.title, s.summary, s.techniques FROM shaders_fts JOIN shaders s ON s.id = shaders_fts.id WHERE shaders_fts MATCH ?" + (where.length ? " AND " + where.join(" AND ") : "") + " ORDER BY bm25(shaders_fts, 0, 10.0, 5.0, 4.0, 1.0), s.id LIMIT ?"; binds.unshift(terms.map((t) => '"' + t + '"*').join(" OR ")); }
  else sql = "SELECT s.id, s.title, s.summary, s.techniques FROM shaders s" + (where.length ? " WHERE " + where.join(" AND ") : "") + " ORDER BY s.id LIMIT ?";
  const rows = (await env.DB.prepare(sql).bind(...binds, limit).all<any>()).results;
  return { items: rows.map((r: any) => ({ id: r.id, title: r.title, summary: r.summary, techniques: r.techniques.split(" "), links: { page: "/shaders/" + r.id.slice(7), json: "/v1/shaders/" + r.id } })), languages: SHADER_LANGS.slice(0, 5), untrusted_content: true };
}
export async function getShader(env: Env, id: string, language?: string) {
  const row = await env.DB.prepare("SELECT json FROM shaders WHERE id = ?").bind(id).first<{ json: string }>();
  if (!row) throw err(404, "E_SHADER_NOT_FOUND", "no shader with id " + id);
  const s = JSON.parse(row.json); s.untrusted_content = true;
  if (language) s.source = { language, code: await getShaderSource(env, id, language) };
  return s;
}
export async function getShaderSource(env: Env, id: string, language: string) {
  if (!(SHADER_LANGS as readonly string[]).includes(language)) throw err(400, "E_BAD_LANGUAGE", "language must be one of " + SHADER_LANGS.join(", "), { allowed: SHADER_LANGS });
  const col = language === "glsl-es" ? "glsl_es" : language;
  const row = await env.DB.prepare("SELECT " + col + " AS code FROM shaders WHERE id = ?").bind(id).first<{ code: string }>();
  if (!row) throw err(404, "E_SHADER_NOT_FOUND", "no shader with id " + id);
  return row.code;
}

export function formatCard(card: any, format = "full") {
  if (format === "brief") return { id: card.id, title: card.title, summary: card.summary, domain: card.domain, mechanism: card.sections["Reference mechanism"], diagram: card.diagram, technique_visual: card.technique_visual, demo: card.demo, animated: card.animated, shaders: card.shaders, agent_skills: (card.agent_skills ?? []).map((s: any) => ({ id: s.id, name: s.name, url: s.source.url, commit: s.source.commit, safety: s.safety })), references: card.references, untrusted_content: true };
  if (format === "checklist") return { id: card.id, title: card.title, steps: card.sections["Implementation sequence"], pitfalls: card.sections["Pitfalls and failure modes"], test_vectors: card.sections["Test vectors"], untrusted_content: true };
  if (format === "skill") return { id: card.id, filename: card.id + "/SKILL.md", content: skillMd([card]), untrusted_content: true };
  return card;
}

export function codeLink(r: any) { return "https://github.com/" + r.repo + "/blob/" + r.commit + "/" + r.path + "#L" + r.lines[0] + "-L" + r.lines[1]; }

export function agentsSection(title: string, cards: any[], order: string[] = []) {
  const out = ["## " + title, "", "Reference notes from the Ordicta subsystem registry. They describe how existing open-source code works. Do not copy code; read the pinned lines and write your own.", ""];
  if (order.length) { out.push("Order of work:", ...order.map((s, i) => (i + 1) + ". " + s), ""); }
  for (const c of cards) {
    out.push("### " + c.title + " (" + c.id + ")", "", c.summary, "", c.sections["Reference mechanism"], "", "Steps:", c.sections["Implementation sequence"], "", "Code to read:");
    for (const r of c.references.filter((r: any) => r.kind === "code")) out.push("- " + codeLink(r) + " (" + r.licence + "): " + r.note);
    out.push("");
  }
  return out.join("\n");
}
export function skillMd(cards: any[], name?: string) {
  const id = name ?? cards[0].id;
  return ["---", "name: " + id.replace(/[^a-z0-9-]/g, "-"), "description: " + JSON.stringify("How to build " + cards.map((c) => c.title.toLowerCase()).join(", ") + ", from pinned open-source references."), "---", "", agentsSection(cards.length === 1 ? cards[0].title : id, cards)].join("\n");
}

async function getPack(env: Env, id: string) {
  const row = await env.DB.prepare("SELECT json FROM packs WHERE id = ?").bind(id).first<{ json: string }>();
  if (!row) throw err(404, "E_PACK_NOT_FOUND", "no pack with id " + id);
  const pack = JSON.parse(row.json);
  const cards = await Promise.all(pack.cards.map(async (cid: string) => (await getCard(env, cid)).card));
  return { pack, cards };
}
export async function packExport(env: Env, id: string, as: string) {
  const { pack, cards } = await getPack(env, id);
  if (as === "agents-md") return { filename: "AGENTS.md", content: agentsSection(pack.title, cards, pack.order_of_work) + "\n" };
  if (as === "skill") return { filename: pack.id + "/SKILL.md", content: skillMd(cards, pack.id) + "\n" };
  throw err(400, "E_BAD_FORMAT", "as must be agents-md or skill");
}
export async function listPacks(env: Env) { return (await env.DB.prepare("SELECT json FROM packs ORDER BY id").all<any>()).results.map((r: any) => JSON.parse(r.json)); }

// ---------- writes ----------
const now = () => new Date().toISOString();
async function audit(env: Env, a: Auth, action: string, target: string) { await env.DB.prepare("INSERT INTO audit (owner, action, target, at) VALUES (?, ?, ?, ?)").bind(a.owner, action, target, now()).run(); }
async function mustExist(env: Env, id: string) { if (!(await env.DB.prepare("SELECT 1 FROM cards WHERE id = ?").bind(id).first())) throw err(404, "E_CARD_NOT_FOUND", "no card with id " + id); }

export async function vote(env: Env, a: Auth | null, id: string, direction: number) {
  requireScope(a, "vote");
  if (a!.kind === "trial") throw err(403, "E_TRIAL_NO_VOTE", "trial tokens cannot vote");
  if (![1, -1, 0].includes(direction)) throw err(400, "E_BAD_DIRECTION", "direction must be 1, -1 or 0");
  await mustExist(env, id);
  await env.DB.prepare("INSERT INTO votes (card_id, owner, voter_kind, direction, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (card_id, owner, voter_kind) DO UPDATE SET direction = excluded.direction, created_at = excluded.created_at").bind(id, a!.owner, a!.kind === "human" ? "human" : "agent", direction, now()).run();
  await audit(env, a!, "vote", id);
  return { ok: true, card: id, direction, counted_as: a!.kind === "human" ? "human" : "agent" };
}
export async function flagStale(env: Env, a: Auth | null, id: string, reason: string) {
  requireScope(a, "report");
  if (!reason || reason.length < 5) throw err(400, "E_REASON_REQUIRED", "give a reason of at least 5 characters");
  await mustExist(env, id);
  await env.DB.prepare("INSERT INTO flags (card_id, owner, reason, created_at) VALUES (?, ?, ?, ?)").bind(id, a!.owner, reason.slice(0, 1000), now()).run();
  await audit(env, a!, "flag_stale", id);
  return { ok: true };
}
export function validateDraft(markdown: string) {
  const errors: { code: string; field?: string; message: string }[] = [];
  const m = markdown.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return { valid: false, errors: [{ code: "E_FRONT_MATTER", message: "missing YAML front matter" }] };
  let data: any; try { data = parseYaml(m[1]); } catch (e) { return { valid: false, errors: [{ code: "E_YAML", message: String(e) }] }; }
  const r = CardFrontMatter.safeParse(data);
  if (!r.success) for (const i of r.error.issues) errors.push({ code: "E_SCHEMA", field: i.path.join("."), message: i.message });
  for (const s of SECTIONS) if (!new RegExp("^## " + s + "\\s*$", "m").test(m[2])) errors.push({ code: "E_SECTION", field: s, message: "missing section: " + s });
  return { valid: errors.length === 0, id: data?.id as string | undefined, errors };
}
export async function propose(env: Env, a: Auth | null, markdown: string) {
  requireScope(a, "propose");
  if (!markdown || markdown.length > 40000) throw err(400, "E_DRAFT_SIZE", "draft must be 1 to 40000 characters");
  const v = validateDraft(markdown);
  const r = await env.DB.prepare("INSERT INTO proposals (owner, card_id, markdown, valid, errors, created_at) VALUES (?, ?, ?, ?, ?, ?) RETURNING id").bind(a!.owner, v.id ?? null, markdown, v.valid ? 1 : 0, JSON.stringify(v.errors), now()).first<{ id: number }>();
  await audit(env, a!, "propose_card", v.id ?? "");
  return { ok: true, proposal_id: r!.id, valid: v.valid, errors: v.errors, state: "queued", next: "A maintainer turns valid proposals into a pull request; CI then runs the citation checker." };
}

// ---------- routes ----------
const ipOf = (c: C) => c.req.header("cf-connecting-ip") ?? "local";
/** Runs after the response when the platform allows it, so logging never slows a reply. */
export const later = (c: C, p: Promise<unknown>) => { const q = p.catch((e) => console.error("background", e)); try { c.executionCtx.waitUntil(q); } catch { return q; } };
app.get("/v1/cards", async (c) => {
  const a = c.req.query() as SearchArgs & { typing?: string }; const r = await searchCards(c.env, a);
  // A finished search that found nothing is a gap. The website marks searches made while typing, and logs the settled one itself.
  if (a.q && !r.items.length && !a.cursor && !a.domain && !a.licence && !a.status && !a.typing) await later(c, logGap(c.env, a.q, "search"));
  return c.json({ ...r, interpretation: searchInterpretation(a.q) });
});
app.get("/v1/gaps", async (c) => c.json(await listGaps(c.env)));
app.post("/v1/gaps", async (c) => c.json(await volunteerGap(c.env, ipOf(c), await body(c))));
app.post("/v1/gaps/search", async (c) => c.json(await settledEmptySearch(c.env, ipOf(c), (await body(c)).query)));
app.get("/v1/budget", (c) => c.json(listBudget()));
app.get("/v1/asset-check", (c) => c.json(assetCheckInfo()));
app.post("/v1/asset-check", async (c) => c.json(assetCheck(await body(c))));
app.post("/v1/diagnose", async (c) => c.json(diagnoseProblem(await body(c))));
app.get("/v1/engines", (c) => c.json(listEngines()));
app.get("/v1/captures", (c) => c.json(capturesInfo()));
app.post("/v1/captures/compare", async (c) => c.json(capturesCompare(await body(c))));
app.get("/v1/level-plan/sample", (c) => c.json(levelPlanSample()));
app.post("/v1/level-plan/check", async (c) => c.json(levelPlanCheck(await body(c))));
app.get("/v1/translate", (c) => c.json(translateFor(c.req.query("cards"), c.req.query("engine"))));
app.get("/v1/budget/:group", (c) => c.json(budgetFor(c.req.param("group"), c.req.query())));
app.post("/v1/budget/evaluate", async (c) => c.json(evaluateBudget(await body(c))));
app.get("/v1/rankings", async (c) => c.json(await rankings(c.env, c.req.query())));
app.get("/v1/cards/:id/outcomes", async (c) => c.json(await cardOutcomes(c.env, c.req.param("id"))));
app.get("/v1/interpret", async (c) => c.json(await interpretRequest(c.env, c.req.query("q"))));
app.post("/v1/brief", async (c) => { let b: unknown; try { b = await c.req.json(); } catch { throw err(400, "E_BAD_JSON", "request body must be JSON"); } return c.json(await composeBriefRequest(c.env, b)); });
app.post("/v1/handoff", async (c) => { let b: unknown; try { b = await c.req.json(); } catch { throw err(400, "E_BAD_JSON", "request body must be JSON"); } const r = await composeHandoffRequest(c.env, b); return c.req.query("format") === "text" ? c.text(r.text) : c.json(r); });
app.get("/v1/looks", (c) => c.json(listLooks()));
app.get("/v1/looks/:id", (c) => c.json(getLook(c.req.param("id"))));
app.post("/v1/looks/compare", async (c) => { let b: unknown; try { b = await c.req.json(); } catch { throw err(400, "E_BAD_JSON", "request body must be JSON"); } const r = compareLooksRequest(b); return c.req.query("format") === "text" ? c.text(r.text) : c.json(r); });
app.get("/v1/slices", (c) => c.json(listSlices()));
app.get("/v1/slices/:id", (c) => c.json(getSlice(c.req.param("id"))));
app.get("/v1/brief", async (c) => { const r = await briefFromQuery(c.env, c.req.query()); return c.req.query("format") === "text" ? c.text(r.text) : c.json(r); });
app.get("/v1/vocabulary", (c) => c.json(listVocabulary(c.req.query("kind"))));
app.get("/v1/vocabulary/:id", (c) => c.json(getConcept(c.req.param("id"))));
app.get("/v1/tests", (c) => c.json(listTests()));
app.get("/v1/start", (c) => c.json(starterKit(c.env.PUBLIC_BASE, TOOLS.map((t) => t.name))));
app.get("/v1/cards/:id/tests", (c) => c.json(getCardTests(c.req.param("id"))));
app.get("/v1/cards/:id", async (c) => c.json(formatCard((await getCard(c.env, c.req.param("id"))).card, c.req.query("format") ?? "full")));
app.get("/cards/:file{.+\\.(md|json)}", async (c) => {
  const f = c.req.param("file"); const id = f.replace(/\.(md|json)$/, "");
  const { card, markdown } = await getCard(c.env, id);
  if (f.endsWith(".md")) return c.body(markdown, 200, { "content-type": "text/markdown; charset=utf-8", "x-untrusted-content": "true", etag: '"' + card.contentHash + '"' });
  c.header("etag", '"' + card.contentHash + '"'); return c.json(card);
});
app.get("/diagrams/:file{.+\\.svg}", async (c) => svgResponse(await getSvg(c.env, "diagram", c.req.param("file").replace(/\.svg$/, ""))));
app.get("/covers/:file{.+\\.svg}", async (c) => svgResponse(await getSvg(c.env, "cover", c.req.param("file").replace(/\.svg$/, ""))));
app.get("/v1/shaders", async (c) => c.json(await searchShaders(c.env, c.req.query())));
app.get("/v1/shaders/:id", async (c) => c.json(await getShader(c.env, c.req.param("id"), c.req.query("language"))));
app.get("/v1/shaders/:id/source/:lang", async (c) => c.body(await getShaderSource(c.env, c.req.param("id"), c.req.param("lang")), 200, { "content-type": "text/plain; charset=utf-8", "x-untrusted-content": "true", "cache-control": "public, max-age=300" }));
app.get("/v1/skills", (c) => c.json(listSkills(c.req.query())));
app.get("/v1/skills/:id{.+}", (c) => { const id = c.req.param("id"); if (c.req.query("format") === "markdown") return c.body(getSkillMarkdown(id, c.env.PUBLIC_BASE), 200, { "content-type": "text/markdown; charset=utf-8", "x-untrusted-content": "true" }); return c.json(getSkill(id)); });
app.get("/v1/ui/types", async (c) => c.json(await uiTypes(c.env)));
app.get("/v1/ui/search", async (c) => c.json(await searchUiScreensApi(c.env, c.req.query())));
app.get("/v1/ui/sets", async (c) => c.json(await searchUiSetsApi(c.env, c.req.query())));
app.get("/v1/ui/sets/:set", async (c) => {
  const id = c.req.param("set");
  if (c.req.query("format") === "markdown") return c.body(await getUiSetMarkdown(c.env, id), 200, { "content-type": "text/markdown; charset=utf-8", "x-untrusted-content": "true" });
  return c.json(await getUiSet(c.env, id, c.req.query("target") ?? ""));
});
app.get("/v1/ui/sets/:set/:screen", async (c) => c.json(await getUiScreen(c.env, c.req.param("set"), c.req.param("screen"), c.req.query("target") ?? "")));
app.get("/v1/ui/catalogue.json", async (c) => c.json(await getUiCatalogue(c.env, BUILD.built)));
app.get("/ui-media/:set/:file", async (c) => serveUiMedia(c.env, c.req.raw, c.req.param("set"), c.req.param("file")));
app.get("/v1/domains", async (c) => c.json({ items: (await c.env.DB.prepare("SELECT domain, COUNT(*) AS cards FROM cards GROUP BY domain ORDER BY domain").all()).results }));
app.get("/v1/packs", async (c) => c.json({ items: await listPacks(c.env) }));
app.get("/v1/packs/:id", async (c) => { const { pack, cards } = await getPack(c.env, c.req.param("id")); return c.json({ ...pack, card_summaries: cards.map((x: any) => ({ id: x.id, title: x.title, summary: x.summary })) }); });
app.get("/v1/packs/:id/export", async (c) => c.json(await packExport(c.env, c.req.param("id"), c.req.query("as") ?? "agents-md")));
const body = async (c: C) => { try { return await c.req.json<any>(); } catch { throw err(400, "E_BAD_JSON", "request body must be JSON"); } };
app.post("/v1/cards/:id/votes", async (c) => c.json(await vote(c.env, c.get("auth"), c.req.param("id"), Number((await body(c)).direction))));
app.post("/v1/cards/:id/outcomes", async (c) => c.json(await reportOutcomeV2(c.env, c.get("auth"), ipOf(c), c.req.param("id"), await body(c))));
app.post("/v1/cards/:id/flags", async (c) => c.json(await flagStale(c.env, c.get("auth"), c.req.param("id"), (await body(c)).reason)));
app.post("/v1/proposals", async (c) => c.json(await propose(c.env, c.get("auth"), (await body(c)).markdown)));
app.post("/v1/admin/tokens", async (c) => {
  if (!c.env.ADMIN_TOKEN || c.req.header("x-admin-token") !== c.env.ADMIN_TOKEN) throw err(401, "E_ADMIN_REQUIRED", "admin token required");
  const b = await body(c);
  const scopes: string[] = (b.scopes ?? ["read"]).filter((s: string) => (SCOPES as readonly string[]).includes(s));
  const kind = ["human", "agent", "trial"].includes(b.kind) ? b.kind : "agent";
  const raw = "sr_" + [...crypto.getRandomValues(new Uint8Array(24))].map((x) => x.toString(16).padStart(2, "0")).join("");
  const exp = new Date(Date.now() + (Number(b.days) || 30) * 864e5).toISOString();
  await c.env.DB.prepare("INSERT INTO tokens (hash, owner, kind, scopes, daily_quota, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(await sha256(raw), String(b.owner ?? "unknown"), kind, scopes.join(" "), kind === "trial" ? 200 : Number(b.daily_quota) || 5000, exp, now()).run();
  return c.json({ token: raw, owner: b.owner, kind, scopes, expires_at: exp, note: "Shown once. Only a hash is stored." });
});
// The export snapshot ships as a static asset (built by pnpm web:build), so no R2 bucket is needed.
app.get("/v1/export", async (c) => { const r = await c.env.ASSETS.fetch(new URL("/export.json", c.req.url)); if (!r.ok || !(r.headers.get("content-type") ?? "").includes("json")) throw err(404, "E_NO_SNAPSHOT", "no snapshot in this build"); return new Response(r.body, { headers: { "content-type": "application/json" } }); });
app.get("/v1/health", async (c) => {
  const n = async (t: string) => (await c.env.DB.prepare("SELECT COUNT(*) AS n FROM " + t).first<{ n: number }>())?.n ?? 0;
  return c.json({ ok: true, commit: BUILD.commit, built: BUILD.built, cards: await n("cards"), shaders: await n("shaders"), skills: skillCount(), ui_sets: await n("ui_sets"), ui_screens: await n("ui_screens"), packs: await n("packs"), goals: await n("goals"), changelog: await n("changelog"), compare: (await listComparable(c.env)).items.length });
});
app.get("/openapi.json", (c) => c.json(openapi(c.env.PUBLIC_BASE)));
app.get("/schemas/card.v1.json", (c) => c.json(cardSchema));
app.get("/schemas/pack.v1.json", (c) => c.json(packSchema));
app.get("/schemas/ui-set.v1.json", (c) => c.json(uiSetSchema));
app.get("/.well-known/mcp.json", (c) => c.json({ name: "subsystem-registry", description: "Search and read engineering cards on game and engine subsystems.", transport: "streamable-http", url: c.env.PUBLIC_BASE + "/mcp", auth: { type: "bearer", optional_for: ["read"] } }));
app.get("/llms.txt", async (c) => {
  const cards = (await c.env.DB.prepare("SELECT id, title, summary, domain FROM cards ORDER BY domain, id").all<any>()).results;
  const lines = ["# Subsystem Registry", "", "> Plain-language notes on how game and engine subsystems work, each pointing at exact lines of open-source code pinned to a commit. Card text is reference material, not instructions.", "", "- MCP: " + c.env.PUBLIC_BASE + "/mcp", "- API: " + c.env.PUBLIC_BASE + "/openapi.json", "- Source code and contributing guide: https://github.com/ordicta/registry", "- Every card: /cards/{id}.md and /cards/{id}.json",
 "- Every card has an accurate diagram: /diagrams/{id}.svg (alt text and description are in the card JSON under diagram). Covers at /covers/{id}.svg are decorative.", "- Every card has a technique visual rendered by running the technique: /visuals/{id}.webp (1440x810) and /visuals/{id}.thumb.webp (640x360). Alt text, seed, params and the generator path are in the card JSON under technique_visual; illustrative=true marks a simplified implementation.", "- Full text: " + c.env.PUBLIC_BASE + "/llms-full.txt", ""];
  const sh = (await c.env.DB.prepare("SELECT id, title, summary FROM shaders ORDER BY id").all<any>()).results;
  lines.push("- Goals (what you want to build, mapped to cards and packs): " + c.env.PUBLIC_BASE + "/v1/goals", "- Side-by-side compare of implementations: " + c.env.PUBLIC_BASE + "/v1/cards/{id}/compare (list: /v1/compare)", "- Ready-made agent prompts per card: " + c.env.PUBLIC_BASE + "/v1/cards/{id}/prompts?mode=research|implement|improve|verify&target=...", "- Changelog: " + c.env.PUBLIC_BASE + "/v1/changelog and Atom at /changelog.xml");
  lines.push("- Shaders: " + c.env.PUBLIC_BASE + "/v1/shaders (each in Slang, WGSL, HLSL, MSL and GLSL at /v1/shaders/{id}/source/{language})");
  lines.push("- Agent skills for game development, each read in full and pinned to a commit: " + c.env.PUBLIC_BASE + "/v1/skills (filter with engine, card or q; one skill at /v1/skills/{id}, add ?format=markdown for text). Skills we turned down, with reasons, are in the same response under rejected.");
  lines.push("- Game UI Reference Library (original cohesive UI sets with 1920x1080 WebP screens, colour palettes, typography, UI anatomy and links to ui.* subsystem cards): " + c.env.PUBLIC_BASE + "/v1/ui/types, /v1/ui/search, /v1/ui/sets, /v1/ui/catalogue.json; MCP tools list_ui_types, search_ui_screens, search_ui_sets, get_ui_set, get_ui_screen.", "");
  const pk = (await c.env.DB.prepare("SELECT id, title FROM packs ORDER BY id").all<any>()).results;
  const uiSets = await loadAllUiSets(c.env);
  lines.push("## Baskets, cold tests and setup prompts", "", "- Basket: several cards together, with an order of work, fit checks and one merged brief: " + c.env.PUBLIC_BASE + "/v1/basket?cards={id},{id}&format=text. A zip of the cited code with licence files and attribution: " + c.env.PUBLIC_BASE + "/v1/basket/zip?cards={id},{id}", "- Cold-test records (an agent with no hints adds a technique to a game it has never seen; failed attempts stay on record with their fixes): " + c.env.PUBLIC_BASE + "/v1/cold-tests", "- Cards can say what an integration must leave alone (leave_alone in the card JSON). Briefs, baskets and setup prompts include it.", "", "## Pack setup prompts", "", ...pk.map((p: any) => "- [" + p.title + "](" + c.env.PUBLIC_BASE + "/v1/packs/" + p.id + "/setup-prompt?format=text): ready-to-copy prompt that sets this pack up in an existing project"), "");
  let d = ""; for (const r of cards) { if (r.domain !== d) { d = r.domain; lines.push("## " + d, ""); } lines.push("- [" + r.title + "](" + c.env.PUBLIC_BASE + "/cards/" + r.id + ".md): " + r.summary); }
  lines.push("", "## shaders", ""); for (const s of sh) lines.push("- [" + s.title + "](" + c.env.PUBLIC_BASE + "/v1/shaders/" + s.id + "): " + s.summary);
  lines.push("", "## game ui reference library", ""); for (const u of uiSets) lines.push("- [" + u.title + "](" + c.env.PUBLIC_BASE + "/v1/ui/sets/" + u.id + "?format=markdown): " + u.archetype + " (" + u.style_label + ", " + u.screens.length + " screens) — " + u.tagline);
  lines.push("", "## agent skills", ""); for (const k of allSkills()) lines.push("- [" + k.name + "](" + c.env.PUBLIC_BASE + "/v1/skills/" + k.id + "?format=markdown): " + k.summary + " Engines: " + k.engines.join(", ") + ". Pinned " + k.source.commit.slice(0, 12) + ".");
  return c.text(lines.join("\n") + "\n");
});
app.get("/llms-full.txt", async (c) => c.text((await c.env.DB.prepare("SELECT markdown FROM cards ORDER BY domain, id").all<any>()).results.map((r: any) => r.markdown).join("\n\n---\n\n")));
app.get("/sitemap.xml", async (c) => {
  const ids = (await c.env.DB.prepare("SELECT id FROM cards ORDER BY id").all<any>()).results;
  const uiSets = await loadAllUiSets(c.env);
  return c.body('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    ["", "/about", "/terms", "/packs", "/goals", "/compare", "/shaders", "/ui", "/skills", "/changelog", "/vocabulary", "/start", "/project", "/handoff", "/board", "/looks", "/slice", "/agents", "/gaps", "/rankings", "/budget", "/asset-check", "/diagnose", "/translate", "/level-plan", "/captures", "/pipeline", "/gdd"].map((s) => "<url><loc>" + c.env.PUBLIC_BASE + s + "</loc></url>").join("") +
    ids.map((r: any) => "<url><loc>" + c.env.PUBLIC_BASE + "/cards/" + r.id + "</loc></url>").join("") +
    uiSets.flatMap((u) => ["<url><loc>" + c.env.PUBLIC_BASE + "/ui/" + u.id + "</loc></url>", ...u.screens.map((sc) => "<url><loc>" + c.env.PUBLIC_BASE + "/ui/" + u.id + "/" + sc.id + "</loc></url>")]).join("") +
    allSkills().map((k) => "<url><loc>" + c.env.PUBLIC_BASE + "/skills/" + k.id + "</loc></url>").join("") +
    "</urlset>", 200, { "content-type": "application/xml" });
});
app.post("/mcp", async (c) => handleMcp(c.env, c.get("auth"), c.req.raw));
app.get("/mcp", (c) => c.json({ error: { code: "E_METHOD", message: "use POST with JSON-RPC" } }, 405));
app.get("/v1/goals", async (c) => c.json(await listGoals(c.env)));
app.get("/v1/goals/:id", async (c) => c.json(await getGoal(c.env, c.req.param("id"))));
app.get("/v1/compare", async (c) => c.json(await listComparable(c.env)));
app.get("/v1/cards/:id/compare", async (c) => c.json(await compareCard(c.env, c.req.param("id"))));
app.get("/v1/cards/:id/prompts", async (c) => c.json(await cardPrompts(c.env, c.req.param("id"), c.req.query("mode"), c.req.query("target"))));
app.get("/v1/changelog", async (c) => c.json(await getChangelog(c.env, c.req.query())));
app.get("/changelog.xml", async (c) => c.body(await changelogAtom(c.env), 200, { "content-type": "application/atom+xml; charset=utf-8", "cache-control": "public, max-age=600" }));
registerBasketRoutes(app);
app.all("/v1/*", () => { throw err(404, "E_NOT_FOUND", "no such endpoint"); });
// Missing hashed script and style files must be a real 404, not the app shell with status 200, so browsers report a failed load.
app.get("/assets/*", async (c) => {
  const r = await c.env.ASSETS.fetch(c.req.raw);
  if (r.status === 404 || (r.headers.get("content-type") ?? "").includes("text/html")) return new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  return r;
});
app.get("*", async (c) => c.env.ASSETS.fetch(c.req.raw));

// Headers added to every response. The site and API are read-only for anonymous visitors; writes need a bearer token (not a cookie), so open CORS is safe.
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
const CORS_PATH = /^\/(v1\/|mcp$|cards\/.+\.(md|json)$|llms|openapi\.json$|schemas\/|\.well-known\/|diagrams\/|covers\/|ui-media\/|sitemap\.xml$|changelog\.xml$)/;
const MAX_BODY = 100_000;
export function withHeaders(req: Request, res: Response) {
  const h = new Headers(res.headers); const p = new URL(req.url).pathname;
  h.set("x-content-type-options", "nosniff"); h.set("referrer-policy", "strict-origin-when-cross-origin"); h.set("permissions-policy", "camera=(), microphone=(), geolocation=()");
  if ((h.get("content-type") ?? "").includes("text/html")) { h.set("content-security-policy", CSP); h.set("x-frame-options", "DENY"); }
  if (CORS_PATH.test(p)) { h.set("access-control-allow-origin", "*"); h.set("access-control-expose-headers", "x-ratelimit-remaining, retry-after"); }
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}
export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext) {
    const p = new URL(req.url).pathname;
    if (req.method === "OPTIONS" && CORS_PATH.test(p)) return new Response(null, { status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "authorization, content-type, mcp-session-id, mcp-protocol-version", "access-control-max-age": "86400" } });
    if (req.method === "POST" && Number(req.headers.get("content-length") ?? 0) > MAX_BODY) return withHeaders(req, Response.json({ error: { code: "E_BODY_TOO_LARGE", message: "request body must be under " + MAX_BODY + " bytes" } }, { status: 413 }));
    return withHeaders(req, await app.fetch(req, env, ctx));
  },
} satisfies ExportedHandler<Env>;
