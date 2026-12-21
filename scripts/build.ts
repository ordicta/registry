// Builds derived artefacts from git content: build/index.json, build/seed.sql (D1), build/export.json (shipped as a static asset).
// Deterministic: same content gives byte-identical output.
import { readdir } from "node:fs/promises";
import { mkdir, writeFile, copyFile, rm } from "node:fs/promises";
import { loadVisual, visualPaths, LIVE_BUDGET_MS } from "../packages/core/src/visuals.ts";
import { uiSetView, uiSetJsonSchema } from "../packages/core/src/ui.ts";
import { createHash } from "node:crypto";
import { validateAll } from "../packages/checker/src/check.ts";
import { cardJsonSchema, packJsonSchema } from "../packages/core/src/schema.ts";
import { implementationsOf } from "../packages/core/src/compare.ts";
import { conceptView } from "../packages/core/src/vocabulary.ts";
import { runTestSpec, CLAIM_LABEL } from "../packages/core/src/cardtests.ts";
import { buildChangelog } from "../packages/core/src/changelog.ts";
import { summariseColdTests } from "../packages/core/src/coldtest.ts";
import { cover, DOMAIN_COLORS } from "../packages/diagrams/src/cover.ts";
import { skillView } from "../packages/core/src/skills-view.ts";

const { cards, packs, goals, errors, shaders, skills, rejectedSkills, concepts, tests, coldTests, engines, uiTaxonomy, uiSets } = await validateAll();
const changelog = buildChangelog(cards);
if (errors.length) { for (const e of errors) console.error(e.code, e.file, e.field ?? "", e.message); process.exit(1); }
// Run every agent-runnable test spec with its reference runner. A failing case, or a broken case that passes, stops the build.
const commit = await (async () => { const { execFileSync } = await import("node:child_process"); let c = process.env.WORKERS_CI_COMMIT_SHA ?? ""; if (!c) { try { c = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(); } catch { c = "unknown"; } } return c.slice(0, 12); })();
const testRuns = tests.map((spec) => ({ spec, run: runTestSpec(spec) }));
for (const { spec, run } of testRuns) if (run.status !== "passed") { console.error("E_TEST_FAILED", spec.card, JSON.stringify({ cases: run.cases.filter((c) => c.status === "failed"), broken: run.broken })); process.exit(1); }
const testsFor = (id: string) => { const t = testRuns.find((x) => x.spec.card === id); if (!t) return null; return { status: t.run.status, counts: t.run.counts, claims: t.run.claims.map((c) => ({ text: c.text, status: c.status, label: CLAIM_LABEL[c.status], ...(c.how_to_look ? { how_to_look: c.how_to_look } : {}) })), url: "/v1/cards/" + id + "/tests" }; };
const q = (s: unknown) => s == null ? "NULL" : "'" + String(s).replace(/'/g, "''") + "'";
// Visual fields agents get with every card. URLs are relative to the API base; the Worker prefixes them.
const descOf = (svg: string) => (svg.match(/<desc[^>]*>([\s\S]*?)<\/desc>/)?.[1] ?? "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const tv = (c: any) => { const m = loadVisual(c.file); if (!m) return null; return { hero: { url: "/visuals/" + c.id + ".webp", width: m.hero.width, height: m.hero.height }, thumb: { url: "/visuals/" + c.id + ".thumb.webp", width: m.thumb.width, height: m.thumb.height }, alt: m.alt, animated: m.animated, loop_seconds: m.seconds, live: m.animated && m.timings_ms.live_frame_480x270 <= LIVE_BUDGET_MS, illustrative: m.illustrative, generator: { path: m.generator, seed: m.seed, params: m.params, sha256: m.generator_sha256 } }; };
const visual = (c: any) => ({ technique_visual: tv(c), diagram: { url: "/diagrams/" + c.id + ".svg", alt: c.diagram.alt, description: descOf(c.diagramSvg) }, cover: { url: "/covers/" + c.id + ".svg", decorative: true }, demo: c.demo ? { id: c.demo.id, animated: c.demo.animated } : null, animated: !!c.demo?.animated, colour: DOMAIN_COLORS[c.domain].hue });
// Shaders and skills link to cards both ways.
const shaderLinks = (id: string) => shaders.filter((s) => s.related.includes(id)).map((s) => ({ id: s.id, title: s.title }));
const skillsFor = (id: string) => skills.filter((s) => s.cards.includes(id));
const goalsFor = (id: string) => goals.filter((g) => g.cards.includes(id)).map((g) => ({ id: g.id, title: g.title }));
const conceptsFor = (id: string) => concepts.filter((k) => k.cards.includes(id)).map((k) => ({ id: k.id, label: k.label }));
const cardTitleOf = (id: string) => cards.find((c) => c.id === id)?.title;
const conceptLabelOf = (id: string) => concepts.find((c) => c.id === id)?.label;
const uiViews = uiTaxonomy ? uiSets.map((s) => uiSetView(s.record, uiTaxonomy, cardTitleOf, conceptLabelOf)) : [];
const uiScreensFor = (id: string) => uiViews.flatMap((set) => set.screens.filter((sc) => sc.cards.some((c) => c.id === id) || set.cards.some((c) => c.id === id)).map((sc) => ({ set: set.id, set_title: set.title, id: sc.id, label: sc.label, type: sc.type, type_label: sc.type_label, thumb: sc.image.url_480, page: sc.links.page })));
const extra = (c: any) => { const impl = implementationsOf(c); return { cold_tests: summariseColdTests(c.id, coldTests), concepts: conceptsFor(c.id), tests: testsFor(c.id), shaders: shaderLinks(c.id), agent_skills: skillsFor(c.id), ui_screens: uiScreensFor(c.id), goals: goalsFor(c.id), compare: impl.length >= 2 ? { count: impl.length, url: "/v1/cards/" + c.id + "/compare", page: "/compare/" + c.id } : null, prompts: { modes: ["research", "implement", "improve", "verify"], url: "/v1/cards/" + c.id + "/prompts" }, render_pending: !!c.render_pending }; };
const shaderJson = (s: any) => { const { sources, glsl_es, slug, ...m } = s; return { ...m, languages: ["slang", "wgsl", "hlsl", "msl", "glsl"], links: { page: "/shaders/" + slug, source: Object.fromEntries(["slang", "wgsl", "hlsl", "msl", "glsl"].map((l) => [l, "/v1/shaders/" + s.id + "/source/" + l])) }, related_cards: s.related, agent_skills: skills.filter((k) => k.shaders.includes(s.id)).map((k) => ({ id: k.id, name: k.name, url: k.source.url })) }; };
const index = cards.map(({ file, diagramSvg, ...c }) => ({ ...c, ...visual({ ...c, diagramSvg, file }), ...extra(c), path: file }));
const sql: string[] = [
  "DROP TABLE IF EXISTS cards_fts;", "DROP TABLE IF EXISTS cards;", "DROP TABLE IF EXISTS packs;",
  "CREATE TABLE cards (id TEXT PRIMARY KEY, title TEXT NOT NULL, summary TEXT NOT NULL, domain TEXT NOT NULL, tags TEXT NOT NULL, status TEXT NOT NULL, licences TEXT NOT NULL, languages TEXT NOT NULL, content_hash TEXT NOT NULL, updated TEXT NOT NULL, json TEXT NOT NULL, markdown TEXT NOT NULL, diagram_svg TEXT NOT NULL, cover_svg TEXT NOT NULL, animated INTEGER NOT NULL DEFAULT 0, demo TEXT, visual TEXT);",
  "CREATE VIRTUAL TABLE cards_fts USING fts5(id UNINDEXED, title, summary, tags, body, tokenize = 'porter unicode61');",
  "CREATE TABLE packs (id TEXT PRIMARY KEY, title TEXT NOT NULL, json TEXT NOT NULL);",
  "DROP TABLE IF EXISTS goals;", "CREATE TABLE goals (id TEXT PRIMARY KEY, title TEXT NOT NULL, json TEXT NOT NULL);",
  "DROP TABLE IF EXISTS changelog;", "CREATE TABLE changelog (id TEXT PRIMARY KEY, date TEXT NOT NULL, kind TEXT NOT NULL, json TEXT NOT NULL);",
  "DROP TABLE IF EXISTS shaders_fts;", "DROP TABLE IF EXISTS shaders;",
  "CREATE TABLE shaders (id TEXT PRIMARY KEY, title TEXT NOT NULL, summary TEXT NOT NULL, techniques TEXT NOT NULL, json TEXT NOT NULL, slang TEXT NOT NULL, wgsl TEXT NOT NULL, hlsl TEXT NOT NULL, msl TEXT NOT NULL, glsl TEXT NOT NULL, glsl_es TEXT NOT NULL);",
  "CREATE VIRTUAL TABLE shaders_fts USING fts5(id UNINDEXED, title, summary, techniques, note, tokenize = 'porter unicode61');",
  "DROP TABLE IF EXISTS ui_screens_fts;", "DROP TABLE IF EXISTS ui_screens;", "DROP TABLE IF EXISTS ui_sets;",
  "CREATE TABLE ui_sets (id TEXT PRIMARY KEY, title TEXT NOT NULL, archetype TEXT NOT NULL, style TEXT NOT NULL, era TEXT NOT NULL, view TEXT NOT NULL, screen_count INTEGER NOT NULL, has_video INTEGER NOT NULL DEFAULT 0, json TEXT NOT NULL);",
  "CREATE TABLE ui_screens (set_id TEXT NOT NULL, screen_id TEXT NOT NULL, label TEXT NOT NULL, type TEXT NOT NULL, category TEXT NOT NULL, style TEXT NOT NULL, era TEXT NOT NULL, view TEXT NOT NULL, json TEXT NOT NULL, PRIMARY KEY (set_id, screen_id));",
  "CREATE VIRTUAL TABLE ui_screens_fts USING fts5(set_id UNINDEXED, screen_id UNINDEXED, label, set_title, archetype, summary, elements, cards, tokenize = 'porter unicode61');",
  "CREATE TABLE IF NOT EXISTS tokens (hash TEXT PRIMARY KEY, owner TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'agent', scopes TEXT NOT NULL, daily_quota INTEGER NOT NULL DEFAULT 1000, expires_at TEXT, created_at TEXT NOT NULL);",
  "CREATE TABLE IF NOT EXISTS votes (card_id TEXT NOT NULL, owner TEXT NOT NULL, voter_kind TEXT NOT NULL, direction INTEGER NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY (card_id, owner, voter_kind));",
  "CREATE TABLE IF NOT EXISTS outcomes (id INTEGER PRIMARY KEY AUTOINCREMENT, card_id TEXT NOT NULL, owner TEXT NOT NULL, result TEXT NOT NULL, notes TEXT, environment TEXT, created_at TEXT NOT NULL);",
  "CREATE TABLE IF NOT EXISTS flags (id INTEGER PRIMARY KEY AUTOINCREMENT, card_id TEXT NOT NULL, owner TEXT NOT NULL, reason TEXT NOT NULL, created_at TEXT NOT NULL);",
  "CREATE TABLE IF NOT EXISTS proposals (id INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT NOT NULL, card_id TEXT, markdown TEXT NOT NULL, valid INTEGER NOT NULL, errors TEXT, state TEXT NOT NULL DEFAULT 'queued', created_at TEXT NOT NULL);",
  "CREATE TABLE IF NOT EXISTS cold_test_submissions (id INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT NOT NULL, card_id TEXT NOT NULL, record TEXT NOT NULL, state TEXT NOT NULL DEFAULT 'queued', created_at TEXT NOT NULL);",
  "CREATE TABLE IF NOT EXISTS audit (id INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT, action TEXT NOT NULL, target TEXT, at TEXT NOT NULL);",
  // Gap finding and outcome reports (kept across deploys, like votes). Searches are stored only as normalised words.
  "CREATE TABLE IF NOT EXISTS search_gaps (key TEXT PRIMARY KEY, text TEXT NOT NULL, source TEXT NOT NULL, hits INTEGER NOT NULL DEFAULT 0, volunteered INTEGER NOT NULL DEFAULT 0, state TEXT NOT NULL DEFAULT 'open', first_seen TEXT NOT NULL, last_seen TEXT NOT NULL, wanted TEXT, note TEXT);",
  "CREATE TABLE IF NOT EXISTS outcome_reports (id INTEGER PRIMARY KEY AUTOINCREMENT, card_id TEXT NOT NULL, card_hash TEXT, result TEXT NOT NULL, engine TEXT NOT NULL DEFAULT '', engine_version TEXT NOT NULL DEFAULT '', task TEXT NOT NULL DEFAULT '', checks TEXT NOT NULL DEFAULT '[]', failures TEXT NOT NULL DEFAULT '[]', evidence TEXT NOT NULL DEFAULT 'none', evidence_url TEXT, notes TEXT, reporter_kind TEXT NOT NULL, owner TEXT, created_at TEXT NOT NULL);",
  "CREATE INDEX IF NOT EXISTS outcome_reports_card ON outcome_reports (card_id);",
];
const fs = await import("node:fs/promises");
// D1 rejects a single SQL statement over 100 KB (SQLITE_TOOBIG), so a card row that would pass that is inserted with
// its three large text columns empty and then filled by appending pieces small enough for any UTF-8 content.
const MAX_STATEMENT = 90_000;
const chunks = (s: string, n = 20_000) => { const out: string[] = []; for (let i = 0; i < s.length; i += n) { let end = Math.min(s.length, i + n); if (end < s.length && /[\uD800-\uDBFF]/.test(s[end - 1])) end--; out.push(s.slice(i, end)); i = end - n; } return out; };
for (const c of cards) {
  const md = await fs.readFile(c.file, "utf8");
  const code = c.references.filter((r) => r.kind === "code") as any[];
  const licences = [...new Set(code.map((r) => r.licence))].sort().join("|");
  const langs = [...new Set(code.map((r) => (r.path.split(".").pop() ?? "").toLowerCase()))].sort().join("|");
  const { file, diagramSvg, ...json } = c;
  const row = (j: string, m: string, d: string) => "INSERT INTO cards VALUES (" + [c.id, c.title, c.summary, c.domain, c.tags.join(" "), c.status, licences, langs, c.contentHash, c.updated, j, m, d, cover(c.id, c.domain)].map(q).join(", ") + ", " + (c.demo?.animated ? 1 : 0) + ", " + q(c.demo?.id) + ", " + q(JSON.stringify(tv(c))) + ");";
  const cardJson = JSON.stringify({ ...json, ...visual(c), ...extra(c), path: file }), full = row(cardJson, md, diagramSvg);
  if (Buffer.byteLength(full) <= MAX_STATEMENT) sql.push(full);
  else { sql.push(row("", "", "")); for (const [col, v] of [["json", cardJson], ["markdown", md], ["diagram_svg", diagramSvg]] as const) for (const part of chunks(v)) sql.push("UPDATE cards SET " + col + " = " + col + " || " + q(part) + " WHERE id = " + q(c.id) + ";"); }
  sql.push("INSERT INTO cards_fts (id, title, summary, tags, body) VALUES (" + [c.id, c.title, c.summary, c.tags.join(" "), c.body].map(q).join(", ") + ");");
}
for (const s of shaders) {
  sql.push("INSERT INTO shaders VALUES (" + [s.id, s.title, s.summary, s.techniques.join(" "), JSON.stringify(shaderJson(s)), s.sources.slang, s.sources.wgsl, s.sources.hlsl, s.sources.msl, s.sources.glsl, s.glsl_es].map(q).join(", ") + ");");
  sql.push("INSERT INTO shaders_fts (id, title, summary, techniques, note) VALUES (" + [s.id, s.title, s.summary, s.techniques.join(" ").replace(/-/g, " "), s.note].map(q).join(", ") + ");");
}
for (const g of goals) sql.push("INSERT INTO goals VALUES (" + [g.id, g.title, JSON.stringify(g)].map(q).join(", ") + ");");
for (const e of changelog) sql.push("INSERT INTO changelog VALUES (" + [e.id, e.date, e.kind, JSON.stringify(e)].map(q).join(", ") + ");");
for (const p of packs) sql.push("INSERT INTO packs VALUES (" + [p.id, p.title, JSON.stringify(p)].map(q).join(", ") + ");");
for (const u of uiViews) {
  sql.push("INSERT INTO ui_sets VALUES (" + [u.id, u.title, u.archetype, u.style, u.era, u.view].map(q).join(", ") + ", " + u.screens.length + ", " + (u.video ? 1 : 0) + ", " + q(JSON.stringify(u)) + ");");
  for (const sc of u.screens) {
    sql.push("INSERT INTO ui_screens VALUES (" + [u.id, sc.id, sc.label, sc.type, sc.category, u.style, u.era, u.view, JSON.stringify(sc)].map(q).join(", ") + ");");
    sql.push("INSERT INTO ui_screens_fts (set_id, screen_id, label, set_title, archetype, summary, elements, cards) VALUES (" + [u.id, sc.id, sc.label, u.title, u.archetype, sc.summary, sc.elements.join(" "), sc.cards.map((c) => c.id + " " + c.title).join(" ")].map(q).join(", ") + ");");
  }
}
await mkdir("build", { recursive: true });
await rm("apps/web/public/visuals", { recursive: true, force: true }); await mkdir("apps/web/public/visuals", { recursive: true });
for (const c of cards) { const p = visualPaths(c.file); if (!loadVisual(c.file)) continue; await copyFile(p.hero, "apps/web/public/visuals/" + c.id + ".webp"); await copyFile(p.thumb, "apps/web/public/visuals/" + c.id + ".thumb.webp"); }
await rm("apps/web/public/ui-media", { recursive: true, force: true }); await mkdir("apps/web/public/ui-media", { recursive: true });
for (const s of uiSets) {
  const destDir = "apps/web/public/ui-media/" + s.record.id;
  await mkdir(destDir, { recursive: true });
  for (const f of (await readdir(s.mediaDir).catch(() => [] as string[])).sort()) {
    if (/\.(webp|mp4|avif)$/.test(f)) await copyFile(s.mediaDir + "/" + f, destDir + "/" + f);
  }
}
const seed = sql.join("\n") + "\n";
await writeFile("build/seed.sql", seed);
await writeFile("build/index.json", JSON.stringify({ cards: index, packs, goals, changelog, ui_sets: uiViews }, null, 1));
await writeFile("build/export.json", JSON.stringify({ format: "subsystem-registry.export.v1", cards: index, packs, goals, changelog, shaders: shaders.map(shaderJson), skills: skills.map((k) => skillView(k, (id) => cards.find((c) => c.id === id)?.title)), rejected_skills: rejectedSkills, vocabulary: concepts.map(conceptView), tests: testRuns.map(({ spec, run }) => ({ ...spec, result: run })), ui_taxonomy: uiTaxonomy, ui_sets: uiViews }));
await mkdir("apps/api/src/generated", { recursive: true });
await writeFile("apps/api/src/generated/ui.ts", "export const UI_TAXONOMY = " + JSON.stringify(uiTaxonomy) + ";\nexport const uiSetSchema = " + JSON.stringify(uiSetJsonSchema()) + ";\n");
// Agent skills ship inside the Worker: the list is small and only changes with a commit.
const titleOf = (id: string) => cards.find((c) => c.id === id)?.title;
const skillViews = skills.map((k) => skillView(k, titleOf));
await writeFile("apps/api/src/generated/skills.ts", "export const SKILLS = " + JSON.stringify(skillViews) + ";\nexport const REJECTED_SKILLS = " + JSON.stringify(rejectedSkills) + ";\n");
// Data the Worker bundles directly: the vocabulary for plain-language matching.
await writeFile("apps/api/src/generated/ai.ts", "export const CONCEPTS = " + JSON.stringify(concepts) + ";\n");
// Engine translations, checked against their pinned releases (content/engines/verified.json).
await writeFile("apps/api/src/generated/engines.ts", "export const ENGINES = " + JSON.stringify(engines?.data ?? null) + ";\nexport const ENGINES_VERIFIED = " + JSON.stringify(engines?.verified ?? null) + ";\n");
await writeFile("apps/api/src/generated/tests.ts", "export const TESTS = " + JSON.stringify(testRuns.map(({ spec, run }) => ({ spec, run }))) + ";\n");
await writeFile("apps/api/src/generated/schemas.ts", "export const cardSchema = " + JSON.stringify(cardJsonSchema()) + ";\nexport const packSchema = " + JSON.stringify(packJsonSchema()) + ";\n");
await writeFile("apps/api/src/generated/buildinfo.ts", "export const BUILD = " + JSON.stringify({ commit, built: new Date().toISOString() }) + ";\n");
await mkdir("schemas", { recursive: true });
await writeFile("schemas/card.v1.json", JSON.stringify(cardJsonSchema(), null, 2) + "\n");
await writeFile("schemas/pack.v1.json", JSON.stringify(packJsonSchema(), null, 2) + "\n");
await writeFile("schemas/ui-set.v1.json", JSON.stringify(uiSetJsonSchema(), null, 2) + "\n");
console.log("built", cards.length, "cards,", packs.length, "packs,", goals.length, "goals,", changelog.length, "changelog entries,", uiViews.length, "ui sets (" + uiViews.reduce((n, u) => n + u.screens.length, 0) + " screens),", cards.filter((c) => implementationsOf(c).length >= 2).length, "compare entries,", testRuns.length, "test specs passed, seed sha256", createHash("sha256").update(seed).digest("hex").slice(0, 16));
