import { loadVisual } from "../../core/src/visuals.ts";
// Checker CLI. Exit codes: 0 ok, 1 schema or content errors, 2 citation failures, 3 broken doc links.
// Flags: --offline (schema only), --links (also check doc URLs), --json, --root <dir>, --local-repos <json map owner/repo -> dir>
import { validateAll, checkCitations, checkLinks } from "./check.ts";
import { implementationsOf } from "../../core/src/compare.ts";
import { localGitFetcher, githubFetcher } from "./source.ts";

const args = process.argv.slice(2);
const flag = (f: string) => args.includes(f);
const val = (f: string) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
const root = val("--root") ?? "content";
const local = val("--local-repos");
const fetcher = local ? localGitFetcher(JSON.parse(local)) : githubFetcher;
const json = flag("--json");
const report: any = { root };
const { cards, packs, goals, errors, shaders, skills, rejectedSkills, uiSets } = await validateAll(root);
report.shaders = { count: shaders.length, compiled: Object.fromEntries(["slang", "wgsl", "hlsl", "msl", "glsl"].map((l) => [l, shaders.filter((s: any) => /^(compiled|validated)/.test(String(s.compile[l]))).length])) };
report.skills = { count: skills.length, cards: new Set(skills.flatMap((s: any) => s.cards)).size, rejected: rejectedSkills.length };
report.ui = { sets: uiSets.length, screens: uiSets.reduce((n: number, s: any) => n + s.record.screens.length, 0) };
report.cards = cards.length; report.packs = packs.length; report.errors = errors;
report.goals = goals.length; report.implementations = cards.reduce((n: number, c: any) => n + (c.implementations?.length ?? 0), 0); report.compare = cards.filter((c: any) => implementationsOf(c).length >= 2).length;
report.visuals = { pending: cards.filter((c: any) => c.render_pending).map((c: any) => c.id), technique: cards.filter((c: any) => loadVisual(c.file)).length, diagrams: cards.filter((c: any) => c.diagram).length, demos: cards.filter((c: any) => c.demo).map((c: any) => c.id), animated: cards.filter((c: any) => c.demo?.animated).map((c: any) => c.id) };
let code = errors.length ? 1 : 0;
if (!flag("--offline") && code === 0) {
  const cites = await checkCitations(cards, fetcher);
  report.citations = { checked: cites.length, failed: cites.filter((c) => !c.ok) };
  if (report.citations.failed.length) code = 2;
}
if (flag("--links") && code === 0) { report.links = await checkLinks(cards); if (report.links.bad.length) code = 3; }
if (json) console.log(JSON.stringify(report, null, 2));
else {
  console.log("cards: " + report.cards + ", packs: " + report.packs);
  console.log("technique visuals: " + report.visuals.technique + "/" + report.cards + ", renders pending: " + report.visuals.pending.length);
  console.log("goals: " + report.goals + ", implementations: " + report.implementations + ", cards with 2+ implementations to compare: " + report.compare);
  console.log("diagrams: " + report.visuals.diagrams + "/" + report.cards + ", demos: " + report.visuals.demos.length + ", animated: " + report.visuals.animated.length);
  for (const id of report.visuals.animated) console.log("ANIMATED " + id);
  console.log("shaders: " + report.shaders.count + ", agent skills: " + report.skills.count + " (on " + report.skills.cards + " cards), rejected skills: " + report.skills.rejected);
  console.log("ui reference sets: " + report.ui.sets + " (" + report.ui.screens + " screens)");
  for (const e of errors) console.log("ERROR " + e.code + " " + e.file + (e.field ? " [" + e.field + "]" : "") + ": " + e.message);
  if (report.citations) { console.log("citations checked: " + report.citations.checked + ", failed: " + report.citations.failed.length); for (const f of report.citations.failed) console.log("FAIL " + f.code + " " + f.card + " " + f.repo + "/" + f.path + "#L" + f.lines.join("-L") + ": " + f.message); }
  if (report.links) { console.log("doc links checked: " + report.links.checked + ", broken: " + report.links.bad.length); for (const b of report.links.bad) console.log("BROKEN " + b.status + " " + b.url); }
  console.log(code === 0 ? "OK" : "FAILED (exit " + code + ")");
}
process.exit(code);
