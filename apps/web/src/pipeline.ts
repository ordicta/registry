// Industry standard workflow and pipeline guide. Links each phase to vocabulary terms, registry cards and the GDD sections it needs.
import { PIPELINE, GDD_SECTIONS, type Phase } from "../../../packages/core/src/gdd.ts";
import { TERMS } from "./vocabplus.ts";
import { esc, head } from "./toolkit.ts";
import "./guide.css";

const TERM = new Map(TERMS.map((t) => [t.id, t.term]));
const SEC = new Map(GDD_SECTIONS.map((s) => [s.id, s.title]));
export const termChips = (ids: string[]) => ids.length ? '<div class="gl-rel"><span class="gl-lbl">Vocabulary</span>' + ids.map((id) => '<a class="chip-link" href="/vocabulary?term=' + esc(id) + '#term-' + esc(id) + '">' + esc(TERM.get(id) ?? id) + '</a>').join("") + '</div>' : "";
export const cardChips = (ids: string[]) => ids.length ? '<div class="gl-cards"><span class="gl-lbl">Cards</span>' + ids.map((c) => '<a class="chip-link" href="/cards/' + esc(c) + '">' + esc(c) + '</a>').join("") + '</div>' : "";
const gddChips = (ids: string[], phase: string) => ids.length ? '<div class="gl-gdd"><span class="gl-lbl">GDD sections</span>' + ids.map((g) => '<a class="chip-link" href="/gdd?section=' + esc(g) + '#' + esc(g) + '">' + esc(SEC.get(g) ?? g) + '</a>').join("") + '</div>' : "";
const ul = (xs: string[]) => '<ul>' + xs.map((x) => '<li>' + esc(x) + '</li>').join("") + '</ul>';

export function pipelinePage(main: HTMLElement) {
  const P = PIPELINE;
  const phases = P.phases as Phase[];
  main.innerHTML = '<article class="detail wide guide">' + head("Industry standard workflow", "How games are made", "The production phases most studios use, what each one produces, the gates that close it, who is involved, and the art, code, design, audio and QA pipelines that run through them. Each stage links to vocabulary, registry cards and the sections of a game design document it needs.") +
    '<nav class="chips" aria-label="Jump to a part"><a class="chip" href="#phases">Phases</a>' + P.tracks.map((t: any) => '<a class="chip" href="#track-' + esc(t.id) + '">' + esc(t.name) + '</a>').join("") + '<a class="chip" href="#variants">Small teams and AI</a><a class="chip" href="/gdd">GDD generator</a></nav>' +
    '<section id="phases"><h2>Production phases</h2><p>Studios name and split phases differently, and small teams merge some of them. The order and the purpose of each gate are widely shared: prove the idea, prove the quality, build the content, finish it, release it and support it.</p>' +
    '<ol class="phase-flow">' + phases.map((p, i) => '<li><a href="#phase-' + esc(p.id) + '"><b>' + (i + 1) + '</b> ' + esc(p.name) + '</a></li>').join("") + '</ol>' +
    phases.map((p, i) => '<section class="phase" id="phase-' + esc(p.id) + '"><header><p class="eyebrow">Phase ' + (i + 1) + ' of ' + phases.length + '</p><h3>' + esc(p.name) + '</h3><p class="note">' + esc(p.short) + '</p></header><p>' + esc(p.purpose) + '</p>' +
      '<div class="phase-grid"><div><h4>What it produces</h4>' + ul(p.outputs) + '</div><div><h4>Gate and exit criteria</h4>' + ul(p.exit) + '</div><div><h4>Who is involved</h4>' + ul(p.roles) + '</div></div>' +
      gddChips(p.gdd, p.id) + termChips(p.terms) + cardChips(p.cards) +
      '<p class="note"><a href="/gdd?section=scope#scope">Plan this phase in the GDD generator</a></p></section>').join("") + '</section>' +
    '<section id="tracks"><h2>Pipelines by discipline</h2>' + P.tracks.map((t: any) => '<section class="track" id="track-' + esc(t.id) + '"><h3>' + esc(t.name) + '</h3><p>' + esc(t.summary) + '</p><ol class="steps">' +
      t.steps.map((s: any) => '<li><b>' + esc(s.name) + '</b><span>' + esc(s.does) + '</span><em>Output: ' + esc(s.output) + '</em></li>').join("") + '</ol>' + gddChips(t.gdd, t.id) + termChips(t.terms) + cardChips(t.cards) + '</section>').join("") + '</section>' +
    '<section id="variants"><h2>Small teams and AI-assisted development</h2><div class="phase-grid">' + P.variants.map((v: any) => '<div class="tool-box"><h3>' + esc(v.name) + '</h3>' + ul(v.points) + '</div>').join("") + '</div></section>' +
    '<section id="roles"><h2>Common roles</h2><dl class="kv">' + P.roles.map((r: any) => '<dt>' + esc(r.name) + '</dt><dd>' + esc(r.does) + '</dd>').join("") + '</dl></section>' +
    '<section class="tool-box"><h2>Turn this into your own plan</h2><p>The <a href="/gdd">game design document generator</a> pre-fills your milestones with these phases, their deliverables and their exit criteria, ready to edit.</p></section></article>';
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
