// Loads content/engines (optional for a content tree): the translations file and the record of their verification.
import { existsSync, readFileSync } from "node:fs";
import { parse as parseYaml } from "yaml";
import { EnginesFile, Verified, validateEngines } from "../../core/src/engines.ts";

export function loadEngines(cardIds: Set<string>, dir: string): { engines: { data: EnginesFile; verified: Verified } | null; errors: { file: string; code: string; message: string }[] } {
  const file = dir + "/engines.yaml", vfile = dir + "/verified.json";
  if (!existsSync(file)) return { engines: null, errors: [] };
  let raw: unknown; try { raw = parseYaml(readFileSync(file, "utf8")); } catch (e) { return { engines: null, errors: [{ file, code: "E_YAML", message: (e as Error).message }] }; }
  const p = EnginesFile.safeParse(raw); if (!p.success) return { engines: null, errors: p.error.issues.map((i) => ({ file, code: "E_ENGINES", message: i.path.join(".") + ": " + i.message })) };
  let verified: Verified | null = null; if (existsSync(vfile)) { const v = Verified.safeParse(JSON.parse(readFileSync(vfile, "utf8"))); if (!v.success) return { engines: null, errors: [{ file: vfile, code: "E_ENGINES", message: "verified.json is not valid" }] }; verified = v.data; }
  const problems = validateEngines(p.data, verified, cardIds);
  if (problems.length) return { engines: null, errors: problems.map((m) => ({ file, code: "E_ENGINES", message: m })) };
  return { engines: { data: p.data, verified: verified! }, errors: [] };
}
