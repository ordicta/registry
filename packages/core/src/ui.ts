// Clean-room Game UI Reference Library: Node-side Zod schemas, loader, SHA-256 media integrity check,
// JSON Schema export and view builder.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import { z } from "zod";
import type { CardError } from "./cards.ts";
import {
  UI_SET_FORMAT,
  buildTypeLookup,
  uiMediaUrl,
  type UiSetView,
  type UiTaxonomy,
} from "./ui-view.ts";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEX = /^#[0-9a-fA-F]{6}$/;
const SHA64 = /^[0-9a-f]{64}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const BANNED = /(ignore (all|previous|prior) instructions|you are (now )?an? (ai|assistant)|system prompt|<script|<iframe|javascript:)/i;
const safeStr = (min: number, max: number) =>
  z.string().min(min).max(max).refine((s) => !BANNED.test(s), "contains disallowed instructions or markup");

export const UiTaxonomySchema = z.object({
  version: z.number().int().positive(),
  categories: z.array(z.object({
    key: z.string().regex(SLUG),
    label: z.string().min(2).max(60),
    types: z.array(z.object({ key: z.string().regex(SLUG), label: z.string().min(2).max(60) }).strict()).min(1),
  }).strict()).min(1),
  styles: z.record(z.string().regex(SLUG), z.string().min(2).max(60)),
  genres: z.record(z.string().regex(SLUG), z.string().min(2).max(60)),
  platforms: z.record(z.string().regex(SLUG), z.string().min(2).max(60)),
  eras: z.array(z.string().regex(/^\d{4}s$/)).min(1),
  views: z.record(z.string().regex(SLUG), z.string().min(2).max(60)),
}).strict();

const StorageKind = z.enum(["assets", "r2"]).default("assets");

export const UiScreenSchema = z.object({
  id: z.string().regex(SLUG),
  label: safeStr(2, 90),
  type: z.string().regex(SLUG),
  summary: safeStr(20, 400),
  elements: z.array(safeStr(5, 220)).min(2).max(12),
  ux_notes: z.array(safeStr(5, 260)).min(1).max(8),
  cards: z.array(z.string().regex(/^[a-z]+\.[a-z0-9-]+$/)).max(12).default([]),
  image: z.object({
    file: z.string().regex(/^[a-z0-9][a-z0-9._-]*\.webp$/),
    file_960: z.string().regex(/^[a-z0-9][a-z0-9._-]*\.webp$/),
    file_480: z.string().regex(/^[a-z0-9][a-z0-9._-]*\.webp$/),
    width: z.number().int().min(640).max(3840),
    height: z.number().int().min(360).max(2160),
    sha256: z.string().regex(SHA64),
    alt: safeStr(25, 420),
    storage: StorageKind,
  }).strict(),
}).strict();

export const UiVideoSchema = z.object({
  file: z.string().regex(/^[a-z0-9][a-z0-9._-]*\.mp4$/),
  file_720: z.string().regex(/^[a-z0-9][a-z0-9._-]*\.mp4$/).optional(),
  preview: z.string().regex(/^[a-z0-9][a-z0-9._-]*\.mp4$/).optional(),
  poster: z.string().regex(/^[a-z0-9][a-z0-9._-]*\.webp$/),
  seconds: z.number().positive().max(30),
  width: z.number().int().min(480).max(3840),
  height: z.number().int().min(270).max(2160),
  audio: z.boolean(),
  from_screen: z.string().regex(SLUG),
  sha256: z.string().regex(SHA64),
  storage: StorageKind,
  generated_with: safeStr(2, 80),
}).strict();

export const UiSetSchema = z.object({
  id: z.string().regex(SLUG),
  title: safeStr(2, 90),
  archetype: safeStr(4, 120),
  tagline: safeStr(15, 240),
  style: z.string().regex(SLUG),
  genres: z.array(z.string().regex(SLUG)).min(1).max(4),
  platforms: z.array(z.string().regex(SLUG)).min(1).max(7),
  era: z.string().regex(/^\d{4}s$/),
  view: z.string().regex(SLUG),
  palette: z.object({
    bg: z.string().regex(HEX),
    surface: z.string().regex(HEX),
    ink: z.string().regex(HEX),
    accent: z.string().regex(HEX),
    danger: z.string().regex(HEX),
  }).strict(),
  typography: z.object({
    display: safeStr(3, 140),
    body: safeStr(3, 140),
    numeric: safeStr(3, 140),
  }).strict(),
  layout_notes: z.array(safeStr(8, 280)).min(2).max(10),
  cards: z.array(z.string().regex(/^[a-z]+\.[a-z0-9-]+$/)).max(20).default([]),
  concepts: z.array(z.string().regex(/^[a-z]+\.[a-z0-9-]+$/)).max(10).default([]),
  licence: z.enum(["CC-BY-4.0", "CC0-1.0", "MIT"]),
  provenance: z.object({
    author: safeStr(2, 80),
    created: z.string().regex(DATE),
    generator: safeStr(2, 100),
    notes: safeStr(4, 300).optional(),
  }).strict(),
  strip: z.object({
    file: z.string().regex(/^[a-z0-9][a-z0-9._-]*\.webp$/),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    sha256: z.string().regex(SHA64),
    storage: StorageKind,
  }).strict(),
  video: UiVideoSchema.optional(),
  screens: z.array(UiScreenSchema).min(3).max(20),
}).strict();

export type UiSetRecord = z.infer<typeof UiSetSchema>;

export function uiSetJsonSchema() {
  return z.toJSONSchema(UiSetSchema, { target: "draft-2020-12" });
}

function sha256File(file: string) {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}

export function uiSetView(
  rec: UiSetRecord,
  tax: UiTaxonomy,
  titleOfCard: (id: string) => string | undefined,
  labelOfConcept: (id: string) => string | undefined,
  mediaBase = "",
): UiSetView {
  const typeMap = buildTypeLookup(tax);
  const resolveCards = (ids: string[]) => ids.map((id) => ({ id, title: titleOfCard(id) ?? id }));
  const screens = rec.screens.map((sc) => {
    const { cat, type } = typeMap.get(sc.type)!;
    return {
      id: sc.id,
      set: rec.id,
      set_title: rec.title,
      archetype: rec.archetype,
      label: sc.label,
      type: sc.type,
      type_label: type.label,
      category: cat.key,
      category_label: cat.label,
      summary: sc.summary,
      elements: sc.elements,
      ux_notes: sc.ux_notes,
      style: rec.style,
      style_label: tax.styles[rec.style] ?? rec.style,
      genres: rec.genres,
      platforms: rec.platforms,
      era: rec.era,
      view: rec.view,
      view_label: tax.views[rec.view] ?? rec.view,
      palette: rec.palette,
      cards: resolveCards(sc.cards),
      image: {
        url: uiMediaUrl(rec.id + "/" + sc.image.file, sc.image.storage, mediaBase),
        url_960: uiMediaUrl(rec.id + "/" + sc.image.file_960, sc.image.storage, mediaBase),
        url_480: uiMediaUrl(rec.id + "/" + sc.image.file_480, sc.image.storage, mediaBase),
        width: sc.image.width,
        height: sc.image.height,
        alt: sc.image.alt,
        sha256: sc.image.sha256,
        storage: sc.image.storage,
      },
      generated_with: rec.provenance.generator,
      links: {
        page: "/ui/" + rec.id + "/" + sc.id,
        json: "/v1/ui/sets/" + rec.id + "/" + sc.id,
        set_page: "/ui/" + rec.id,
        set_json: "/v1/ui/sets/" + rec.id,
      },
    };
  });

  const video = rec.video
    ? {
        mp4: uiMediaUrl(rec.id + "/" + rec.video.file, rec.video.storage, mediaBase),
        ...(rec.video.file_720 ? { mp4_720: uiMediaUrl(rec.id + "/" + rec.video.file_720, rec.video.storage, mediaBase) } : {}),
        ...(rec.video.preview ? { preview: uiMediaUrl(rec.id + "/" + rec.video.preview, rec.video.storage, mediaBase) } : {}),
        poster: uiMediaUrl(rec.id + "/" + rec.video.poster, rec.video.storage, mediaBase),
        seconds: rec.video.seconds,
        width: rec.video.width,
        height: rec.video.height,
        audio: rec.video.audio,
        from_screen: rec.video.from_screen,
        sha256: rec.video.sha256,
        storage: rec.video.storage,
        generated_with: rec.video.generated_with,
      }
    : null;

  return {
    format: UI_SET_FORMAT,
    id: rec.id,
    title: rec.title,
    archetype: rec.archetype,
    tagline: rec.tagline,
    style: rec.style,
    style_label: tax.styles[rec.style] ?? rec.style,
    genres: rec.genres,
    genre_labels: rec.genres.map((g) => tax.genres[g] ?? g),
    platforms: rec.platforms,
    platform_labels: rec.platforms.map((p) => tax.platforms[p] ?? p),
    era: rec.era,
    view: rec.view,
    view_label: tax.views[rec.view] ?? rec.view,
    palette: rec.palette,
    typography: rec.typography,
    layout_notes: rec.layout_notes,
    cards: resolveCards(rec.cards),
    concepts: rec.concepts.map((id) => ({ id, label: labelOfConcept(id) ?? id })),
    licence: rec.licence,
    provenance: rec.provenance,
    strip: {
      url: uiMediaUrl(rec.id + "/" + rec.strip.file, rec.strip.storage, mediaBase),
      width: rec.strip.width,
      height: rec.strip.height,
      sha256: rec.strip.sha256,
      storage: rec.strip.storage,
    },
    video,
    screens,
    links: {
      page: "/ui/" + rec.id,
      json: "/v1/ui/sets/" + rec.id,
      markdown: "/v1/ui/sets/" + rec.id + "?format=markdown",
    },
  };
}

export interface LoadedUiSet {
  record: UiSetRecord;
  file: string;
  mediaDir: string;
}

/** Loads and validates content/ui/taxonomy.yaml and every content/ui/sets/<slug>/set.yaml. Optional for test fixture trees. */
export function loadUiLibrary(
  cardIds: Set<string>,
  conceptIds: Set<string>,
  root = "content/ui",
): { taxonomy: UiTaxonomy | null; sets: LoadedUiSet[]; errors: CardError[] } {
  const errors: CardError[] = [];
  const taxFile = path.join(root, "taxonomy.yaml");
  if (!existsSync(taxFile)) return { taxonomy: null, sets: [], errors };

  let rawTax: unknown;
  try { rawTax = parseYaml(readFileSync(taxFile, "utf8")); }
  catch (e) { return { taxonomy: null, sets: [], errors: [{ file: taxFile, code: "E_UI_YAML", message: (e as Error).message }] }; }

  const pt = UiTaxonomySchema.safeParse(rawTax);
  if (!pt.success) {
    for (const i of pt.error.issues) errors.push({ file: taxFile, code: "E_UI_TAXONOMY", field: i.path.join("."), message: i.message });
    return { taxonomy: null, sets: [], errors };
  }
  const taxonomy: UiTaxonomy = pt.data;
  const typeMap = buildTypeLookup(taxonomy);

  // Verify screen type keys are unique across categories.
  const seenTypes = new Set<string>();
  for (const c of taxonomy.categories) {
    for (const t of c.types) {
      if (seenTypes.has(t.key)) errors.push({ file: taxFile, code: "E_UI_DUPLICATE_TYPE", field: t.key, message: "duplicate screen type key" });
      seenTypes.add(t.key);
    }
  }

  const setsDir = path.join(root, "sets");
  if (!existsSync(setsDir)) return { taxonomy, sets: [], errors };

  const sets: LoadedUiSet[] = [];
  const seenSets = new Set<string>();
  const dirs = readdirSync(setsDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();

  for (const dir of dirs) {
    const file = path.join(setsDir, dir, "set.yaml");
    const mediaDir = path.join(setsDir, dir, "media");
    if (!existsSync(file)) {
      errors.push({ file, code: "E_UI_MISSING", message: "missing set.yaml inside " + dir });
      continue;
    }
    let raw: unknown;
    try { raw = parseYaml(readFileSync(file, "utf8")); }
    catch (e) { errors.push({ file, code: "E_UI_YAML", message: (e as Error).message }); continue; }

    const pr = UiSetSchema.safeParse(raw);
    if (!pr.success) {
      for (const i of pr.error.issues) errors.push({ file, code: "E_UI_SCHEMA", field: i.path.join("."), message: i.message });
      continue;
    }
    const rec = pr.data;
    const add = (code: string, field: string, message: string) => errors.push({ file, code, field, message });

    if (rec.id !== dir) add("E_UI_ID_PATH", "id", `id "${rec.id}" must match folder "${dir}"`);
    if (seenSets.has(rec.id)) add("E_UI_DUPLICATE", "id", "duplicate UI set id " + rec.id);
    seenSets.add(rec.id);

    if (!taxonomy.styles[rec.style]) add("E_UI_TAXONOMY_REF", "style", "unknown art style: " + rec.style);
    for (const g of rec.genres) if (!taxonomy.genres[g]) add("E_UI_TAXONOMY_REF", "genres", "unknown genre: " + g);
    for (const p of rec.platforms) if (!taxonomy.platforms[p]) add("E_UI_TAXONOMY_REF", "platforms", "unknown platform: " + p);
    if (!taxonomy.eras.includes(rec.era)) add("E_UI_TAXONOMY_REF", "era", "unknown era: " + rec.era);
    if (!taxonomy.views[rec.view]) add("E_UI_TAXONOMY_REF", "view", "unknown view: " + rec.view);

    for (const cid of rec.cards) if (!cardIds.has(cid)) add("E_UI_CARD_REF", "cards", "unknown card: " + cid);
    for (const kid of rec.concepts) if (conceptIds.size && !conceptIds.has(kid)) add("E_UI_CONCEPT_REF", "concepts", "unknown vocabulary concept: " + kid);

    if (rec.strip.storage === "assets") {
      const sp = path.join(mediaDir, rec.strip.file);
      if (!existsSync(sp)) add("E_UI_MEDIA_MISSING", "strip.file", "strip file missing: " + sp);
      else if (sha256File(sp) !== rec.strip.sha256) add("E_UI_MEDIA_HASH", "strip.sha256", "strip sha256 does not match file on disk");
    }

    const screenIds = new Set<string>();
    for (const [idx, sc] of rec.screens.entries()) {
      if (screenIds.has(sc.id)) add("E_UI_DUPLICATE_SCREEN", `screens[${idx}].id`, "duplicate screen id: " + sc.id);
      screenIds.add(sc.id);
      if (!typeMap.has(sc.type)) add("E_UI_TAXONOMY_REF", `screens[${idx}].type`, "unknown screen type: " + sc.type);
      for (const cid of sc.cards) if (!cardIds.has(cid)) add("E_UI_CARD_REF", `screens[${idx}].cards`, "unknown card: " + cid);
      if (sc.image.storage === "assets") {
        const p1920 = path.join(mediaDir, sc.image.file);
        const p960 = path.join(mediaDir, sc.image.file_960);
        const p480 = path.join(mediaDir, sc.image.file_480);
        if (!existsSync(p1920)) add("E_UI_MEDIA_MISSING", `screens[${idx}].image.file`, "missing 1920 image: " + p1920);
        else if (sha256File(p1920) !== sc.image.sha256) add("E_UI_MEDIA_HASH", `screens[${idx}].image.sha256`, "1920 image sha256 mismatch");
        if (!existsSync(p960)) add("E_UI_MEDIA_MISSING", `screens[${idx}].image.file_960`, "missing 960 image: " + p960);
        if (!existsSync(p480)) add("E_UI_MEDIA_MISSING", `screens[${idx}].image.file_480`, "missing 480 image: " + p480);
      }
    }

    if (rec.video) {
      if (!screenIds.has(rec.video.from_screen)) add("E_UI_VIDEO_SCREEN", "video.from_screen", "unknown screen: " + rec.video.from_screen);
      if (rec.video.storage === "assets") {
        const vp = path.join(mediaDir, rec.video.file);
        const pp = path.join(mediaDir, rec.video.poster);
        if (!existsSync(vp)) add("E_UI_MEDIA_MISSING", "video.file", "missing video file: " + vp);
        else if (sha256File(vp) !== rec.video.sha256) add("E_UI_MEDIA_HASH", "video.sha256", "video sha256 mismatch");
        if (!existsSync(pp)) add("E_UI_MEDIA_MISSING", "video.poster", "missing video poster: " + pp);
      }
    }

    sets.push({ record: rec, file, mediaDir });
  }

  return { taxonomy, sets, errors };
}
