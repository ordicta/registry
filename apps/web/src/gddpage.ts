// Game design document generator: guided questions, a Markdown GDD, and milestones mapped to the industry pipeline.
// Everything runs in this browser; drafts are kept in localStorage and nothing is sent to the server.
import { GDD_SECTIONS, PHASES, emptyDraft, toMarkdown, fileName, completion, suggest, defaultMilestones, type GddDraft, type GddField } from "../../../packages/core/src/gdd.ts";
import glossary from "../../../content/vocabulary/glossary.json";
import { esc, head, copyText, download, type Toast } from "./toolkit.ts";
import { termChips, cardChips } from "./pipeline.ts";
import "./guide.css";

const KEY = "subreg.gdd.v1";
const TERMS = new Map<string, string>(((glossary as any).terms as any[]).map((t) => [t.id, t.term]));
const KNOWN = { terms: new Set(TERMS.keys()), cards: new Set<string>() };
const CARD_TITLES = new Map<string, string>();

function load(): GddDraft {
  try { const s = JSON.parse(localStorage.getItem(KEY) ?? "null"); if (s && s.answers) { const d = emptyDraft(); d.answers = s.answers; if (Array.isArray(s.milestones) && s.milestones.length === PHASES.length) d.milestones = s.milestones; d.suggestions = s.suggestions !== false; return d; } } catch {}
  return emptyDraft();
}

function field(f: GddField, d: GddDraft) {
  const v = d.answers[f.id];
  const lab = '<span class="gdd-label">' + esc(f.label) + '</span><span class="hint">' + esc(f.help) + '</span>';
  if (f.kind === "long") return '<label class="gdd-f">' + lab + '<textarea name="' + f.id + '" rows="3" placeholder="' + esc((f.placeholder ?? "").replace(/\\n/g, "\n")) + '">' + esc(typeof v === "string" ? v : "") + '</textarea></label>';
  if (f.kind === "choice") return '<label class="gdd-f">' + lab + '<select name="' + f.id + '"><option value="">Choose...</option>' + f.options!.map((o) => '<option' + (v === o ? " selected" : "") + '>' + esc(o) + '</option>').join("") + '</select></label>';
  if (f.kind === "multi") { const arr = Array.isArray(v) ? v : []; return '<fieldset class="gdd-f"><legend>' + lab + '</legend><div class="gdd-checks">' + f.options!.map((o) => '<label class="inline"><input type="checkbox" name="' + f.id + '" value="' + esc(o) + '"' + (arr.includes(o) ? " checked" : "") + '> ' + esc(o) + '</label>').join("") + '</div></fieldset>'; }
  return '<label class="gdd-f">' + lab + '<input name="' + f.id + '" autocomplete="off" placeholder="' + esc(f.placeholder ?? "") + '" value="' + esc(typeof v === "string" ? v : "") + '"></label>';
}

export async function gddPage(main: HTMLElement, toast: Toast) {
  let d = load();
  // Card suggestions are checked against the live card list so removed cards are never linked.
  try { const j = await (await fetch("/export.json")).json(); for (const c of j.cards ?? []) { KNOWN.cards.add(c.id); CARD_TITLES.set(c.id, c.title); } } catch {}
  const known = () => (KNOWN.cards.size ? KNOWN : { terms: KNOWN.terms, cards: new Set<string>([...GDD_SECTIONS.flatMap((s) => s.cards)]) });
  main.innerHTML = '<article class="detail wide gdd">' + head("Game design document generator", "Write a game design document", "Answer the guided questions and get a structured game design document you can copy as Markdown, download, or print to PDF. The scope and milestones section follows the industry pipeline phases, with each phase's deliverables and exit criteria filled in for you to edit. Everything stays in this browser; nothing is sent to a server and no account is needed.") +
    '<div class="gdd-bar"><div class="gdd-prog"><span class="gdd-pct"></span><div class="bar"><i></i></div></div><nav class="gdd-steps" aria-label="GDD sections">' + GDD_SECTIONS.map((s, i) => '<a href="#' + s.id + '" data-step="' + s.id + '">' + (i + 1) + '. ' + esc(s.title) + '</a>').join("") + '</nav></div>' +
    '<div class="gdd-grid"><form class="tool-form gdd-form" novalidate>' +
    GDD_SECTIONS.map((s, i) => '<section class="tool-box gdd-sec" id="' + s.id + '"><p class="eyebrow">Section ' + (i + 1) + ' of ' + GDD_SECTIONS.length + '</p><h2>' + esc(s.title) + '</h2><p class="note">' + esc(s.intro) + '</p>' +
      '<p class="note gdd-phase">Pipeline: ' + s.phases.map((p) => '<a href="/pipeline#phase-' + esc(p) + '">' + esc(PHASES.find((x) => x.id === p)?.name ?? p) + '</a>').join(", ") + '</p>' +
      s.fields.map((f) => field(f, d)).join("") +
      (s.id === "scope" ? '<div class="gdd-ms"><h3>Milestones by pipeline phase</h3><p class="note">Each phase starts with the industry-standard deliverables and exit criteria. Edit them to fit your game.</p>' + PHASES.map((p, k) => '<fieldset class="gdd-phase-ms" data-k="' + k + '"><legend><a href="/pipeline#phase-' + esc(p.id) + '">' + (k + 1) + '. ' + esc(p.name) + '</a></legend><label class="gdd-f">Target timing<input data-ms="timing" autocomplete="off" placeholder="For example: weeks 1 to 2"></label><label class="gdd-f">Deliverables<textarea data-ms="deliverables" rows="4"></textarea></label><label class="gdd-f">Exit criteria<textarea data-ms="exit" rows="3"></textarea></label></fieldset>').join("") + '<div class="actions"><button class="btn" type="button" data-reset-ms>Reset milestones to defaults</button></div></div>' : "") +
      '</section>').join("") +
    '<div class="actions"><button class="btn" type="button" data-sample>Fill a short example</button><button class="btn" type="button" data-clear>Clear draft</button><label class="inline"><input type="checkbox" data-sugg' + (d.suggestions !== false ? " checked" : "") + '> Include suggested vocabulary and cards</label></div></form>' +
    '<aside class="gdd-out"><section class="tool-box"><h2>Your document</h2><div class="actions"><button class="btn primary" type="button" data-copy>Copy Markdown</button><button class="btn" type="button" data-dl>Download .md</button><button class="btn" type="button" data-print>Print or save as PDF</button><label class="btn" style="cursor:pointer">Import draft<input type="file" accept=".json,application/json" hidden data-import></label><button class="btn" type="button" data-export>Export draft</button></div><div class="gdd-preview md" aria-live="polite"></div><details><summary>Markdown source</summary><pre class="gdd-md"></pre></details></section>' +
    '<section class="tool-box gdd-sugg"><h2>Suggested for your game</h2><div class="gdd-sugg-body"></div></section></aside></div></article>';
  const form = main.querySelector<HTMLFormElement>(".gdd-form")!;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {} };
  const msToForm = () => main.querySelectorAll<HTMLElement>(".gdd-phase-ms").forEach((fs) => { const m = d.milestones[Number(fs.dataset.k)]; for (const k of ["timing", "deliverables", "exit"] as const) (fs.querySelector('[data-ms="' + k + '"]') as HTMLInputElement).value = m[k]; });
  const formToDraft = () => { for (const s of GDD_SECTIONS) for (const f of s.fields) {
      if (f.kind === "multi") d.answers[f.id] = Array.from(form.querySelectorAll<HTMLInputElement>('input[name="' + f.id + '"]:checked')).map((x) => x.value);
      else d.answers[f.id] = (form.elements.namedItem(f.id) as HTMLInputElement | null)?.value ?? "";
    }
    main.querySelectorAll<HTMLElement>(".gdd-phase-ms").forEach((fs) => { const m = d.milestones[Number(fs.dataset.k)]; for (const k of ["timing", "deliverables", "exit"] as const) m[k] = (fs.querySelector('[data-ms="' + k + '"]') as HTMLInputElement).value; }); };
  const fillForm = () => { for (const s of GDD_SECTIONS) for (const f of s.fields) { const v = d.answers[f.id];
      if (f.kind === "multi") form.querySelectorAll<HTMLInputElement>('input[name="' + f.id + '"]').forEach((x) => (x.checked = Array.isArray(v) && v.includes(x.value)));
      else { const el = form.elements.namedItem(f.id) as HTMLInputElement | null; if (el) el.value = typeof v === "string" ? v : ""; } }
    msToForm(); (main.querySelector("[data-sugg]") as HTMLInputElement).checked = d.suggestions !== false; };
  const md = () => toMarkdown(d, { term: (id) => TERMS.get(id) ?? id, card: (id) => CARD_TITLES.get(id) ?? id }, known());
  const render = async () => {
    const text = md();
    main.querySelector(".gdd-md")!.textContent = text;
    const { marked } = await import("marked"); const DOMPurify = (await import("dompurify")).default;
    main.querySelector(".gdd-preview")!.innerHTML = DOMPurify.sanitize(marked.parse(text, { async: false }) as string);
    const cp = completion(d); main.querySelector(".gdd-pct")!.textContent = cp.filled + " of " + cp.total + " questions answered"; (main.querySelector(".gdd-prog .bar i") as HTMLElement).style.width = cp.percent + "%";
    main.querySelectorAll<HTMLAnchorElement>("[data-step]").forEach((a) => { const s = GDD_SECTIONS.find((x) => x.id === a.dataset.step)!; a.classList.toggle("done", s.fields.some((f) => { const v = d.answers[f.id]; return Array.isArray(v) ? v.length > 0 : !!(v ?? "").trim(); })); });
    const sg = suggest(d, known());
    main.querySelector(".gdd-sugg-body")!.innerHTML = sg.terms.length || sg.cards.length ? termChips(sg.terms) + cardChips(sg.cards) : '<p class="note">Choose a genre or describe your mechanics to see related vocabulary and registry cards.</p>';
  };
  let timer: number | undefined;
  form.addEventListener("input", () => { formToDraft(); save(); clearTimeout(timer); timer = window.setTimeout(render, 150); });
  form.addEventListener("change", () => { formToDraft(); save(); render(); });
  form.addEventListener("submit", (e) => e.preventDefault());
  main.querySelector("[data-sugg]")!.addEventListener("change", (e) => { d.suggestions = (e.target as HTMLInputElement).checked; save(); render(); });
  main.querySelector("[data-copy]")!.addEventListener("click", () => copyText(md(), toast, "Markdown copied"));
  main.querySelector("[data-dl]")!.addEventListener("click", () => download(fileName(d), md(), "text/markdown"));
  main.querySelector("[data-export]")!.addEventListener("click", () => download(fileName(d).replace(/\.md$/, "") + ".json", JSON.stringify(d, null, 2)));
  main.querySelector("[data-print]")!.addEventListener("click", () => { document.body.classList.add("print-gdd"); window.print(); setTimeout(() => document.body.classList.remove("print-gdd"), 500); });
  main.querySelector("[data-reset-ms]")!.addEventListener("click", () => { d.milestones = defaultMilestones(); msToForm(); save(); render(); toast("Milestones reset"); });
  main.querySelector("[data-clear]")!.addEventListener("click", () => { if (!confirm("Clear this draft?")) return; d = emptyDraft(); fillForm(); save(); render(); });
  main.querySelector("[data-sample]")!.addEventListener("click", () => {
    d.answers = { ...d.answers, title: "Lantern Vale", pitch: "A short puzzle platformer where you carry a lantern that lights hidden paths and scares shadow creatures.", genre: "Platformer", camera: "2D side view", players: "Single player", pillars: "Light changes the world\nEvery jump is readable\nShort, hand-made levels", loop: "Enter a dark room\nMove the lantern to reveal paths\nSolve the route\nReach the exit", verbs: "Move\nJump\nPlace lantern\nCarry lantern", teamsize: "Solo or small team", platforms: ["PC", "Web"] };
    fillForm(); save(); render(); });
  main.querySelector<HTMLInputElement>("[data-import]")!.addEventListener("change", async (e) => { const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return; try { const s = JSON.parse(await f.text()); if (!s || typeof s.answers !== "object") throw new Error("not a draft"); d = { ...emptyDraft(), ...s, milestones: Array.isArray(s.milestones) && s.milestones.length === PHASES.length ? s.milestones : defaultMilestones() }; fillForm(); save(); render(); toast("Draft imported"); } catch { toast("That file is not a GDD draft"); } });
  msToForm();
  await render();
  const sec = new URLSearchParams(location.search).get("section");
  if (sec) document.getElementById(sec)?.scrollIntoView();
}
