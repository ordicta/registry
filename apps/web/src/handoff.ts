// Hand off between agents: a page that builds HANDOFF.md and handoff.json for the next agent or session. The draft
// is kept only in this browser. A brief carried from "Use in my game" and the project profile can be included.
import { loadProject, projectLabel } from "./project.ts";
const KEY = "subreg.handoff.v1", BRIEF_KEY = "subreg.handoff.brief";
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
const STATUS: [RegExp, string][] = [[/^(passed|pass|ok)\s*[:-]\s*/i, "passed"], [/^(failed|fail)\s*[:-]\s*/i, "failed"], [/^(not run|not-run|todo)\s*[:-]\s*/i, "not-run"], [/^(needs eye|needs a human eye|needs-human-eye|eye)\s*[:-]\s*/i, "needs-human-eye"]];
/** "passed: apex at 0.36 s" becomes a passed test; a line with no known status is recorded as not run. */
export function parseTestLine(l: string) { for (const [re, s] of STATUS) if (re.test(l)) return { name: l.replace(re, "").trim(), status: s }; return { name: l, status: "not-run" }; }
const unparse = (t: { name: string; status: string }) => ({ passed: "passed: ", failed: "failed: ", "not-run": "not run: ", "needs-human-eye": "needs eye: " } as Record<string, string>)[t.status] + t.name;
/** Called by the brief dialog: carry the brief request to the handoff page. */
export function carryBrief(body: unknown) { try { localStorage.setItem(BRIEF_KEY, JSON.stringify(body)); } catch {} }
const FIELDS = [
  { k: "goal", label: "What is the work for?", ph: "e.g. A jump that feels snappy on phones", rows: 2 },
  { k: "from", label: "Handed off by", ph: "e.g. Claude Code, session 3", one: true },
  { k: "to", label: "Picked up by", ph: "e.g. Codex, or the next session", one: true },
  { k: "done", label: "Done", hint: "one per line", ph: "e.g. Jump uses the tuned values from the registry" },
  { k: "in_progress", label: "In progress", hint: "one per line", ph: "e.g. Coyote time, half wired" },
  { k: "next", label: "Next, in order", hint: "one per line", ph: "e.g. Add the jump buffer\nPort the registry's jump tests" },
  { k: "locked", label: "Locked decisions", hint: "the next agent must not change these; one per line", ph: "e.g. Full-hold height stays at 28 px" },
  { k: "decisions", label: "Other decisions", hint: "open to change; one per line", ph: "e.g. Gravity is applied in the fixed step" },
  { k: "tests", label: "Tests", hint: "one per line, starting passed:, failed:, not run: or needs eye:", ph: "passed: tap reaches 6.1 px\nnot run: coyote at 0.08 s\nneeds eye: the jump feels snappy" },
  { k: "files", label: "Files touched", hint: "paths from the project root; one per line", ph: "e.g. src/player/jump.gd" },
  { k: "open_questions", label: "Open questions", hint: "one per line", ph: "e.g. Should wall jumps keep coyote time?" },
  { k: "notes", label: "Notes", ph: "Anything else, briefly", rows: 3 },
] as const;
type Draft = Record<(typeof FIELDS)[number]["k"], string> & { useBrief: boolean; useProject: boolean };
const blank = (): Draft => ({ goal: "", from: "", to: "", done: "", in_progress: "", next: "", locked: "", decisions: "", tests: "", files: "", open_questions: "", notes: "", useBrief: true, useProject: true });

export function handoffPage(main: HTMLElement, toast: (t: string) => void) {
  let d: Draft = blank(); try { d = { ...d, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch {}
  let brief: any = null; try { brief = JSON.parse(localStorage.getItem(BRIEF_KEY) ?? "null"); } catch {}
  const prof = loadProject();
  if (!d.goal && brief?.intent) d.goal = brief.intent;
  main.innerHTML = '<article class="detail handoff"><header class="page-head"><p class="eyebrow">Hand off</p><h1>Hand the work to the next agent</h1><p class="lede">Write down what is done, what comes next, what must not change and what each test really showed. Save the result as HANDOFF.md in your project, or paste it into the next assistant. The draft stays in this browser.</p></header>' +
    '<div class="proj-grid"><form class="sec proj-form ho-form" novalidate>' + FIELDS.map((f) => '<label>' + esc(f.label) + ("hint" in f ? ' <span class="hint">' + esc(f.hint) + '</span>' : "") + ("one" in f ? '<input name="' + f.k + '" maxlength="80" placeholder="' + esc(f.ph) + '" value="' + esc(d[f.k]) + '" autocomplete="off">' : '<textarea name="' + f.k + '" rows="' + ("rows" in f ? f.rows : 2) + '" placeholder="' + esc(f.ph) + '">' + esc(d[f.k]) + '</textarea>') + '</label>').join("") +
    '<fieldset><legend>Include</legend>' + (brief ? '<label class="proj-use"><input type="checkbox" name="useBrief"' + (d.useBrief ? " checked" : "") + '> The brief: ' + esc(brief.intent) + (brief.cards?.length ? ' <span class="hint">(' + esc(brief.cards.join(", ")) + ')</span>' : "") + '</label>' : '<p class="note">No brief yet. Open a card, choose Use in my game, then Hand off to bring its brief here.</p>') +
    (prof ? '<label class="proj-use"><input type="checkbox" name="useProject"' + (d.useProject ? " checked" : "") + '> My project: ' + esc(projectLabel(prof.project)) + '</label>' : '<p class="note">Optional: <a href="/project">describe your project</a> and it can be included.</p>') + '</fieldset>' +
    '<div class="actions"><label class="btn">Import handoff.json<input type="file" accept="application/json,.json" data-act="import" hidden></label><button class="btn ghost" type="button" data-act="reset">Clear</button></div></form>' +
    '<section class="sec proj-preview" aria-labelledby="hp"><h2 id="hp">HANDOFF.md</h2><p class="note ho-status" aria-live="polite"></p><pre class="start-text ho-text"></pre>' +
    '<div class="actions"><button class="btn primary" type="button" data-act="copy">Copy</button><button class="btn" type="button" data-act="md">Download HANDOFF.md</button><button class="btn" type="button" data-act="json">Download handoff.json</button></div></section></div></article>';
  const f = main.querySelector<HTMLFormElement>(".ho-form")!, pre = main.querySelector<HTMLElement>(".ho-text")!, status = main.querySelector<HTMLElement>(".ho-status")!;
  let last: any = null, seq = 0, t: number | undefined;
  const body = () => ({ goal: d.goal, from: d.from, to: d.to, done: lines(d.done), in_progress: lines(d.in_progress), next: lines(d.next),
    decisions: [...lines(d.locked).map((x) => ({ text: x, locked: true })), ...lines(d.decisions).map((x) => ({ text: x, locked: false }))],
    tests: lines(d.tests).map(parseTestLine), files: lines(d.files), open_questions: lines(d.open_questions), notes: d.notes,
    ...(prof && d.useProject ? { project: prof.project } : {}), ...(brief && d.useBrief ? { brief } : {}) });
  const build = async () => {
    const n = ++seq; if (d.goal.trim().length < 3) { status.textContent = "Say what the work is for to start."; pre.textContent = ""; last = null; return; }
    status.textContent = "Updating...";
    try { const r = await fetch("/v1/handoff", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body()) }); const j = await r.json(); if (n !== seq) return;
      if (!r.ok) { const e = j?.error; status.textContent = e?.issues?.[0] ? e.issues[0].field + ": " + e.issues[0].message : e?.message ?? "Could not build the handoff"; return; }
      last = j; pre.textContent = j.text; const c = j.handoff.test_counts; status.textContent = "Up to date. Tests: " + c.passed + " passed, " + c.failed + " failed, " + (c["not-run"] + c["needs-human-eye"]) + " not verified.";
    } catch { if (n === seq) status.textContent = "Could not reach the registry. Your draft is kept."; }
  };
  const read = () => { for (const fd of FIELDS) d[fd.k] = (f.elements.namedItem(fd.k) as HTMLInputElement).value; for (const k of ["useBrief", "useProject"] as const) { const el = f.elements.namedItem(k) as HTMLInputElement | null; if (el) d[k] = el.checked; } try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {} clearTimeout(t); t = setTimeout(build, 250); };
  f.addEventListener("input", (e) => { if ((e.target as HTMLElement).dataset.act !== "import") read(); });
  const save = (name: string, text: string, type: string) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); };
  main.querySelector("[data-act=copy]")!.addEventListener("click", async () => { if (!last) return toast("Nothing to copy yet"); try { await navigator.clipboard.writeText(last.text); toast("Handoff copied"); } catch { toast("Copy failed. Select the text and copy it yourself."); } });
  main.querySelector("[data-act=md]")!.addEventListener("click", () => last ? save("HANDOFF.md", last.text, "text/markdown") : toast("Nothing to save yet"));
  main.querySelector("[data-act=json]")!.addEventListener("click", () => last ? save("handoff.json", JSON.stringify(last.handoff, null, 2), "application/json") : toast("Nothing to save yet"));
  main.querySelector<HTMLInputElement>("[data-act=import]")!.addEventListener("change", async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0]; if (!file) return;
    try { let x = JSON.parse(await file.text()); if (x?.format === "subsystem-registry.handoff.v1" && x.input) x = x.input; if (typeof x?.goal !== "string") throw new Error("not a handoff");
      const dec = Array.isArray(x.decisions) ? x.decisions : []; const ls = (v: unknown) => Array.isArray(v) ? v.filter((s) => typeof s === "string").join("\n") : "";
      const nd: Draft = { ...blank(), goal: x.goal, from: x.from ?? "", to: x.to ?? "", done: ls(x.done), in_progress: ls(x.in_progress), next: ls(x.next), locked: dec.filter((q: any) => q?.locked).map((q: any) => q.text).join("\n"), decisions: dec.filter((q: any) => !q?.locked).map((q: any) => q.text).join("\n"), tests: (Array.isArray(x.tests) ? x.tests : []).map(unparse).join("\n"), files: ls(x.files), open_questions: ls(x.open_questions), notes: x.notes ?? "" };
      localStorage.setItem(KEY, JSON.stringify(nd)); if (x.brief) carryBrief(x.brief); handoffPage(main, toast); toast("Handoff imported");
    } catch (err) { toast("Could not import: " + (err as Error).message); }
  });
  main.querySelector("[data-act=reset]")!.addEventListener("click", () => { if (!confirm("Clear this handoff draft from this browser?")) return; try { localStorage.removeItem(KEY); localStorage.removeItem(BRIEF_KEY); } catch {} handoffPage(main, toast); });
  build();
}
