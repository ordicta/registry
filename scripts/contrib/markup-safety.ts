// Markup safety check for contributions: SVG diagrams and Markdown/HTML in cards and docs.
// Reads files as data only. Exit code 1 when anything unsafe is found.
//
// usage: node scripts/contrib/markup-safety.ts --files <list.txt> [--root <dir>] [--json out.json]
import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

export type Problem = { file: string; line: number; reason: string };

const SVG_RULES: [RegExp, string][] = [
  [/<\s*script\b/i, "SVG contains a <script> element"],
  [/<\s*foreignObject\b/i, "SVG contains <foreignObject>"],
  [/\son[a-z]+\s*=/i, "SVG contains an event handler attribute (on...)"],
  [/javascript\s*:/i, "SVG contains a javascript: URL"],
  [/data\s*:\s*text\/html/i, "SVG contains a data:text/html URL"],
  [/(?:xlink:)?href\s*=\s*["']\s*(?!#)[^"']+/i, "SVG links to something outside itself (href must be a #fragment or absent)"],
  [/<\s*(image|iframe|embed|object|audio|video|animate|set)\b/i, "SVG contains an embedded or animated external element"],
  [/@import/i, "SVG contains @import"],
  [/url\(\s*["']?\s*(?!#)/i, "SVG references an external url()"],
  [/<!ENTITY/i, "SVG declares an entity"],
  [/<\?xml-stylesheet/i, "SVG references a stylesheet"],
];

const MD_RULES: [RegExp, string][] = [
  [/<\s*(script|iframe|object|embed|form|base|meta|link|style|frame|frameset|applet|svg|math)\b/i, "raw HTML element that can run or load content"],
  [/\son[a-z]+\s*=\s*["']?[^"'\s>]+/i, "HTML event handler attribute (on...)"],
  [/\]\(\s*(?:javascript|data|vbscript|file)\s*:/i, "Markdown link with an unsafe scheme"],
  [/<\s*[a-z][^>]*\s(?:href|src)\s*=\s*["']?\s*(?:javascript|data|vbscript|file)\s*:/i, "HTML link with an unsafe scheme"],
  [/<\s*img\b[^>]*\bsrc\s*=\s*["']?\s*https?:\/\/(?!registry\.ordicta\.com)/i, "remote image in HTML (tracking risk); use a repo file"],
  [/!\[[^\]]*\]\(\s*https?:\/\/(?!registry\.ordicta\.com)/i, "remote image (tracking risk); use a repo file"],
  [/[\u202A-\u202E\u2066-\u2069]/, "bidirectional text override character (can hide content)"],
];

export function checkText(file: string, text: string): Problem[] {
  const rules = /\.svg$/i.test(file) ? SVG_RULES : /\.(md|markdown|ya?ml)$/i.test(file) ? MD_RULES : [];
  const out: Problem[] = [];
  const lines = text.split("\n");
  for (const [re, reason] of rules) {
    for (let i = 0; i < lines.length; i++) {
      let l = lines[i];
      if (!/\.svg$/i.test(file)) l = l.replace(/\x60[^\x60]*\x60/g, ""); // inline code may legitimately show markup
      if (re.test(l)) { out.push({ file, line: i + 1, reason }); break; }
    }
  }
  return out;
}

async function main() {
  const args = process.argv.slice(2);
  const val = (f: string) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
  const root = val("--root") ?? ".";
  const files = val("--files") ? (await readFile(val("--files")!, "utf8")).split("\n").map((s) => s.trim()).filter(Boolean) : args.filter((a) => !a.startsWith("--") && existsSync(a));
  const problems: Problem[] = []; let checked = 0;
  for (const f of files) {
    const p = path.join(root, f); if (!existsSync(p) || !/\.(svg|md|markdown|ya?ml)$/i.test(f)) continue;
    checked++; problems.push(...checkText(f, await readFile(p, "utf8")));
  }
  if (val("--json")) await writeFile(val("--json")!, JSON.stringify({ checked, problems }, null, 1));
  console.log("markup files checked: " + checked + ", problems: " + problems.length);
  for (const p of problems) console.log("- " + p.file + ":" + p.line + " " + p.reason);
  process.exit(problems.length ? 1 : 0);
}
if (process.argv[1] && import.meta.url === new URL("file://" + path.resolve(process.argv[1])).href) await main();
