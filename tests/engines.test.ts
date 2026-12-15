// Engine translations: every claim is tied to a verified line at the pinned release, and unknown cards are reported as
// not mapped rather than guessed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parse as parseYaml } from "yaml";
import { EnginesFile, Verified, validateEngines, translate, refKey } from "../packages/core/src/engines.ts";
import { validateAll } from "../packages/checker/src/check.ts";

const data = EnginesFile.parse(parseYaml(readFileSync("content/engines/engines.yaml", "utf8")));
const verified = Verified.parse(JSON.parse(readFileSync("content/engines/verified.json", "utf8")));

test("the shipped translations validate against real cards and their verification record", async () => {
  const { cards } = await validateAll(); const ids = new Set(cards.map((c) => c.id));
  assert.deepEqual(validateEngines(data, verified, ids), []);
  assert.ok(data.mappings.length >= 25); for (const e of Object.values(data.engines)) assert.match(e.commit, /^[0-9a-f]{40}$/);
});
test("every supported claim has a source, and every source has a line", () => {
  for (const m of data.mappings) for (const [e, s] of Object.entries(m)) { if (e === "card") continue; const side = s as any;
    if (side.support !== "none") assert.ok(side.refs.length, m.card + " " + e);
    for (const r of side.refs) assert.ok(verified.engines[e].lines[refKey(r)] > 0, m.card + " " + r.symbol); }
});
test("refs that were not verified, or verified at another commit, are refused", () => {
  const ids = new Set(data.mappings.map((m) => m.card));
  assert.ok(validateEngines(data, null, ids).some((p) => /not verified/.test(p)));
  const stale = structuredClone(verified); stale.engines.three.commit = "0".repeat(40); assert.ok(validateEngines(data, stale, ids).some((p) => /three: refs not verified/.test(p)));
  const lost = structuredClone(verified); const k = Object.keys(lost.engines.godot.lines)[0]; delete lost.engines.godot.lines[k]; assert.ok(validateEngines(data, lost, ids).some((p) => /not found in/.test(p)));
  assert.ok(validateEngines(data, verified, new Set()).some((p) => /no such card/.test(p)));
  const bad = structuredClone(parseYaml(readFileSync("content/engines/engines.yaml", "utf8"))); bad.mappings[0].three.support = "built-in"; bad.mappings[0].three.refs = []; assert.equal(EnginesFile.safeParse(bad).success, false, "supported without a source");
});
test("translate links to exact lines and does not guess", () => {
  const r = translate(data, verified, ["rendering.pbr-brdf", "voxels.marching-cubes"], ["godot", "unreal"]);
  assert.deepEqual(r.unknown_engines, ["unreal"]); assert.equal(r.engines.length, 1);
  const pbr = r.items[0].engines[0]; assert.equal(pbr.support, "built-in"); assert.match(pbr.sources[0].url, /^https:\/\/github\.com\/godotengine\/godot\/blob\/[0-9a-f]{40}\/doc\/classes\/BaseMaterial3D\.xml#L\d+$/);
  assert.equal(r.items[1].mapped, false); assert.equal(r.items[1].engines[0].support, "not mapped"); assert.deepEqual(r.items[1].engines[0].sources, []);
});
