// Link safety check for contributions (pull requests and card-proposal issues).
// Treats every input as untrusted data: it only reads files and issue text, never runs them.
//
// usage:
//   node scripts/contrib/link-safety.ts --files <list.txt> [--root <dir>] [--base <dir>] [--offline] [--json out.json]
//   node scripts/contrib/link-safety.ts --text <file> [--base <dir>] [--offline] [--json out.json]
//
// Rules: https only; no shorteners, raw IP addresses, punycode/IDN hosts, javascript:/data:/file: links,
// executables, installers or archives; no credentials in the URL; the link must resolve; redirects must stay
// on the same site (www. added or dropped is fine). doi.org, web.archive.org and archive.org may redirect onward.
// A domain that is not already used anywhere in the base branch's content is flagged for maintainer review.
// Exit code 1 when any link is blocked, 0 otherwise (flags do not fail).
import { readFile, writeFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

export type Finding = { level: "block" | "flag"; url: string; where: string; reason: string };

const SHORTENERS = new Set(["bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "buff.ly", "rebrand.ly", "cutt.ly", "shorturl.at", "tiny.cc", "rb.gy", "lnkd.in", "s.id", "v.gd", "t.ly", "bl.ink", "short.io", "trib.al", "dlvr.it", "ift.tt", "adf.ly", "bc.vc", "soo.gd", "clck.ru", "qr.ae", "shorte.st", "po.st", "x.co", "tr.im", "cli.gs", "snip.ly", "lnk.to"]);
const BAD_EXT = /\.(exe|msi|dmg|pkg|apk|app|bat|cmd|com|scr|ps1|sh|bash|jar|dll|so|dylib|deb|rpm|appimage|run|bin|iso|img|vhd|zip|rar|7z|tar|gz|tgz|bz2|xz|zst|cab|arj|lz|lzma)(?:$|[?#])/i;
const REDIRECTORS = new Set(["doi.org", "web.archive.org", "archive.org", "dx.doi.org"]);
const TEXT_EXT = /\.(md|markdown|ya?ml|json|svg|html?|txt|ts|toml)$/i;
const LINK_SCAN_EXT = /\.(md|markdown|svg|ya?ml|txt)$/i;

export function extractLinks(text: string): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(/\b(?:https?|ftp|javascript|data|vbscript|file):[^\s<>"'\x60)\]}|]+/gi)) out.add(m[0].replace(/[.,;:!*]+$/, ""));
  for (const m of text.matchAll(/\]\(\s*([^)\s]+)/g)) { const u = m[1]; if (/^[a-z][a-z0-9+.-]*:/i.test(u) && !/^https?:/i.test(u)) out.add(u); }
  for (const m of text.matchAll(/\b(?:href|src|xlink:href)\s*=\s*["']([^"']+)["']/gi)) { const u = m[1]; if (/^[a-z][a-z0-9+.-]*:/i.test(u) && !/^https?:/i.test(u)) out.add(u); }
  return [...out];
}

const isIpLiteral = (h: string) => /^\d{1,3}(\.\d{1,3}){3}$/.test(h) || h.startsWith("[") || /^0x[0-9a-f]+$/i.test(h) || /^\d+$/.test(h);
const isPrivateHost = (h: string) => h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal") || /^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h) || h === "[::1]";
const stripWww = (h: string) => h.replace(/^www\./, "");

/** Static checks. Returns a block reason, or null when the link passes the static rules. */
export function staticCheck(raw: string): string | null {
  if (/^(javascript|data|vbscript|file|blob):/i.test(raw)) return "unsafe scheme (javascript:, data:, file: and similar are not allowed)";
  let u: URL;
  try { u = new URL(raw); } catch { return "not a valid URL"; }
  if (u.protocol !== "https:") return "must use https (found " + u.protocol.replace(":", "") + ")";
  if (u.username || u.password) return "URL contains credentials";
  const host = u.hostname.toLowerCase();
  if (!host) return "no host";
  if (isIpLiteral(host)) return "raw IP address instead of a domain name";
  if (host.split(".").some((l) => l.startsWith("xn--"))) return "punycode/IDN host (possible lookalike domain)";
  if (/[^\x00-\x7f]/.test(host)) return "non-ASCII host (possible lookalike domain)";
  if (SHORTENERS.has(stripWww(host))) return "link shortener (link the original address instead)";
  if (BAD_EXT.test(u.pathname)) return "link to an executable, installer or archive";
  return null;
}

export async function knownHosts(baseDir: string): Promise<Set<string>> {
  const hosts = new Set<string>();
  const add = (t: string) => { for (const m of t.matchAll(/https:\/\/([^\s\/)"'<>\]\x60]+)/gi)) hosts.add(stripWww(m[1].toLowerCase().replace(/[.,;:*]+$/, "").replace(/:\d+$/, ""))); };
  async function walk(d: string) {
    if (!existsSync(d)) return;
    for (const e of await readdir(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== "node_modules" && e.name !== ".git") await walk(p); }
      else if (TEXT_EXT.test(e.name)) add(await readFile(p, "utf8").catch(() => ""));
    }
  }
  for (const d of ["content", "docs"]) await walk(path.join(baseDir, d));
  for (const f of ["README.md", "NOTICE.md", "CONTRIBUTING.md", "SECURITY.md", "LICENSE-CONTENT.md"]) { const p = path.join(baseDir, f); if (existsSync(p)) add(await readFile(p, "utf8")); }
  return hosts;
}

async function head(url: string): Promise<{ status: number; location: string | null }> {
  const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 15000);
  try {
    let r = await fetch(url, { method: "HEAD", redirect: "manual", signal: ctl.signal, headers: { "user-agent": "ordicta-registry-link-check" } });
    if ([400, 403, 405, 501].includes(r.status)) r = await fetch(url, { method: "GET", redirect: "manual", signal: ctl.signal, headers: { "user-agent": "Mozilla/5.0 (compatible; ordicta-registry-link-check)" } });
    return { status: r.status, location: r.headers.get("location") };
  } finally { clearTimeout(timer); }
}

/** Follows redirects by hand. */
export async function resolveCheck(raw: string): Promise<{ problem: string | null; flagOnly: boolean }> {
  let cur = raw; const seen = new Set<string>(); const startHost = stripWww(new URL(raw).hostname.toLowerCase());
  for (let hop = 0; hop < 6; hop++) {
    const u = new URL(cur);
    if (isPrivateHost(u.hostname.toLowerCase())) return { problem: "points at a private or local address", flagOnly: false };
    let h: { status: number; location: string | null };
    try { h = await head(cur); } catch (e) { return { problem: "could not be reached from CI (" + String((e as any)?.cause?.code ?? (e as Error).name) + "); a maintainer should open it by hand", flagOnly: true }; }
    if (h.status >= 300 && h.status < 400 && h.location) {
      const next = new URL(h.location, cur).toString();
      if (seen.has(next)) return { problem: "redirect loop", flagOnly: false };
      seen.add(next);
      const bad = staticCheck(next); if (bad) return { problem: "redirects to an unsafe address: " + bad, flagOnly: false };
      const nh = stripWww(new URL(next).hostname.toLowerCase());
      if (nh !== startHost && !REDIRECTORS.has(startHost)) return { problem: "redirects to another domain (" + nh + ")", flagOnly: true };
      cur = next; continue;
    }
    if (h.status === 404 || h.status === 410) return { problem: "does not resolve (HTTP " + h.status + ")", flagOnly: false };
    if (h.status === 403 || h.status === 429 || h.status === 999 || h.status >= 500) return { problem: "answered HTTP " + h.status + " to the checker (often bot blocking); a maintainer should open it by hand", flagOnly: true };
    if (h.status >= 400) return { problem: "answered HTTP " + h.status, flagOnly: true };
    return { problem: null, flagOnly: false };
  }
  return { problem: "too many redirects", flagOnly: false };
}

async function main() {
  const args = process.argv.slice(2);
  const val = (f: string) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
  const root = val("--root") ?? "."; const base = val("--base") ?? root; const offline = args.includes("--offline");
  const inputs: { where: string; text: string }[] = [];
  if (val("--text")) inputs.push({ where: path.basename(val("--text")!), text: await readFile(val("--text")!, "utf8") });
  if (val("--files")) {
    for (const f of (await readFile(val("--files")!, "utf8")).split("\n").map((s) => s.trim()).filter(Boolean)) {
      if (!TEXT_EXT.test(f)) continue;
      if (!LINK_SCAN_EXT.test(f) || f.startsWith("tests/fixtures/")) continue; // code and test fixtures are not contributor prose
      const p = path.join(root, f); if (!existsSync(p)) continue;
      inputs.push({ where: f, text: await readFile(p, "utf8") });
    }
  }
  const known = await knownHosts(base);
  const findings: Finding[] = []; const cache = new Map<string, { problem: string | null; flagOnly: boolean }>();
  let checked = 0;
  for (const inp of inputs) {
    for (const link of extractLinks(inp.text)) {
      if (/^https?:\/\/(www\.)?(w3\.org|sitemaps\.org)\//i.test(link)) continue; // XML namespace identifiers, never fetched
      if (/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?/i.test(link) && /^(README\.md|docs\/|CONTRIBUTING\.md|AGENTS\.md)/.test(inp.where)) continue; // local development instructions
      checked++;
      const bad = staticCheck(link);
      if (bad) { findings.push({ level: "block", url: link, where: inp.where, reason: bad }); continue; }
      const host = stripWww(new URL(link).hostname.toLowerCase());
      if (!known.has(host)) findings.push({ level: "flag", url: link, where: inp.where, reason: "domain " + host + " is not in the existing source register; a maintainer should confirm it is a reputable primary source" });
      if (!offline) {
        if (!cache.has(link)) cache.set(link, await resolveCheck(link));
        const r = cache.get(link)!;
        if (r.problem) findings.push({ level: r.flagOnly ? "flag" : "block", url: link, where: inp.where, reason: r.problem });
      }
    }
  }
  const blocks = findings.filter((f) => f.level === "block"), flags = findings.filter((f) => f.level === "flag");
  if (val("--json")) await writeFile(val("--json")!, JSON.stringify({ checked, blocked: blocks.length, flagged: flags.length, findings }, null, 1));
  console.log("links checked: " + checked + ", blocked: " + blocks.length + ", flagged for review: " + flags.length);
  for (const f of findings) console.log("- [" + f.level + "] " + f.where + ": " + f.url.slice(0, 160) + " -- " + f.reason);
  process.exit(blocks.length ? 1 : 0);
}
if (process.argv[1] && import.meta.url === new URL("file://" + path.resolve(process.argv[1])).href) await main();
