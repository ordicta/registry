// Playable slice: cards composed around one player goal. Each piece of the goal names the cards that cover it, says
// honestly when no card does, and lists what it depends on, so work can be ordered and the gaps are visible.
// A small playable version (the website's /slice) carries the tuned values into a brief. Pure data and functions
// shared by the website, API, MCP and CLI.
import { JUMP_DEFAULTS, JUMP_PARAM_SPECS } from "./feel.ts";

export const SLICE_FORMAT = "subsystem-registry.slice.v1";
export type Coverage = "covered" | "partial" | "missing";
export interface SlicePiece { id: string; label: string; needs: string[]; cards: string[]; coverage: Coverage; note: string; in_playable: string }
export interface SliceDef { id: string; title: string; goal: string; pieces: SlicePiece[]; concepts: string[]; camera_lag: { min: number; max: number; default: number; unit: string } }

export const SLICES: SliceDef[] = [{
  id: "hillside-delivery", title: "Hillside delivery",
  goal: "Carry a crate up a hillside to the door before the clock runs down, then play again.",
  concepts: ["motion.jump-timing"], camera_lag: { min: 0.05, max: 0.6, default: 0.2, unit: "s" },
  pieces: [
    { id: "terrain", label: "Terrain: a hillside to cross", needs: [], cards: ["procedural.fractal-noise"], coverage: "covered", note: "Heights from summed octaves of noise. The card explains the octave sum; the slope the player walks on is yours to define.", in_playable: "A hill built from three octaves of noise with a fixed seed." },
    { id: "traversal", label: "Traversal: run and jump", needs: ["terrain"], cards: ["gameplay.platformer-game-feel"], coverage: "covered", note: "Jump speed, gravity, hold time, coyote time and the jump buffer, with a tested jump model. Slope handling is not in the card.", in_playable: "The same jump model as the platformer card's playable level, on the hill." },
    { id: "camera", label: "Camera: keep the player in view", needs: ["traversal"], cards: ["camera.platformer-camera"], coverage: "covered", note: "Five follow modes for a 2D platformer; the playable uses the smooth chase.", in_playable: "Smooth chase with a lag you can change." },
    { id: "pickup", label: "Pickup: collect the crate", needs: ["traversal"], cards: [], coverage: "missing", note: "No card covers pickups. Decide the pickup radius, what happens on touch and whether the crate can be dropped.", in_playable: "Touch the crate to carry it (page code, not from a card)." },
    { id: "delivery", label: "Delivery: reach the door with the crate", needs: ["pickup", "terrain"], cards: [], coverage: "missing", note: "No card covers delivery or goal triggers. Decide what counts as delivered and what happens if the crate is lost.", in_playable: "Reach the door while carrying the crate (page code, not from a card)." },
    { id: "scoring", label: "Scoring: points and a clock", needs: ["delivery"], cards: [], coverage: "missing", note: "No card covers scoring. Decide what earns points and how time is counted.", in_playable: "Points for the delivery plus a time bonus (page code, not from a card)." },
    { id: "sound", label: "Sound: feedback for jump, pickup and delivery", needs: ["traversal", "pickup", "delivery"], cards: ["audio.lookahead-scheduling"], coverage: "partial", note: "The card covers scheduling sounds precisely on the audio clock. It does not cover what the sounds should be or when to trigger effects.", in_playable: "Three short tones, off until you switch sound on (page code)." },
    { id: "restart", label: "Restart: try again quickly", needs: ["terrain", "traversal", "pickup"], cards: [], coverage: "missing", note: "No card covers restarting a level. The undo card is for turn-based actions and does not apply.", in_playable: "Press R, or use the button, to put everything back (page code)." },
  ],
}];
export const getSliceDef = (id: string) => SLICES.find((s) => s.id === id);

/** Pieces in the order they can be built: a piece comes after everything it needs. Ties keep the written order. */
export function buildOrder(def: SliceDef): SlicePiece[] {
  const done = new Set<string>(); const out: SlicePiece[] = []; let rest = [...def.pieces];
  while (rest.length) {
    const next = rest.find((p) => p.needs.every((n) => done.has(n)));
    if (!next) throw new Error("slice " + def.id + " has a dependency cycle among " + rest.map((p) => p.id).join(", "));
    out.push(next); done.add(next.id); rest = rest.filter((p) => p !== next);
  }
  return out;
}
export function sliceView(def: SliceDef) {
  const order = buildOrder(def);
  return {
    format: SLICE_FORMAT, id: def.id, title: def.title, goal: def.goal,
    order: order.map((p, i) => ({ step: i + 1, id: p.id, label: p.label, needs: p.needs, cards: p.cards, coverage: p.coverage, note: p.note, in_playable: p.in_playable })),
    gaps: order.filter((p) => p.coverage !== "covered").map((p) => ({ id: p.id, label: p.label, coverage: p.coverage, note: p.note })),
    cards: [...new Set(order.flatMap((p) => p.cards))], concepts: def.concepts,
    controls: { jump: Object.fromEntries(Object.entries(JUMP_PARAM_SPECS).map(([k, s]) => [k, { min: s.min, max: s.max, unit: s.unit, default: (JUMP_DEFAULTS as any)[k] }])), camera_lag: def.camera_lag },
  };
}
export const sliceList = () => SLICES.map((s) => { const v = sliceView(s); return { id: v.id, title: v.title, goal: v.goal, pieces: v.order.length, gaps: v.gaps.length, cards: v.cards }; });

export interface SliceChoiceInput { slice: string; jump?: Record<string, number>; camera_lag?: number; last_run?: { seconds: number; points: number }; note?: string }
export interface SliceIssue { path: (string | number)[]; message: string }
export function checkSlice(c: SliceChoiceInput): SliceIssue[] {
  const out: SliceIssue[] = []; const def = getSliceDef(c.slice);
  if (!def) return [{ path: ["slice"], message: "unknown slice " + String(c.slice).slice(0, 60) + "; known slices: " + SLICES.map((s) => s.id).join(", ") }];
  for (const [k, v] of Object.entries(c.jump ?? {})) {
    const s = (JUMP_PARAM_SPECS as Record<string, { min: number; max: number }>)[k];
    if (!s) out.push({ path: ["jump", k], message: "unknown jump value " + k.slice(0, 40) }); else if (!Number.isFinite(v) || v < s.min || v > s.max) out.push({ path: ["jump", k], message: k + " must be between " + s.min + " and " + s.max });
  }
  const l = def.camera_lag; if (c.camera_lag !== undefined && (!Number.isFinite(c.camera_lag) || c.camera_lag < l.min || c.camera_lag > l.max)) out.push({ path: ["camera_lag"], message: "camera_lag must be between " + l.min + " and " + l.max + " " + l.unit });
  return out;
}
/** What a slice adds to a brief: the cards and concept, work in dependency order, the carried values, a check per piece, and the gaps. */
export function sliceToBrief(c: SliceChoiceInput) {
  const issues = checkSlice(c); if (issues.length) throw new Error(issues.map((i) => i.path.join(".") + ": " + i.message).join("; "));
  const def = getSliceDef(c.slice)!; const v = sliceView(def);
  const jump = { ...JUMP_DEFAULTS, ...(c.jump ?? {}) } as Record<string, number>;
  const change = v.order.map((p) => p.step + ". " + p.label + (p.needs.length ? " (after " + p.needs.join(", ") + ")" : "") + ": " + (p.coverage === "covered" ? "use " + p.cards.join(", ") : p.coverage === "partial" ? "use " + p.cards.join(", ") + " for part of it; the rest has no card" : "no card covers this; write it from the goal"));
  const values = [
    ...Object.entries(c.jump ?? {}).map(([k, x]) => ({ name: "jump " + JUMP_PARAM_SPECS[k as keyof typeof JUMP_PARAM_SPECS].label, value: x, unit: JUMP_PARAM_SPECS[k as keyof typeof JUMP_PARAM_SPECS].unit, origin: "user-choice" as const, source: "playable slice " + def.id })),
    ...(c.camera_lag !== undefined ? [{ name: "camera lag", value: c.camera_lag, unit: def.camera_lag.unit, origin: "user-choice" as const, source: "playable slice " + def.id }] : []),
    ...(c.last_run ? [{ name: "last delivery time", value: c.last_run.seconds, unit: "s", origin: "measured" as const, source: "one run in the browser demo, not your engine" }, { name: "last delivery points", value: c.last_run.points, unit: "points", origin: "measured" as const, source: "one run in the browser demo, not your engine" }] : []),
  ];
  const checks = [
    "Play the slice once from start to finish in your engine: cross the hill, pick up the crate, reach the door with it, see the score, then restart and confirm everything is back as it was.",
    ...v.order.map((p) => p.label.split(":")[0] + " works on its own before the next piece is added (" + (p.needs.length ? "needs " + p.needs.join(", ") : "needs nothing else") + ")."),
  ];
  const unknowns = v.gaps.map((g) => (g.coverage === "missing" ? "No card covers " : "Only part of ") + g.label.split(":")[0].toLowerCase() + (g.coverage === "missing" ? ". " : " is covered. ") + g.note);
  return { cards: v.cards, concepts: v.concepts, change, preserve: [], values, checks, unknowns, summary: { slice: def.id, title: def.title, goal: def.goal, order: v.order.map((p) => p.step + ". " + p.id + " [" + p.coverage + "]"), gaps: v.gaps.map((g) => g.id + " (" + g.coverage + ")"), jump: c.jump ? Object.keys(c.jump).length : 0, jump_values_defaulted: !c.jump, camera_lag: c.camera_lag ?? null, last_run: c.last_run ?? null, note: c.note ?? "" } };
}
export type SliceSummary = ReturnType<typeof sliceToBrief>["summary"];
