import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import { CardFrontMatter, Pack, Goal, SECTIONS } from "./schema.ts";

export interface Card extends CardFrontMatter { body: string; sections: Record<string, string>; file: string; contentHash: string; diagramSvg?: string; }

const SVG_BANNED = /<script|<foreignObject|\bon[a-z]+\s*=|javascript:|href\s*=\s*["'](?!#)|<image|@import|url\((?!#)/i;
/** Validates a diagram SVG: well-formed root, viewBox, title and desc for screen readers, no scripts or external references, small size. */
export function checkSvg(file: string, svg: string): CardError[] {
  const e: CardError[] = []; const add = (code: string, message: string) => e.push({ file, code, field: "diagram", message });
  if (!/^<svg[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(svg.trim())) add("E_DIAGRAM_INVALID", "file must start with an <svg> root with the SVG namespace");
  if (!/viewBox="0 0 \d+ \d+"/.test(svg)) add("E_DIAGRAM_INVALID", "svg needs a viewBox");
  if (!/<title[^>]*>[^<]{3,}<\/title>/.test(svg) || !/<desc[^>]*>[^<]{3,}<\/desc>/.test(svg)) add("E_DIAGRAM_A11Y", "svg needs <title> and <desc>");
  if (!svg.trim().endsWith("</svg>")) add("E_DIAGRAM_INVALID", "svg is truncated");
  if (SVG_BANNED.test(svg)) add("E_DIAGRAM_UNSAFE", "svg contains scripts, event handlers, external links or images");
  if (svg.length > 40000) add("E_DIAGRAM_SIZE", "svg is over 40 KB");
  const open = (svg.match(/<(g|text|svg|defs|marker|style|title|desc)\b/g) ?? []).length, close = (svg.match(/<\/(g|text|svg|defs|marker|style|title|desc)>/g) ?? []).length;
  if (open !== close) add("E_DIAGRAM_INVALID", "unbalanced tags (" + open + " open, " + close + " closed)");
  return e;
}
export interface CardError { file: string; code: string; field?: string; message: string; }

const BANNED = /(ignore (all|previous|prior) instructions|you are (now )?an? (ai|assistant)|system prompt|<script|javascript:)/i;

export function parseCard(file: string, raw: string, opts: { requireDiagram?: boolean } = {}): { card?: Card; errors: CardError[] } {
  const errors: CardError[] = [];
  const m = raw.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return { errors: [{ file, code: "E_FRONT_MATTER", message: "missing YAML front matter" }] };
  let data: unknown;
  try { data = parseYaml(m[1]); } catch (e) { return { errors: [{ file, code: "E_YAML", message: (e as Error).message }] }; }
  const r = CardFrontMatter.safeParse(data);
  if (!r.success) {
    for (const i of r.error.issues) errors.push({ file, code: "E_SCHEMA", field: i.path.join("."), message: i.message });
    return { errors };
  }
  const body = m[2].trim() + "\n";
  const sections: Record<string, string> = {};
  for (const part of body.split(/^## /m).slice(1)) { const nl = part.indexOf("\n"); sections[part.slice(0, nl).trim()] = part.slice(nl + 1).trim(); }
  for (const s of SECTIONS) if (!sections[s]) errors.push({ file, code: "E_SECTION", field: s, message: "missing section: " + s });
  if (BANNED.test(raw)) errors.push({ file, code: "E_UNSAFE_TEXT", message: "card text contains reader-directed instructions or markup" });
  const slug = path.basename(file, ".md");
  if (r.data.id !== r.data.domain + "." + slug) errors.push({ file, code: "E_ID_PATH", field: "id", message: "id must equal <domain>.<file name>" });
  if (!file.split(path.sep).includes(r.data.domain)) errors.push({ file, code: "E_ID_PATH", field: "domain", message: "file must live in content/cards/<domain>/" });
  if (opts.requireDiagram && !r.data.diagram) errors.push({ file, code: "E_DIAGRAM_MISSING", field: "diagram", message: "every card needs a diagram (diagram.file and diagram.alt)" });
  const contentHash = createHash("sha256").update(raw.replace(/\r\n/g, "\n")).digest("hex");
  return { card: { ...r.data, body, sections, file, contentHash }, errors };
}

async function walk(dir: string): Promise<string[]> {
  const out: string[] = [];
  for (const e of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p))); else if (e.name.endsWith(".md")) out.push(p);
  }
  return out.sort();
}

export async function loadCards(root = "content/cards") {
  const cards: Card[] = []; const errors: CardError[] = [];
  for (const f of await walk(root)) {
    const r = parseCard(f, await readFile(f, "utf8"), { requireDiagram: process.env.ALLOW_NO_DIAGRAM !== "1" });
    if (r.card?.diagram) {
      const p = path.join(path.dirname(f), r.card.diagram.file);
      const svg = await readFile(p, "utf8").catch(() => null);
      if (svg == null) r.errors.push({ file: f, code: "E_DIAGRAM_MISSING", field: "diagram.file", message: "diagram file not found: " + p });
      else { r.errors.push(...checkSvg(p, svg)); r.card.diagramSvg = svg; }
    }
    errors.push(...r.errors); if (r.card && !r.errors.length) cards.push(r.card);
  }
  const ids = new Set<string>();
  for (const c of cards) { if (ids.has(c.id)) errors.push({ file: c.file, code: "E_DUPLICATE_ID", field: "id", message: "duplicate id " + c.id }); ids.add(c.id); }
  for (const c of cards) for (const rel of c.related) if (!ids.has(rel)) errors.push({ file: c.file, code: "E_RELATED", field: "related", message: "unknown related card " + rel });
  cards.sort((a, b) => a.id.localeCompare(b.id));
  return { cards, errors };
}

export async function loadPacks(cards: Card[], root = "content/packs") {
  const packs: Pack[] = []; const errors: CardError[] = [];
  const ids = new Set(cards.map((c) => c.id));
  for (const f of (await readdir(root).catch(() => [])).filter((f) => f.endsWith(".yaml")).sort()) {
    const file = path.join(root, f);
    const r = Pack.safeParse(parseYaml(await readFile(file, "utf8")));
    if (!r.success) { for (const i of r.error.issues) errors.push({ file, code: "E_SCHEMA", field: i.path.join("."), message: i.message }); continue; }
    for (const c of r.data.cards) if (!ids.has(c)) errors.push({ file, code: "E_PACK_CARD", field: "cards", message: "unknown card " + c });
    packs.push(r.data);
  }
  return { packs, errors };
}

export async function loadGoals(cards: Card[], packs: Pack[], root = "content/goals") {
  const goals: Goal[] = []; const errors: CardError[] = [];
  const ids = new Set(cards.map((c) => c.id)); const pids = new Set(packs.map((p) => p.id)); const seen = new Set<string>();
  for (const f of (await readdir(root).catch(() => [])).filter((f) => f.endsWith(".yaml")).sort()) {
    const file = path.join(root, f); const list = parseYaml(await readFile(file, "utf8"));
    if (!Array.isArray(list)) { errors.push({ file, code: "E_SCHEMA", message: "a goals file holds a list of goals" }); continue; }
    for (const g of list) {
      const r = Goal.safeParse(g);
      if (!r.success) { for (const i of r.error.issues) errors.push({ file, code: "E_SCHEMA", field: String(g?.id ?? "") + "." + i.path.join("."), message: i.message }); continue; }
      if (seen.has(r.data.id)) errors.push({ file, code: "E_DUPLICATE_ID", field: "id", message: "duplicate goal " + r.data.id }); seen.add(r.data.id);
      for (const c of r.data.cards) if (!ids.has(c)) errors.push({ file, code: "E_GOAL_CARD", field: r.data.id, message: "unknown card " + c });
      for (const p of r.data.packs) if (!pids.has(p)) errors.push({ file, code: "E_GOAL_PACK", field: r.data.id, message: "unknown pack " + p });
      goals.push(r.data);
    }
  }
  return { goals, errors };
}

/** Every pinned code reference on a card, its own and its implementations', without duplicates. */
export function allCodeRefs(c: Card) {
  const seen = new Set<string>(); const out: any[] = [];
  for (const r of [...c.references, ...(c.implementations ?? []).flatMap((i) => i.references)]) { if (r.kind !== "code") continue; const k = r.repo + "@" + r.commit + ":" + r.path + "#" + r.lines.join("-"); if (seen.has(k)) continue; seen.add(k); out.push(r); }
  return out as Extract<Card["references"][number], { kind: "code" }>[];
}
