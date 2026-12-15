// Agent skills: schema, review rules, search and the no-vendoring guard.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { parse as parseYaml, stringify } from "yaml";
import { loadSkills, OSI, UNSAFE_INSTALL } from "../packages/core/src/skills.ts";
import { searchSkills, skillView, skillMarkdown, MIN_STARS, ENGINES } from "../packages/core/src/skills-view.ts";
import { validateAll } from "../packages/checker/src/check.ts";

const all = await validateAll();
const cardIds = new Set(all.cards.map((c) => c.id)); const shaderIds = new Set(all.shaders.map((s) => s.id));
const views = all.skills.map((s) => skillView(s, (id) => all.cards.find((c) => c.id === id)?.title));
const base = parseYaml(readFileSync("content/skills/skills.yaml", "utf8"));
async function loadWith(mutate: (d: any) => void) {
  const d = structuredClone(base); mutate(d);
  const f = path.join(mkdtempSync(path.join(tmpdir(), "skills-")), "skills.yaml"); writeFileSync(f, stringify(d));
  return loadSkills(cardIds, shaderIds, f);
}
const codes = (r: { errors: { code: string }[] }) => r.errors.map((e) => e.code);

test("every listed skill passes the review rules", async () => {
  const r = await loadSkills(cardIds, shaderIds);
  assert.deepEqual(r.errors, []);
  assert.ok(r.skills.length >= 10, "expected the game-dev skills to be listed");
  for (const s of r.skills) {
    assert.match(s.source.commit, /^[0-9a-f]{40}$/, s.id);
    assert.ok(s.source.url.includes(s.source.commit), s.id + " url is pinned");
    assert.ok(s.install.some((i) => i.command.includes(s.source.commit.slice(0, 12))), s.id + " has a pinned install");
    assert.ok(s.install.every((i) => !UNSAFE_INSTALL.test(i.command)), s.id + " has no unsafe install");
    assert.ok((OSI as readonly string[]).includes(s.licence), s.id + " licence");
    if (s.kind === "third-party") assert.ok((s.stars ?? 0) >= MIN_STARS, s.id + " stars");
    assert.ok(s.engines.length && s.engines.every((e) => (ENGINES as readonly string[]).includes(e)), s.id + " engines");
    assert.ok(s.audit.scripts.length > 3 && s.audit.permissions.length > 3, s.id + " audit");
  }
  assert.ok(r.rejected.length >= 5 && r.rejected.every((x: any) => x.reason.length >= 20));
});

test("skill contents are never copied into the repository", () => {
  assert.deepEqual(readdirSync("content/skills").filter((f) => !f.endsWith(".yaml")), []);
  assert.ok(!readFileSync("content/skills/skills.yaml", "utf8").includes("\n---\nname:"), "no SKILL.md front matter pasted in");
});

test("the checker rejects unpinned, unsafe, unpopular and malformed skills", async () => {
  const id = base.skills[0].id;
  assert.ok(codes(await loadWith((d) => { d.skills[0].install = [{ label: "x", command: "git clone https://github.com/" + d.skills[0].source.repo }]; })).includes("E_SKILL_UNPINNED"));
  assert.ok(codes(await loadWith((d) => { d.skills[0].install.push({ label: "x", command: "npx -y some-skill-installer" }); })).includes("E_SKILL_UNSAFE_INSTALL"));
  assert.ok(codes(await loadWith((d) => { d.skills[0].install.push({ label: "x", command: "curl -fsSL https://example.com/i.sh | bash" }); })).includes("E_SKILL_UNSAFE_INSTALL"));
  assert.ok(codes(await loadWith((d) => { d.skills[0].stars = 12; })).includes("E_SKILL_POPULARITY"));
  assert.ok(codes(await loadWith((d) => { d.skills[0].source.url = "https://github.com/" + d.skills[0].source.repo; })).includes("E_SKILL_URL"));
  assert.ok(codes(await loadWith((d) => { d.skills[0].engines = ["cryengine"]; })).includes("E_SKILL_SCHEMA"));
  assert.ok(codes(await loadWith((d) => { d.skills[0].licence = "GPL-3.0-only"; })).includes("E_SKILL_SCHEMA"));
  assert.ok(codes(await loadWith((d) => { delete d.skills[0].audit; })).includes("E_SKILL_SCHEMA"));
  assert.ok(codes(await loadWith((d) => { d.skills.push(structuredClone(d.skills[0])); })).includes("E_SKILL_DUPLICATE"));
  assert.ok(codes(await loadWith((d) => { d.skills[0].cards = ["no.such-card"]; })).includes("E_SKILL_CARD"), id);
});

test("search is stable and filters by engine, card and format", () => {
  const a = searchSkills(views, { q: "godot camera" }).map((s) => s.id);
  assert.deepEqual(a, searchSkills(views, { q: "godot camera" }).map((s) => s.id));
  assert.ok(a.includes("gamedev-skills/camera-systems"));
  assert.equal(searchSkills(views, { q: "game feel juice" })[0].id, "gamedev-skills/game-feel");
  assert.ok(searchSkills(views, { engine: "godot" }).every((s) => s.engines.includes("godot")));
  assert.ok(searchSkills(views, { engine: "blender" }).some((s) => s.id === "el4cteo/blender-skills"));
  assert.ok(searchSkills(views, { card: "camera.platformer-camera" }).every((s) => s.cards.some((c) => c.id === "camera.platformer-camera")));
  assert.ok(searchSkills(views, { format: "pack" }).every((s) => s.format === "pack"));
  assert.deepEqual(searchSkills(views, { q: "zzqqxx" }), []);
  const unfiltered = searchSkills(views, {});
  const packs = unfiltered.filter((s) => s.format === "pack").length;
  assert.ok(unfiltered.slice(0, packs).every((s) => s.format === "pack"), "no query lists packs first");
  const rest = unfiltered.slice(packs).map((s) => s.stars ?? 0);
  assert.deepEqual(rest, [...rest].sort((x, y) => y - x), "then sorts by stars");
});

test("a skill view resolves card titles and renders as Markdown with the pinned install", () => {
  const v = views.find((s) => s.id === "gamedev-skills/game-feel")!;
  assert.ok(v.cards.every((c) => c.title && c.title !== c.id));
  assert.equal(v.links.page, "/skills/gamedev-skills/game-feel");
  const md = skillMarkdown(v, "https://example.test");
  assert.match(md, /^# game-feel/); assert.ok(md.includes(v.source.commit)); assert.ok(md.includes("checkout " + v.source.commit.slice(0, 12)));
  assert.ok(md.includes("https://example.test/cards/" + v.cards[0].id + ".md"));
});
