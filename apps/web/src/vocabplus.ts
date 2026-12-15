// Expanded vocabulary: a searchable, category-filterable glossary added to the /vocabulary page.
import glossary from "../../../content/vocabulary/glossary.json";
import { GLOSSARY_CATEGORIES } from "../../../packages/core/src/glossary.ts";
import { esc } from "./toolkit.ts";
import "./guide.css";

interface Term { id: string; term: string; category: string; definition: string; related: string[]; cards: string[]; concept?: string }
export const TERMS = (glossary as any).terms as Term[];
const BY_ID = new Map(TERMS.map((t) => [t.id, t]));
const CAT = new Map<string, string>(GLOSSARY_CATEGORIES.map(([a, b]) => [a, b]));
const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim();
const INDEX = TERMS.map((t) => ({ t, name: norm(t.term), def: norm(t.definition) }));

export function searchTerms(q: string, cat: string) {
  const words = norm(q).split(" ").filter(Boolean);
  const hits = INDEX.filter(({ t, name, def }) => (!cat || t.category === cat) && words.every((w) => name.includes(w) || def.includes(w)));
  const nq = norm(q);
  if (nq) hits.sort((a, b) => (b.name.startsWith(nq) ? 1 : 0) - (a.name.startsWith(nq) ? 1 : 0) || (b.name.includes(nq) ? 1 : 0) - (a.name.includes(nq) ? 1 : 0) || a.t.term.localeCompare(b.t.term));
  else hits.sort((a, b) => a.t.term.localeCompare(b.t.term));
  return hits.map((h) => h.t);
}

const cardLinks = (cards: string[]) => cards.length ? '<div class="gl-cards"><span class="gl-lbl">Cards</span>' + cards.map((c) => '<a class="chip-link" href="/cards/' + esc(c) + '">' + esc(c) + '</a>').join("") + '</div>' : "";
function termHtml(t: Term) {
  return '<article class="gl-term" id="term-' + esc(t.id) + '"><header><h3><a href="/vocabulary?term=' + esc(t.id) + '#term-' + esc(t.id) + '">' + esc(t.term) + '</a></h3><a class="gl-cat" href="/vocabulary?cat=' + esc(t.category) + '#glossary">' + esc(CAT.get(t.category) ?? t.category) + '</a></header><p>' + esc(t.definition) + '</p>' +
    (t.concept ? '<p class="gl-concept"><a href="/vocabulary#' + esc(t.concept) + '">How to describe and fix this: controls, signs and one check</a></p>' : "") +
    (t.related.length ? '<div class="gl-rel"><span class="gl-lbl">Related</span>' + t.related.map((r) => '<a class="chip-link" href="/vocabulary?term=' + esc(r) + '#term-' + esc(r) + '">' + esc(BY_ID.get(r)?.term ?? r) + '</a>').join("") + '</div>' : "") + cardLinks(t.cards) + '</article>';
}

const PAGE = 60;
export function glossaryHtml() {
  const params = new URLSearchParams(location.search);
  const counts = new Map<string, number>(); for (const t of TERMS) counts.set(t.category, (counts.get(t.category) ?? 0) + 1);
  return '<section class="glossary" id="glossary" aria-labelledby="gl-h"><h2 id="gl-h">Game development glossary</h2><p class="lede">' + TERMS.length + ' terms across ' + GLOSSARY_CATEGORIES.length + ' areas of game development, each in plain English with related terms and registry cards where they exist.</p>' +
    '<form class="search gl-search" role="search"><label for="gl-q" class="skip">Search the glossary</label><input id="gl-q" type="search" placeholder="Search terms, for example rollback or vertical slice" autocomplete="off" value="' + esc(params.get("q") ?? "") + '"></form>' +
    '<div class="chips gl-cats" role="group" aria-label="Filter by category"><button class="chip" type="button" data-cat="" aria-pressed="true">All <b>' + TERMS.length + '</b></button>' + GLOSSARY_CATEGORIES.map(([id, name]) => '<button class="chip" type="button" data-cat="' + id + '" aria-pressed="false">' + esc(name) + ' <b>' + (counts.get(id) ?? 0) + '</b></button>').join("") + '</div>' +
    '<p class="count gl-count" aria-live="polite"></p><div class="gl-list"></div><div class="actions gl-more"></div></section>';
}

export function bindGlossary(root: HTMLElement) {
  const params = new URLSearchParams(location.search);
  const input = root.querySelector<HTMLInputElement>("#gl-q")!;
  let cat = CAT.has(params.get("cat") ?? "") ? params.get("cat")! : "";
  let shown = PAGE;
  const focusTerm = params.get("term");
  if (focusTerm && BY_ID.has(focusTerm) && !input.value) input.value = BY_ID.get(focusTerm)!.term;
  const render = () => {
    const hits = searchTerms(input.value, cat);
    root.querySelectorAll<HTMLButtonElement>(".gl-cats .chip").forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.cat ?? "") === cat)));
    root.querySelector(".gl-count")!.textContent = hits.length + (hits.length === 1 ? " term" : " terms") + (cat ? " in " + CAT.get(cat) : "") + (input.value.trim() ? ' matching "' + input.value.trim() + '"' : "");
    root.querySelector(".gl-list")!.innerHTML = hits.slice(0, shown).map(termHtml).join("") || '<p class="note">No terms match. Try a shorter word or another category.</p>';
    root.querySelector(".gl-more")!.innerHTML = hits.length > shown ? '<button class="btn" type="button" data-more>Show more terms (' + (hits.length - shown) + ' left)</button>' : "";
    const u = new URLSearchParams(location.search); if (input.value.trim()) u.set("q", input.value.trim()); else u.delete("q"); if (cat) u.set("cat", cat); else u.delete("cat");
    history.replaceState(null, "", "/vocabulary" + (u.toString() ? "?" + u : "") + location.hash);
  };
  let timer: number | undefined;
  input.addEventListener("input", () => { clearTimeout(timer); shown = PAGE; timer = window.setTimeout(render, 80); });
  input.form!.addEventListener("submit", (e) => { e.preventDefault(); input.blur(); });
  root.querySelector(".gl-cats")!.addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest<HTMLButtonElement>(".chip"); if (!b) return; cat = b.dataset.cat ?? ""; shown = PAGE; render(); });
  root.querySelector(".gl-more")!.addEventListener("click", () => { shown += PAGE; render(); });
  root.querySelector(".gl-list")!.addEventListener("click", (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href*="term="]'); if (!a) return;
    const id = new URL(a.href).searchParams.get("term"); if (!id || !BY_ID.has(id)) return;
    e.preventDefault(); e.stopPropagation(); input.value = BY_ID.get(id)!.term; cat = ""; shown = PAGE; render();
    const el = document.getElementById("term-" + id); el?.scrollIntoView({ block: "start" }); history.replaceState(null, "", "/vocabulary?term=" + id + "#term-" + id);
  });
  render();
  if (location.hash.startsWith("#term-")) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
