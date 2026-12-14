// Daily citation re-check. Two questions per pinned citation:
//  1. Do the cited lines still hash the same at the pinned commit? (they should; a failure means the repo or file vanished)
//  2. Has upstream moved on? The same lines are fetched at the repo's current head and compared.
// Writes content/recheck/latest.json and appends a one-line summary per day to content/recheck/history.json,
// which the changelog and the /changelog page read. Usage: node scripts/recheck.ts [--no-fail] [--limit-repos n]
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { validateAll, checkCitations } from "../packages/checker/src/check.ts";
import { githubFetcher, sliceLines, hashLines } from "../packages/checker/src/source.ts";
import { allCodeRefs } from "../packages/core/src/cards.ts";

const run = promisify(execFile);
const args = process.argv.slice(2);
const date = process.env.RECHECK_DATE ?? new Date().toISOString().slice(0, 10);
const { cards, errors } = await validateAll();
if (errors.length) { for (const e of errors) console.error(e.code, e.file, e.message); process.exit(1); }

const cites = await checkCitations(cards);
const broken = cites.filter((c) => !c.ok).map((c) => ({ card: c.card, repo: c.repo, path: c.path, lines: c.lines, code: c.code }));

// Upstream heads, one ls-remote per repo, 8 at a time.
const refs = cards.flatMap((c) => allCodeRefs(c).map((r) => ({ card: c.id, ...r })));
const repos = [...new Set(refs.map((r) => r.repo))].sort().slice(0, Number(args[args.indexOf("--limit-repos") + 1]) || undefined);
const heads = new Map<string, string | null>();
const pool = async <T>(xs: T[], n: number, f: (x: T) => Promise<void>) => { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < xs.length) await f(xs[i++]); })); };
await pool(repos, 8, async (repo) => {
  try { const { stdout } = await run("git", ["ls-remote", "https://github.com/" + repo, "HEAD"], { timeout: 30000 }); heads.set(repo, stdout.split("\t")[0] || null); }
  catch { heads.set(repo, null); }
});
const moved: { card: string; repo: string; path: string; lines: [number, number]; pinned: string; head: string | null; state: "changed" | "moved-or-deleted" | "repo-unreachable" }[] = [];
const atHead = refs.filter((r) => heads.has(r.repo) && heads.get(r.repo) !== r.commit);
await pool(atHead, 8, async (r) => {
  const h = heads.get(r.repo)!;
  if (!h) { moved.push({ card: r.card, repo: r.repo, path: r.path, lines: r.lines, pinned: r.commit, head: null, state: "repo-unreachable" }); return; }
  const now = await githubFetcher(r.repo, h, r.path).catch(() => null);
  const ex = now == null ? null : sliceLines(now, r.lines[0], r.lines[1]);
  if (now == null) moved.push({ card: r.card, repo: r.repo, path: r.path, lines: r.lines, pinned: r.commit, head: h, state: "moved-or-deleted" });
  else if (ex == null || hashLines(ex) !== r.sha256) moved.push({ card: r.card, repo: r.repo, path: r.path, lines: r.lines, pinned: r.commit, head: h, state: "changed" });
});
moved.sort((a, b) => a.card.localeCompare(b.card) || a.repo.localeCompare(b.repo) || a.path.localeCompare(b.path));
const staleCards = [...new Set([...broken.map((b) => b.card), ...moved.filter((m) => m.state !== "changed").map((m) => m.card)])].sort();
const latest = { date, refs: cites.length, repos: repos.length, repos_moved_on: [...heads].filter(([r, h]) => h && refs.some((x) => x.repo === r && x.commit !== h)).length, broken, moved, stale_cards: staleCards,
  meaning: { broken: "the pinned lines no longer verify at the pinned commit (repo or file gone); the card needs fixing", changed: "upstream edited the cited lines after the pinned commit; the card is still accurate for its commit but may be behind upstream", "moved-or-deleted": "the file is gone at upstream head; a re-pin is needed to follow upstream" } };
await mkdir("content/recheck", { recursive: true });
await writeFile("content/recheck/latest.json", JSON.stringify(latest, null, 1) + "\n");
const hp = "content/recheck/history.json";
const hist: any[] = existsSync(hp) ? JSON.parse(await readFile(hp, "utf8")) : [];
const entry = { date, kind: "recheck", refs: cites.length, broken: [...new Set(broken.map((b) => b.card))].sort(), moved: [...new Set(moved.map((m) => m.card))].sort(), stale_cards: staleCards };
const keep = hist.filter((h) => !(h.date === date && h.kind === "recheck"));
keep.push(entry); keep.sort((a, b) => a.date.localeCompare(b.date) || a.kind.localeCompare(b.kind));
await writeFile(hp, JSON.stringify(keep.slice(-400), null, 1) + "\n");
console.log(JSON.stringify({ date, refs: cites.length, broken: broken.length, upstream_changed_refs: moved.length, cards_behind_upstream: entry.moved.length, stale_cards: staleCards.length }));
if (broken.length && !args.includes("--no-fail")) process.exit(1);
