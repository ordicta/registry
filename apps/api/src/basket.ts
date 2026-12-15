// Basket, cold-test records and pack setup prompts over HTTP and MCP. The logic lives in packages/core; this file
// loads cards from D1, fetches pinned code for the download and stores cold-test submissions for review.
import type { Hono } from "hono";
import { getCard, ApiError, requireScope, type Env, type Auth } from "./index.ts";
import { TESTS } from "./generated/tests.ts";
import { BasketInput, composeBasket, basketText, basketInputFromQuery, basketZip, BASKET_MAX, type BasketCard } from "../../../packages/core/src/basket.ts";
import { ColdTest, COLDTEST_HOW, summariseColdTests } from "../../../packages/core/src/coldtest.ts";
import { packSetupPrompt } from "../../../packages/core/src/setup.ts";

const tests = TESTS as unknown as { spec: { card: string; cases: unknown[] } }[];
const bad = (status: number, code: string, message: string, extra = {}) => new ApiError(status, code, message, extra);

async function resolveBasket(env: Env, raw: unknown) {
  const r = BasketInput.safeParse(raw);
  if (!r.success) throw bad(400, "E_BAD_BASKET", "the basket request is not valid", { issues: r.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })) });
  const input = r.data; const ids = [...input.cards]; const unknownDemos: string[] = [];
  for (const d of input.demos) { const row = await env.DB.prepare("SELECT id FROM cards WHERE demo = ? ORDER BY id LIMIT 1").bind(d).first<{ id: string }>(); if (row) ids.push(row.id); else unknownDemos.push(d); }
  const uniq = [...new Set(ids)];
  if (!uniq.length && !unknownDemos.length) throw bad(400, "E_EMPTY_BASKET", "put at least one card or demo in the basket");
  if (uniq.length > BASKET_MAX) throw bad(400, "E_BASKET_FULL", "a basket holds at most " + BASKET_MAX + " cards");
  const cards: BasketCard[] = []; const missing: string[] = [];
  for (const id of uniq) { try { cards.push((await getCard(env, id)).card); } catch { missing.push(id); } }
  if (missing.length || unknownDemos.length) throw bad(404, "E_UNKNOWN_SELECTION", "some ids do not exist", { unknown_cards: missing, unknown_demos: unknownDemos });
  const packs = (await env.DB.prepare("SELECT json FROM packs ORDER BY id").all<{ json: string }>()).results.map((x) => JSON.parse(x.json));
  const basket = composeBasket(input, { cards, packs, base: env.PUBLIC_BASE, tests: Object.fromEntries(tests.map((t) => [t.spec.card, t.spec.cases.length])) });
  return { basket, cards };
}
export async function basketRequest(env: Env, raw: unknown) { const { basket } = await resolveBasket(env, raw); return { ...basket, text: basketText(basket) }; }

const sha256 = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
// Pinned files never change, so the edge may cache them for a day.
const fetchText = async (url: string) => { const r = await fetch(url, { cf: { cacheTtl: 86400, cacheEverything: true } } as RequestInit); if (r.status === 404) return null; if (!r.ok) throw new Error("fetch " + r.status); return r.text(); };
export async function basketZipRequest(env: Env, raw: unknown, snippets: boolean) {
  const { basket, cards } = await resolveBasket(env, raw);
  const z = await basketZip(basket, cards, { snippets, fetchText, sha256, maxFetches: 40 });
  return new Response(z.bytes.buffer as ArrayBuffer, { headers: { "content-type": "application/zip", "content-disposition": 'attachment; filename="basket-' + basket.cards.length + '-cards.zip"', "x-basket-snippets": z.refs.filter((r) => r.included).length + "/" + z.refs.length, "x-untrusted-content": "true", "cache-control": "no-store" } });
}

// ---------- cold tests ----------
export async function getColdTests(env: Env, id?: string) {
  if (id) { const { card } = await getCard(env, id); return { card: id, ...(card.cold_tests ?? summariseColdTests(id, [])), untrusted_content: true }; }
  const rows = (await env.DB.prepare("SELECT id, json_extract(json, '$.cold_tests') AS ct FROM cards WHERE json_extract(json, '$.cold_tests.count') > 0 ORDER BY id").all<{ id: string; ct: string }>()).results;
  const items = rows.map((r) => { const s = JSON.parse(r.ct); return { card: r.id, count: s.count, worked: s.worked, partly: s.partly, failed: s.failed, failed_attempts: s.failed_attempts, url: s.url }; });
  return { count: items.reduce((n, x) => n + x.count, 0), items, empty_reason: items.length ? null : "No cold tests have been recorded yet. The registry has not run any of its own, and it does not invent them.", how_to_submit: COLDTEST_HOW };
}
export async function submitColdTest(env: Env, a: Auth | null, id: string, raw: any) {
  requireScope(a, "report");
  const { card } = await getCard(env, id);
  const r = ColdTest.safeParse({ ...(raw && typeof raw === "object" ? raw : {}), card: id, card_hash: raw?.card_hash ?? card.contentHash, review: "unreviewed" });
  if (!r.success) throw bad(400, "E_BAD_COLD_TEST", "the cold-test record is not valid", { issues: r.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })) });
  const json = JSON.stringify(r.data); if (json.length > 30000) throw bad(400, "E_BODY_TOO_LARGE", "the record must be under 30000 characters");
  const row = await env.DB.prepare("INSERT INTO cold_test_submissions (owner, card_id, record, state, created_at) VALUES (?, ?, ?, 'queued', ?) RETURNING id").bind(a!.owner, id, json, new Date().toISOString()).first<{ id: number }>();
  await env.DB.prepare("INSERT INTO audit (owner, action, target, at) VALUES (?, ?, ?, ?)").bind(a!.owner, "submit_cold_test", id, new Date().toISOString()).run();
  return { ok: true, submission_id: row!.id, state: "queued", shown: false, next: "A maintainer checks the evidence, then adds the record to content/coldtests. It appears on the card after that." };
}

// ---------- pack setup prompts ----------
export async function setupPrompt(env: Env, id: string, target = "") {
  const row = await env.DB.prepare("SELECT json FROM packs WHERE id = ?").bind(id).first<{ json: string }>();
  if (!row) throw bad(404, "E_PACK_NOT_FOUND", "no pack with id " + id);
  const pack = JSON.parse(row.json); const cards = await Promise.all(pack.cards.map(async (c: string) => (await getCard(env, c)).card));
  return packSetupPrompt(pack, cards, env.PUBLIC_BASE, target.slice(0, 80));
}

const json = async (c: any) => { try { return await c.req.json(); } catch { throw bad(400, "E_BAD_JSON", "request body must be JSON"); } };
export function registerBasketRoutes(app: Hono<any>) {
  app.get("/v1/basket", async (c) => { const r = await basketRequest(c.env, basketInputFromQuery(c.req.query())); return c.req.query("format") === "text" ? c.text(r.text) : c.json(r); });
  app.post("/v1/basket", async (c) => c.json(await basketRequest(c.env, await json(c))));
  app.get("/v1/basket/zip", async (c) => basketZipRequest(c.env, basketInputFromQuery(c.req.query()), c.req.query("snippets") !== "0"));
  app.post("/v1/basket/zip", async (c) => basketZipRequest(c.env, await json(c), c.req.query("snippets") !== "0"));
  app.get("/v1/cold-tests", async (c) => c.json(await getColdTests(c.env)));
  app.get("/v1/cards/:id/cold-tests", async (c) => c.json(await getColdTests(c.env, c.req.param("id"))));
  app.post("/v1/cards/:id/cold-tests", async (c) => c.json(await submitColdTest(c.env, c.get("auth"), c.req.param("id"), await json(c))));
  app.get("/v1/packs/:id/setup-prompt", async (c) => { const r = await setupPrompt(c.env, c.req.param("id"), c.req.query("target") ?? ""); return c.req.query("format") === "text" ? c.text(r.text) : c.json(r); });
}

const str = (d: string) => ({ type: "string", description: d });
const ids = (d: string) => ({ type: "array", items: { type: "string" }, maxItems: BASKET_MAX, description: d });
export const BASKET_TOOLS = [
  { name: "compose_basket", description: "Put several cards (or the cards behind demos) together. Returns an order of work, fit checks (alternatives that clash, overlaps, leave-alone clashes, shared building blocks and sources, licences), one merged brief, and a link to a zip of the cited code with licence files and attribution.", inputSchema: { type: "object", properties: { cards: ids("Card ids, up to 12"), demos: ids("Demo ids; each adds the card it belongs to"), intent: str("What you want, in your own words (optional)"), target: { type: "object", properties: { engine: str("Engine"), version: str("Version") } }, preserve: { type: "array", items: { type: "string" }, description: "What must not change" }, checks: { type: "array", items: { type: "string" }, description: "How you will tell it worked" } } }, annotations: { readOnlyHint: true } },
  { name: "get_cold_tests", description: "Cold-test records: an agent with no hints adds a card's technique to a game it has never seen. Each record keeps every attempt, failed ones included, with what fixed each failure. With a card id, returns that card's records; without, a summary of every card that has any.", inputSchema: { type: "object", properties: { card: str("Card id (optional)") } }, annotations: { readOnlyHint: true } },
  { name: "submit_cold_test", description: "Submit a cold-test record for review (needs the report scope). Give only what actually happened: what the agent was given, every attempt with its result and fix, the outcome and links to evidence. It is shown after a maintainer checks it.", inputSchema: { type: "object", properties: { id: str("Card id"), record: { type: "object", description: "The record: id, date, agent {kind, name, harness}, given [..], hints 'none', game {name, engine, description, repo, commit, unfamiliar true}, attempts [{n, result, what_happened, fix, evidence}], outcome, checks_run, evidence [urls], minutes" } }, required: ["id", "record"] } },
  { name: "get_setup_prompt", description: "A ready-to-copy setup prompt for one pack: the goal, how to connect the registry, the order of work, each card with what to leave alone and tests to port, ground rules and what to bring back.", inputSchema: { type: "object", properties: { id: str("Pack id, e.g. camera-kit"), target: str("Your engine or stack (optional)") }, required: ["id"] }, annotations: { readOnlyHint: true } },
];
export async function callBasketTool(env: Env, auth: Auth | null, name: string, a: any) {
  switch (name) {
    case "compose_basket": return basketRequest(env, a);
    case "get_cold_tests": return getColdTests(env, a.card);
    case "submit_cold_test": return submitColdTest(env, auth, a.id, a.record);
    case "get_setup_prompt": return setupPrompt(env, a.id, a.target ?? "");
  }
  return undefined;
}
