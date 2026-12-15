// Builds the markdown summary of a contribution review from the JSON results of each check.
// usage: node scripts/contrib/summary.ts <results-dir> <out.md>
// The results are data written by the checks; nothing in them is executed.
import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const [dir, out] = process.argv.slice(2);
const read = async (f: string) => { const p = path.join(dir, f); if (!existsSync(p)) return null; try { return JSON.parse(await readFile(p, "utf8")); } catch { return null; } };
const status = existsSync(path.join(dir, "status.txt")) ? (await readFile(path.join(dir, "status.txt"), "utf8")) : "";
const st: Record<string, string> = {}; for (const l of status.split("\n")) { const [k, v] = l.split("="); if (k) st[k.trim()] = (v ?? "").trim(); }
const esc = (s: unknown) => String(s ?? "").replace(/[<>|]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "|": "\\|" })[c]!).replace(/@/g, "@\u200b").slice(0, 300);

const links = await read("links.json"); const markup = await read("markup.json"); const guard = await read("paths.json"); const sim = await read("similarity.json");
const prose = sim ? sim.flagged.filter((f: any) => f.kind === "prose").length : null;
const rows: [string, string, string][] = [];
const mark = (v: string | undefined) => v === "pass" ? "pass" : v === "fail" ? "**fail**" : v === "skip" ? "skipped" : "not run";
rows.push(["Schema, citations and build checks (`pnpm check`)", mark(st.check), ""]);
rows.push(["Tests (`pnpm test`)", mark(st.test), ""]);
rows.push(["Similarity to Blueprintbin (8 words)", st.similarity === "skip" ? "skipped" : prose === null ? mark(st.similarity) : prose === 0 ? "pass" : "**fail**", prose === null ? "" : prose + " prose matches"]);
rows.push(["Secrets scan of the change (gitleaks)", mark(st.gitleaks), ""]);
rows.push(["Link safety", links ? (links.blocked ? "**fail**" : "pass") : mark(st.links), links ? links.checked + " links, " + links.blocked + " blocked, " + links.flagged + " flagged" : ""]);
rows.push(["Markdown and SVG safety", markup ? (markup.problems.length ? "**fail**" : "pass") : mark(st.markup), markup ? markup.problems.length + " problems" : ""]);
rows.push(["Paths and size limits", guard ? (guard.problems.length ? "**fail**" : guard.needsMaintainer ? "needs maintainer" : "pass") : mark(st.paths), guard ? guard.files + " files changed" : ""]);

const failed = rows.some((r) => r[1].includes("fail"));
const needsMaintainer = !!guard?.needsMaintainer || !!links?.flagged || st.maintainer === "yes";
const labels: string[] = [];
if (failed) labels.push("review: changes needed"); else labels.push("review: checks passed");
if (needsMaintainer) labels.push("needs-maintainer");
if (links?.flagged) labels.push("links: needs review");

const md: string[] = [];
md.push("<!-- contribution-review -->", "## Automated contribution review", "");
md.push(failed ? "**Result: some checks failed.** See the details below and fix them, then push again." : "**Result: all automated checks passed.** A maintainer still reviews the change before anything is merged.", "");
md.push("| Check | Result | Detail |", "| --- | --- | --- |");
for (const r of rows) md.push("| " + r[0] + " | " + r[1] + " | " + r[2] + " |");
md.push("");
const details: string[] = [];
if (links?.findings?.length) { details.push("**Links**", ""); for (const f of links.findings.slice(0, 30)) details.push("- [" + f.level + "] " + esc(f.where) + ": " + esc(f.url) + " (" + esc(f.reason) + ")"); details.push(""); }
if (markup?.problems?.length) { details.push("**Markup**", ""); for (const p of markup.problems.slice(0, 30)) details.push("- " + esc(p.file) + ":" + p.line + " " + esc(p.reason)); details.push(""); }
if (guard && (guard.notes?.length || guard.problems?.length)) { details.push("**Paths and sizes**", ""); for (const n of [...(guard.notes ?? []), ...(guard.problems ?? [])]) details.push("- " + esc(n)); details.push(""); }
if (prose) { details.push("**Similarity**", ""); for (const f of sim.flagged.filter((f: any) => f.kind === "prose").slice(0, 10)) details.push("- " + esc(f.file) + ": " + esc(f.sentence)); details.push(""); }
if (details.length) md.push(...details);
md.push("Labels: " + labels.join(", "), "", "Rules for contributions are in CONTRIBUTING.md. Nothing is merged automatically.");
await writeFile(out, md.join("\n") + "\n");
await writeFile(path.join(dir, "labels.json"), JSON.stringify({ labels, failed, needsMaintainer }));
console.log(md.join("\n"));
