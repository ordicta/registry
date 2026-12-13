// Freshness: compares each pinned citation against the same file at the repo's current head.
// A changed or missing file marks the card "possibly stale". Head commits come from a resolver (git ls-remote by default).
import { execFileSync } from "node:child_process";
import type { Card } from "../../core/src/cards.ts";
import { githubFetcher, sliceLines, hashLines, type Fetcher } from "./source.ts";

export type HeadResolver = (repo: string) => Promise<string>;
export const lsRemoteHead: HeadResolver = async (repo) => execFileSync("git", ["ls-remote", "https://github.com/" + repo, "HEAD"], { encoding: "utf8" }).split("\t")[0];

export async function checkFreshness(cards: Card[], fetcher: Fetcher = githubFetcher, head: HeadResolver = lsRemoteHead) {
  const heads = new Map<string, string>(); const out: { card: string; repo: string; path: string; pinned: string; head: string; state: "current" | "changed" | "moved-or-deleted" }[] = [];
  for (const c of cards) for (const r of c.references) {
    if (r.kind !== "code") continue;
    if (!heads.has(r.repo)) heads.set(r.repo, await head(r.repo));
    const h = heads.get(r.repo)!;
    if (h === r.commit) { out.push({ card: c.id, repo: r.repo, path: r.path, pinned: r.commit, head: h, state: "current" }); continue; }
    const now = await fetcher(r.repo, h, r.path);
    const ex = now == null ? null : sliceLines(now, r.lines[0], r.lines[1]);
    out.push({ card: c.id, repo: r.repo, path: r.path, pinned: r.commit, head: h, state: now == null ? "moved-or-deleted" : ex != null && hashLines(ex) === r.sha256 ? "current" : "changed" });
  }
  return { results: out, stale: [...new Set(out.filter((x) => x.state !== "current").map((x) => x.card))].sort() };
}

if (import.meta.url === "file://" + process.argv[1]) {
  const { loadCards } = await import("../../core/src/cards.ts");
  const { cards } = await loadCards();
  const r = await checkFreshness(cards);
  console.log(JSON.stringify({ checked: r.results.length, possibly_stale: r.stale }, null, 2));
}
