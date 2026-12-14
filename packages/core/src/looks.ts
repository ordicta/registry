// Compare looks: the same scene shown under two or more choices, with everything else held fixed, so a person (or an
// agent) can pick a look and carry exactly that choice into a brief. A look is built from independent axes (for
// example stone finish and lighting); a candidate picks one option on every axis; values that no axis changes are held
// fixed and are listed with the comparison. Pure data and functions, shared by the website, API, MCP and CLI.
import { JUMP_DEFAULTS, JUMP_PARAM_SPECS, jumpMetrics, toJumpParams } from "./feel.ts";

export const LOOKS_FORMAT = "subsystem-registry.looks.v1";
export type LookValue = number | string;
export type LookValues = Record<string, LookValue>;
export interface LookParam { label: string; unit: string }
export interface LookOption { id: string; label: string; note: string; values: LookValues }
export interface LookAxis { id: string; label: string; options: LookOption[] }
export interface LookDef {
  id: string; title: string; summary: string; renderer: "stone" | "jump";
  cards: string[]; concepts: string[];
  params: Record<string, LookParam>; axes: LookAxis[]; fixed: LookValues;
  /** The check to run in the person's own engine once a look is chosen. */
  check: string;
}

const STONE_PARAMS: Record<string, LookParam> = {
  mesh: { label: "mesh", unit: "" }, camera: { label: "camera", unit: "" }, base_colour: { label: "base colour (sRGB hex)", unit: "" }, metalness: { label: "metalness (0 or 1)", unit: "" },
  specular_f0: { label: "reflectance at normal incidence (0 to 1)", unit: "" }, relief_seed: { label: "stone relief seed", unit: "" }, relief_depth: { label: "relief depth (0 to 1)", unit: "" },
  key_azimuth: { label: "key light direction around the view", unit: "degrees" }, exposure_ev: { label: "exposure", unit: "stops (EV)" }, tone_map: { label: "tone mapping", unit: "" },
  roughness: { label: "perceptual roughness (0 to 1)", unit: "" }, key_elevation: { label: "key light height above the horizon", unit: "degrees" }, key_intensity: { label: "key light strength (relative)", unit: "" },
  ambient: { label: "ambient light (relative)", unit: "" }, key_temperature: { label: "key light colour temperature", unit: "K" },
};
const STONE_FIXED: LookValues = { mesh: "unit sphere with a fixed stone relief", camera: "front view, orthographic, centred", base_colour: "#8a8378", metalness: 0, specular_f0: 0.04, relief_seed: 7, relief_depth: 0.35, key_azimuth: 35 };
const FINISHES: LookAxis = { id: "finish", label: "Stone finish", options: [
  { id: "polished", label: "Polished", note: "A small, sharp highlight; reads as wet or plastic when used everywhere.", values: { roughness: 0.2 } },
  { id: "satin", label: "Satin", note: "A soft, medium highlight; honed or lightly worn stone.", values: { roughness: 0.45 } },
  { id: "rough", label: "Rough", note: "A broad, dim highlight; weathered rock.", values: { roughness: 0.8 } },
] };
const LIGHTING: LookAxis = { id: "lighting", label: "Lighting", options: [
  { id: "overcast", label: "Overcast", note: "Soft light from high up with a lot of ambient fill.", values: { key_elevation: 65, key_intensity: 1.2, ambient: 0.7, key_temperature: 6500 } },
  { id: "low-sun", label: "Low sun", note: "Warm, strong light near the horizon with little fill.", values: { key_elevation: 20, key_intensity: 2.6, ambient: 0.12, key_temperature: 4500 } },
  { id: "hard-noon", label: "Hard noon", note: "Neutral, strong light from above with deep shadows.", values: { key_elevation: 75, key_intensity: 3.2, ambient: 0.15, key_temperature: 5600 } },
] };
const TONE_MAPS: LookAxis = { id: "tone_map", label: "Tone mapping", options: [
  { id: "clamp", label: "Hard clamp", note: "Anything above white is cut off.", values: { tone_map: "clamp" } },
  { id: "reinhard", label: "Reinhard", note: "A gentle shoulder that never quite reaches white.", values: { tone_map: "reinhard" } },
  { id: "aces-fit", label: "ACES fit", note: "A filmic curve with more contrast in the mid tones.", values: { tone_map: "aces-fit" } },
] };
const EXPOSURES: LookAxis = { id: "exposure", label: "Exposure", options: [
  { id: "under", label: "One stop down", note: "Half the light reaching the tone curve.", values: { exposure_ev: -1 } },
  { id: "normal", label: "Neutral", note: "The scene as lit.", values: { exposure_ev: 0 } },
  { id: "over", label: "One and a half stops up", note: "Bright enough to push highlights past white.", values: { exposure_ev: 1.5 } },
] };
const JUMP_FEELS: LookAxis = { id: "jump", label: "Jump shape", options: [
  { id: "card", label: "Card values", note: "The card's starting values: a quick rise and a moderate fall.", values: { jump_speed: 105, gravity: 900, hold_time: 0.2, apex_band: 40, apex_gravity: 0.5, fall_gravity: 1, max_fall: 160 } },
  { id: "floaty", label: "Floaty", note: "Low gravity and a long hang; the same gravity going down as going up.", values: { jump_speed: 80, gravity: 300, hold_time: 0.25, apex_band: 40, apex_gravity: 0.5, fall_gravity: 1, max_fall: 120 } },
  { id: "heavy", label: "Heavy", note: "High gravity, a short rise and a fast fall.", values: { jump_speed: 150, gravity: 1800, hold_time: 0.12, apex_band: 30, apex_gravity: 0.7, fall_gravity: 2, max_fall: 260 } },
] };
const FORGIVENESS: LookAxis = { id: "forgiveness", label: "Forgiveness", options: [
  { id: "strict", label: "Strict", note: "No coyote time and no jump buffer: presses must be exact.", values: { coyote: 0, buffer: 0 } },
  { id: "standard", label: "Standard", note: "A tenth of a second after a ledge, and a short buffer before landing.", values: { coyote: 0.1, buffer: 0.08 } },
  { id: "generous", label: "Generous", note: "A longer grace period on both sides.", values: { coyote: 0.18, buffer: 0.16 } },
] };
const jumpParams: Record<string, LookParam> = Object.fromEntries(Object.entries(JUMP_PARAM_SPECS).map(([k, s]) => [k, { label: s.label, unit: s.unit }]));
const STONE_CHECK = "Render the chosen look and the ones you rejected from the same mesh, camera, exposure and base colour, side by side, and keep the held-fixed values identical in every render. If the plastic or washed-out look follows the setting you changed, it was that setting.";

export const LOOKS: LookDef[] = [
  {
    id: "stone-finish-lighting", title: "Stone finish and lighting", renderer: "stone",
    summary: "Pick the stone finish from one candidate and the lighting from another. Mesh, camera, exposure, tone mapping and base colour are held fixed, so only the finish and the light differ.",
    cards: ["rendering.pbr-brdf", "rendering.aces-filmic-tone-mapping"], concepts: ["look.surface-finish"],
    params: STONE_PARAMS, axes: [FINISHES, LIGHTING], fixed: { ...STONE_FIXED, exposure_ev: 0, tone_map: "aces-fit" }, check: STONE_CHECK,
  },
  {
    id: "tone-mapping-exposure", title: "Tone mapping and exposure", renderer: "stone",
    summary: "The same lit stone under different tone curves and exposures. Material, light, mesh and camera are held fixed, so only how the brightness is mapped to the screen differs.",
    cards: ["rendering.aces-filmic-tone-mapping", "rendering.pbr-brdf"], concepts: ["look.washed-out-colour"],
    params: STONE_PARAMS, axes: [TONE_MAPS, EXPOSURES],
    fixed: { ...STONE_FIXED, roughness: 0.45, key_elevation: 75, key_intensity: 3.2, ambient: 0.15, key_temperature: 5600 }, check: STONE_CHECK,
  },
  {
    id: "jump-shape-forgiveness", title: "Jump shape and forgiveness", renderer: "jump",
    summary: "Compare how a jump rises and falls, and how forgiving the timing windows are. Run speed and the chart scale are held fixed; the heights and times shown come from the jump model the card's tests use.",
    cards: ["gameplay.platformer-game-feel"], concepts: ["motion.jump-timing"],
    params: { ...jumpParams, chart: { label: "chart scale", unit: "" } }, axes: [JUMP_FEELS, FORGIVENESS], fixed: { run_speed: JUMP_DEFAULTS.run_speed, chart: "time 0 to 1.4 s, height 0 to 140 px, same in every candidate" },
    check: "Fly the same recorded input in your engine under the chosen values and the rejected ones, on flat ground with the same step rate. Compare the tap height, full-hold height, time to the top and time in the air with the numbers shown, and ask the player which feels right.",
  },
];
export const getLookDef = (id: string) => LOOKS.find((l) => l.id === id);
const LABELS = ["A", "B", "C", "D"];

export interface Candidate { label?: string; choices: Record<string, string> }
export interface LookChoiceInput { look: string; candidates: Candidate[]; chosen: number; note?: string }
export interface LookIssue { path: (string | number)[]; message: string }

/** Everything wrong with a comparison, so a caller can report all of it at once. An empty list means it can be compared. */
export function checkChoice(c: LookChoiceInput): LookIssue[] {
  const out: LookIssue[] = []; const def = getLookDef(c.look);
  if (!def) return [{ path: ["look"], message: "unknown look " + String(c.look).slice(0, 60) + "; known looks: " + LOOKS.map((l) => l.id).join(", ") }];
  if (c.candidates.length < 2) out.push({ path: ["candidates"], message: "compare at least two candidates" });
  if (!Number.isInteger(c.chosen) || c.chosen < 0 || c.chosen >= c.candidates.length) out.push({ path: ["chosen"], message: "chosen must be the number of one candidate, from 0 to " + (c.candidates.length - 1) });
  const seen = new Map<string, number>();
  c.candidates.forEach((cand, i) => {
    for (const k of Object.keys(cand.choices)) if (!def.axes.some((a) => a.id === k)) out.push({ path: ["candidates", i, "choices", k], message: "unknown axis " + k.slice(0, 40) + "; axes: " + def.axes.map((a) => a.id).join(", ") });
    for (const a of def.axes) {
      const o = cand.choices[a.id];
      if (o === undefined) out.push({ path: ["candidates", i, "choices", a.id], message: "choose an option for " + a.id + ": " + a.options.map((x) => x.id).join(", ") });
      else if (!a.options.some((x) => x.id === o)) out.push({ path: ["candidates", i, "choices", a.id], message: "unknown option " + o.slice(0, 40) + " for " + a.id + "; options: " + a.options.map((x) => x.id).join(", ") });
    }
    const key = def.axes.map((a) => cand.choices[a.id]).join("|"); if (seen.has(key)) out.push({ path: ["candidates", i], message: "candidate " + LABELS[i] + " is the same as " + LABELS[seen.get(key)!] + "; give it a different choice or leave it out" }); else seen.set(key, i);
  });
  return out;
}
/** Every value a candidate uses: the held-fixed values plus the values of the option picked on each axis. */
export function resolveCandidate(def: LookDef, cand: Candidate): LookValues {
  const v: LookValues = { ...def.fixed };
  for (const a of def.axes) Object.assign(v, a.options.find((o) => o.id === cand.choices[a.id])?.values ?? {});
  return v;
}
const fmt = (v: LookValue, unit: string) => String(v) + (unit ? " " + unit : "");
const r2 = (x: number) => Math.round(x * 100) / 100;
/** Numbers worked out from the model for one candidate, so people and agents can compare more than the picture. Only the jump look has any. */
export function lookFacts(def: LookDef, v: LookValues): { name: string; value: number; unit: string }[] {
  if (def.renderer !== "jump") return [];
  const m = jumpMetrics(toJumpParams(v as Record<string, number>));
  return [
    { name: "tap jump height", value: r2(m.tap_height), unit: "px" }, { name: "full-hold jump height", value: r2(m.hold_height), unit: "px" },
    { name: "time to the top, full hold", value: r2(m.hold_time_to_apex), unit: "s" }, { name: "time in the air, full hold", value: r2(m.hold_airtime), unit: "s" }, { name: "distance covered at full run", value: Math.round(m.reach), unit: "px" },
  ];
}

export interface Comparison {
  format: typeof LOOKS_FORMAT;
  look: { id: string; title: string; summary: string };
  candidates: { label: string; choices: { axis: string; axis_label: string; option: string; option_label: string }[]; values: { name: string; label: string; value: LookValue; unit: string }[]; facts: { name: string; value: number; unit: string }[] }[];
  chosen: { index: number; label: string };
  /** Axes where the candidates differ, and what each candidate picked. */
  differences: { axis: string; label: string; picks: { candidate: string; option: string; option_label: string; values: { name: string; label: string; value: LookValue; unit: string }[] }[] }[];
  /** Axes every candidate picked the same option on. */
  same_choices: { axis: string; label: string; option_label: string }[];
  /** Values no axis changes, in every candidate. */
  held_fixed: { name: string; label: string; value: LookValue; unit: string }[];
  cards: string[]; concepts: string[]; check: string; note: string;
}
/** Compares candidates: what differs, what every candidate shares, and what was held fixed. Throws a list of problems for a comparison that cannot be made. */
export function compareLooks(c: LookChoiceInput): Comparison {
  const issues = checkChoice(c); if (issues.length) throw new Error(issues.map((i) => i.path.join(".") + ": " + i.message).join("; "));
  const def = getLookDef(c.look)!;
  const meta = (name: string) => ({ label: def.params[name]?.label ?? name, unit: def.params[name]?.unit ?? "" });
  const cands = c.candidates.map((cand, i) => {
    const label = cand.label?.trim() || LABELS[i]; const v = resolveCandidate(def, cand);
    return { label, cand, v, out: {
      label, choices: def.axes.map((a) => { const o = a.options.find((x) => x.id === cand.choices[a.id])!; return { axis: a.id, axis_label: a.label, option: o.id, option_label: o.label }; }),
      values: Object.entries(v).map(([name, value]) => ({ name, ...meta(name), value })), facts: lookFacts(def, v),
    } };
  });
  const differences: Comparison["differences"] = []; const same: Comparison["same_choices"] = [];
  for (const a of def.axes) {
    const picks = cands.map((x) => x.cand.choices[a.id]);
    if (new Set(picks).size === 1) { same.push({ axis: a.id, label: a.label, option_label: a.options.find((o) => o.id === picks[0])!.label }); continue; }
    differences.push({ axis: a.id, label: a.label, picks: cands.map((x) => { const o = a.options.find((y) => y.id === x.cand.choices[a.id])!; return { candidate: x.label, option: o.id, option_label: o.label, values: Object.entries(o.values).map(([name, value]) => ({ name, ...meta(name), value })) }; }) });
  }
  return {
    format: LOOKS_FORMAT, look: { id: def.id, title: def.title, summary: def.summary }, candidates: cands.map((x) => x.out),
    chosen: { index: c.chosen, label: cands[c.chosen].label }, differences, same_choices: same,
    held_fixed: Object.entries(def.fixed).map(([name, value]) => ({ name, ...meta(name), value })),
    cards: def.cards, concepts: def.concepts, check: def.check, note: c.note ?? "",
  };
}

/** What a chosen look adds to a brief: the cards and concepts, one change per axis that differed, values, things to keep, and checks. */
export function lookToBrief(c: LookChoiceInput) {
  const k = compareLooks(c); const chosen = k.candidates[k.chosen.index];
  const vals = (xs: { label: string; value: LookValue; unit: string }[]) => xs.map((x) => x.label + " " + fmt(x.value, x.unit)).join(", ");
  const change = k.differences.map((d) => { const mine = d.picks[k.chosen.index]; const others = d.picks.filter((_, i) => i !== k.chosen.index); return d.label + ": use " + mine.option_label + " (" + vals(mine.values) + "), chosen over " + others.map((o) => o.option_label + " (" + vals(o.values) + ")").join(" and ") + " in the " + k.look.title.toLowerCase() + " comparison"; });
  const preserve = [
    ...k.held_fixed.map((h) => h.label + " stays " + fmt(h.value, h.unit) + " (held fixed in the comparison)"),
    ...k.same_choices.map((s) => s.label + " stays " + s.option_label + " (the same in every candidate)"),
  ];
  const diffNames = new Set(k.differences.flatMap((d) => d.picks[k.chosen.index].values.map((v) => v.name)));
  const values = chosen.values.filter((v) => diffNames.has(v.name)).map((v) => ({ name: v.label, value: v.value, unit: v.unit, origin: "user-choice" as const, source: "compared looks, " + k.look.id + ", candidate " + chosen.label }));
  const checks = [
    k.check,
    ...chosen.facts.map((f) => f.name + " is about " + f.value + " " + f.unit + " (worked out from the registry's model, not measured in your engine)"),
  ];
  return { cards: k.cards, concepts: k.concepts, change, preserve, values, checks, summary: lookSummary(k) };
}
/** The part of a comparison a brief carries as JSON. */
export function lookSummary(k: Comparison) {
  return {
    look: k.look.id, title: k.look.title, chosen: k.chosen.label, note: k.note,
    candidates: k.candidates.map((c) => ({ label: c.label, picks: c.choices.map((x) => x.axis_label + ": " + x.option_label) })),
    differences: k.differences.map((d) => d.label + ": " + d.picks.map((p) => p.candidate + " " + p.option_label).join(", ")),
    held_fixed: k.held_fixed.map((h) => h.label + " " + fmt(h.value, h.unit)),
  };
}
/** The comparison as plain text for a chat. */
export function lookText(k: Comparison) {
  const out = ["# " + k.look.title, "", k.look.summary, "", "Chosen: " + k.chosen.label + (k.note ? ". " + k.note : "")];
  out.push("", "## Candidates"); for (const c of k.candidates) out.push("- " + c.label + (c.label === k.chosen.label ? " (chosen)" : "") + ": " + c.choices.map((x) => x.axis_label + " " + x.option_label).join(", "));
  out.push("", "## What differs"); for (const d of k.differences) { out.push("- " + d.label + ":"); for (const p of d.picks) out.push("  - " + p.candidate + ": " + p.option_label + " (" + p.values.map((v) => v.label + " " + fmt(v.value, v.unit)).join(", ") + ")"); }
  if (!k.differences.length) out.push("- Nothing differs.");
  if (k.same_choices.length) { out.push("", "## The same in every candidate"); for (const s of k.same_choices) out.push("- " + s.label + ": " + s.option_label); }
  out.push("", "## Held fixed"); for (const h of k.held_fixed) out.push("- " + h.label + ": " + fmt(h.value, h.unit));
  if (k.candidates.some((c) => c.facts.length)) { out.push("", "## Worked out from the model (not measured in an engine)"); for (const c of k.candidates) out.push("- " + c.label + ": " + c.facts.map((f) => f.name + " " + f.value + " " + f.unit).join(", ")); }
  out.push("", "## How to check", k.check, "", "Cards: " + k.cards.join(", "));
  return out.join("\n") + "\n";
}
export const lookList = () => LOOKS.map((l) => ({ id: l.id, title: l.title, summary: l.summary, cards: l.cards, concepts: l.concepts, axes: l.axes.map((a) => ({ id: a.id, label: a.label, options: a.options.map((o) => ({ id: o.id, label: o.label, note: o.note, values: Object.entries(o.values).map(([name, value]) => ({ name, label: l.params[name]?.label ?? name, value, unit: l.params[name]?.unit ?? "" })) })) })), held_fixed: Object.entries(l.fixed).map(([name, value]) => ({ name, label: l.params[name]?.label ?? name, value, unit: l.params[name]?.unit ?? "" })) }));
