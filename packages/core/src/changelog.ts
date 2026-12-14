// The registry's changelog: dated entries built from curated notes (content/changelog.yaml), card write dates and
// the daily re-check history (content/recheck/history.json). Newest first. Format is the registry's own.
import { readFileSync, existsSync } from "node:fs";
import { parse } from "yaml";
export const CHANGE_KINDS = ["cards", "feature", "recheck", "audit", "fix"] as const;
export interface Change { id: string; date: string; kind: (typeof CHANGE_KINDS)[number]; title: string; detail: string | null; cards: string[]; }
export function buildChangelog(cards: any[], root = "content"): Change[] {
  const out: Change[] = [];
  const cur = existsSync(root + "/changelog.yaml") ? (parse(readFileSync(root + "/changelog.yaml", "utf8")) ?? []) : [];
  for (const e of cur) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(e.date)) || !(CHANGE_KINDS as readonly string[]).includes(e.kind) || !e.title) throw new Error("changelog.yaml: bad entry " + JSON.stringify(e));
    out.push({ id: "", date: String(e.date), kind: e.kind, title: e.title, detail: e.detail ?? null, cards: e.cards ?? [] });
  }
  const byDay = new Map<string, string[]>();
  for (const c of cards) { const d = c.provenance?.written; if (d) byDay.set(d, [...(byDay.get(d) ?? []), c.id]); }
  for (const [d, ids] of byDay) out.push({ id: "", date: d, kind: "cards", title: ids.length + (ids.length === 1 ? " card" : " cards") + " written", detail: null, cards: ids.sort() });
  const hp = root + "/recheck/history.json";
  if (existsSync(hp)) for (const h of JSON.parse(readFileSync(hp, "utf8"))) {
    const bad = (h.broken ?? []).length, moved = (h.moved ?? []).length;
    out.push({ id: "", date: h.date, kind: h.kind === "audit" ? "audit" : "recheck", title: h.kind === "audit" ? "Second-model audit: " + h.checked + " cards read, " + (h.disputed ?? []).length + " claims disputed" : "Citation re-check: " + h.refs + " pinned lines checked, " + bad + " broken, " + moved + " upstream repos moved on", detail: h.note ?? null, cards: [...new Set([...(h.broken ?? []), ...(h.disputed ?? []), ...(h.stale_cards ?? [])].map((x: any) => typeof x === "string" ? x : x.card))].sort() as string[] });
  }
  const rank = { feature: 0, fix: 1, cards: 2, recheck: 3, audit: 4 } as const;
  out.sort((a, b) => b.date.localeCompare(a.date) || rank[a.kind] - rank[b.kind] || a.title.localeCompare(b.title));
  const seen = new Map<string, number>();
  for (const e of out) { const base = e.date + "-" + e.kind; const n = (seen.get(base) ?? 0) + 1; seen.set(base, n); e.id = base + (n > 1 ? "-" + n : ""); }
  return out;
}
