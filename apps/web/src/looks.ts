// Compare looks: two to four candidates of one look drawn side by side with everything else held fixed. Pick a
// candidate and carry it into a brief. The picture and the numbers come from the same shared code as the API.
import { LOOKS, getLookDef, resolveCandidate, compareLooks, lookFacts, lookText, type LookDef, type Candidate, type LookValues } from "../../../packages/core/src/looks.ts";
import { shadeStone, jumpPath } from "../../../packages/core/src/looks-render.ts";
import { openBrief } from "./brief.ts";
import { carryBrief } from "./handoff.ts";
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const LABELS = ["A", "B", "C", "D"];
interface State { look: string; cands: Candidate[]; pick: number | null }
const fmt = (v: unknown, unit: string) => String(v) + (unit ? " " + unit : "");

/** The starting comparison: the first and last option of the first axis, every other axis on its middle option. */
function start(def: LookDef): State {
  const mid = (i: number) => def.axes[i].options[Math.min(1, def.axes[i].options.length - 1)].id;
  const mk = (first: number): Candidate => ({ choices: Object.fromEntries(def.axes.map((a, i) => [a.id, i === 0 ? a.options[first < 0 ? a.options.length - 1 : first].id : mid(i)])) });
  return { look: def.id, cands: [mk(0), mk(-1)], pick: null };
}
function fromUrl(): State | null {
  const q = new URLSearchParams(location.search); const def = getLookDef(q.get("look") ?? ""); if (!def) return null;
  const cands: Candidate[] = [];
  for (const part of (q.get("c") ?? "").split(";").slice(0, 4)) {
    const choices: Record<string, string> = {};
    for (const kv of part.split(",")) { const [k, v] = kv.split(":"); const ax = def.axes.find((a) => a.id === k); if (ax && ax.options.some((o) => o.id === v)) choices[k] = v; }
    if (def.axes.every((a) => choices[a.id])) cands.push({ choices });
  }
  if (cands.length < 2) return { ...start(def), pick: null };
  const pick = Number(q.get("pick")); return { look: def.id, cands, pick: Number.isInteger(pick) && pick >= 0 && pick < cands.length && q.has("pick") ? pick : null };
}
const toQuery = (s: State) => "?look=" + s.look + "&c=" + s.cands.map((c) => Object.entries(c.choices).map(([k, v]) => k + ":" + v).join(",")).join(";") + (s.pick !== null ? "&pick=" + s.pick : "");

function drawStone(cv: HTMLCanvasElement, v: LookValues) {
  const n = 280; cv.width = n; cv.height = n; const ctx = cv.getContext("2d")!; const img = ctx.createImageData(n, n); img.data.set(shadeStone(v, n, n)); ctx.putImageData(img, 0, 0);
}
function drawJump(cv: HTMLCanvasElement, v: LookValues) {
  const dpr = Math.min(devicePixelRatio || 1, 2); const w = 300, h = 272; cv.width = w * dpr; cv.height = h * dpr; const ctx = cv.getContext("2d")!; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const st = getComputedStyle(document.documentElement); const col = (n: string, fb: string) => st.getPropertyValue(n).trim() || fb;
  const bg = col("--panel", "#121820"), ink = col("--text", "#eaf0f6"), mut = col("--muted", "#97a6b6"), line = col("--line", "#243040"), a1 = col("--d-accent", "#5cc8ff"), a2 = col("--d-accent2", "#ffb454");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h); ctx.font = "11px ui-sans-serif, system-ui, sans-serif";
  const x0 = 34, x1 = w - 22, y0 = 8, y1 = 168, T = 1.4, H = 140; const X = (t: number) => x0 + (t / T) * (x1 - x0), Y = (y: number) => y1 - (Math.min(y, H) / H) * (y1 - y0);
  ctx.strokeStyle = line; ctx.lineWidth = 1; ctx.fillStyle = mut; ctx.textAlign = "right";
  for (const y of [0, 70, 140]) { ctx.beginPath(); ctx.moveTo(x0, Y(y)); ctx.lineTo(x1, Y(y)); ctx.stroke(); ctx.fillText(String(y), x0 - 4, Y(y) + 4); }
  ctx.textAlign = "center"; for (const t of [0, 0.7, 1.4]) ctx.fillText(t + " s", X(t), y1 + 14);
  for (const [held, c] of [[false, mut], [true, a1]] as [boolean, string][]) { const p = jumpPath(v, held); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); p.forEach((q, i) => (i ? ctx.lineTo(X(q.t), Y(q.y)) : ctx.moveTo(X(q.t), Y(q.y)))); ctx.stroke(); }
  ctx.lineWidth = 1; ctx.textAlign = "left"; ctx.fillStyle = a1; ctx.fillRect(x0 + 6, y0 + 6, 14, 3); ctx.fillStyle = ink; ctx.fillText("hold", x0 + 24, y0 + 11); ctx.fillStyle = mut; ctx.fillRect(x0 + 64, y0 + 6, 14, 3); ctx.fillStyle = ink; ctx.fillText("tap", x0 + 82, y0 + 11);
  const cy = 216, S = 0.25; ctx.fillStyle = mut; ctx.textAlign = "left"; ctx.fillText("Forgiveness windows (same 0 to 0.25 s scale)", x0, cy - 6);
  for (const [i, k, lab] of [[0, "coyote", "coyote"], [1, "buffer", "buffer"]] as [number, string, string][]) { const y = cy + i * 22, len = ((Number(v[k]) / S) * (x1 - x0)); ctx.fillStyle = line; ctx.fillRect(x0, y, x1 - x0, 12); ctx.fillStyle = a2; ctx.fillRect(x0, y, Math.max(len, 1), 12); ctx.fillStyle = ink; ctx.textAlign = "left"; ctx.fillText(lab + " " + v[k] + " s", x0 + 4, y + 10); }
}

export function looksPage(main: HTMLElement, toast: (t: string) => void) {
  let st: State = fromUrl() ?? start(LOOKS[0]);
  const render = () => {
    const def = getLookDef(st.look)!; const vals = st.cands.map((c) => resolveCandidate(def, c));
    main.innerHTML = '<article class="detail looks"><header class="page-head"><p class="eyebrow">Compare looks</p><h1>Choose between looks</h1><p class="lede">See two to four versions of one look side by side, with everything else held fixed. Change one choice at a time, pick the one you want, and carry it into a brief for your own assistant. Pictures are simplified browser drawings, not engine output.</p></header>' +
      '<section class="sec"><div class="looks-pick" role="group" aria-label="Which look">' + LOOKS.map((l) => '<button class="btn' + (l.id === st.look ? " on" : "") + '" type="button" data-look="' + esc(l.id) + '" aria-pressed="' + (l.id === st.look) + '">' + esc(l.title) + '</button>').join("") + '</div>' +
      '<p class="note">' + esc(def.summary) + '</p>' +
      '<details class="looks-fixed" open><summary>Held fixed in every candidate</summary><ul>' + Object.entries(def.fixed).map(([k, v]) => '<li><span>' + esc(def.params[k]?.label ?? k) + '</span> <strong>' + esc(fmt(v, def.params[k]?.unit ?? "")) + '</strong></li>').join("") + '</ul></details></section>' +
      '<section class="looks-grid" aria-label="Candidates">' + st.cands.map((c, i) => {
        const facts = lookFacts(def, vals[i]);
        return '<figure class="look-cand' + (def.renderer === "jump" ? " is-jump" : "") + (st.pick === i ? " is-picked" : "") + '"><canvas class="look-canvas" data-i="' + i + '" role="img" aria-label="Candidate ' + LABELS[i] + ': ' + esc(def.axes.map((a) => a.options.find((o) => o.id === c.choices[a.id])!.label).join(", ")) + '"></canvas>' +
          '<figcaption><div class="look-head"><strong>' + LABELS[i] + '</strong><label class="look-pick"><input type="radio" name="pick" value="' + i + '"' + (st.pick === i ? " checked" : "") + '> Choose ' + LABELS[i] + '</label>' + (st.cands.length > 2 ? '<button class="btn ghost" type="button" data-del="' + i + '" aria-label="Remove candidate ' + LABELS[i] + '">Remove</button>' : "") + '</div>' +
          def.axes.map((a) => { const cur = a.options.find((o) => o.id === c.choices[a.id])!; return '<label class="look-axis">' + esc(a.label) + '<select data-i="' + i + '" data-axis="' + esc(a.id) + '">' + a.options.map((o) => '<option value="' + esc(o.id) + '"' + (o.id === cur.id ? " selected" : "") + '>' + esc(o.label) + '</option>').join("") + '</select></label><p class="note look-note">' + esc(cur.note) + '</p>'; }).join("") +
          (facts.length ? '<ul class="look-facts">' + facts.map((f) => '<li>' + esc(f.name) + ' <strong>' + esc(f.value + " " + f.unit) + '</strong></li>').join("") + '</ul>' : "") + '</figcaption></figure>';
      }).join("") + '</section>' +
      '<section class="sec" id="looks-diff"></section>' +
      '<div class="actions">' + (st.cands.length < 4 ? '<button class="btn" type="button" data-act="add">Add a candidate</button>' : "") + '<button class="btn primary" type="button" data-act="brief"' + (st.pick === null ? " disabled" : "") + '>Use in my game</button><a class="btn" href="/handoff" data-act="handoff"' + (st.pick === null ? ' aria-disabled="true"' : "") + '>Hand off</a><button class="btn" type="button" data-act="copy">Copy comparison</button><button class="btn" type="button" data-act="link">Copy link</button></div>' +
      '<p class="note looks-hint" aria-live="polite">' + (st.pick === null ? "Choose a candidate to carry it into a brief." : "Candidate " + LABELS[st.pick] + " is chosen.") + '</p></article>';
    main.querySelectorAll<HTMLCanvasElement>(".look-canvas").forEach((cv) => { const v = vals[Number(cv.dataset.i)]; if (def.renderer === "stone") drawStone(cv, v); else drawJump(cv, v); });
    const diff = main.querySelector<HTMLElement>("#looks-diff")!;
    let cmp: ReturnType<typeof compareLooks> | null = null; try { cmp = compareLooks({ look: st.look, candidates: st.cands, chosen: st.pick ?? 0 }); } catch { cmp = null; }
    diff.innerHTML = cmp ? '<h2>What differs</h2>' + (cmp.differences.length ? '<ul class="looks-diff">' + cmp.differences.map((d) => '<li><strong>' + esc(d.label) + '</strong><ul>' + d.picks.map((p) => '<li>' + esc(p.candidate) + ': ' + esc(p.option_label) + ' <span class="note">' + esc(p.values.map((v) => v.label + " " + fmt(v.value, v.unit)).join(", ")) + '</span></li>').join("") + '</ul></li>').join("") + '</ul>' : '<p class="note">Nothing differs yet. Change a choice above.</p>') + (cmp.same_choices.length ? '<p class="note">The same in every candidate: ' + esc(cmp.same_choices.map((s) => s.label + " " + s.option_label).join(", ")) + '.</p>' : "") : '<p class="note">Two candidates are the same. Change one of them to see what differs.</p>';
    main.querySelectorAll<HTMLButtonElement>("[data-look]").forEach((b) => b.addEventListener("click", () => { st = start(getLookDef(b.dataset.look!)!); sync(); render(); }));
    main.querySelectorAll<HTMLSelectElement>("select[data-axis]").forEach((s) => s.addEventListener("change", () => { st.cands[Number(s.dataset.i)].choices[s.dataset.axis!] = s.value; sync(); const f = "select[data-i='" + s.dataset.i + "'][data-axis='" + s.dataset.axis + "']"; render(); main.querySelector<HTMLSelectElement>(f)?.focus(); }));
    main.querySelectorAll<HTMLInputElement>("input[name=pick]").forEach((r) => r.addEventListener("change", () => { st.pick = Number(r.value); sync(); render(); main.querySelector<HTMLInputElement>("input[name=pick]:checked")?.focus(); }));
    main.querySelectorAll<HTMLButtonElement>("[data-del]").forEach((b) => b.addEventListener("click", () => { const i = Number(b.dataset.del); st.cands.splice(i, 1); if (st.pick !== null) st.pick = st.pick === i ? null : st.pick > i ? st.pick - 1 : st.pick; sync(); render(); }));
    main.querySelector("[data-act=add]")?.addEventListener("click", () => { const last = st.cands[st.cands.length - 1]; const next: Candidate = { choices: { ...last.choices } }; const a = def.axes[0]; const used = new Set(st.cands.map((c) => c.choices[a.id])); const free = a.options.find((o) => !used.has(o.id)) ?? a.options[0]; next.choices[a.id] = free.id; st.cands.push(next); sync(); render(); });
    const choice = () => ({ look: st.look, candidates: st.cands.map((c) => ({ choices: c.choices })), chosen: st.pick ?? 0 });
    const intent = () => "Match the " + def.title.toLowerCase() + " I chose (candidate " + LABELS[st.pick ?? 0] + ")";
    main.querySelector("[data-act=brief]")!.addEventListener("click", () => openBrief({ title: def.title, intent: intent(), cards: [], concepts: [], look: choice() }));
    main.querySelector("[data-act=handoff]")!.addEventListener("click", (e) => { if (st.pick === null) { e.preventDefault(); toast("Choose a candidate first"); return; } carryBrief({ intent: intent(), cards: [], concepts: [], look: choice() }); });
    main.querySelector("[data-act=copy]")!.addEventListener("click", async () => { if (!cmp) return toast("Make the candidates different first"); try { await navigator.clipboard.writeText(lookText(cmp)); toast("Comparison copied"); } catch { toast("Copy failed. Use Copy link instead."); } });
    main.querySelector("[data-act=link]")!.addEventListener("click", async () => { try { await navigator.clipboard.writeText(location.origin + "/looks" + toQuery(st)); toast("Link copied"); } catch { toast("Copy failed. Copy the address from the bar."); } });
  };
  const sync = () => { try { history.replaceState(null, "", "/looks" + toQuery(st)); } catch {} };
  render();
}
/** The looks that use a card, for a link on its page. */
export const looksForCard = (id: string) => LOOKS.filter((l) => l.cards.includes(id)).map((l) => ({ id: l.id, title: l.title }));
