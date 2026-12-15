// "Use in my game" editor: prefilled from the current selection, every field editable, the actual handoff text shown
// and editable before copying, and JSON to download. Drafts are kept in this browser only (localStorage).
import { loadProject, projectLabel } from "./project.ts";
import { carryBrief } from "./handoff.ts";
export interface Selection { title: string; intent: string; cards: string[]; pack?: string; concepts: string[]; demo_state?: any; values?: any[]; board?: any; look?: any; slice?: any; }
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
const keyOf = (s: Selection) => "subreg.brief." + [s.pack ?? "", ...s.cards.slice().sort(), ...s.concepts.slice().sort(), s.demo_state ? s.demo_state.demo + ":" + JSON.stringify(s.demo_state.params) : "", s.board ? "board" : "", s.slice ? "slice:" + s.slice.slice + JSON.stringify(s.slice.jump ?? {}) + s.slice.camera_lag + JSON.stringify(s.slice.last_run ?? null) : "", s.look ? "look:" + s.look.look + ":" + JSON.stringify(s.look.candidates) + s.look.chosen : ""].join("|");
function toast(t: string) { const d = document.createElement("div"); d.className = "toast"; d.setAttribute("role", "status"); d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 2600); }

export function openBrief(sel: Selection) {
  document.querySelector("dialog.brief-dlg")?.remove();
  const key = keyOf(sel);
  let saved: any = null; try { saved = JSON.parse(localStorage.getItem(key) ?? "null"); } catch {}
  const st = { intent: saved?.intent ?? sel.intent, engine: saved?.engine ?? "", version: saved?.version ?? "", change: saved?.change ?? "", preserve: saved?.preserve ?? "", checks: saved?.checks ?? "", cards: (saved?.cards as string[] | undefined) ?? sel.cards, edited: saved?.edited ?? "" };
  const prof = loadProject();
  const dlg = document.createElement("dialog"); dlg.className = "brief-dlg"; dlg.setAttribute("aria-labelledby", "bt");
  const src = [...(sel.pack ? ['<li><span class="badge"><span>pack</span></span> ' + esc(sel.pack) + '</li>'] : []), ...sel.concepts.map((c) => '<li><span class="badge"><span>concept</span></span> ' + esc(c) + '</li>'), ...(sel.board ? ['<li><span class="badge"><span>board</span></span> ' + esc(sel.board.items.length + ' items, ' + sel.board.items.filter((i: any) => i.locked).length + ' locked') + ' <a href="/board" target="_blank" rel="noopener">edit</a></li>'] : []), ...(sel.slice ? ['<li><span class="badge"><span>slice</span></span> ' + esc(sel.slice.slice) + (sel.slice.last_run ? ', last run ' + esc(sel.slice.last_run.seconds) + ' s' : '') + ' <a href="/slice" target="_blank" rel="noopener">edit</a></li>'] : []), ...(sel.look ? ['<li><span class="badge"><span>look</span></span> ' + esc(sel.look.look) + ', candidate ' + esc("ABCD"[sel.look.chosen]) + ' chosen of ' + esc(sel.look.candidates.length) + ' <a href="/looks" target="_blank" rel="noopener">edit</a></li>'] : []), ...(sel.demo_state ? ['<li><span class="badge"><span>demo state</span></span> ' + esc(sel.demo_state.demo) + ' frame ' + esc(sel.demo_state.frame) + '</li>'] : []),
    ...sel.cards.map((c) => '<li><label><input type="checkbox" data-card="' + esc(c) + '"' + (st.cards.includes(c) ? " checked" : "") + '> ' + esc(c) + '</label></li>'),
    ...(prof ? ['<li><label><input type="checkbox" data-project' + (prof.use ? " checked" : "") + '> <span class="badge"><span>project</span></span> ' + esc(projectLabel(prof.project)) + '</label> <a href="/project" target="_blank" rel="noopener">edit</a></li>'] : [])].join("");
  dlg.innerHTML = '<form method="dialog" class="brief-form"><div class="bd-head"><h2 id="bt">Use in my game</h2><button class="btn ghost" value="close" aria-label="Close">Close</button></div>' +
    '<p class="note">Edit anything, then copy the brief into your own assistant, or download it as JSON. Nothing is sent anywhere except to build the brief, and nothing is saved outside this browser.</p>' +
    '<div class="bd-grid"><div class="bd-fields">' +
    '<label>What do you want?<textarea name="intent" rows="2" maxlength="600" required>' + esc(st.intent) + '</textarea></label>' +
    '<div class="bd-row"><label>Engine<input name="engine" maxlength="80" placeholder="' + esc(prof?.use && prof.project.engine ? "from your project: " + prof.project.engine : "unknown") + '" value="' + esc(st.engine) + '" autocomplete="off"></label><label>Version<input name="version" maxlength="40" placeholder="unknown" value="' + esc(st.version) + '" autocomplete="off"></label></div>' +
    '<label>What to change <span class="hint">one per line</span><textarea name="change" rows="2">' + esc(st.change) + '</textarea></label>' +
    '<label>Keep as it is <span class="hint">one per line</span><textarea name="preserve" rows="2" placeholder="e.g. the stone colour, the jump height">' + esc(st.preserve) + '</textarea></label>' +
    '<label>How you will check it worked <span class="hint">one per line</span><textarea name="checks" rows="2" placeholder="e.g. apex reached at 0.40 s, within 0.02 s">' + esc(st.checks) + '</textarea></label>' +
    '<fieldset><legend>Selection</legend><ul class="bd-src">' + src + '</ul></fieldset></div>' +
    '<div class="bd-out"><label for="bd-text">The brief <span class="hint bd-status" aria-live="polite"></span></label><textarea id="bd-text" class="bd-text" rows="18" spellcheck="false"></textarea>' +
    '<div class="actions"><button class="btn primary" type="button" data-act="copy">Copy brief</button><button class="btn" type="button" data-act="json">Download JSON</button><a class="btn" href="/handoff" data-act="handoff">Hand off</a><button class="btn ghost" type="button" data-act="reset" hidden>Rebuild from fields</button></div></div></div></form>';
  document.body.append(dlg);
  const f = dlg.querySelector("form")!; const out = dlg.querySelector<HTMLTextAreaElement>("#bd-text")!; const status = dlg.querySelector<HTMLElement>(".bd-status")!; const reset = dlg.querySelector<HTMLButtonElement>("[data-act=reset]")!;
  let last: any = null; let t: number | undefined; let seq = 0;
  const read = () => { const v = (n: string) => (f.elements.namedItem(n) as HTMLInputElement).value; st.intent = v("intent"); st.engine = v("engine"); st.version = v("version"); st.change = v("change"); st.preserve = v("preserve"); st.checks = v("checks"); st.cards = [...dlg.querySelectorAll<HTMLInputElement>("input[data-card]")].filter((x) => x.checked).map((x) => x.dataset.card!); };
  const save = () => { try { localStorage.setItem(key, JSON.stringify(st)); } catch {} };
  const body = () => ({ intent: st.intent, target: { engine: st.engine, version: st.version }, change: lines(st.change), preserve: lines(st.preserve), checks: lines(st.checks), cards: st.cards, ...(sel.pack ? { pack: sel.pack } : {}), concepts: sel.concepts, ...(sel.values?.length ? { values: sel.values } : {}), ...(sel.demo_state ? { demo_state: sel.demo_state } : {}), ...(sel.board ? { board: sel.board } : {}), ...(sel.look ? { look: sel.look } : {}), ...(sel.slice ? { slice: sel.slice } : {}), ...(prof && dlg.querySelector<HTMLInputElement>("input[data-project]")?.checked ? { project: prof.project } : {}) });
  const build = async () => {
    const n = ++seq; status.textContent = "Updating...";
    try {
      const r = await fetch("/v1/brief", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body()) });
      const j = await r.json(); if (n !== seq) return;
      if (!r.ok) { const e = j?.error; status.textContent = e?.issues?.[0] ? e.issues[0].field + ": " + e.issues[0].message : e?.message ?? "Could not build the brief"; return; }
      last = j.brief; if (!st.edited) out.value = j.text; status.textContent = st.edited ? "You edited the text; field changes are not applied to it." : "Up to date";
    } catch { if (n === seq) status.textContent = "Could not reach the registry. Your edits are kept."; }
  };
  const changed = () => { read(); save(); clearTimeout(t); t = setTimeout(build, 250); };
  f.addEventListener("input", (e) => { if ((e.target as HTMLElement).id !== "bd-text") changed(); });
  f.addEventListener("change", (e) => { if ((e.target as HTMLElement).matches("input[data-card]")) changed(); });
  out.addEventListener("input", () => { st.edited = out.value; save(); reset.hidden = false; status.textContent = "You edited the text; field changes are not applied to it."; });
  reset.addEventListener("click", () => { st.edited = ""; save(); reset.hidden = true; build(); });
  dlg.querySelector("[data-act=copy]")!.addEventListener("click", async () => { try { await navigator.clipboard.writeText(out.value); toast("Brief copied"); } catch { out.focus(); out.select(); toast("Copy failed. The text is selected: press Ctrl+C or Cmd+C."); } });
  dlg.querySelector("[data-act=json]")!.addEventListener("click", () => {
    if (!last) { toast("The brief is not ready yet"); return; }
    const data = { ...last, text: out.value, text_edited_by_user: !!st.edited };
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })); a.download = "brief-" + (sel.cards[0] ?? sel.pack ?? sel.concepts[0] ?? "selection").replace(/[^a-z0-9.-]/gi, "-") + ".json"; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  });
  dlg.querySelector("[data-act=handoff]")!.addEventListener("click", () => { read(); carryBrief(body()); dlg.close(); });
  dlg.addEventListener("close", () => dlg.remove());
  if (st.edited) { out.value = st.edited; reset.hidden = false; }
  dlg.showModal(); build();
}
