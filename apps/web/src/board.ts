// A design board with locks, kept only in this browser. Pin cards, concepts, values and notes, lock what must stay
// exactly as it is, leave the rest open, then build a brief or a handoff from the board.
import { openBrief } from "./brief.ts";
import { carryBrief } from "./handoff.ts";
const KEY = "subreg.board.v1";
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
export interface Item { kind: "card" | "concept" | "value" | "note"; ref?: string; name: string; value?: number | string; unit?: string; note?: string; locked: boolean; }
export interface BoardData { format: "subsystem-registry.board.v1"; title: string; items: Item[]; }
const empty = (): BoardData => ({ format: "subsystem-registry.board.v1", title: "", items: [] });
export function loadBoard(): BoardData { try { const b = JSON.parse(localStorage.getItem(KEY) ?? "null"); if (b && Array.isArray(b.items)) return { ...empty(), title: String(b.title ?? ""), items: b.items.filter((i: any) => i && typeof i.name === "string" && ["card", "concept", "value", "note"].includes(i.kind)).slice(0, 40) }; } catch {} return empty(); }
function store(b: BoardData) { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch {} }
const same = (a: Item, b: Item) => a.kind === b.kind && (a.ref ?? "") === (b.ref ?? "") && a.name === b.name;
/** Adds items, replacing an existing item with the same kind, id and name (a value's number is updated, its lock kept). Returns how many were new. */
export function pin(items: Item[]) {
  const b = loadBoard(); let added = 0;
  for (const it of items) { const i = b.items.findIndex((x) => same(x, it)); if (i >= 0) b.items[i] = { ...it, locked: b.items[i].locked }; else if (b.items.length < 40) { b.items.push(it); added++; } }
  store(b); return added;
}
const label = (i: Item) => i.kind === "value" ? i.name + ": " + i.value + (i.unit ? " " + i.unit : "") : i.name;
const toInput = (b: BoardData) => ({ format: b.format, title: b.title, items: b.items.map((i) => ({ kind: i.kind, ...(i.ref ? { ref: i.ref } : {}), name: i.name, ...(i.value !== undefined ? { value: i.value } : {}), unit: i.unit ?? "", note: i.note ?? "", locked: i.locked })) });

export function boardPage(main: HTMLElement, toast: (t: string) => void) {
  let b = loadBoard();
  const render = () => {
    const locked = b.items.filter((i) => i.locked).length;
    main.innerHTML = '<article class="detail board"><header class="page-head"><p class="eyebrow">Design board</p><h1>Choose what to keep</h1><p class="lede">Pin cards, concepts, values and notes. Lock what must stay exactly as it is, and leave the rest open. Briefs and handoffs built from the board tell your assistant to keep the locked items and check them. The board stays in this browser.</p></header>' +
      '<section class="sec"><label class="bd-title">Board name<input name="title" maxlength="120" placeholder="e.g. Hillside jump and camera" value="' + esc(b.title) + '" autocomplete="off"></label>' +
      '<p class="note board-count" aria-live="polite">' + (b.items.length ? b.items.length + " items, " + locked + " locked, " + (b.items.length - locked) + " open." : "The board is empty. Pin a card from its page (Pin to board), pin a demo's values, or add an item below.") + '</p>' +
      '<ul class="board-list">' + b.items.map((i, n) => '<li class="board-item' + (i.locked ? " is-locked" : "") + '"><button class="btn lock" type="button" data-lock="' + n + '" aria-pressed="' + i.locked + '" aria-label="' + (i.locked ? "Unlock " : "Lock ") + esc(label(i)) + '">' + (i.locked ? "Locked" : "Open") + '</button><div class="bi-body"><span class="badge"><span>' + esc(i.kind) + '</span></span> ' + (i.kind === "card" && i.ref ? '<a href="/cards/' + esc(i.ref) + '">' + esc(label(i)) + '</a>' : '<strong>' + esc(label(i)) + '</strong>') + (i.note ? '<p class="note">' + esc(i.note) + '</p>' : "") + '</div><button class="btn ghost" type="button" data-del="' + n + '" aria-label="Remove ' + esc(label(i)) + '">Remove</button></li>').join("") + '</ul>' +
      '<div class="actions"><button class="btn primary" type="button" data-act="brief"' + (b.items.length ? "" : " disabled") + '>Use in my game</button><a class="btn" href="/handoff" data-act="handoff">Hand off</a><button class="btn" type="button" data-act="export">Export JSON</button><label class="btn">Import JSON<input type="file" accept="application/json,.json" data-act="import" hidden></label><button class="btn ghost" type="button" data-act="clear">Clear</button></div></section>' +
      '<section class="sec"><h2>Add an item</h2><form class="board-add" novalidate><label>Kind<select name="kind"><option value="value">Value</option><option value="note">Note</option><option value="card">Card id</option><option value="concept">Concept id</option></select></label><label>Name or id<input name="name" maxlength="120" required placeholder="e.g. jump height, or gameplay.platformer-game-feel" autocomplete="off"></label><label>Value<input name="value" maxlength="80" placeholder="e.g. 28" autocomplete="off"></label><label>Unit<input name="unit" maxlength="40" placeholder="e.g. px" autocomplete="off"></label><label class="proj-use"><input type="checkbox" name="locked"> Locked</label><button class="btn" type="submit">Add</button></form></section></article>';
    const save = () => { store(b); };
    main.querySelector<HTMLInputElement>("input[name=title]")!.addEventListener("input", (e) => { b.title = (e.target as HTMLInputElement).value; save(); });
    main.querySelectorAll<HTMLButtonElement>("[data-lock]").forEach((x) => x.addEventListener("click", () => { const i = b.items[Number(x.dataset.lock)]; i.locked = !i.locked; save(); render(); main.querySelector<HTMLButtonElement>('[data-lock="' + x.dataset.lock + '"]')?.focus(); }));
    main.querySelectorAll<HTMLButtonElement>("[data-del]").forEach((x) => x.addEventListener("click", () => { b.items.splice(Number(x.dataset.del), 1); save(); render(); }));
    main.querySelector("[data-act=brief]")!.addEventListener("click", () => openBrief({ title: b.title || "design board", intent: b.title ? "Build " + b.title + " in my game, keeping the locked items" : "Build this in my game, keeping the locked items", cards: [], concepts: [], board: toInput(b) }));
    main.querySelector("[data-act=handoff]")!.addEventListener("click", () => carryBrief({ intent: b.title ? "Build " + b.title + ", keeping the locked items" : "Build this, keeping the locked items", cards: [], concepts: [], board: toInput(b) }));
    main.querySelector("[data-act=export]")!.addEventListener("click", () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(toInput(b), null, 2)], { type: "application/json" })); a.download = "design-board.json"; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); });
    main.querySelector<HTMLInputElement>("[data-act=import]")!.addEventListener("change", async (e) => { const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return; try { const x = JSON.parse(await f.text()); if (x?.format !== "subsystem-registry.board.v1") throw new Error("not a design board"); localStorage.setItem(KEY, JSON.stringify(x)); b = loadBoard(); render(); toast("Board imported"); } catch (err) { toast("Could not import: " + (err as Error).message); } });
    main.querySelector("[data-act=clear]")!.addEventListener("click", () => { if (!b.items.length || confirm("Clear the design board from this browser?")) { b = empty(); try { localStorage.removeItem(KEY); } catch {} render(); } });
    main.querySelector<HTMLFormElement>(".board-add")!.addEventListener("submit", (e) => {
      e.preventDefault(); const f = e.target as HTMLFormElement; const v = (n: string) => (f.elements.namedItem(n) as HTMLInputElement).value.trim();
      const kind = v("kind") as Item["kind"], name = v("name"), raw = v("value"); if (!name) { toast("Give the item a name"); return; }
      if ((kind === "card" || kind === "concept") && !/^[a-z]+\.[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) { toast("Use the " + kind + " id, e.g. " + (kind === "card" ? "gameplay.platformer-game-feel" : "motion.jump-timing")); return; }
      if (kind === "value" && !raw) { toast("A value item needs a value"); return; }
      const it: Item = { kind, name, ...(kind === "card" || kind === "concept" ? { ref: name } : {}), ...(kind === "value" ? { value: raw !== "" && Number.isFinite(Number(raw)) ? Number(raw) : raw, unit: v("unit") } : {}), locked: (f.elements.namedItem("locked") as HTMLInputElement).checked };
      b = loadBoard(); const i = b.items.findIndex((x) => same(x, it)); if (i >= 0) b.items[i] = it; else b.items.push(it); store(b); render(); toast("Added to the board");
    });
  };
  render();
}
