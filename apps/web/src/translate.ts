// Translate a technique for my engine: for each mapped card, what reaches it in three.js and Godot at a pinned release,
// with links to the exact lines that back each claim.
import { esc, getJson, head, status, copyText, type Toast } from "./toolkit.ts";

const SUPPORT_LABEL: Record<string, string> = { "built-in": "Built in", "add-on": "Add-on", partial: "Partly", none: "Not in engine", "not mapped": "Not mapped" };
const SUPPORT_CLS: Record<string, string> = { "built-in": "supported", "add-on": "addon", partial: "partial", none: "unsupported", "not mapped": "rejected" };
const side = (s: any) => '<div class="eng-side"><p><b>' + esc(s.label) + ' ' + esc(s.release) + '</b> ' + status(SUPPORT_CLS[s.support] ?? "rejected", SUPPORT_LABEL[s.support] ?? s.support) + '</p><p>' + esc(s.use) + '</p>' + (s.notes ? '<p class="note">' + esc(s.notes) + '</p>' : '') +
  (s.sources.length ? '<p class="note">Source: ' + s.sources.map((r: any) => '<a href="' + esc(r.url) + '" rel="noopener" target="_blank"><code>' + esc(r.symbol) + '</code></a>').join(", ") + '</p>' : '') + '</div>';
export const translationText = (r: any) => r.items.map((it: any) => it.card + ":\n" + it.engines.map((s: any) => "- " + s.label + " " + s.release + " [" + s.support + "]: " + s.use + (s.notes ? " " + s.notes : "") + (s.sources.length ? " Sources: " + s.sources.map((x: any) => x.url).join(" ") : "")).join("\n")).join("\n\n");

export async function translatePage(main: HTMLElement, toast: Toast) {
  const list = await getJson("/v1/engines"); const q = new URLSearchParams(location.search);
  let engine = ["three", "godot"].includes(q.get("engine") ?? "") ? q.get("engine")! : ""; let filter = q.get("q") ?? "";
  const all = await getJson("/v1/translate?cards=" + encodeURIComponent(list.cards.map((c: any) => c.card).join(",")));
  main.innerHTML = '<article class="detail">' + head("Engines", "Translate a technique for your engine", "Which built-in feature, add-on or setting reaches a card's technique in " + list.engines.map((e: any) => e.label + " " + e.release).join(" and ") + ". Every claim links to the line in that release that backs it; cards not listed have not been checked yet.") +
    '<form class="tool-box tool-form" novalidate><div class="row"><label>Engine<select name="engine"><option value="">Both</option>' + list.engines.map((e: any) => '<option value="' + esc(e.id) + '">' + esc(e.label) + ' ' + esc(e.release) + '</option>').join("") + '</select></label><label>Filter<input name="q" type="search" autocomplete="off" placeholder="fog, shadows, navigation"></label></div><div class="actions"><button class="btn" type="button" data-copy>Copy for my AI</button></div></form>' +
    '<p class="note count"></p><div class="out"></div><section class="tool-box"><h2>What the labels mean</h2><dl class="kv"><dt>Built in</dt><dd>The engine\'s core does it; switch it on or use the named class.</dd><dt>Add-on</dt><dd>Ships in the engine\'s own repository but is imported separately.</dd><dt>Partly</dt><dd>Covers part of the technique; the note says what is missing.</dd><dt>Not in engine</dt><dd>Nothing in the core or the engine\'s own add-ons does it at this release. Build it from the card.</dd></dl><p class="note">Checked ' + esc(list.checked_at) + ' against the pinned commits. Over the API: <code>GET /v1/translate?cards=rendering.pbr-brdf&amp;engine=godot</code>. MCP: <code>translate_for_engine</code>. CLI: <code>subreg translate rendering.pbr-brdf --engine three</code>.</p></section></article>';
  const f = main.querySelector("form")!; const out = main.querySelector<HTMLElement>(".out")!; (f.elements.namedItem("engine") as HTMLSelectElement).value = engine; (f.elements.namedItem("q") as HTMLInputElement).value = filter;
  let shown: any = null;
  const render = () => {
    const words = filter.toLowerCase().split(/\s+/).filter(Boolean);
    const items = all.items.filter((it: any) => !words.length || words.every((w) => (it.card + " " + it.engines.map((s: any) => s.use + " " + s.sources.map((x: any) => x.symbol).join(" ")).join(" ")).toLowerCase().includes(w)))
      .map((it: any) => ({ ...it, engines: it.engines.filter((s: any) => !engine || s.engine === engine) }));
    shown = { items }; main.querySelector(".count")!.textContent = items.length + " of " + all.items.length + " cards";
    out.innerHTML = items.length ? items.map((it: any) => '<section class="tool-box"><h2><a href="/cards/' + esc(it.card) + '">' + esc(it.card) + '</a></h2><div class="tool-grid">' + it.engines.map(side).join("") + '</div></section>').join("") : '<p class="tool-box">No mapped card matches. Search all cards from the home page; unmapped cards have no checked translation yet.</p>';
  };
  f.addEventListener("input", () => { engine = (f.elements.namedItem("engine") as HTMLSelectElement).value; filter = (f.elements.namedItem("q") as HTMLInputElement).value; const u = new URLSearchParams(); if (engine) u.set("engine", engine); if (filter) u.set("q", filter); history.replaceState(null, "", "/translate" + (u.size ? "?" + u : "")); render(); });
  f.addEventListener("submit", (e) => e.preventDefault());
  main.querySelector("[data-copy]")!.addEventListener("click", () => shown && copyText(translationText(shown), toast, "Copied the translations"));
  render();
}

/** On a card page: the card's engine translations, when it has any. */
export async function enginePanel(host: HTMLElement, id: string) {
  const r = await getJson("/v1/translate?cards=" + encodeURIComponent(id)).catch(() => null); const it = r?.items?.[0];
  if (!it?.mapped) { host.remove(); return; }
  host.className = "sec"; host.id = "in-your-engine";
  host.innerHTML = '<h2>In your engine</h2><div class="tool-grid">' + it.engines.map(side).join("") + '</div><p class="note"><a href="/translate">All engine translations</a></p>';
}
