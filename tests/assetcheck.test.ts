// Asset check: each requirement is checked on its own, answers say where they came from, and anything the inputs
// cannot establish is unknown, never passed. Fixtures: tests/fixtures/assets (made by make-hero.ts, report from the
// Khronos glTF Validator).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkAsset, gltfFacts, glbJson, slimGltf, AssetRequirements, ValidatorReport } from "../packages/core/src/assetcheck.ts";

const gltf = JSON.parse(readFileSync("tests/fixtures/assets/hero.gltf", "utf8"));
const report = ValidatorReport.parse(JSON.parse(readFileSync("tests/fixtures/assets/hero.report.json", "utf8")));
const req = (r: unknown) => AssetRequirements.parse(r);
const by = (res: ReturnType<typeof checkAsset>, id: string) => res.checks.find((c) => c.id === id)!;

test("bounds come from the POSITION accessors through node transforms", () => {
  const f = gltfFacts(gltf); assert.deepEqual(f.bounds, { min: [-0.25, 0, -0.2], max: [0.25, 1.8, 0.2] }); assert.equal(f.triangles, 24); assert.deepEqual(f.materials, ["Body"]); assert.deepEqual(f.animations, ["Idle"]);
  const moved = structuredClone(gltf); moved.nodes[0].translation = [0, -0.9, 0]; moved.nodes[0].scale = [100, 100, 100];
  const g = gltfFacts(moved); assert.equal(g.bounds!.min[1], -0.9); assert.equal(Math.round(g.bounds!.max[1] * 10) / 10, 179.1);
  const rot = structuredClone(gltf); rot.nodes[0].rotation = [Math.SQRT1_2, 0, 0, Math.SQRT1_2]; const r = gltfFacts(rot); assert.ok(Math.abs(r.bounds!.max[2] - 1.8) < 1e-4, "a 90 degree turn about X lays it along Z");
});
test("a good asset passes every check it can make, from the right source", () => {
  const res = checkAsset({ report, gltf, requirements: req({ height_m: { min: 1.5, max: 2.1 }, pivot: "bottom-centre", materials: { max: 2, required_names: ["Body"] }, budget: { max_triangles: 1000, max_draw_calls: 4 }, collision: "named-meshes", collision_convention: "godot", animations: { required: ["Idle"], skinned: false } }) });
  assert.equal(res.counts.fail, 0); assert.equal(res.counts.unknown, 0); assert.equal(res.verdict, "ready to import");
  assert.equal(by(res, "triangles").from, "validator report"); assert.equal(by(res, "pivot").from, "glTF JSON"); assert.equal(by(res, "valid").status, "pass");
});
test("with only a validator report, scale, pivot, names and collision are unknown, not passed", () => {
  const res = checkAsset({ report, requirements: req({ height_m: { min: 1.5, max: 2.1 }, pivot: "bottom-centre", materials: { required_names: ["Body"] }, collision: "named-meshes", animations: { required: ["Idle"] }, budget: { max_triangles: 1000 } }) });
  for (const id of ["scale", "pivot", "material-names", "collision", "animations"]) assert.equal(by(res, id).status, "unknown", id);
  assert.equal(by(res, "triangles").status, "pass"); assert.match(res.verdict, /could not/);
});
test("each failure is reported separately with a useful hint", () => {
  const cm = structuredClone(gltf); cm.nodes[0].scale = [100, 100, 100]; cm.nodes[0].translation = [0, 0, 1]; cm.nodes[1].name = "Hero-collider"; cm.meshes[1].name = "Box";
  const res = checkAsset({ report: { ...report, issues: { ...report.issues, numErrors: 1, messages: [{ code: "ACCESSOR_MIN_MISMATCH", message: "x", severity: 0, pointer: "/accessors/0/min/0" }] } }, gltf: cm, requirements: req({ height_m: { max: 2.1 }, pivot: "bottom-centre", materials: { max: 0, required_names: ["Skin"] }, budget: { max_triangles: 10 }, collision: "named-meshes", collision_convention: "unreal", animations: { required: ["Run"] } }) });
  for (const id of ["valid", "scale", "pivot", "material-count", "material-names", "triangles", "collision", "animations"]) assert.equal(by(res, id).status, "fail", id);
  assert.match(by(res, "scale").note!, /centimetres/); assert.match(by(res, "material-names").note!, /Skin/); assert.match(by(res, "valid").note!, /ACCESSOR_MIN_MISMATCH/);
});
test("glb JSON chunk is read, junk is refused, and slimming keeps the answer the same", () => {
  const json = Buffer.from(JSON.stringify(gltf)); const pad = Buffer.alloc((4 - (json.length % 4)) % 4, 0x20); const chunk = Buffer.concat([json, pad]);
  const head = Buffer.alloc(20); head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(20 + chunk.length, 8); head.writeUInt32LE(chunk.length, 12); head.writeUInt32LE(0x4e4f534a, 16);
  const parsed: any = glbJson(new Uint8Array(Buffer.concat([head, chunk]))); assert.equal(parsed.nodes[0].name, "Hero");
  assert.equal(glbJson(new Uint8Array([1, 2, 3])), null); assert.equal(glbJson(new Uint8Array(40)), null);
  assert.deepEqual(gltfFacts(slimGltf(gltf)), gltfFacts(gltf)); assert.ok(JSON.stringify(slimGltf(gltf)).length < JSON.stringify(gltf).length / 2);
});
test("requirements and reports are validated", () => {
  assert.equal(AssetRequirements.safeParse({ pivot: "top" }).success, false); assert.equal(AssetRequirements.safeParse({ extra: 1 }).success, false);
  assert.equal(ValidatorReport.safeParse({ info: {} }).success, false, "a report needs its issues block");
});
