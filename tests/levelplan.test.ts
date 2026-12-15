// Level plans: reachability honours steps, jumps, drops, headroom and the capsule radius; squeezes, sightlines and
// blind stretches are measured on the route; bad plans are refused with the field named.
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkLevel, sampleLevel, clearanceMap, canSee, LevelPlan, levelText } from "../packages/core/src/levelplan.ts";

const capsule = { radius: 0.4, height: 1.8, max_step: 0.45, jump_height: 0, max_drop: 2, eye_height: 1.6 };
/** Builds a plan from rows of characters: . floor 0, # wall 4 m, _ pit, digits are heights in metres. */
const grid = (rows: string[], extra: Record<string, unknown> = {}) => ({ cell_m: 1, heights: rows.map((r) => [...r].map((ch) => (ch === "." ? 0 : ch === "#" ? 4 : ch === "_" ? null : Number(ch)))), capsule, start: [1, 1], goal: [rows[0].length - 2, 1], ...extra });
const by = (r: ReturnType<typeof checkLevel>, id: string) => r.checks.find((c) => c.id === id)!;

test("the sample level is reachable through its checkpoint and passes its own requirements", () => {
  const r = checkLevel(sampleLevel()); assert.equal(r.verdict, "works for this capsule"); assert.equal(r.counts.fail, 0);
  const p = sampleLevel(); assert.deepEqual(r.route![0], p.start); assert.deepEqual(r.route!.at(-1), p.goal); assert.ok(r.route!.some((c) => c[0] === p.checkpoints[0][0] && c[1] === p.checkpoints[0][1]));
  assert.match(levelText(r), /Narrowest squeeze: PASS/);
});
test("clearance is the distance to the nearest rise taller than a step, and a wide capsule does not fit a one-cell gap", () => {
  const rows = ["#######", "#..#..#", "#.....#", "#..#..#", "#######"];
  const cm = clearanceMap(LevelPlan.parse(grid(rows))); assert.equal(cm.clearance[2][3], 0.5); assert.equal(cm.clearance[1][1], 0.5);
  assert.equal(checkLevel(grid(rows, { start: [1, 2], goal: [5, 2] })).checks[0].status, "pass");
  const fat = checkLevel(grid(rows, { start: [1, 2], goal: [5, 2], capsule: { ...capsule, radius: 0.6 } })); assert.equal(by(fat, "reachable").status, "fail");
  const lowStep = grid(["#####", "#.1.#", "#####"], { start: [1, 1], goal: [3, 1] }); assert.equal(clearanceMap(LevelPlan.parse(lowStep)).clearance[1][1], 0.5, "a 1 m rise counts as a wall from the low side");
});
test("steps, jumps and drops", () => {
  const ledge = ["######", "#..1.#", "######"]; const g = { start: [1, 1], goal: [4, 1] };
  assert.equal(by(checkLevel(grid(ledge, g)), "reachable").status, "fail");
  const jump = checkLevel(grid(ledge, { ...g, capsule: { ...capsule, jump_height: 1.2, radius: 0.3 } })); assert.equal(by(jump, "reachable").status, "pass"); assert.match(by(jump, "jumps").found, /^1 /);
  assert.equal(by(checkLevel(grid(ledge, { ...g, capsule: { ...capsule, jump_height: 1.2, radius: 0.3 }, requirements: { allow_jumps: false } })), "reachable").status, "fail");
  const cliff = ["######", "#3..0#", "######"]; const cg = { start: [1, 1], goal: [4, 1], capsule: { ...capsule, radius: 0.3, max_drop: 4 } };
  const down = checkLevel(grid(cliff, cg)); assert.equal(by(down, "reachable").status, "pass"); assert.match(by(down, "drops").found, /^3 m at \[2,1\]/);
  assert.equal(by(checkLevel(grid(cliff, { ...cg, capsule: { ...cg.capsule, max_drop: 2 } })), "reachable").status, "fail", "a 3 m drop is over a 2 m limit");
  assert.equal(by(checkLevel(grid(cliff, { ...cg, start: [4, 1], goal: [1, 1] })), "reachable").status, "fail", "and cannot be climbed back");
});
test("pits, headroom and no corner cutting", () => {
  assert.equal(by(checkLevel(grid(["#####", "#._.#", "#####"], { start: [1, 1], goal: [3, 1], capsule: { ...capsule, radius: 0.3 } })), "reachable").status, "fail");
  const tunnel = grid(["#####", "#...#", "#####"], { start: [1, 1], goal: [3, 1], capsule: { ...capsule, radius: 0.3 }, ceilings: [[null, null, null, null, null], [null, null, 1.5, null, null], [null, null, null, null, null]] });
  assert.equal(by(checkLevel(tunnel), "reachable").status, "fail"); assert.equal(by(checkLevel({ ...tunnel, capsule: { ...capsule, radius: 0.3, height: 1.4 } }), "reachable").status, "pass");
  const diag = checkLevel(grid(["####", "#.##", "##.#", "####"], { start: [1, 1], goal: [2, 2], capsule: { ...capsule, radius: 0.3 } })); assert.equal(by(diag, "reachable").status, "fail", "squeezing between two diagonal walls is not allowed");
});
test("sightlines and the longest blind stretch", () => {
  const p = LevelPlan.parse(grid(["#########", "#.......#", "#...#...#", "#.......#", "#########"], { start: [1, 1], goal: [7, 1] }));
  assert.equal(canSee(p, [1, 2], 1.6, [7, 2], 1), false, "a 4 m wall hides a 1 m post"); assert.equal(canSee(p, [1, 2], 1.6, [7, 2], 12), true, "but not a 12 m tower"); assert.equal(canSee(p, [1, 1], 1.6, [7, 1], 1), true);
  const r = checkLevel({ ...grid(["##########", "#........#", "#######.##", "#........#", "##########"], { start: [1, 1], goal: [1, 3], capsule: { ...capsule, radius: 0.3 } }), landmarks: [{ name: "Post", at: [1, 1], height: 1 }], requirements: { max_blind_m: 3 } });
  assert.equal(by(r, "reachable").status, "pass"); assert.equal(by(r, "blind").status, "fail"); assert.ok(by(r, "blind").at!.length > 3);
});
test("bad plans are refused with the field named", () => {
  const bad = (x: unknown, path: string) => { const e = LevelPlan.safeParse(x); assert.equal(e.success, false); assert.ok(!e.success && e.error.issues.some((i) => i.path.join(".").startsWith(path)), path); };
  bad(grid(["...", ".."]), "heights"); bad(grid(["...", "..."], { goal: [5, 0] }), "goal"); bad({ ...grid(["...", "..."]), capsule: { ...capsule, radius: -1 } }, "capsule.radius"); bad({ ...grid(["...", "..."]), extra: 1 }, "");
  bad(grid(Array(65).fill(".".repeat(3))), "heights");
});
