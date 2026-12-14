// Goals, side-by-side compare, ready-made prompts and the changelog, for the HTTP API and MCP.
import { getCard, ApiError, type Env } from "./index.ts";
import { implementationsOf, COMPARE_DIMENSIONS } from "../../../packages/core/src/compare.ts";
import { cardPrompt, allPrompts, PROMPT_MODES, type PromptMode } from "../../../packages/core/src/prompts.ts";

export async function listGoals(env: Env) {
  const rows = (await env.DB.prepare("SELECT json FROM goals ORDER BY id").all<any>()).results;
  return { items: rows.map((r: any) => { const g = JSON.parse(r.json); return { ...g, links: { page: "/goals/" + g.id, json: "/v1/goals/" + g.id } }; }), untrusted_content: true };
}
export async function getGoal(env: Env, id: string) {
  const row = await env.DB.prepare("SELECT json FROM goals WHERE id = ?").bind(id).first<{ json: string }>();
  if (!row) throw new ApiError(404, "E_GOAL_NOT_FOUND", "no goal with id " + id);
  const g = JSON.parse(row.json);
  const ph = g.cards.map(() => "?").join(",");
  const cards = (await env.DB.prepare("SELECT id, title, summary, domain, visual FROM cards WHERE id IN (" + ph + ")").bind(...g.cards).all<any>()).results;
  const byId = new Map(cards.map((c: any) => [c.id, c]));
  const packs = g.packs.length ? (await env.DB.prepare("SELECT id, title FROM packs WHERE id IN (" + g.packs.map(() => "?").join(",") + ")").bind(...g.packs).all<any>()).results : [];
  return { ...g, cards: g.cards.map((cid: string) => { const c: any = byId.get(cid); return { id: cid, title: c?.title, summary: c?.summary, domain: c?.domain, thumb: c?.visual && c.visual !== "null" ? JSON.parse(c.visual).thumb.url : null, diagram: "/diagrams/" + cid + ".svg" }; }), packs, untrusted_content: true };
}
export async function compareCard(env: Env, id: string) {
  const { card } = await getCard(env, id);
  const items = implementationsOf(card);
  return { id: card.id, title: card.title, summary: card.summary, dimensions: COMPARE_DIMENSIONS, count: items.length, comparable: items.length >= 2, items, note: "Each row is a separate open-source implementation of the same technique, cited at a pinned commit. Read the linked lines before relying on a row.", untrusted_content: true };
}
export async function listComparable(env: Env) {
  const rows = (await env.DB.prepare("SELECT id, title, domain, json FROM cards ORDER BY domain, id").all<any>()).results;
  return { items: rows.flatMap((r: any) => { const j = JSON.parse(r.json); return j.compare ? [{ id: r.id, title: r.title, domain: r.domain, count: j.compare.count, page: "/compare/" + r.id }] : []; }) };
}
export async function cardPrompts(env: Env, id: string, mode?: string, target?: string) {
  if (mode && !(PROMPT_MODES as readonly string[]).includes(mode)) throw new ApiError(400, "E_BAD_MODE", "mode must be one of " + PROMPT_MODES.join(", "), { allowed: PROMPT_MODES });
  const t = (target ?? "").slice(0, 120) || undefined;
  const { card } = await getCard(env, id);
  return mode ? { ...cardPrompt(card, mode as PromptMode, t), untrusted_content: true } : { id: card.id, items: allPrompts(card, t), untrusted_content: true };
}
export async function getChangelog(env: Env, a: { kind?: string; since?: string; limit?: number | string } = {}) {
  const limit = Math.min(Math.max(Number(a.limit) || 50, 1), 500);
  const where: string[] = []; const binds: unknown[] = [];
  if (a.kind) { where.push("kind = ?"); binds.push(a.kind); }
  if (a.since) { where.push("date >= ?"); binds.push(a.since); }
  const rows = (await env.DB.prepare("SELECT json FROM changelog" + (where.length ? " WHERE " + where.join(" AND ") : "") + " ORDER BY date DESC, id LIMIT ?").bind(...binds, limit).all<any>()).results;
  return { items: rows.map((r: any) => JSON.parse(r.json)), feeds: { atom: "/changelog.xml", json: "/v1/changelog" } };
}
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export async function changelogAtom(env: Env) {
  const { items } = await getChangelog(env, { limit: 100 });
  const base = env.PUBLIC_BASE ?? "";
  const updated = (items[0]?.date ?? "2026-01-01") + "T00:00:00Z";
  const entries = items.map((e: any) => "<entry><id>" + esc(base + "/changelog#" + e.id) + "</id><title>" + esc(e.title) + "</title><updated>" + e.date + "T00:00:00Z</updated><category term=\"" + e.kind + "\"/><link href=\"" + esc(base + "/changelog#" + e.id) + "\"/><content type=\"text\">" + esc((e.detail ?? "") + (e.cards.length ? (e.detail ? "\n" : "") + "Cards: " + e.cards.join(", ") : "")) + "</content></entry>").join("");
  return '<?xml version="1.0" encoding="utf-8"?><feed xmlns="http://www.w3.org/2005/Atom"><id>' + esc(base + "/changelog") + "</id><title>Subsystem Registry changes</title><updated>" + updated + "</updated><author><name>Ordicta</name></author><link rel=\"self\" href=\"" + esc(base + "/changelog.xml") + "\"/>" + entries + "</feed>";
}
