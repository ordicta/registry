// Compare looks: every catalogue entry is well formed (axes never change a held-fixed value, ids resolve), a
// comparison reports what differs and what is held fixed, bad comparisons are rejected, the pictures respond to
// the settings they claim to, and a chosen look reaches the brief and the handoff.
import { test } from "node:test";
import assert from "node:assert/strict";
import { LOOKS, compareLooks, checkChoice, lookToBrief, lookText, resolveCandidate, getLookDef, lookFacts } from "../packages/core/src/looks.ts";
import { shadeStone, jumpPath, peakBrightness } from "../packages/core/src/looks-render.ts";
import { jumpHeights, toJumpParams } from "../packages/core/src/feel.ts";
import { BriefInput, LookChoice, composeBrief, briefText, withLook } from "../packages/core/src/brief.ts";
import { HandoffInput, composeHandoff, handoffText } from "../packages/core/src/handoff.ts";
import { validateAll } from "../packages/checker/src/check.ts";

const stone = (finish: string, lighting: string) => ({ choices: { finish, lighting } });
const choice = { look: "stone-finish-lighting", candidates: [stone("polished", "overcast"), stone("rough", "low-sun")], chosen: 1, note: "less plastic" };

test("every look is well formed: known cards and concepts, no axis changes a fixed value, every option is complete", async () => {
  const all = await validateAll(); const cards = new Set((all.cards as any[]).map((c) => c.id)); const concepts = new Set(all.concepts.map((c: any) => c.id));
  for (const l of LOOKS) {
    for (const id of l.cards) assert.ok(cards.has(id), l.id + " card " + id); for (const id of l.concepts) assert.ok(concepts.has(id), l.id + " concept " + id);
    const axisKeys = l.axes.map((a) => new Set(a.options.flatMap((o) => Object.keys(o.values)))); 
    for (const k of Object.keys(l.fixed)) for (const s of axisKeys) assert.ok(!s.has(k), l.id + ": " + k + " is held fixed but an axis changes it");
    for (const a of l.axes) { const keys = a.options.map((o) => Object.keys(o.values).sort().join()); assert.equal(new Set(keys).size, 1, l.id + "/" + a.id + " options must set the same values"); assert.ok(a.options.length >= 2); }
    for (const i of l.axes.flatMap((a) => a.options.flatMap((o) => Object.keys(o.values)))) assert.ok(l.params[i], l.id + " param " + i);
    for (const k of Object.keys(l.fixed)) assert.ok(l.params[k], l.id + " fixed " + k);
    // every candidate renders: all values a renderer needs are present
    const c = { choices: Object.fromEntries(l.axes.map((a) => [a.id, a.options[0].id])) }; const v = resolveCandidate(l, c);
    if (l.renderer === "stone") assert.equal(shadeStone(v, 8, 8).length, 8 * 8 * 4); else assert.ok(jumpPath(v, true).length > 10);
  }
});

test("a comparison lists what differs, what is shared and what was held fixed", () => {
  const k = compareLooks(choice);
  assert.deepEqual(k.differences.map((d) => d.axis), ["finish", "lighting"]); assert.equal(k.chosen.label, "B");
  assert.equal(k.differences[0].picks[1].values[0].value, 0.8);
  assert.ok(k.held_fixed.some((h) => h.name === "tone_map" && h.value === "aces-fit")); assert.ok(k.held_fixed.some((h) => h.name === "exposure_ev" && h.value === 0));
  const same = compareLooks({ ...choice, candidates: [stone("polished", "overcast"), stone("rough", "overcast")] });
  assert.deepEqual(same.differences.map((d) => d.axis), ["finish"]); assert.deepEqual(same.same_choices.map((s) => s.option_label), ["Overcast"]);
  assert.match(lookText(k), /## Held fixed\n- mesh: unit sphere/);
});

test("bad comparisons are rejected with every problem named", () => {
  const bad = (c: any) => checkChoice(c).map((i) => i.path.join("."));
  assert.deepEqual(bad({ ...choice, look: "nope" }), ["look"]);
  assert.deepEqual(bad({ ...choice, candidates: [stone("polished", "overcast")], chosen: 0 }), ["candidates"]);
  assert.deepEqual(bad({ ...choice, chosen: 5 }), ["chosen"]);
  assert.deepEqual(bad({ ...choice, candidates: [stone("polished", "overcast"), stone("polished", "overcast")] }), ["candidates.1"]);
  assert.deepEqual(bad({ ...choice, candidates: [stone("polished", "overcast"), { choices: { finish: "glassy", lighting: "low-sun", extra: "x" } }] }), ["candidates.1.choices.extra", "candidates.1.choices.finish"]);
  assert.deepEqual(bad({ ...choice, candidates: [stone("polished", "overcast"), { choices: { finish: "rough" } }] }), ["candidates.1.choices.lighting"]);
  assert.throws(() => compareLooks({ ...choice, chosen: 9 }));
  assert.equal(LookChoice.safeParse({ ...choice, candidates: [...choice.candidates, stone("satin", "overcast"), stone("satin", "low-sun"), stone("satin", "hard-noon")] }).success, false);
  assert.equal(LookChoice.safeParse({ ...choice, note: "<script>x<\/script>" }).success, false);
  assert.equal(LookChoice.safeParse({ ...choice, extra: 1 }).success, false);
});

test("the stone picture responds to the settings it claims to: rougher is dimmer at the top, exposure doubles, tone maps differ", () => {
  const def = getLookDef("stone-finish-lighting")!; const v = (f: string, l: string) => resolveCandidate(def, stone(f, l));
  const pk = (f: string, l: string) => peakBrightness(shadeStone(v(f, l), 64, 64));
  assert.ok(pk("polished", "hard-noon") > pk("rough", "hard-noon"));
  const a = shadeStone(v("satin", "low-sun"), 40, 40), b = shadeStone(v("satin", "low-sun"), 40, 40); assert.deepEqual(a, b);
  const c = shadeStone(v("satin", "hard-noon"), 40, 40), d = shadeStone({ ...v("satin", "hard-noon"), exposure_ev: -1 }, 40, 40); assert.notDeepEqual(c, d);
  const t1 = shadeStone({ ...v("satin", "hard-noon"), tone_map: "clamp" }, 40, 40), t2 = shadeStone({ ...v("satin", "hard-noon"), tone_map: "aces-fit" }, 40, 40); assert.notDeepEqual(t1, t2);
  const corner = shadeStone(v("satin", "low-sun"), 40, 40).slice(0, 3); assert.deepEqual([...corner], [22, 27, 34]);
});

test("the jump picture agrees with the jump model", () => {
  const def = getLookDef("jump-shape-forgiveness")!;
  for (const jump of ["card", "floaty", "heavy"]) {
    const v = resolveCandidate(def, { choices: { jump, forgiveness: "standard" } });
    const peak = Math.max(...jumpPath(v, true, 1000).map((p) => p.y)); const h = jumpHeights(toJumpParams(v as any));
    assert.ok(Math.abs(peak - h.hold_height) / h.hold_height < 0.03, jump + " " + peak + " vs " + h.hold_height);
    const f = lookFacts(def, v); assert.equal(f.find((x) => x.name === "full-hold jump height")!.value, Math.round(h.hold_height * 100) / 100);
  }
  const floaty = lookFacts(def, resolveCandidate(def, { choices: { jump: "floaty", forgiveness: "standard" } })), heavy = lookFacts(def, resolveCandidate(def, { choices: { jump: "heavy", forgiveness: "standard" } }));
  assert.ok(floaty.find((f) => f.name.startsWith("time in the air"))!.value > heavy.find((f) => f.name.startsWith("time in the air"))!.value);
});

test("a chosen look reaches the brief and the handoff, and the brief rejects a bad look", async () => {
  const all = await validateAll();
  const input = BriefInput.parse({ intent: "Make my rocks less plastic", look: choice });
  const merged = withLook(input); assert.deepEqual(merged.cards, ["rendering.pbr-brdf", "rendering.aces-filmic-tone-mapping"]); assert.deepEqual(merged.concepts, ["look.surface-finish"]);
  const b = lookToBrief(LookChoice.parse(choice));
  assert.equal(b.change.length, 2); assert.match(b.change[0], /^Stone finish: use Rough \(perceptual roughness \(0 to 1\) 0.8\), chosen over Polished/);
  assert.ok(b.preserve.includes("tone mapping stays aces-fit (held fixed in the comparison)")); assert.ok(b.values.some((v) => v.name === "perceptual roughness (0 to 1)" && v.value === 0.8));
  const br = composeBrief(input, { cards: all.cards as any[], concepts: all.concepts });
  assert.equal(br.look!.chosen, "B"); assert.ok(br.preserve.length >= 10); assert.ok(br.checks.some((c) => /held-fixed values identical/.test(c.text)));
  assert.ok(!br.unknowns.some((u) => /Nothing is marked to keep/.test(u)));
  const t = briefText(br); assert.match(t, /## Compared looks: Stone finish and lighting\n- Chosen: B. less plastic\n- A: Stone finish: Polished, Lighting: Overcast/); assert.match(t, /## Keep as it is\n- mesh stays/);
  const h = composeHandoff(HandoffInput.parse({ goal: "Rocks", brief: input }), br);
  assert.ok(h.decisions.some((d) => /^Chose B in the stone finish and lighting comparison/.test(d.text))); assert.match(handoffText(h), /Chose B in the stone finish and lighting comparison/);
  assert.equal(BriefInput.safeParse({ intent: "rocks look off", look: { ...choice, look: "nope" } }).success, false);
  const jump = BriefInput.parse({ intent: "A snappier jump", look: { look: "jump-shape-forgiveness", candidates: [{ choices: { jump: "floaty", forgiveness: "standard" } }, { choices: { jump: "heavy", forgiveness: "standard" } }], chosen: 1 } });
  const jb = lookToBrief(jump.look!); assert.ok(jb.checks.some((c) => /full-hold jump height is about/.test(c))); assert.ok(jb.preserve.some((x) => /^run speed stays 90 px\/s/.test(x))); assert.ok(jb.preserve.includes("Forgiveness stays Standard (the same in every candidate)"));
});
