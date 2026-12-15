// The basket: cards picked together, kept only in this browser (localStorage) next to "My project". The page asks the
// public API for the order of work, fit checks and merged brief, and offers the zip of cited code.
import { loadProject } from "./project.ts";
const KEY = "subreg.basket.v1";
export const BASKET_MAX = 12;
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
export interface BasketItem { id: string; title: string; domain: string; }
interface State { items: BasketItem[]; intent: string; engine: string; version: string; preserve: string; snippets: boolean; }
const empty = (): State => ({ items: [], intent: "", engine: "", version: "", preserve: "", snippets: true });
export function loadBasket(): State {
  try { const x = JSON.parse(localStorage.getItem(KEY) ?? "null"); if (!x) return empty(); const s = { ...empty(), ...x }; s.items = (Array.isArray(x.items) ? x.items : []).filter((i: any) => typeof i?.id === "string" && /^[a-z]+\.[a-z0-9-]+$/.test(i.id)).slice(0, BASKET_MAX).map((i: any) => ({ id: i.id, title: String(i.title ?? i.id).slice(0, 80), domain: String(i.domain ?? "").slice(0, 20) })); return s; } catch { return empty(); }
}
function save(s: State) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} syncBasketNav(); }
export const inBasket = (id: string) => loadBasket().items.some((i) => i.id === id);
/** Adds cards; returns how many were new. Stops at the basket limit. */
export function addToBasket(items: BasketItem[]) { const s = loadBasket(); let n = 0; for (const i of items) { if (s.items.length >= BASKET_MAX) break; if (!s.items.some((x) => x.id === i.id)) { s.items.push(i); n++; } } save(s); return n; }
export function removeFromBasket(id: string) { const s = loadBasket(); s.items = s.items.filter((i) => i.id !== id); save(s); }
export function syncBasketNav() { const n = loadBasket().items.length; document.querySelectorAll<HTMLElement>("[data-basket-count]").forEach((el) => { el.textContent = String(n); el.hidden = n === 0; }); }

/** The "Add to basket" button on a card page. */
export function basketButton(c: { id: string; title: string; domain: string }, toast: (t: string) => void) {
  const b = document.createElement("button"); b.className = "btn"; b.type = "button"; b.id = "addbasket";
  const label = () => { const on = inBasket(c.id); b.textContent = on ? "In basket" : "Add to basket"; b.setAttribute("aria-pressed", String(on)); };
  b.addEventListener("click", () => { if (inBasket(c.id)) { removeFromBasket(c.id); toast("Removed from basket"); } else if (loadBasket().items.length >= BASKET_MAX) { toast("The basket holds " + BASKET_MAX + " cards. Remove one first."); } else { addToBasket([c]); toast("Added to basket"); } label(); });
  label(); return b;
}

/** What an integration must leave alone, shown on the card page. */
export function leaveAloneHtml(c: any) {
  if (!c.leave_alone?.length) return "";
  return '<section class="sec leave" aria-labelledby="lah"><h2 id="lah">What an integration must leave alone</h2><ul>' + c.leave_alone.map((r: string) => "<li>" + esc(r) + "</li>").join("") + '</ul><p class="note">Briefs, baskets and pack setup prompts carry these lines too.</p></section>';
}

/** Cold-test records on the card page, or an honest empty state. */
export function coldTestsHtml(c: any) {
  const t = c.cold_tests; const recs: any[] = t?.records ?? [];
  const head = '<section class="sec cold" aria-labelledby="cth"><h2 id="cth">Cold tests</h2>';
  if (!recs.length) return head + '<p class="note">None yet. A cold test gives an agent only this card and a game it has never worked on, with no other hints, and keeps every failed attempt on record next to what fixed it. The registry has not run any of its own and does not invent them. <a href="/agents#cold-tests">How to submit one</a>.</p></section>';
  return head + '<p class="note">' + t.count + (t.count === 1 ? " record" : " records") + ": " + t.worked + " worked, " + t.partly + " partly, " + t.failed + " failed. " + t.failed_attempts + " failed attempts kept on record.</p>" + recs.map((r) => '<article class="cold-rec"><div class="cold-head"><span class="cold-out cold-' + esc(r.outcome) + '">' + esc(r.outcome) + "</span><b>" + esc(r.game.name) + "</b><span>" + esc(r.game.engine) + " &middot; " + esc(r.agent.name) + " &middot; " + esc(r.date) + (r.review === "maintainer-reviewed" ? " &middot; reviewed" : " &middot; unreviewed") + '</span></div><ol class="cold-att">' + r.attempts.map((a: any) => '<li class="att-' + esc(a.result) + '"><span class="att-r">' + esc(a.result) + "</span> " + esc(a.what_happened) + (a.fix ? '<small>Fix: ' + esc(a.fix) + "</small>" : "") + "</li>").join("") + '</ol><div class="cold-ev">' + r.evidence.map((u: string, i: number) => '<a href="' + esc(u) + '" target="_blank" rel="noopener">Evidence ' + (i + 1) + "</a>").join(" ") + "</div></article>").join("") + "</section>";
}

export function basketPage(main: HTMLElement, toast: (t: string) => void) {
  const q = new URLSearchParams(location.search).get("cards");
  if (q) { const ids = q.split(",").map((x) => x.trim()).filter((x) => /^[a-z]+\.[a-z0-9-]+$/.test(x)); const n = addToBasket(ids.map((id) => ({ id, title: id, domain: "" }))); if (n) toast("Added " + n + (n === 1 ? " card" : " cards") + " from the link"); history.replaceState(null, "", "/basket"); }
  let s = loadBasket(); const prof = loadProject();
  if (!s.engine && prof?.use) { s.engine = prof.project.engine; s.version = prof.project.engine_version; }
  main.innerHTML = '<article class="detail basket"><header class="page-head"><p class="eyebrow">Basket</p><h1>Several cards, one plan</h1><p class="lede">Pick cards from anywhere on the site. The basket puts them in a sensible order, checks how they fit together, merges them into one brief, and packs the code they cite into one download with licences and attribution. It is saved only in this browser.</p></header><div class="bk-body"></div></article>';
  const body = main.querySelector<HTMLElement>(".bk-body")!;
  if (!s.items.length) { body.innerHTML = '<section class="sec bk-empty"><h2>Your basket is empty</h2><p>Open a card and press <b>Add to basket</b>, or add a whole pack from the <a href="/packs">packs page</a>. Up to ' + BASKET_MAX + ' cards.</p><div class="actions"><a class="btn primary" href="/">Browse cards</a><a class="btn" href="/packs">Packs</a></div></section>'; return; }
  body.innerHTML = '<div class="bk-grid"><section class="sec bk-list" aria-labelledby="bkl"><h2 id="bkl">In your basket <span class="bk-n"></span></h2><ol class="bk-items"></ol>' +
    '<form class="bk-form" novalidate><label><span>What you want <span class="hint">optional</span></span><input name="intent" maxlength="600" placeholder="e.g. a follow camera that never clips, with shake on hits" autocomplete="off"></label><div class="bk-row"><label>Engine<input name="engine" maxlength="80" placeholder="e.g. Godot" autocomplete="off"></label><label>Version<input name="version" maxlength="40" placeholder="e.g. 4.3" autocomplete="off"></label></div><label><span>Keep as it is <span class="hint">one per line</span></span><textarea name="preserve" rows="2" placeholder="e.g. the input mapping\nsave files"></textarea></label><label class="bk-snip"><input type="checkbox" name="snippets"> Include code snippets in the download (permissive licences only)</label></form>' +
    '<div class="actions"><button class="btn primary" type="button" data-act="copy">Copy brief</button><button class="btn" type="button" data-act="zip">Download zip</button><button class="btn" type="button" data-act="json">Download JSON</button><button class="btn" type="button" data-act="share">Copy share link</button><button class="btn ghost" type="button" data-act="clear">Empty basket</button></div></section>' +
    '<section class="sec bk-fit" aria-labelledby="bkf" aria-live="polite"><h2 id="bkf">Fit checks</h2><div class="bk-fit-body"><p class="note">Checking&hellip;</p></div></section></div>' +
    '<section class="sec bk-brief" aria-labelledby="bkb"><h2 id="bkb">Merged brief</h2><pre class="start-text bk-text"></pre></section>';
  const f = body.querySelector<HTMLFormElement>(".bk-form")!; const fv = (n: string) => f.elements.namedItem(n) as HTMLInputElement;
  fv("intent").value = s.intent; fv("engine").value = s.engine; fv("version").value = s.version; fv("preserve").value = s.preserve; fv("snippets").checked = s.snippets;
  let last: any = null; let timer = 0;
  const payload = () => ({ cards: s.items.map((i) => i.id), intent: s.intent.trim(), target: { engine: s.engine.trim(), version: s.version.trim() }, preserve: s.preserve.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 10), ...(prof?.use ? { project: prof.project } : {}) });
  const list = () => {
    const ol = body.querySelector<HTMLElement>(".bk-items")!; body.querySelector<HTMLElement>(".bk-n")!.textContent = "(" + s.items.length + " of " + BASKET_MAX + ")";
    const order: any[] = last?.fit?.order ?? s.items.map((i, k) => ({ id: i.id, title: i.title, position: k + 1, why: "" }));
    ol.innerHTML = order.map((o) => '<li><div><a href="/cards/' + esc(o.id) + '">' + esc(o.title) + '</a><small>' + esc(o.why) + '</small></div><button class="btn ghost" type="button" data-rm="' + esc(o.id) + '" aria-label="Remove ' + esc(o.title) + '">Remove</button></li>').join("");
    ol.querySelectorAll<HTMLButtonElement>("button[data-rm]").forEach((b) => b.addEventListener("click", () => { removeFromBasket(b.dataset.rm!); s = { ...loadBasket(), intent: s.intent, engine: s.engine, version: s.version, preserve: s.preserve, snippets: s.snippets }; if (!s.items.length) { basketPage(main, toast); return; } refresh(); }));
  };
  const fitHtml = (b: any) => {
    const fit = b.fit; const rows: string[] = [];
    for (const c of fit.conflicts) rows.push('<li class="fit-warn"><span class="fit-k">' + esc(c.kind === "alternative" ? "Alternatives" : c.kind === "overlap" ? "Overlap" : "Leave alone") + "</span>" + esc(c.why) + "</li>");
    for (const w of fit.warnings) rows.push('<li class="fit-warn"><span class="fit-k">Warning</span>' + esc(w) + "</li>");
    for (const x of fit.shared) rows.push('<li><span class="fit-k">Shared</span>' + esc(x.why) + (x.kind === "missing-related" ? ' <a href="/cards/' + esc(x.ref) + '">Open</a>' : "") + "</li>");
    const lic = fit.licences.map((l: any) => '<li class="' + (l.bundled ? "" : "fit-warn") + '"><span class="fit-k">' + esc(l.licence) + "</span>" + esc(l.why) + " <small>" + esc(l.cards.join(", ")) + "</small></li>").join("");
    const leave = (b.brief.leave_alone ?? []).map((x: any) => "<li>" + esc(x.text) + " <small>" + esc(x.from) + "</small></li>").join("");
    return '<p class="fit-sum ' + (fit.ok ? "fit-ok" : "fit-bad") + '">' + (fit.ok ? "No clashes found." : fit.conflicts.length + (fit.conflicts.length === 1 ? " thing" : " things") + " to resolve before building.") + "</p>" + (rows.length ? '<ul class="fit-list">' + rows.join("") + "</ul>" : "") + "<h3>Licences</h3><ul class=\"fit-list\">" + lic + "</ul>" + (leave ? "<h3>Leave alone</h3><ul class=\"fit-list\">" + leave + "</ul>" : "");
  };
  const refresh = async () => {
    list(); const fb = body.querySelector<HTMLElement>(".bk-fit-body")!;
    try {
      const r = await fetch("/v1/basket", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload()) }); const j = await r.json();
      if (!r.ok) { const gone: string[] = j?.error?.unknown_cards ?? []; if (gone.length) { s.items = s.items.filter((i) => !gone.includes(i.id)); save(s); toast("Removed cards that no longer exist: " + gone.join(", ")); if (s.items.length) return refresh(); return basketPage(main, toast); } throw new Error(j?.error?.message ?? r.statusText); }
      last = j; s.items = j.cards.map((c: any) => ({ id: c.id, title: c.title, domain: c.domain })); save(s);
      fb.innerHTML = fitHtml(j); body.querySelector<HTMLElement>(".bk-text")!.textContent = j.text; list();
    } catch (e) { fb.innerHTML = '<p class="note">Could not check the basket: ' + esc((e as Error).message) + "</p>"; }
  };
  f.addEventListener("input", () => { s.intent = fv("intent").value; s.engine = fv("engine").value; s.version = fv("version").value; s.preserve = fv("preserve").value; s.snippets = fv("snippets").checked; save(s); clearTimeout(timer); timer = window.setTimeout(refresh, 500); });
  const dl = (blob: Blob, name: string) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.addEventListener("click", (e) => e.stopPropagation()); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1500); };
  body.querySelector("[data-act=copy]")!.addEventListener("click", async () => { if (!last) return; try { await navigator.clipboard.writeText(last.text); toast("Brief copied"); } catch { toast("Copy failed. Select the text below instead."); } });
  body.querySelector("[data-act=json]")!.addEventListener("click", () => { if (last) dl(new Blob([JSON.stringify(last, null, 2)], { type: "application/json" }), "basket.json"); });
  body.querySelector("[data-act=share]")!.addEventListener("click", async () => { const u = location.origin + "/basket?cards=" + s.items.map((i) => i.id).join(","); try { await navigator.clipboard.writeText(u); toast("Link copied"); } catch { toast(u); } });
  body.querySelector("[data-act=clear]")!.addEventListener("click", () => { if (!confirm("Empty your basket?")) return; save(empty()); basketPage(main, toast); toast("Basket emptied"); });
  const zb = body.querySelector<HTMLButtonElement>("[data-act=zip]")!;
  zb.addEventListener("click", async () => {
    zb.disabled = true; zb.textContent = s.snippets ? "Fetching code&hellip;".replace("&hellip;", "\u2026") : "Preparing\u2026";
    try { const r = await fetch("/v1/basket/zip?snippets=" + (s.snippets ? "1" : "0"), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload()) }); if (!r.ok) throw new Error((await r.json().catch(() => ({})))?.error?.message ?? r.statusText); dl(await r.blob(), "basket-" + s.items.length + "-cards.zip"); const n = r.headers.get("x-basket-snippets"); toast(n ? "Downloaded, with " + n + " code ranges included" : "Downloaded"); }
    catch (e) { toast("Download failed: " + (e as Error).message); } finally { zb.disabled = false; zb.textContent = "Download zip"; }
  });
  refresh();
}
