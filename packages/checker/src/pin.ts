// Pin a code citation: resolves a line range by pattern at a commit and prints a YAML reference block.
// usage: node packages/checker/src/pin.ts <owner/repo> <commit> <path> <startRegex> [endRegex|+N] [licence]
import { githubFetcher, sliceLines, hashLines } from "./source.ts";

export async function pin(repo: string, commit: string, file: string, startRe: string, end = "+40") {
  const text = await githubFetcher(repo, commit, file);
  if (text == null) throw new Error("not found: " + repo + "@" + commit + ":" + file);
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const s = lines.findIndex((l) => new RegExp(startRe).test(l));
  if (s < 0) throw new Error("start pattern not found: " + startRe + " in " + file);
  let e: number;
  if (end.startsWith("+")) e = Math.min(lines.length - 1, s + Number(end.slice(1)));
  else { const off = lines.slice(s + 1).findIndex((l) => new RegExp(end).test(l)); if (off < 0) throw new Error("end not found: " + end); e = s + 1 + off; }
  const excerpt = sliceLines(text, s + 1, e + 1)!;
  return { repo, commit, path: file, lines: [s + 1, e + 1] as [number, number], sha256: hashLines(excerpt), excerpt };
}

if (import.meta.url === "file://" + process.argv[1]) {
  const [repo, commit, file, startRe, end, licence] = process.argv.slice(2);
  const p = await pin(repo, commit, file, startRe, end);
  console.log(["  - kind: code", "    repo: " + p.repo, "    commit: " + p.commit, "    path: " + JSON.stringify(p.path), "    lines: [" + p.lines.join(", ") + "]", "    sha256: " + p.sha256, "    licence: " + (licence ?? "UNKNOWN")].join("\n"));
}
