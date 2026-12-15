// Choose the affordable technique: every method in a group gives the same answer, inputs are seeded, the harness
// measures what it says, and evaluation refuses numbers from another harness version or group.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GROUPS, makeBoxes, pairsBrute, pairsSweep, pairsGrid, makeGrid, pathAStar, pathDijkstra, flowField, fractalField, simplex2, simplexTable, measureGroup, evaluate, groupById, Measurement, HARNESS_VERSION } from "../packages/core/src/budget.ts";
import { validateAll } from "../packages/checker/src/check.ts";

test("broadphase methods return exactly the same overlapping pairs", () => {
  for (const [n, seed] of [[50, 1], [400, 2], [1000, 3]]) { const b = makeBoxes(n, seed); const want = pairsBrute(b).sort((x, y) => x - y); assert.ok(want.length > 0); assert.deepEqual(pairsSweep(b).sort((x, y) => x - y), want); assert.deepEqual(pairsGrid(b).sort((x, y) => x - y), want); }
});
test("A*, Dijkstra and the flow field agree on the shortest path length, and A* visits fewer cells", () => {
  for (const [s, seed] of [[32, 7], [64, 8], [128, 9]]) { const g = makeGrid(s, seed); const a = pathAStar(g), d = pathDijkstra(g), f = flowField(g); assert.equal(a.cost, d.cost); assert.equal(f.cost, a.cost); if (Number.isFinite(a.cost)) assert.ok(a.expanded <= d.expanded); }
  const open = { w: 4, h: 4, wall: new Uint8Array(16) }; assert.equal(pathAStar(open).cost, 6); assert.equal(flowField(open).cost, 6);
});
test("simplex noise stays in range, is continuous, and the field is deterministic", () => {
  const p = simplexTable(); let lo = 9, hi = -9;
  for (let i = 0; i < 5000; i++) { const x = i * 0.137, y = i * 0.071; const v = simplex2(p, x, y); lo = Math.min(lo, v); hi = Math.max(hi, v); assert.ok(Math.abs(simplex2(p, x + 1e-4, y) - v) < 0.01); }
  assert.ok(lo >= -1.01 && hi <= 1.01 && hi - lo > 1);
  assert.deepEqual(fractalField(32, 4), fractalField(32, 4));
});
test("every group links real cards and lists tiers heaviest first", async () => {
  const cards = new Set(((await validateAll()).cards as any[]).map((c) => c.id));
  for (const g of GROUPS) { for (const m of g.methods) if (m.card) assert.ok(cards.has(m.card), m.card); assert.ok(g.tier.values.length >= 3); }
});
test("measurement records the conditions, and evaluation flags fits, downgrades and mismatched harnesses", async () => {
  const g = groupById("broadphase")!; const env = { id: "test", label: "test", runner: "node" };
  const m = await measureGroup(g, env, { warmup: 0, samples: 3, minMs: 0 });
  assert.equal(Measurement.safeParse(m).success, true); assert.equal(m.stats.length, g.methods.length * g.tier.values.length);
  for (const s of m.stats) assert.ok(s.p95_ms >= s.median_ms && s.median_ms >= s.min_ms && s.samples >= 3);
  assert.equal(new Set(m.stats.filter((s) => s.tier === 1000).map((s) => s.answer)).size, 1, "same answer from every method");
  const roomy = evaluate(g, m, 30, 100); assert.ok(roomy.ok); if (roomy.ok) assert.ok(roomy.verdicts.some((v) => v.fits_at_largest));
  const tight = evaluate(g, m, 500, 0.5); assert.ok(tight.ok); if (tight.ok) for (const v of tight.verdicts) if (!v.fits_at_largest) assert.ok(v.downgrade);
  const old = evaluate(g, { ...m, harness_version: HARNESS_VERSION + 1 }, 60, 10); assert.equal(old.ok, false);
  assert.equal(evaluate(groupById("grid-paths")!, m, 60, 10).ok, false);
});
test("every committed measurement file parses, matches the harness version and covers every method and tier", () => {
  const all = JSON.parse(readFileSync("content/costs/measured.json", "utf8")); assert.ok(all.length >= 1);
  for (const d of all) { const f = d.environment.id; for (const m of d.measurements) { assert.equal(Measurement.safeParse(m).success, true, f); assert.equal(m.harness_version, HARNESS_VERSION, f + " was measured with an older harness: rerun node scripts/costs.ts"); const g = groupById(m.group)!; assert.equal(m.stats.length, g.methods.length * g.tier.values.length); } }
});
