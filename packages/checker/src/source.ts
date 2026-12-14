// Fetches source files at a pinned commit. Two backends: GitHub raw (default) and a local git repo (tests, fixtures).
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";

export type Fetcher = (repo: string, commit: string, file: string) => Promise<string | null>;

const CACHE = path.resolve(".cache/sources");

export const githubFetcher: Fetcher = async (repo, commit, file) => {
  const key = createHash("sha256").update(repo + "@" + commit + ":" + file).digest("hex");
  const cached = path.join(CACHE, key);
  try { return await readFile(cached, "utf8"); } catch {}
  const url = "https://raw.githubusercontent.com/" + repo + "/" + commit + "/" + file.split("/").map(encodeURIComponent).join("/");
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url);
    if (res.status === 404) return null;
    if (res.ok) {
      const text = await res.text();
      await mkdir(CACHE, { recursive: true });
      // write then rename, so a concurrent reader of the same file never sees a half-written copy
      const tmp = cached + "." + process.pid + "." + Math.random().toString(36).slice(2) + ".tmp";
      await writeFile(tmp, text); await rename(tmp, cached);
      return text;
    }
    await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
  }
  throw new Error("fetch failed: " + url);
};

/** Maps "owner/name" to a local git directory. Used by tests and fixture repos. */
export function localGitFetcher(dirs: Record<string, string>): Fetcher {
  return async (repo, commit, file) => {
    const dir = dirs[repo];
    if (!dir) return null;
    try { return execFileSync("git", ["-C", dir, "show", commit + ":" + file], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); }
    catch { return null; }
  };
}

export function sliceLines(text: string, start: number, end: number): string | null {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  if (start < 1 || end < start || end > lines.length) return null;
  return lines.slice(start - 1, end).join("\n");
}

export function hashLines(excerpt: string): string {
  return createHash("sha256").update(excerpt).digest("hex");
}
