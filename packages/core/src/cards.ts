import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import { CardFrontMatter, Pack, SECTIONS } from "./schema.ts";

export interface Card extends CardFrontMatter { body: string; sections: Record<string, string>; file: string; contentHash: string; }
export interface CardError { file: string; code: string; field?: string; message: string; }

const BANNED = /(ignore (all|previous|prior) instructions|you are (now )?an? (ai|assistant)|system prompt|<script|javascript:)/i;

export function parseCard(file: string, raw: string): { card?: Card; errors: CardError[] } {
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
  for (const f of await walk(root)) { const r = parseCard(f, await readFile(f, "utf8")); errors.push(...r.errors); if (r.card && !r.errors.length) cards.push(r.card); }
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
