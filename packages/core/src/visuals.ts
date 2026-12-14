// Technique visuals: every card needs a generator next to it (<slug>.visual.ts) and the stills it renders.
// The sidecar <slug>.visual.json records seed, params, alt text and the generator's sha256, so a stale still fails the check.
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import type { CardError } from "./cards.ts";
export const LIVE_BUDGET_MS = 25;
export interface VisualMeta { id: string; generator: string; generator_sha256: string; seed: number; params: Record<string, unknown>; illustrative: boolean; animated: boolean; seconds: number | null; stillAt: number; alt: string; domain: string; hero: { file: string; width: number; height: number; bytes: number }; thumb: { file: string; width: number; height: number; bytes: number }; timings_ms: { setup: number; live_frame_480x270: number }; }
export const visualPaths = (cardFile: string) => { const base = cardFile.replace(/\.md$/, ""); return { gen: base + ".visual.ts", meta: base + ".visual.json", hero: base + ".visual.webp", thumb: base + ".visual.thumb.webp" }; };
export function loadVisual(cardFile: string): VisualMeta | null { const p = visualPaths(cardFile); return existsSync(p.meta) ? JSON.parse(readFileSync(p.meta, "utf8")) : null; }
export function checkVisuals(cards: { id: string; file: string; render_pending?: boolean }[]): CardError[] {
  const e: CardError[] = [];
  for (const c of cards) { const p = visualPaths(c.file); const add = (code: string, message: string) => e.push({ file: c.file, code, field: "visual", message });
    // A card may ship before its render, with render_pending: true. Once the stills exist the flag has to go.
    if (c.render_pending) { if (existsSync(p.meta)) add("E_VISUAL_PENDING", "stills exist: remove render_pending from the card"); continue; }
    if (!existsSync(p.gen)) { add("E_VISUAL_GENERATOR", "missing technique visual generator " + p.gen + " (see docs/card-guide.md)"); continue; }
    if (!existsSync(p.meta) || !existsSync(p.hero) || !existsSync(p.thumb)) { add("E_VISUAL_MISSING", "stills not rendered: run node scripts/visuals.ts --card " + c.id); continue; }
    const m = JSON.parse(readFileSync(p.meta, "utf8")) as VisualMeta; const sha = createHash("sha256").update(readFileSync(p.gen)).digest("hex");
    if (m.id !== c.id) add("E_VISUAL_ID", "visual.json id " + m.id + " does not match the card");
    if (m.generator_sha256 !== sha) add("E_VISUAL_STALE", "generator changed since the stills were rendered: run node scripts/visuals.ts --card " + c.id);
    if (typeof m.alt !== "string" || m.alt.length < 60) add("E_VISUAL_ALT", "alt text must describe what the image shows (60+ characters)");
    if (typeof m.illustrative !== "boolean" || typeof m.seed !== "number") add("E_VISUAL_META", "visual must record seed and whether it is illustrative");
    if (m.hero.bytes > 400_000 || m.thumb.bytes > 120_000) add("E_VISUAL_SIZE", "stills too large (hero <= 400 KB, thumb <= 120 KB)"); }
  return e;
}
