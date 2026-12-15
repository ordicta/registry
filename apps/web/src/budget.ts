// Choose the affordable technique: compare alternatives for one job against a frame budget, using numbers measured
// with the same harness on one machine. The registry's own machine is listed as a reference; Measure on this device
// runs the same code here, in a worker, and keeps the result in this browser only.
import { esc, getJson, head, status, copyText, download, type Toast } from "./toolkit.ts";
import { GROUPS, groupById, evaluate, Measurement, HARNESS_VERSION } from "../../../packages/core/src/budget.ts";

const KEY = "subreg.budget.v1";
const loadLocal = (): Record<string, any> => { try { return JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {}; } catch { return {}; } };
const saveLocal = (v: Record<string, any>) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} };

export async function budgetPage(main: HTMLElement, toast: Toast) {
  const ref = await getJson("/v1/budget");
  const q = new URLSearchParams(location.search);
  let gid = groupById(q.get("group") ?? "") ? q.get("group")! : GROUPS[0].id; let fps = Number(q.get("fps")) || 60; let share = Number(q.get("share")) || 10; let source = "reference";
  main.innerHTML = '<article class="detail">' + head("Budget", "Choose the technique you can afford", "Alternatives for one job, timed with the same code, inputs and seed. Numbers are only compared when they come from the same machine, and nothing is estimated. Measure on your own device for a real answer.") +
    '<form class="tool-box tool-form" novalidate><div class="row"><label>Job<select name="group">' + GROUPS.map((g) => '<option value="' + g.id + '">' + esc(g.label) + '</option>').join("") + '</select></label><label>Target frame rate<select name="fps">' + [30, 60, 90, 120, 144].map((f) => '<option value="' + f + '">' + f + ' fps</option>').join("") + '</select></label><label>Share of the frame for this job <span class="hint">percent</span><input name="share" type="number" min="0.5" max="100" step="0.5" inputmode="decimal"></label></div>' +
    '<fieldset><legend>Whose numbers</legend><label class="inline"><input type="radio" name="src" value="reference" checked> The registry\'s build machine</label><label class="inline"><input type="radio" name="src" value="device"> This device <span class="hint dev-when"></span></label></fieldset>' +
    '<div class="actions"><button class="btn primary" type="button" data-measure>Measure on this device</button><button class="btn" type="button" data-copy>Copy for my AI</button><button class="btn" type="button" data-export>Download measurements</button></div><p class="note prog" aria-live="polite"></p></form>' +
    '<p class="note job"></p><div class="out"></div><section class="tool-box"><h2>How to read this</h2><p>A method fits when its 95th-percentile time is inside the budget, so an occasional slow frame counts against it. The later sizes are the downgrade options. Times are single-threaded TypeScript in a browser or Node; your engine\'s own code will differ, but the order of the methods and how they grow with size usually carry over. To check your own engine, time each method there under the same conditions.</p><p class="note">Over the API: <code>GET /v1/budget</code>, <code>GET /v1/budget/{group}?fps=60&amp;share=10</code>, <code>POST /v1/budget/evaluate</code>. MCP: <code>choose_affordable</code>. CLI: <code>subreg budget measure ' + esc(gid) + '</code> times it on your machine.</p></section></article>';
  const f = main.querySelector("form")!; const out = main.querySelector<HTMLElement>(".out")!;
  (f.elements.namedItem("group") as HTMLSelectElement).value = gid; (f.elements.namedItem("fps") as HTMLSelectElement).value = String(fps); (f.elements.namedItem("share") as HTMLInputElement).value = String(share);
  const refFor = async () => (await getJson("/v1/budget/" + gid + "?fps=" + fps + "&share=" + share)).by_environment[0] ?? null;
  let last: any = null;
  const render = async () => {
    const g = groupById(gid)!; main.querySelector(".job")!.textContent = g.job + " " + g.notes.join(" ");
    const local = loadLocal()[gid]; main.querySelector(".dev-when")!.textContent = local ? "(measured " + local.measured_at.slice(0, 16).replace("T", " ") + " UTC)" : "(not measured yet)";
    let r: any = null;
    if (source === "device") { if (!local) { out.innerHTML = '<p class="tool-box">Not measured on this device yet. Press Measure on this device; it takes about ' + (g.methods.length * g.tier.values.length) + ' seconds.</p>'; last = null; return; } const p = Measurement.safeParse(local); r = p.success ? evaluate(g, p.data, fps, share) : { ok: false, problems: ["saved measurement is unreadable; measure again"] }; }
    else r = await refFor();
    last = r;
    if (!r) { out.innerHTML = '<p class="tool-box">No reference measurement for this job yet.</p>'; return; }
    if (!r.ok) { out.innerHTML = '<p class="tool-box">' + esc(r.problems.join(". ")) + '</p>'; return; }
    out.innerHTML = '<div class="stat-row"><div class="stat"><b>' + r.budget_ms + ' ms</b><span>budget (' + share + '% of ' + r.frame_ms + ' ms)</span></div><div class="stat"><b>' + esc(r.cheapest_at_largest ?? "none") + '</b><span>cheapest at ' + g.tier.values[0] + ' ' + esc(g.tier.unit) + '</span></div></div><p class="note">Measured on: ' + esc(r.environment.label) + ', ' + esc(r.measured_at.slice(0, 10)) + ', harness v' + r.harness_version + '.</p>' +
      r.verdicts.map((v: any) => '<section class="tool-box"><h2>' + esc(v.label) + ' ' + status(v.fits_at_largest ? "fits" : "over", v.fits_at_largest ? "Fits" : "Over budget at " + g.tier.values[0]) + '</h2><p>' + esc(v.tradeoff) + (v.card ? ' <a href="/cards/' + esc(v.card) + '">Read the card</a>' : ' <span class="note">(no card: baseline)</span>') + '</p>' +
        '<div class="ctable-wrap"><table class="ctable"><thead><tr><th>' + esc(g.tier.unit) + '</th><th>median</th><th>95th pct</th><th>of budget</th><th></th></tr></thead><tbody>' + v.rows.map((x: any) => '<tr><th>' + x.tier + '</th><td>' + x.median_ms + ' ms</td><td>' + x.p95_ms + ' ms</td><td style="min-width:120px"><div class="bar' + (x.fits ? '' : ' over') + '" role="img" aria-label="' + x.share_of_budget + ' percent of the budget"><i style="width:' + Math.min(100, x.share_of_budget) + '%"></i></div> ' + x.share_of_budget + '%</td><td>' + status(x.fits ? "fits" : "over", x.fits ? "fits" : "over") + '</td></tr>').join("") + '</tbody></table></div>' + (v.downgrade ? '<p class="note">' + esc(v.downgrade) + '</p>' : '') + '</section>').join("");
  };
  const sync = () => { const u = new URLSearchParams({ group: gid, fps: String(fps), share: String(share) }); history.replaceState(null, "", "/budget?" + u); };
  f.addEventListener("change", () => { gid = (f.elements.namedItem("group") as HTMLSelectElement).value; fps = Number((f.elements.namedItem("fps") as HTMLSelectElement).value); const s = Number((f.elements.namedItem("share") as HTMLInputElement).value); share = s >= 0.5 && s <= 100 ? s : 10; source = (f.querySelector<HTMLInputElement>("input[name=src]:checked")!).value; sync(); render(); });
  f.addEventListener("submit", (e) => e.preventDefault());
  main.querySelector<HTMLButtonElement>("[data-measure]")!.addEventListener("click", (e) => {
    const b = e.currentTarget as HTMLButtonElement; b.disabled = true; const prog = main.querySelector(".prog")!; prog.textContent = "Measuring... keep this tab open.";
    const w = new Worker(new URL("./budget.worker.ts", import.meta.url), { type: "module" });
    w.onmessage = (ev) => { if (ev.data.progress != null) prog.textContent = "Measuring... " + Math.round(ev.data.progress * 100) + "%"; if (ev.data.measurement) { const all = loadLocal(); all[gid] = ev.data.measurement; saveLocal(all); w.terminate(); b.disabled = false; prog.textContent = "Done. Saved in this browser only."; source = "device"; f.querySelector<HTMLInputElement>("input[value=device]")!.checked = true; render(); } if (ev.data.error) { prog.textContent = ev.data.error; w.terminate(); b.disabled = false; } };
    w.onerror = () => { prog.textContent = "Measuring failed in this browser."; b.disabled = false; };
    w.postMessage({ group: gid });
  });
  const text = () => { if (!last?.ok) return "No comparable measurement yet."; const g = groupById(gid)!; return ["Technique choice for: " + g.job, "Budget: " + last.budget_ms + " ms (" + share + "% of a " + fps + " fps frame). A method fits when its 95th-percentile time is within budget.", "Measured on " + last.environment.label + " (" + last.measured_at.slice(0, 10) + ", registry budget harness v" + HARNESS_VERSION + "). These are timings of small reference implementations, not of my engine.", ...last.verdicts.map((v: any) => "- " + v.label + (v.card ? " [" + v.card + "]" : "") + ": " + v.rows.map((x: any) => x.tier + " " + g.tier.unit + " p95 " + x.p95_ms + " ms (" + (x.fits ? "fits" : "over") + ")").join("; ") + ". " + v.tradeoff + (v.downgrade ? " " + v.downgrade : "")), "Before committing, time the chosen method in my own engine under the same conditions and keep the one that fits."].join("\n"); };
  main.querySelector("[data-copy]")!.addEventListener("click", () => copyText(text(), toast));
  main.querySelector("[data-export]")!.addEventListener("click", () => { const local = loadLocal()[gid]; if (!local) { toast("Measure on this device first"); return; } download("budget-" + gid + ".json", JSON.stringify(local, null, 2)); });
  await render();
}
