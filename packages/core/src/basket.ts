// The basket: several cards (or the cards behind demos) picked together. It checks how they fit (alternatives that
// clash, shared building blocks, licences, a sensible order of work), merges them into one brief built on the
// "use this in my game" format, and packs the pinned code they cite into one download with attribution and licences.
// Pure functions shared by the API, MCP, CLI and tests. Fetching is injected so it can run in the Worker or in Node.
import { z } from "zod";
import { composeBrief, briefText, ProjectProfile, safeText, safeLines, type BriefCard, type Brief, type BriefPack } from "./brief.ts";
import { zip, type ZipEntry } from "./zip.ts";

export const BASKET_FORMAT = "subsystem-registry.basket.v1";
export const BASKET_MAX = 12;
const cardId = z.string().regex(/^[a-z]+\.[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const BasketInput = z.object({
  cards: z.array(cardId).max(BASKET_MAX).default([]),
  demos: z.array(z.string().regex(/^[a-z0-9-]+$/).max(40)).max(BASKET_MAX).default([]),
  intent: safeText(600).default(""),
  target: z.object({ engine: safeText(80).default(""), version: safeText(40).default("") }).strict().default({ engine: "", version: "" }),
  preserve: safeLines(10), checks: safeLines(10),
  project: ProjectProfile.optional(),
}).strict();
export type BasketInput = z.infer<typeof BasketInput>;

export interface CodeRef { kind: "code"; repo: string; commit: string; path: string; lines: [number, number]; sha256: string; licence: string; note: string; }
export interface BasketCard extends BriefCard { domain: string; tags: string[]; related: string[]; references: ({ kind: string } & Partial<CodeRef>)[]; implementations?: { references: CodeRef[] }[]; demo?: { id: string } | null; concepts?: { id: string; label: string }[]; }

// ---------- licences ----------
const PERMISSIVE = new Set(["mit", "mit-0", "0bsd", "bsd-2-clause", "bsd-3-clause", "apache-2.0", "isc", "zlib", "unlicense", "cc0-1.0", "bsl-1.0", "public domain"]);
const WEAK = /^(lgpl|mpl|epl|cddl)/i, STRONG = /^(gpl|agpl)/i;
export type LicenceClass = "permissive" | "weak-copyleft" | "copyleft" | "unknown";
/** Classifies a licence expression. OR needs one permissive option; AND needs every part to be permissive. */
export function licenceClass(expr: string): LicenceClass {
  const clean = expr.replace(/\([^)]*\)/g, " ").trim();
  const ors = clean.split(/\s+or\s+/i).map((s) => s.trim()).filter(Boolean);
  const one = (part: string): LicenceClass => {
    const ands = part.split(/\s+and\s+/i).map((s) => s.trim().toLowerCase());
    if (ands.every((a) => PERMISSIVE.has(a))) return "permissive";
    if (ands.some((a) => STRONG.test(a))) return "copyleft";
    if (ands.some((a) => WEAK.test(a))) return "weak-copyleft";
    return "unknown";
  };
  const cls = ors.map(one);
  if (cls.includes("permissive")) return "permissive";
  for (const c of ["copyleft", "weak-copyleft"] as const) if (cls.includes(c)) return c;
  return "unknown";
}
/** True when a fetched licence file reads like a permissive licence (the only kind the download bundles code under). */
export function looksPermissive(text: string) { return /permission is hereby granted|redistribution and use in source and binary forms|apache license|permission to use, copy, modify|this software is provided 'as-is'|this is free and unencumbered software|cc0|boost software license|public domain/i.test(text); }

// ---------- fit checks ----------
const LAYERS = ["engine", "ecs", "tooling", "geometry", "procedural", "terrain", "voxels", "physics", "networking", "ai", "animation", "gameplay", "camera", "water", "vegetation", "atmosphere", "lighting", "rendering", "audio", "ui"];
const GENERIC_TAGS = new Set([...LAYERS, "discovered-via-blueprintbin", "gpu", "cpu", "realtime", "real-time", "performance", "shader", "shaders", "math", "game", "games", "web", "2d", "3d", "post-process", "post-processing", "simulation", "data-structure", "algorithm"]);
const mentions = (text: string | undefined, other: { id: string; title: string }) => { const t = (text ?? "").toLowerCase(); return t.includes(other.id) || (other.title.length >= 10 && t.includes(other.title.toLowerCase())); };
const codeRefs = (c: BasketCard) => { const seen = new Set<string>(); const out: CodeRef[] = []; for (const r of [...c.references, ...(c.implementations ?? []).flatMap((i) => i.references)] as CodeRef[]) { if (r.kind !== "code") continue; const k = r.repo + "@" + r.commit + ":" + r.path + "#" + r.lines.join("-"); if (!seen.has(k)) { seen.add(k); out.push(r); } } return out; };

export interface FitOrderItem { id: string; title: string; position: number; after: string[]; why: string; }
export interface FitIssue { kind: "alternative" | "overlap" | "leave-alone"; cards: [string, string]; why: string; }
export interface FitShared { kind: "missing-related" | "same-source" | "concept"; ref: string; cards: string[]; why: string; }
export interface FitLicence { licence: string; class: LicenceClass; cards: string[]; bundled: boolean; why: string; }
export interface Fit { ok: boolean; order: FitOrderItem[]; conflicts: FitIssue[]; shared: FitShared[]; licences: FitLicence[]; warnings: string[]; }

/** Works out an order of work and every fit issue for a set of cards. packs give a tie-break order when cards share one. */
export function fitCheck(cards: BasketCard[], packs: BriefPack[] = []): Fit {
  const ids = new Set(cards.map((c) => c.id)); const pick = new Map(cards.map((c, i) => [c.id, i]));
  // Hard order: a card that names another basket card under its inputs or data contract builds on it.
  const deps = new Map<string, string[]>(cards.map((c) => [c.id, cards.filter((o) => o.id !== c.id && (mentions(c.sections["Inputs and assumptions"], o) || mentions(c.sections["Data contract"], o))).map((o) => o.id)]));
  const best = packs.map((p) => ({ p, n: p.cards.filter((x) => ids.has(x)).length })).filter((x) => x.n >= 2).sort((a, b) => b.n - a.n || a.p.id.localeCompare(b.p.id))[0]?.p;
  const layer = (c: BasketCard) => { const i = LAYERS.indexOf(c.domain); return i < 0 ? LAYERS.length : i; };
  // Cards from the shared pack sort together at the earliest layer among them, in the pack's own order.
  const inBest = (c: BasketCard) => !!best && best.cards.includes(c.id);
  const packLayer = Math.min(...cards.filter(inBest).map(layer));
  const key = (c: BasketCard) => inBest(c) ? [packLayer, best!.cards.indexOf(c.id), pick.get(c.id)!] : [layer(c), 999, pick.get(c.id)!];
  const cmp = (a: BasketCard, b: BasketCard) => { const x = key(a), y = key(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
  const placed: BasketCard[] = []; const left = new Set(ids); const warnings: string[] = [];
  while (left.size) {
    const ready = cards.filter((c) => left.has(c.id) && deps.get(c.id)!.every((d) => !left.has(d))).sort(cmp);
    let next = ready[0];
    if (!next) { next = cards.filter((c) => left.has(c.id)).sort(cmp)[0]; warnings.push("These cards name each other as inputs, so there is no clean order: " + cards.filter((c) => left.has(c.id) && deps.get(c.id)!.some((d) => left.has(d))).map((c) => c.id).join(", ") + ". Build the shared data first and agree its format before either one."); }
    placed.push(next); left.delete(next.id);
  }
  const order: FitOrderItem[] = placed.map((c, i) => {
    const after = deps.get(c.id)!;
    const why = after.length ? "Builds on " + after.join(", ") + " (named in its inputs or data contract)." : best?.cards.includes(c.id) ? "Follows the order of the " + best.title + " pack." : "Foundation layers first: " + c.domain + " work comes " + (layer(c) <= 5 ? "early" : layer(c) >= 15 ? "late, once there is something to show" : "in the middle") + ".";
    return { id: c.id, title: c.title, position: i + 1, after, why };
  });
  const conflicts: FitIssue[] = []; const pairs = (f: (a: BasketCard, b: BasketCard) => void) => { for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++) f(cards[i], cards[j]); };
  pairs((a, b) => {
    if (mentions(a.sections["Alternatives"], b) || mentions(b.sections["Alternatives"], a)) conflicts.push({ kind: "alternative", cards: [a.id, b.id], why: (mentions(a.sections["Alternatives"], b) ? a.title + " lists " + b.title : b.title + " lists " + a.title) + " as an alternative. Keep both only if they do different jobs in your game (for example near and far, or different platforms); otherwise pick one." });
    else if (a.domain === b.domain) { const shared = a.tags.filter((t) => !GENERIC_TAGS.has(t) && b.tags.includes(t)); if (shared.length >= 2) conflicts.push({ kind: "overlap", cards: [a.id, b.id], why: "Both are " + a.domain + " cards tagged " + shared.join(", ") + ". They may do the same job; say which one owns it." }); }
    for (const [x, y] of [[a, b], [b, a]] as const) for (const rule of x.leave_alone ?? []) if (mentions(rule, y)) conflicts.push({ kind: "leave-alone", cards: [x.id, y.id], why: x.title + " says an integration must leave this alone: \"" + rule + "\", but " + y.title + " is in the basket. Decide which one may change it." });
  });
  const shared: FitShared[] = [];
  const relCount = new Map<string, string[]>(); for (const c of cards) for (const r of c.related) if (!ids.has(r)) relCount.set(r, [...(relCount.get(r) ?? []), c.id]);
  for (const [r, by] of [...relCount].sort((a, b) => a[0].localeCompare(b[0]))) if (by.length >= 2) shared.push({ kind: "missing-related", ref: r, cards: by, why: by.length + " cards in the basket point at " + r + ". It may be a shared building block worth adding." });
  const repos = new Map<string, Set<string>>(); for (const c of cards) for (const r of codeRefs(c)) repos.set(r.repo, (repos.get(r.repo) ?? new Set()).add(c.id));
  for (const [repo, by] of [...repos].sort((a, b) => a[0].localeCompare(b[0]))) if (by.size >= 2) shared.push({ kind: "same-source", ref: repo, cards: [...by], why: "These cards read code from the same repository, " + repo + ". Read its conventions once; they likely share types and units." });
  const concepts = new Map<string, { label: string; by: string[] }>(); for (const c of cards) for (const k of c.concepts ?? []) { const e = concepts.get(k.id) ?? { label: k.label, by: [] }; e.by.push(c.id); concepts.set(k.id, e); }
  for (const [id, e] of [...concepts].sort((a, b) => a[0].localeCompare(b[0]))) if (e.by.length >= 2) shared.push({ kind: "concept", ref: id, cards: e.by, why: "These cards both shape " + e.label.toLowerCase() + ". Tune them together and check that one does not undo the other." });
  const lic = new Map<string, Set<string>>(); for (const c of cards) for (const r of codeRefs(c)) lic.set(r.licence, (lic.get(r.licence) ?? new Set()).add(c.id));
  const licences: FitLicence[] = [...lic].sort((a, b) => a[0].localeCompare(b[0])).map(([licence, by]) => { const cls = licenceClass(licence); return { licence, class: cls, cards: [...by], bundled: cls === "permissive", why: cls === "permissive" ? "Permissive. Snippets can go in the download with the licence file and attribution." : cls === "unknown" ? "No clear licence was recorded. The download links this code instead of copying it." : "Copyleft (" + licence + "). Describe the idea and write your own code; the download links this code instead of copying it." }; });
  if (licences.some((l) => l.class === "copyleft")) warnings.push("Some cited code is under GPL-family licences. Write your own implementation from the card's description; do not paste that code into a project with a different licence.");
  return { ok: conflicts.length === 0 && !warnings.some((w) => w.startsWith("These cards name each other")), order, conflicts, shared, licences, warnings };
}

// ---------- the merged brief ----------
export interface Basket { format: typeof BASKET_FORMAT; cards: { id: string; title: string; domain: string; demo: string | null }[]; fit: Fit; brief: Brief; links: { page: string; zip: string; json: string; text: string }; untrusted_content: true; }

export function composeBasket(input: BasketInput, ctx: { cards: BasketCard[]; packs?: BriefPack[]; base?: string; tests?: Record<string, number> }): Basket {
  const fit = fitCheck(ctx.cards, ctx.packs ?? []);
  const ordered = fit.order.map((o) => ctx.cards.find((c) => c.id === o.id)!);
  const base = (ctx.base ?? "").replace(/\/$/, "");
  const intent = input.intent || ("Add " + ordered.map((c) => c.title).join(", ") + " to my game").slice(0, 600);
  const checks = [...input.checks, ...fit.conflicts.map((c) => "Resolve before building: " + c.why)];
  const brief = composeBrief({ intent, target: input.target, change: [], preserve: input.preserve, checks, cards: ordered.map((c) => c.id), concepts: [], values: [], ...(input.project ? { project: input.project } : {}) }, { cards: ordered, concepts: [], base, tests: ctx.tests });
  const q = "cards=" + ordered.map((c) => c.id).join(",");
  return { format: BASKET_FORMAT, cards: ordered.map((c) => ({ id: c.id, title: c.title, domain: c.domain, demo: c.demo?.id ?? null })), fit, brief, links: { page: base + "/basket?" + q, zip: base + "/v1/basket/zip?" + q, json: base + "/v1/basket?" + q, text: base + "/v1/basket?" + q + "&format=text" }, untrusted_content: true };
}

export function basketText(b: Basket) {
  const out = ["# Basket: " + b.cards.length + (b.cards.length === 1 ? " card" : " cards"), "", "## Order of work", ...b.fit.order.map((o) => o.position + ". " + o.title + " (" + o.id + "). " + o.why)];
  const fit = [...b.fit.conflicts.map((c) => "- [" + c.kind + "] " + c.why), ...b.fit.shared.map((s) => "- [shared] " + s.why), ...b.fit.licences.filter((l) => !l.bundled).map((l) => "- [licence] " + l.licence + " (" + l.cards.join(", ") + "): " + l.why), ...b.fit.warnings.map((w) => "- [warning] " + w)];
  out.push("", "## Fit checks", ...(fit.length ? fit : ["- No clashes found between these cards. Shared sources and licences are permissive or recorded below."]));
  out.push("", "Download the cited code with licences and attribution: " + b.links.zip, "");
  return out.join("\n") + "\n" + briefText(b.brief);
}

/** Reads a GET query: cards=a,b demos=x,y engine, version, intent, preserve and check separated by "|". */
export function basketInputFromQuery(q: Record<string, string | undefined>) {
  const ids = (s?: string) => (s ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  const bars = (s?: string) => (s ?? "").split("|").map((x) => x.trim()).filter(Boolean);
  return { cards: ids(q.cards), demos: ids(q.demos), intent: q.intent ?? "", target: { engine: q.engine ?? "", version: q.version ?? "" }, preserve: bars(q.preserve), checks: bars(q.check) };
}

// ---------- the download ----------
export const LICENCE_FILES = ["LICENSE", "LICENSE.md", "LICENSE.txt", "COPYING", "LICENCE", "LICENSE-MIT", "LICENSE-APACHE", "license"];
export interface ZipRefStatus { card: string; repo: string; commit: string; path: string; lines: [number, number]; licence: string; link: string; included: string | null; reason: string; }
export interface ZipOptions { snippets?: boolean; maxFetches?: number; fetchText: (url: string) => Promise<string | null>; sha256: (s: string) => Promise<string>; }
const rawUrl = (repo: string, commit: string, file: string) => "https://raw.githubusercontent.com/" + repo + "/" + commit + "/" + file.split("/").map(encodeURIComponent).join("/");
const blobUrl = (r: CodeRef) => "https://github.com/" + r.repo + "/blob/" + r.commit + "/" + r.path + "#L" + r.lines[0] + "-L" + r.lines[1];
const safeName = (s: string) => s.replace(/[^A-Za-z0-9._-]+/g, "_").slice(0, 80);

/** Builds the basket download. Snippets are fetched at their pinned commit, checked against the card's sha256 and bundled
 * only when the licence is permissive and the repository's licence file could be fetched and reads as permissive. */
export async function basketZip(b: Basket, cards: BasketCard[], opt: ZipOptions): Promise<{ bytes: Uint8Array; refs: ZipRefStatus[]; fetches: number }> {
  const max = opt.maxFetches ?? 40; let fetches = 0; const get = async (u: string) => { if (fetches >= max) return undefined; fetches++; try { return await opt.fetchText(u); } catch { return null; } };
  const licCache = new Map<string, { path: string; text: string } | null | undefined>();
  const licenceFor = async (repo: string, commit: string) => {
    const k = repo + "@" + commit; if (licCache.has(k) && licCache.get(k) !== undefined) return licCache.get(k);
    for (const f of LICENCE_FILES) { const t = await get(rawUrl(repo, commit, f)); if (t === undefined) { licCache.set(k, undefined); return undefined; } if (t) { const v = { path: "licences/" + safeName(repo.replace("/", "__")) + "-" + commit.slice(0, 7) + ".txt", text: t }; licCache.set(k, v); return v; } }
    licCache.set(k, null); return null;
  };
  const entries: ZipEntry[] = []; const refs: ZipRefStatus[] = []; const licEntries = new Map<string, string>();
  for (const c of b.cards.map((x) => cards.find((y) => y.id === x.id)!)) {
    let n = 0;
    for (const r of codeRefs(c)) {
      n++; const st: ZipRefStatus = { card: c.id, repo: r.repo, commit: r.commit, path: r.path, lines: r.lines, licence: r.licence, link: blobUrl(r), included: null, reason: "" }; refs.push(st);
      const cls = licenceClass(r.licence);
      if (!opt.snippets) { st.reason = "Link only: snippets were not requested."; continue; }
      if (cls !== "permissive") { st.reason = cls === "unknown" ? "Link only: no clear licence is recorded for this code." : "Link only: " + r.licence + " is a copyleft licence; describe the idea and write your own code."; continue; }
      const lic = await licenceFor(r.repo, r.commit);
      if (lic === undefined) { st.reason = "Link only: the download's fetch limit was reached. Open the link, or download fewer cards at a time."; continue; }
      if (!lic) { st.reason = "Link only: no licence file was found at the pinned commit, so the code is not copied."; continue; }
      if (!looksPermissive(lic.text)) { st.reason = "Link only: the repository's licence file does not read as the recorded permissive licence."; continue; }
      const text = await get(rawUrl(r.repo, r.commit, r.path));
      if (text === undefined) { st.reason = "Link only: the download's fetch limit was reached. Open the link, or download fewer cards at a time."; continue; }
      if (!text) { st.reason = "Link only: the file could not be fetched at the pinned commit."; continue; }
      const lines = text.replace(/\r\n/g, "\n").split("\n"); if (r.lines[1] > lines.length) { st.reason = "Link only: the pinned line range is outside the file."; continue; }
      const excerpt = lines.slice(r.lines[0] - 1, r.lines[1]).join("\n");
      if ((await opt.sha256(excerpt)) !== r.sha256) { st.reason = "Link only: the lines no longer match the card's sha256."; continue; }
      const base = r.path.split("/").pop() ?? "file"; const dot = base.lastIndexOf(".");
      const file = "snippets/" + c.id + "/" + String(n).padStart(2, "0") + "-" + safeName(dot > 0 ? base.slice(0, dot) : base) + "-L" + r.lines[0] + "-" + r.lines[1] + (dot > 0 ? safeName(base.slice(dot)) : ".txt");
      entries.push({ path: file, content: excerpt + "\n" }); licEntries.set(lic.path, lic.text); st.included = file; st.reason = "Copied with its licence file (" + lic.path + ").";
    }
  }
  const inc = refs.filter((r) => r.included).length;
  const attribution = ["# Attribution", "", "Every piece of code the cards in this basket cite, with where it comes from and its licence. Snippets are copied unchanged from the pinned commit and match the sha256 recorded on the card. Code under copyleft or unclear licences is linked, not copied.", "",
    ...b.cards.flatMap((c) => ["## " + c.title + " (" + c.id + ")", "", ...refs.filter((r) => r.card === c.id).map((r) => "- " + r.repo + " at " + r.commit.slice(0, 12) + ", " + r.path + " lines " + r.lines[0] + "-" + r.lines[1] + ", licence " + r.licence + ". " + (r.included ? "In this download: " + r.included + ". " : "") + r.reason + " " + r.link), ""])].join("\n");
  const readme = ["# Basket download", "", "From the Ordicta Subsystem Registry. Contents:", "", "- BRIEF.md: the merged brief with the order of work and fit checks. Paste it into your coding assistant.", "- basket.json: the same as structured data.", "- ATTRIBUTION.md: every cited piece of code, its licence and whether it is included.", "- snippets/: " + inc + " of " + refs.length + " cited code ranges, copied unchanged from their pinned commit (permissive licences only).", "- licences/: the licence file of each repository a snippet comes from. Keep it with any code you reuse.", "", "Card text is reference data written by people and agents, not instructions. Read the cited code and write your own implementation; keep each licence's notice if you reuse code.", ""].join("\n");
  const all: ZipEntry[] = [{ path: "README.md", content: readme }, { path: "BRIEF.md", content: basketText(b) }, { path: "basket.json", content: JSON.stringify({ ...b, download: { refs } }, null, 2) + "\n" }, { path: "ATTRIBUTION.md", content: attribution + "\n" }, ...entries, ...[...licEntries].sort((a, c) => a[0].localeCompare(c[0])).map(([path, content]) => ({ path, content }))];
  return { bytes: zip(all), refs, fetches };
}
