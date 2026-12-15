// Translate a technique for an engine: which built-in feature, add-on or setting reaches a card's technique in a
// pinned engine release, with each claim tied to a line in that release's source or class reference.
import { z } from "zod";

export const ENGINES_FORMAT = "subsystem-registry.engines.v1";
export const SUPPORT = ["built-in", "add-on", "partial", "none"] as const;
const Ref = z.object({ symbol: z.string().min(1).max(120), file: z.string().regex(/^[\w./-]+$/).max(200), match: z.string().min(6).max(200) }).strict();
const Side = z.object({ support: z.enum(SUPPORT), use: z.string().min(10).max(600), notes: z.string().max(400).optional(), refs: z.array(Ref).max(8) }).strict()
  .refine((s) => s.support === "none" || s.refs.length > 0, { message: "a supported mapping needs at least one source ref" });
const Engine = z.object({ label: z.string(), release: z.string(), repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/), commit: z.string().regex(/^[0-9a-f]{40}$/), licence: z.string() }).strict();
export const EnginesFile = z.object({ version: z.literal(1), engines: z.record(z.string().regex(/^[a-z]+$/), Engine), mappings: z.array(z.object({ card: z.string() }).catchall(Side)).min(1) }).strict();
export type EnginesFile = z.infer<typeof EnginesFile>;
/** verified.json: for each engine, the commit checked and the line every ref was found on. */
export const Verified = z.object({ checked_at: z.string(), engines: z.record(z.string(), z.object({ commit: z.string(), lines: z.record(z.string(), z.number().int().positive()) })) }).strict();
export type Verified = z.infer<typeof Verified>;
export const refKey = (r: { file: string; match: string }) => r.file + "::" + r.match;

/** Problems with the file: unknown cards or engines, duplicates, and refs not verified at the pinned commit. */
export function validateEngines(data: EnginesFile, verified: Verified | null, cardIds: Set<string>) {
  const problems: string[] = []; const seen = new Set<string>();
  for (const m of data.mappings) {
    if (!cardIds.has(m.card)) problems.push(m.card + ": no such card"); if (seen.has(m.card)) problems.push(m.card + ": listed twice"); seen.add(m.card);
    for (const [eng, side] of Object.entries(m)) { if (eng === "card") continue; const e = data.engines[eng]; if (!e) { problems.push(m.card + ": unknown engine " + eng); continue; }
      const v = verified?.engines[eng]; if (!v || v.commit !== e.commit) { if ((side as any).refs.length) problems.push(m.card + " / " + eng + ": refs not verified at " + e.commit.slice(0, 7) + "; run pnpm engines:verify"); continue; }
      for (const r of (side as any).refs) if (!v.lines[refKey(r)]) problems.push(m.card + " / " + eng + ": " + r.symbol + " not found in " + r.file + " at " + e.release); }
  }
  return problems;
}

/** The public view of one engine's side of a mapping, with links to the exact lines. */
export function sideView(data: EnginesFile, verified: Verified, engine: string, side: any) {
  const e = data.engines[engine]; const lines = verified.engines[engine]?.lines ?? {};
  return { engine, label: e.label, release: e.release, support: side.support, use: side.use, notes: side.notes ?? null,
    sources: side.refs.map((r: any) => ({ symbol: r.symbol, file: r.file, line: lines[refKey(r)] ?? null, url: "https://github.com/" + e.repo + "/blob/" + e.commit + "/" + r.file + (lines[refKey(r)] ? "#L" + lines[refKey(r)] : "") })) };
}

/** Looks up translations for cards and engines; unknown cards come back as not mapped rather than guessed. */
export function translate(data: EnginesFile, verified: Verified, cards: string[], engines: string[]) {
  const unknownEngines = engines.filter((e) => !data.engines[e]); const use = engines.filter((e) => data.engines[e]);
  const items = cards.map((card) => { const m = data.mappings.find((x) => x.card === card) as any; return { card, mapped: !!m, engines: use.map((e) => (m && m[e] ? sideView(data, verified, e, m[e]) : { engine: e, label: data.engines[e].label, release: data.engines[e].release, support: "not mapped", use: "No checked translation for this card yet. Build it from the card.", notes: null, sources: [] })) }; });
  return { format: ENGINES_FORMAT, engines: use.map((e) => ({ id: e, ...data.engines[e] })), unknown_engines: unknownEngines, items, checked_at: verified.checked_at };
}
