// Closing the loop on the website: say a card is missing, see what the library lacks, report how a build went, and
// rank cards by real build outcomes. Searches are stored only as normalised words; see packages/core/src/gaps.ts.
import { esc, getJson, postJson, head, status, errText, type Toast } from "./toolkit.ts";

/** Shown under a search that found no card. The settled empty search is logged once; saying it is missing is a separate, explicit act. */
export function emptySearch(host: HTMLElement, q: string, toast: Toast, found = false) {
  host.innerHTML = '<div class="gap-empty" role="region" aria-label="' + (found ? 'Not what you wanted' : 'No card found') + '"><b>' + (found ? 'Not what you were looking for?' : 'No card covers "' + esc(q) + '" yet.') + '</b><p class="note">' + (found ? 'Keyword matches can miss the point. ' : '') + 'If you were looking for a technique the registry should explain, say so. Only the search words are kept, and nothing that looks like contact details. A card written from it starts as a draft and a person reviews it.</p><form><label class="skip" for="gap-wanted">What were you trying to build? (optional)</label><input id="gap-wanted" maxlength="300" placeholder="Optional: what you were trying to build"><button class="btn primary" type="submit">Tell us it is missing</button></form><p class="note"><a href="/gaps">See what else is missing</a></p></div>';
  host.querySelector("form")!.addEventListener("submit", async (e) => {
    e.preventDefault(); const b = host.querySelector<HTMLButtonElement>("button")!; b.disabled = true;
    try { const wanted = host.querySelector<HTMLInputElement>("#gap-wanted")!.value.trim(); const r = await postJson("/v1/gaps", { query: q, ...(wanted ? { wanted } : {}) }); host.querySelector("form")!.outerHTML = '<p class="note" role="status">' + esc(r.kept ? "Thanks. Recorded as: " + r.topic + "." : r.reason) + '</p>'; }
    catch (err) { b.disabled = false; toast(errText(err)); }
  });
}
let settleTimer: number | undefined;
/** Logs a search that still finds nothing 1.5 s after the person stopped typing. Called on every empty result; only the last one counts. */
export function settleEmpty(q: string, current: () => string) {
  clearTimeout(settleTimer);
  settleTimer = setTimeout(() => { if (current() === q && q.length >= 3) postJson("/v1/gaps/search", { query: q }).catch(() => {}); }, 1500) as unknown as number;
}

export async function gapsPage(main: HTMLElement) {
  const g = await getJson("/v1/gaps");
  const c = g.counts;
  main.innerHTML = '<article class="detail">' + head("Library gaps", "What the registry is missing", "Searches that found no card, topics people said are missing, and cards whose builds failed. The research run works through these; every card written from one starts as a draft and is reviewed by a person.") +
    '<div class="stat-row">' + [["Open topics", c.open.topics], ["Queued for research", c.queued.topics], ["Now covered", c.covered.topics], ["Said missing", c.open.volunteered + c.queued.volunteered]].map(([l, n]) => '<div class="stat"><b>' + esc(n) + '</b><span>' + esc(l) + '</span></div>').join("") + '</div>' +
    '<section class="tool-box"><h2>Topics</h2>' + (g.items.length ? '<ul class="res-list">' + g.items.map((i: any) => '<li>' + status(i.state, i.label) + '<div><b>' + esc(i.topic) + '</b><p>' + esc(i.searches) + ' empty search' + (i.searches === 1 ? '' : 'es') + (i.volunteered ? ', ' + esc(i.volunteered) + ' said missing' : '') + '. Last seen ' + esc(i.last_seen) + '.' + (i.note ? ' ' + esc(i.note) : '') + ' <a href="/?q=' + encodeURIComponent(i.topic) + '">Search again</a></p></div></li>').join("") + '</ul>' : '<p class="note">Nothing to show yet. Open topics appear here once they have been searched three times or a maintainer queues them.</p>') + '</section>' +
    '<section class="tool-box"><h2>Cards to retest</h2>' + (g.retests.length ? '<ul class="res-list">' + g.retests.map((r: any) => '<li>' + status("fail", r.failed_reports + " failed") + '<div><b><a href="' + esc(r.page) + '">' + esc(r.card) + '</a></b><p>Last failed report ' + esc(r.last) + '.</p></div></li>').join("") + '</ul>' : '<p class="note">No failed build reports yet.</p>') + '</section>' +
    '<section class="tool-box"><h2>How this works</h2><p>' + esc(g.how_it_works) + '</p><p class="note">Agents can do the same with <code>report_gap</code> and <code>list_gaps</code> over MCP, <code>POST /v1/gaps</code>, or <code>subreg gap "words"</code>.</p></section></article>';
}

const pct = (x: number | null) => x == null ? "not ranked" : Math.round(x * 100) + "%";
function summaryHtml(s: any) {
  if (!s.reports) return '<p class="note">No build reports yet. Be the first: say how it went below.</p>';
  return '<div class="stat-row"><div class="stat"><b>' + s.reports + '</b><span>reports</span></div><div class="stat"><b>' + s.results.worked + ' / ' + s.results.partly + ' / ' + s.results.failed + '</b><span>worked / partly / failed</span></div><div class="stat"><b>' + esc(pct(s.score)) + '</b><span>cautious worked share</span></div><div class="stat"><b>' + s.repeatable.length + '</b><span>repeatable results</span></div></div>' +
    '<p class="note">' + esc(s.score_note) + (s.older_version_reports ? ' ' + s.older_version_reports + ' report' + (s.older_version_reports === 1 ? ' is' : 's are') + ' on an older version of the card.' : '') + (s.anonymous_reports ? ' ' + s.anonymous_reports + ' anonymous.' : '') + '</p>' +
    (s.engines.length ? '<dl class="kv">' + s.engines.map((e: any) => '<dt>' + esc(e.engine) + '</dt><dd>' + e.worked + ' of ' + e.reports + ' worked</dd>').join("") + '</dl>' : '') +
    '<p class="note">Checks attempted: ' + s.checks.attempted + ' (passed ' + s.checks.passed + ', failed ' + s.checks.failed + ', not run ' + s.checks.not_run + ', needs a human eye ' + s.checks.needs_human_eye + ').</p>' +
    (s.common_failures.length ? '<h3>What failed</h3><ul>' + s.common_failures.map((f: any) => '<li>' + esc(f.text) + ' (' + f.n + ')</li>').join("") + '</ul>' : '');
}
/** Build reports on a card page, with a form to add one. */
export async function outcomesPanel(host: HTMLElement, id: string, toast: Toast) {
  const o = await getJson("/v1/cards/" + encodeURIComponent(id) + "/outcomes").catch(() => null); if (!o) { host.remove(); return; }
  host.className = "sec outcomes"; host.id = "build-reports";
  const render = (o: any) => {
    host.innerHTML = '<h2>Build reports</h2><p class="note">Kept apart: review status <b>' + esc(o.human_review.status) + '</b>, votes ' + o.votes.human + ' from people and ' + o.votes.agent + ' from agents, and the build reports below.</p>' + summaryHtml(o.build_reports) +
      '<details><summary>Say how your build went</summary><form class="tool-form" novalidate><div class="row"><label>Result<select name="result"><option value="worked">Worked</option><option value="partly">Partly</option><option value="failed">Failed</option></select></label><label>Engine<input name="engine" maxlength="60" placeholder="e.g. godot, three.js, own"></label><label>Version<input name="engine_version" maxlength="30" placeholder="e.g. 4.3"></label></div>' +
      '<label>Task<input name="task" maxlength="200" placeholder="What you were building"></label><label>Checks you ran <span class="hint">one per line: passed, failed, not-run or needs-human-eye, a colon, then the check</span><textarea name="checks" rows="3" placeholder="passed: matches the first test vector\nneeds-human-eye: looks right in motion"></textarea></label>' +
      '<label>What failed <span class="hint">one per line</span><textarea name="failures" rows="2"></textarea></label><label>Evidence<select name="evidence"><option value="none">No evidence</option><option value="description">I describe what I saw</option><option value="log">I link a log or capture</option><option value="test-run">I ran an automated test</option></select></label><label>Link to the evidence <span class="hint">optional, https</span><input name="evidence_url" maxlength="300" inputmode="url"></label>' +
      '<p class="note">Sent without an account, so it counts as anonymous: shown here, never counted as a repeatable result. Built from card version ' + esc(o.current_version) + '.</p><div class="actions"><button class="btn primary" type="submit">Send report</button></div><p class="note out" aria-live="polite"></p></form></details>';
    const f = host.querySelector("form")!;
    f.addEventListener("submit", async (e) => {
      e.preventDefault(); const d = new FormData(f); const lines = (k: string) => String(d.get(k) ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
      const checks = lines("checks").map((l) => { const m = l.match(/^(passed|failed|not-run|needs-human-eye)\s*:\s*(.+)$/i); return m ? { status: m[1].toLowerCase(), name: m[2] } : { status: "not-run", name: l }; });
      const body: any = { result: d.get("result"), card_hash: o.current_version, engine: String(d.get("engine")).trim(), engine_version: String(d.get("engine_version")).trim(), task: String(d.get("task")).trim(), checks, failures: lines("failures"), evidence: d.get("evidence") };
      const url = String(d.get("evidence_url")).trim(); if (url) body.evidence_url = url;
      try { await postJson("/v1/cards/" + encodeURIComponent(id) + "/outcomes", body); toast("Report sent"); render(await getJson("/v1/cards/" + encodeURIComponent(id) + "/outcomes")); }
      catch (err) { f.querySelector(".out")!.textContent = errText(err); }
    });
  };
  render(o);
}

export async function rankingsPage(main: HTMLElement) {
  const q = new URLSearchParams(location.search);
  const r = await getJson("/v1/rankings?" + new URLSearchParams([...q].filter(([k]) => ["engine", "task", "domain"].includes(k))));
  main.innerHTML = '<article class="detail">' + head("Build outcomes", "Cards ranked by real builds", "Ranked only by what happened when people and agents built from a card. Review status and votes sit beside each card and never change the order.") +
    '<form class="tool-box tool-form" role="search"><div class="row"><label>Engine<input name="engine" value="' + esc(q.get("engine")) + '" placeholder="e.g. godot"></label><label>Task words<input name="task" value="' + esc(q.get("task")) + '" placeholder="e.g. terrain"></label><label>Domain<input name="domain" value="' + esc(q.get("domain")) + '" placeholder="e.g. rendering"></label></div><div class="actions"><button class="btn primary" type="submit">Filter</button></div></form>' +
    '<p class="note">' + esc(r.order) + ' ' + r.reports + ' report' + (r.reports === 1 ? '' : 's') + ' on ' + r.cards_with_reports + ' card' + (r.cards_with_reports === 1 ? '' : 's') + '; ' + r.cards_without_reports + ' cards have none yet.</p>' +
    (r.items.length ? '<ol class="res-list">' + r.items.map((i: any, n: number) => '<li><span class="st st-info">#' + (n + 1) + '</span><div><b><a href="' + esc(i.page) + '#build-reports">' + esc(i.title) + '</a></b><p>' + i.build_reports.reports + ' reports: ' + i.build_reports.results.worked + ' worked, ' + i.build_reports.results.partly + ' partly, ' + i.build_reports.results.failed + ' failed. Cautious worked share ' + esc(pct(i.build_reports.score)) + '. Repeatable results: ' + i.build_reports.repeatable.length + '.</p><p>Review: ' + esc(i.human_review.status) + '. Votes: ' + i.votes.human + ' people, ' + i.votes.agent + ' agents.</p></div></li>').join("") + '</ol>' : '<section class="tool-box"><p>No build reports' + (q.toString() ? ' match these filters' : ' yet') + '. Reports are added from a card page (Build reports), over MCP with <code>report_outcome</code>, or with <code>POST /v1/cards/{id}/outcomes</code>.</p></section>') + '</article>';
  main.querySelector("form")!.addEventListener("submit", (e) => { e.preventDefault(); const d = new FormData(e.target as HTMLFormElement); const u = new URLSearchParams(); for (const k of ["engine", "task", "domain"]) { const v = String(d.get(k)).trim(); if (v) u.set(k, v); } history.pushState(null, "", "/rankings" + (u.toString() ? "?" + u : "")); rankingsPage(main); });
}
