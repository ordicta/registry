import { loadShaders } from "../../core/src/shaders.ts";
import { loadSkills } from "../../core/src/skills.ts";
import { checkVisuals } from "../../core/src/visuals.ts";
import { readdirSync, existsSync, readFileSync } from "node:fs";
import { parse as parseYaml } from "yaml";
import { validateVocabulary, type Concept } from "../../core/src/vocabulary.ts";
import { validateTestSpec, type TestSpec } from "../../core/src/cardtests.ts";
import { loadCards, loadPacks, loadGoals, allCodeRefs, type Card, type CardError } from "../../core/src/cards.ts";
import { githubFetcher, sliceLines, hashLines, type Fetcher } from "./source.ts";

export interface CitationResult { card: string; repo: string; path: string; lines: [number, number]; ok: boolean; code?: "E_FILE_MISSING" | "E_LINES_OUT_OF_RANGE" | "E_HASH_MISMATCH"; message?: string; }

export async function checkCitations(cards: Card[], fetcher: Fetcher = githubFetcher, concurrency = 8): Promise<CitationResult[]> {
  const jobs = cards.flatMap((c) => allCodeRefs(c).map((r) => ({ c, r })));
  const out: CitationResult[] = new Array(jobs.length);
  let i = 0;
  await Promise.all(Array.from({ length: concurrency }, async () => {
    while (i < jobs.length) {
      const n = i++; const { c, r } = jobs[n];
      const base = { card: c.id, repo: r.repo, path: r.path, lines: r.lines };
      const text = await fetcher(r.repo, r.commit, r.path);
      if (text == null) { out[n] = { ...base, ok: false, code: "E_FILE_MISSING", message: r.path + " not found at " + r.commit.slice(0, 7) }; continue; }
      const ex = sliceLines(text, r.lines[0], r.lines[1]);
      if (ex == null) { out[n] = { ...base, ok: false, code: "E_LINES_OUT_OF_RANGE", message: "lines " + r.lines.join("-") + " not in file" }; continue; }
      out[n] = hashLines(ex) === r.sha256 ? { ...base, ok: true } : { ...base, ok: false, code: "E_HASH_MISMATCH", message: "cited lines differ from the recorded hash" };
    }
  }));
  return out;
}

export async function checkLinks(cards: Card[], concurrency = 6) {
  const urls = [...new Set(cards.flatMap((c) => c.references.filter((r) => r.kind === "doc").map((r) => (r as { url: string }).url)))].sort();
  const bad: { url: string; status: number | string }[] = [];
  let i = 0;
  await Promise.all(Array.from({ length: concurrency }, async () => {
    while (i < urls.length) {
      const url = urls[i++];
      try {
        let res = await fetch(url, { method: "HEAD", redirect: "follow", headers: { "user-agent": "subsystem-registry-checker" } });
        if (res.status >= 400) res = await fetch(url, { redirect: "follow", headers: { "user-agent": "subsystem-registry-checker" } });
        if (res.status >= 400 && ![401, 403, 429].includes(res.status)) bad.push({ url, status: res.status });
      } catch (e) { bad.push({ url, status: (e as Error).message }); }
    }
  }));
  return { checked: urls.length, bad };
}

export async function validateAll(root = "content") {
  const { cards, errors } = await loadCards(root + "/cards");
  const p = await loadPacks(cards, root + "/packs");
  const ids = new Set(cards.map((c) => c.id));
  const sh = await loadShaders(ids, root + "/shaders");
  const sk = await loadSkills(ids, new Set(sh.shaders.map((s) => s.id)), root + "/skills/skills.yaml");
  const g = await loadGoals(cards, p.packs, root + "/goals");
  const v = loadVocabulary(ids, root + "/vocabulary/concepts.yaml");
  const t = loadTests(ids, root + "/tests");
  return { cards, packs: p.packs, goals: g.goals, shaders: sh.shaders, skills: sk.skills, rejectedSkills: sk.rejected, concepts: v.concepts, tests: t.tests, errors: [...errors, ...p.errors, ...g.errors, ...sh.errors, ...sk.errors, ...v.errors, ...t.errors, ...(hasVisuals(root + "/cards") ? checkVisuals(cards) : [])] as CardError[] };
}

/** The vocabulary is optional for a content tree (test fixtures have none); when present it must validate. */
export function loadVocabulary(cardIds: Set<string>, file: string): { concepts: Concept[]; errors: CardError[] } {
  if (!existsSync(file)) return { concepts: [], errors: [] };
  let data: unknown; try { data = parseYaml(readFileSync(file, "utf8")); } catch (e) { return { concepts: [], errors: [{ file, code: "E_YAML", message: (e as Error).message }] }; }
  return validateVocabulary(data, cardIds, file);
}

/** Agent-runnable test specs, one file per card in content/tests (optional for a content tree). */
export function loadTests(cardIds: Set<string>, dir: string): { tests: TestSpec[]; errors: CardError[] } {
  if (!existsSync(dir)) return { tests: [], errors: [] };
  const tests: TestSpec[] = [], errors: CardError[] = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".yaml")).sort()) {
    const file = dir + "/" + f; let data: unknown;
    try { data = parseYaml(readFileSync(file, "utf8")); } catch (e) { errors.push({ file, code: "E_YAML", message: (e as Error).message }); continue; }
    const r = validateTestSpec(data, cardIds);
    for (const m of r.errors) errors.push({ file, code: "E_TEST_SPEC", message: m });
    if (r.spec && f !== r.spec.card + ".yaml") errors.push({ file, code: "E_TEST_SPEC", message: "file name must be " + r.spec.card + ".yaml" });
    else if (r.spec) tests.push(r.spec);
  }
  return { tests, errors };
}

// The technique-visual rule applies to any content tree that has adopted visuals (the real registry always has).
function hasVisuals(dir: string) { if (!existsSync(dir)) return false; return readdirSync(dir).some((d) => { try { return readdirSync(dir + "/" + d).some((f) => f.endsWith(".visual.ts")); } catch { return false; } }); }
