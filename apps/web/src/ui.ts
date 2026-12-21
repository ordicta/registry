// Game UI Reference Library pages (/ui, /ui/:set, /ui/:set/:screen).
// Reads only the public API (/v1/ui/*). Integrates with Design Board (/board), Briefs (openBrief),
// and local browser Saved Library (localStorage).
import "./ui.css";
import { openBrief } from "./brief.ts";
import { pin } from "./board.ts";

type Deps = { api: (p: string) => Promise<any>; esc: (s: unknown) => string; toast: (t: string) => void; nav: (path: string) => void };

const SAVED_KEY = "subreg.ui.saved.v1";
interface SavedStore { sets: string[]; screens: string[]; }
function loadSaved(): SavedStore {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVED_KEY) ?? "null");
    if (raw && Array.isArray(raw.sets) && Array.isArray(raw.screens)) {
      return { sets: raw.sets.filter((x: unknown) => typeof x === "string"), screens: raw.screens.filter((x: unknown) => typeof x === "string") };
    }
  } catch (e) {
    console.warn("Could not read saved UI library from localStorage:", e);
  }
  return { sets: [], screens: [] };
}
function storeSaved(s: SavedStore) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(s));
  } catch (e) {
    console.warn("Could not save UI library to localStorage:", e);
  }
}
function toggleSaved(kind: "set" | "screen", key: string) {
  const s = loadSaved();
  const list = kind === "set" ? s.sets : s.screens;
  const i = list.indexOf(key);
  if (i >= 0) list.splice(i, 1); else list.push(key);
  storeSaved(s);
  return i < 0;
}
function isSaved(kind: "set" | "screen", key: string) {
  const s = loadSaved();
  return (kind === "set" ? s.sets : s.screens).includes(key);
}

let typesCache: any = null;
async function loadTypes(api: Deps["api"]) {
  if (!typesCache) typesCache = await api("/v1/ui/types");
  return typesCache;
}

const rel = (u: string) => u.replace(/^https?:\/\/[^/]+/, "");
const paletteDots = (p: Record<string, string>) =>
  `<span class="ui-dots" aria-hidden="true">${[p.bg, p.surface, p.accent, p.danger].map((c) => `<i style="background:${c}"></i>`).join("")}</span>`;

function quickStartHtml(base: string, esc: Deps["esc"]) {
  const snippets = [
    {
      id: "mcp",
      label: "MCP",
      code: `# Connect once (no key needed)\nclaude mcp add --transport http subsystem-registry ${base}/mcp\n\n# Tools: list_ui_types, search_ui_screens, search_ui_sets, get_ui_set, get_ui_screen`,
    },
    {
      id: "api",
      label: "HTTP API",
      code: `curl "${base}/v1/ui/types"\ncurl "${base}/v1/ui/search?type=hud&style=sci-fi"\ncurl "${base}/v1/ui/sets/cinderkeep-tactics"\ncurl "${base}/v1/ui/catalogue.json"`,
    },
    {
      id: "cli",
      label: "CLI",
      code: `export SUBREG_URL=${base}\nnode apps/cli/subreg.ts ui types\nnode apps/cli/subreg.ts ui search --type hud\nnode apps/cli/subreg.ts ui screen cinderkeep-tactics battle-hud --prompt`,
    },
    {
      id: "agent",
      label: "Prompt",
      code: `Use the Ordicta Subsystem Registry MCP server (${base}/mcp) or API (${base}/v1/ui/search) to find Game UI reference screens by screen type, art style and genre. Read the screen's colour palette, UI anatomy, UX notes and linked ui.* subsystem cards before implementing.`,
    },
  ];
  return `<details class="ui-quick"><summary>Use this library from coding agents, API or CLI <span>No account · CC BY 4.0 · MCP + JSON + CLI</span></summary>` +
    `<div class="ui-qtabs" role="tablist" aria-label="Integration method">${snippets.map((s, i) => `<button class="btn" type="button" role="tab" aria-selected="${i === 0}" data-qt="${s.id}">${esc(s.label)}</button>`).join("")}</div>` +
    `<div class="code-bar"><span class="note">Untrusted reference data — safe for humans and coding agents</span><button class="btn" type="button" data-qcopy>Copy</button></div>` +
    `<pre class="ui-qcode">${esc(snippets[0].code)}</pre></details>`;
}

function bindQuickStart(host: HTMLElement, base: string, toast: Deps["toast"]) {
  const map: Record<string, string> = {
    mcp: `# Connect once (no key needed)\nclaude mcp add --transport http subsystem-registry ${base}/mcp\n\n# Tools: list_ui_types, search_ui_screens, search_ui_sets, get_ui_set, get_ui_screen`,
    api: `curl "${base}/v1/ui/types"\ncurl "${base}/v1/ui/search?type=hud&style=sci-fi"\ncurl "${base}/v1/ui/sets/cinderkeep-tactics"\ncurl "${base}/v1/ui/catalogue.json"`,
    cli: `export SUBREG_URL=${base}\nnode apps/cli/subreg.ts ui types\nnode apps/cli/subreg.ts ui search --type hud\nnode apps/cli/subreg.ts ui screen cinderkeep-tactics battle-hud --prompt`,
    agent: `Use the Ordicta Subsystem Registry MCP server (${base}/mcp) or API (${base}/v1/ui/search) to find Game UI reference screens by screen type, art style and genre. Read the screen's colour palette, UI anatomy, UX notes and linked ui.* subsystem cards before implementing.`,
  };
  let cur = "mcp";
  const pre = host.querySelector<HTMLElement>(".ui-qcode");
  host.querySelectorAll<HTMLButtonElement>("[data-qt]").forEach((b) =>
    b.addEventListener("click", () => {
      cur = b.dataset.qt!;
      host.querySelectorAll("[data-qt]").forEach((x) => x.setAttribute("aria-selected", String((x as HTMLElement).dataset.qt === cur)));
      if (pre) pre.textContent = map[cur];
    }),
  );
  host.querySelector<HTMLButtonElement>("[data-qcopy]")?.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(map[cur]); toast("Copied"); } catch { toast("Copy failed"); }
  });
}

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const out = [...arr];
  let s = seed | 0 || 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) | 0;
    const j = Math.abs(s) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

interface GalleryState {
  q: string; category: string; type: string; style: string; genre: string; platform: string; era: string; view: string;
  mode: "screens" | "sets"; show: "all" | "saved"; sort: string; layout: string; shuffleSeed: number;
}

function galleryShellHtml(types: any, st: GalleryState, esc: Deps["esc"]) {
  const allTypes = types.categories.flatMap((c: any) => c.types.map((t: any) => ({ ...t, cat: c.label })));
  const selOpts = (label: string, items: { key: string; label: string; count?: number }[], cur: string) =>
    `<option value="">All ${esc(label)}</option>` +
    items.map((x) => `<option value="${esc(x.key)}"${x.key === cur ? " selected" : ""}>${esc(x.label)}${x.count != null ? ` (${x.count})` : ""}</option>`).join("");

  return `<header class="page-head"><p class="eyebrow">Game UI Library</p><h1>Original game UI reference screens</h1>` +
    `<p class="lede">${types.screens} cohesive 1920&times;1080 screens across ${types.sets} original sets, each paired with colour palette tokens, typography, UI anatomy and verified links to our <code>ui.*</code> subsystem cards. Original CC BY 4.0 material, free for people and coding agents.</p></header>` +
    quickStartHtml(location.origin, esc) +
    `<form class="search" role="search" id="ui-sf"><label for="ui-q" class="skip">Search Game UI references</label>` +
    `<input id="ui-q" type="search" placeholder="Search screens, HUD elements, styles or genres: combat forecast, pixel art, nitro, visor" autocomplete="off" enterkeyhint="search" value="${esc(st.q)}"></form>` +
    `<div class="chips" role="group" aria-label="Filter by screen category">` +
    `<button class="chip" type="button" data-cat="" aria-pressed="${!st.category}">All screens <b>${types.screens}</b></button>` +
    types.categories.map((c: any) => `<button class="chip" type="button" data-cat="${esc(c.category)}" aria-pressed="${st.category === c.category}">${esc(c.label)} <b>${c.screens}</b></button>`).join("") +
    `</div>` +
    `<div class="ui-filters">` +
    `<label>Screen type<select data-f="type">${selOpts("types", allTypes.map((t: any) => ({ key: t.type, label: t.label, count: t.screens })), st.type)}</select></label>` +
    `<label>Art style<select data-f="style">${selOpts("styles", types.styles.map((s: any) => ({ key: s.key, label: s.label, count: s.sets })), st.style)}</select></label>` +
    `<label>Genre<select data-f="genre">${selOpts("genres", types.genres.map((g: any) => ({ key: g.key, label: g.label, count: g.sets })), st.genre)}</select></label>` +
    `<label>Platform<select data-f="platform">${selOpts("platforms", types.platforms.map((x: any) => ({ key: x.key, label: x.label, count: x.sets })), st.platform)}</select></label>` +
    `<label>Era<select data-f="era">${selOpts("eras", types.eras.map((x: any) => ({ key: x.key, label: x.label, count: x.sets })), st.era)}</select></label>` +
    `<label>View<select data-f="view">${selOpts("views", types.views.map((x: any) => ({ key: x.key, label: x.label, count: x.sets })), st.view)}</select></label>` +
    `</div>` +
    `<div class="ui-bar"><div class="ui-ctrl">` +
    `<div class="ui-seg" role="group" aria-label="Show"><button type="button" data-show="all" aria-pressed="${st.show === "all"}">All</button><button type="button" data-show="saved" aria-pressed="${st.show === "saved"}">Saved <span data-saved-count></span></button></div>` +
    `<div class="ui-seg" role="group" aria-label="Group by"><button type="button" data-mode="screens" aria-pressed="${st.mode === "screens"}">Screens</button><button type="button" data-mode="sets" aria-pressed="${st.mode === "sets"}">Sets</button></div>` +
    `</div><div class="ui-ctrl">` +
    `<select aria-label="Sort order" data-sort>` +
    `<option value="catalogue"${st.sort === "catalogue" ? " selected" : ""}>Catalogue order</option>` +
    `<option value="title"${st.sort === "title" ? " selected" : ""}>A to Z</option>` +
    `<option value="screens"${st.sort === "screens" ? " selected" : ""}>Most screens</option>` +
    `<option value="era-desc"${st.sort === "era-desc" ? " selected" : ""}>Newest era</option>` +
    `<option value="era-asc"${st.sort === "era-asc" ? " selected" : ""}>Oldest era</option></select>` +
    `<div class="ui-seg" role="group" aria-label="Card size"><button type="button" data-layout="grid" aria-pressed="${st.layout === "grid"}">Grid</button><button type="button" data-layout="large" aria-pressed="${st.layout === "large"}">Large</button><button type="button" data-layout="compact" aria-pressed="${st.layout === "compact"}">Compact</button></div>` +
    `<button class="btn" type="button" data-shuffle>Shuffle</button>` +
    `<button class="btn ghost" type="button" data-clear hidden>Clear filters</button>` +
    `</div></div><p class="count" aria-live="polite"></p><div class="ui-wall"></div>`;
}

function renderWallCards(items: any[], mode: "screens" | "sets", esc: Deps["esc"]) {
  if (mode === "sets") {
    return items.map((s) => {
      const saved = isSaved("set", s.id);
      return `<article class="ui-card">` +
        `<button class="ui-save-btn" type="button" data-save-kind="set" data-save-key="${esc(s.id)}" aria-pressed="${saved}" aria-label="${saved ? "Remove " : "Save "}${esc(s.title)}">${saved ? "Saved" : "Save"}</button>` +
        `<a class="ui-card-link" href="/ui/${esc(s.id)}">` +
        `<div class="ui-shot"><img src="${esc(rel(s.cover.url_480))}" srcset="${esc(rel(s.cover.url_480))} 480w, ${esc(rel(s.cover.url_960))} 960w" sizes="(min-width:900px) 380px, 100vw" alt="${esc(s.cover.alt)}" width="480" height="270" loading="lazy" decoding="async"><span class="badge"><span>${s.screen_count} screens</span></span></div>` +
        `<div class="ui-card-body"><div class="ui-card-top"><span class="ui-card-eyebrow">${esc(s.style_label)} &middot; ${esc(s.view_label)}</span>${paletteDots(s.palette)}</div>` +
        `<h3>${esc(s.title)}</h3><p>${esc(s.tagline)}</p>` +
        `<div class="meta"><span>${esc(s.archetype)}</span><span>${esc(s.era)}</span>${s.genre_labels.map((g: string) => `<span>${esc(g)}</span>`).join("")}</div></div>` +
        `<img class="ui-strip-preview" src="${esc(rel(s.strip.url))}" alt="" loading="lazy" decoding="async">` +
        `</a></article>`;
    }).join("");
  }
  return items.map((sc) => {
    const key = sc.set + "/" + sc.id;
    const saved = isSaved("screen", key);
    return `<article class="ui-card">` +
      `<button class="ui-save-btn" type="button" data-save-kind="screen" data-save-key="${esc(key)}" aria-pressed="${saved}" aria-label="${saved ? "Remove " : "Save "}${esc(sc.label)}">${saved ? "Saved" : "Save"}</button>` +
      `<a class="ui-card-link" href="/ui/${esc(sc.set)}/${esc(sc.id)}">` +
      `<div class="ui-shot"><img src="${esc(rel(sc.image.url_480))}" srcset="${esc(rel(sc.image.url_480))} 480w, ${esc(rel(sc.image.url_960))} 960w" sizes="(min-width:900px) 380px, 100vw" alt="${esc(sc.image.alt)}" width="480" height="270" loading="lazy" decoding="async"><span class="badge"><span>${esc(sc.type_label)}</span></span></div>` +
      `<div class="ui-card-body"><div class="ui-card-top"><span class="ui-card-eyebrow">${esc(sc.set_title)} &middot; ${esc(sc.style_label)}</span>${paletteDots(sc.palette)}</div>` +
      `<h3>${esc(sc.label)}</h3><p>${esc(sc.summary)}</p>` +
      `<div class="meta"><span>${esc(sc.category_label)}</span><span>${esc(sc.view_label)}</span>${sc.cards.length ? `<span>${sc.cards.length} ${sc.cards.length === 1 ? "card" : "cards"}</span>` : ""}</div></div>` +
      `</a></article>`;
  }).join("");
}

function bindGalleryControls(main: HTMLElement, st: GalleryState, input: HTMLInputElement, clearBtn: HTMLButtonElement, render: () => void) {
  let timer: number | undefined;
  input.addEventListener("input", () => { st.q = input.value.trim(); st.shuffleSeed = 0; clearTimeout(timer); timer = setTimeout(render, 180); });
  main.querySelector("#ui-sf")!.addEventListener("submit", (e) => { e.preventDefault(); input.blur(); st.q = input.value.trim(); render(); });
  main.querySelectorAll<HTMLButtonElement>("[data-cat]").forEach((b) =>
    b.addEventListener("click", () => {
      st.category = b.dataset.cat ?? "";
      main.querySelectorAll("[data-cat]").forEach((x) => x.setAttribute("aria-pressed", String((x as HTMLElement).dataset.cat === st.category)));
      render();
    }),
  );
  main.querySelectorAll<HTMLSelectElement>("[data-f]").forEach((sel) =>
    sel.addEventListener("change", () => { (st as any)[sel.dataset.f!] = sel.value; render(); }),
  );
  main.querySelectorAll<HTMLButtonElement>("[data-mode]").forEach((b) =>
    b.addEventListener("click", () => {
      st.mode = b.dataset.mode as "screens" | "sets";
      main.querySelectorAll("[data-mode]").forEach((x) => x.setAttribute("aria-pressed", String((x as HTMLElement).dataset.mode === st.mode)));
      render();
    }),
  );
  main.querySelectorAll<HTMLButtonElement>("[data-show]").forEach((b) =>
    b.addEventListener("click", () => {
      st.show = b.dataset.show as "all" | "saved";
      main.querySelectorAll("[data-show]").forEach((x) => x.setAttribute("aria-pressed", String((x as HTMLElement).dataset.show === st.show)));
      render();
    }),
  );
  main.querySelector<HTMLSelectElement>("[data-sort]")!.addEventListener("change", (e) => {
    st.sort = (e.target as HTMLSelectElement).value;
    st.shuffleSeed = 0;
    render();
  });
  main.querySelectorAll<HTMLButtonElement>("[data-layout]").forEach((b) =>
    b.addEventListener("click", () => {
      st.layout = b.dataset.layout!;
      main.querySelectorAll("[data-layout]").forEach((x) => x.setAttribute("aria-pressed", String((x as HTMLElement).dataset.layout === st.layout)));
      render();
    }),
  );
  main.querySelector<HTMLButtonElement>("[data-shuffle]")!.addEventListener("click", () => {
    st.shuffleSeed = (Date.now() ^ Math.floor(Math.random() * 1e9)) || 1;
    render();
  });
  clearBtn.addEventListener("click", () => {
    st.q = st.category = st.type = st.style = st.genre = st.platform = st.era = st.view = "";
    st.show = "all"; st.shuffleSeed = 0;
    input.value = "";
    main.querySelectorAll<HTMLSelectElement>("[data-f]").forEach((x) => (x.value = ""));
    main.querySelectorAll("[data-cat]").forEach((x) => x.setAttribute("aria-pressed", String(!(x as HTMLElement).dataset.cat)));
    main.querySelectorAll("[data-show]").forEach((x) => x.setAttribute("aria-pressed", String((x as HTMLElement).dataset.show === "all")));
    render();
  });
}

export async function uiGalleryPage(main: HTMLElement, { api, esc, toast }: Deps) {
  document.title = "Game UI Library - Subsystem Registry";
  const types = await loadTypes(api);
  const p = new URLSearchParams(location.search);
  const st: GalleryState = {
    q: p.get("q") ?? "",
    category: p.get("category") ?? "",
    type: p.get("type") ?? "",
    style: p.get("style") ?? "",
    genre: p.get("genre") ?? "",
    platform: p.get("platform") ?? "",
    era: p.get("era") ?? "",
    view: p.get("view") ?? "",
    mode: p.get("mode") === "sets" ? "sets" : "screens",
    show: p.get("show") === "saved" ? "saved" : "all",
    sort: p.get("sort") ?? "catalogue",
    layout: p.get("layout") ?? "grid",
    shuffleSeed: 0,
  };

  main.innerHTML = galleryShellHtml(types, st, esc);
  bindQuickStart(main, location.origin, toast);

  const wall = main.querySelector<HTMLElement>(".ui-wall")!;
  const countEl = main.querySelector<HTMLElement>(".count")!;
  const clearBtn = main.querySelector<HTMLButtonElement>("[data-clear]")!;
  const savedBadge = main.querySelector<HTMLElement>("[data-saved-count]")!;
  const input = main.querySelector<HTMLInputElement>("#ui-q")!;
  const syncSavedBadge = () => {
    const s = loadSaved();
    const n = s.sets.length + s.screens.length;
    savedBadge.textContent = n ? `(${n})` : "";
  };
  syncSavedBadge();

  let seq = 0;
  const render = async () => {
    const mySeq = ++seq;
    clearBtn.hidden = !(st.q || st.category || st.type || st.style || st.genre || st.platform || st.era || st.view || st.show === "saved");
    const u = new URLSearchParams();
    for (const k of ["q", "category", "type", "style", "genre", "platform", "era", "view"] as const) if (st[k]) u.set(k, st[k]);
    if (st.mode !== "screens") u.set("mode", st.mode);
    if (st.show !== "all") u.set("show", st.show);
    if (st.sort !== "catalogue") u.set("sort", st.sort);
    if (st.layout !== "grid") u.set("layout", st.layout);
    history.replaceState(null, "", "/ui" + (u.size ? "?" + u : ""));

    const apiParams = new URLSearchParams();
    for (const k of ["q", "category", "type", "style", "genre", "platform", "era", "view"] as const) if (st[k]) apiParams.set(k, st[k]);
    apiParams.set("limit", "200");
    if (st.mode === "sets" && st.sort) apiParams.set("sort", st.sort);

    const data = await api((st.mode === "sets" ? "/v1/ui/sets" : "/v1/ui/search") + "?" + apiParams);
    if (mySeq !== seq) return;

    let items: any[] = data.items ?? [];
    if (st.show === "saved") {
      const saved = loadSaved();
      items = st.mode === "sets"
        ? items.filter((x) => saved.sets.includes(x.id))
        : items.filter((x) => saved.screens.includes(x.set + "/" + x.id) || saved.sets.includes(x.set));
    }
    if (st.mode === "screens" && !st.q) {
      if (st.sort === "title") items = [...items].sort((a, b) => (a.label + a.set_title).localeCompare(b.label + b.set_title));
      else if (st.sort === "era-desc") items = [...items].sort((a, b) => b.era.localeCompare(a.era));
      else if (st.sort === "era-asc") items = [...items].sort((a, b) => a.era.localeCompare(b.era));
    }
    if (st.shuffleSeed) items = seededShuffle(items, st.shuffleSeed);

    wall.className = "ui-wall" + (st.layout === "large" ? " is-large" : st.layout === "compact" ? " is-compact" : "");
    countEl.textContent = st.mode === "sets"
      ? `${items.length} ${items.length === 1 ? "set" : "sets"}`
      : `${items.length} ${items.length === 1 ? "screen" : "screens"}`;

    if (!items.length) {
      wall.innerHTML = st.show === "saved"
        ? `<p class="note">No saved UI references yet. Click <b>Save</b> on any set or screen to keep a local moodboard in this browser.</p>`
        : `<p class="note">No screens match those filters. Try clearing one filter or using fewer words.</p>`;
      return;
    }

    wall.innerHTML = renderWallCards(items, st.mode, esc);
    wall.querySelectorAll<HTMLButtonElement>("[data-save-key]").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        e.preventDefault(); e.stopPropagation();
        const added = toggleSaved(btn.dataset.saveKind as "set" | "screen", btn.dataset.saveKey!);
        btn.setAttribute("aria-pressed", String(added));
        btn.textContent = added ? "Saved" : "Save";
        syncSavedBadge();
        toast(added ? "Saved to your local UI library" : "Removed from saved UI library");
        if (st.show === "saved" && !added) render();
      }),
    );
  };

  bindGalleryControls(main, st, input, clearBtn, render);
  await render();
}

export async function uiDetailPage(main: HTMLElement, setId: string, screenId: string | undefined, { api, esc, toast, nav }: Deps): Promise<() => void> {
  const set = await api("/v1/ui/sets/" + encodeURIComponent(setId));
  const idx = screenId ? Math.max(0, set.screens.findIndex((s: any) => s.id === screenId)) : 0;
  if (screenId && !set.screens.some((s: any) => s.id === screenId)) {
    throw new Error("no screen " + screenId + " in UI set " + setId);
  }
  const cur = set.screens[idx];
  const screenDetail = await api("/v1/ui/sets/" + encodeURIComponent(set.id) + "/" + encodeURIComponent(cur.id));
  document.title = `${cur.label} — ${set.title} - Game UI Library`;

  const prev = set.screens[(idx - 1 + set.screens.length) % set.screens.length];
  const next = set.screens[(idx + 1) % set.screens.length];
  const savedKey = set.id + "/" + cur.id;
  const saved = isSaved("screen", savedKey);
  const allCards = [...new Map([...cur.cards, ...set.cards].map((c: any) => [c.id, c])).values()] as { id: string; title: string }[];
  const swatches: [string, string][] = [
    ["Background", set.palette.bg],
    ["Surface", set.palette.surface],
    ["Ink", set.palette.ink],
    ["Accent", set.palette.accent],
    ["Danger", set.palette.danger],
  ];

  main.innerHTML =
    `<article class="detail wide">` +
    `<a class="back plain" href="/ui">&larr; All Game UI references</a>` +
    `<p class="eyebrow">${esc(set.archetype)} &middot; ${esc(cur.type_label)} (${idx + 1} of ${set.screens.length})</p>` +
    `<h1>${esc(set.title)}: ${esc(cur.label)}</h1>` +
    `<p class="lede">${esc(cur.summary)}</p>` +
    `<div class="meta"><span>${esc(set.style_label)}</span>${set.genre_labels.map((g: string) => `<span>${esc(g)}</span>`).join("")}<span>${esc(set.view_label)}</span><span>${esc(set.era)}</span>${set.platform_labels.map((p: string) => `<span>${esc(p)}</span>`).join("")}<span>${cur.image.width}&times;${cur.image.height} WebP</span><span>${esc(set.licence)}</span></div>` +
    `<figure class="ui-stage"><img src="${esc(rel(cur.image.url))}" srcset="${esc(rel(cur.image.url_960))} 960w, ${esc(rel(cur.image.url))} 1920w" sizes="(min-width:1180px) 1148px, 100vw" alt="${esc(cur.image.alt)}" width="1920" height="1080"></figure>` +
    `<div class="ui-stage-nav">` +
    `<div class="actions"><a class="btn" href="/ui/${esc(set.id)}/${esc(prev.id)}">&larr; ${esc(prev.label)}</a><a class="btn" href="/ui/${esc(set.id)}/${esc(next.id)}">${esc(next.label)} &rarr;</a></div>` +
    `<p class="note">Tip: press Left / Right arrow keys to step through screens in this set.</p></div>` +
    `<nav class="ui-filmstrip" aria-label="Screens in ${esc(set.title)}">` +
    set.screens.map((s: any) =>
      `<a class="ui-thumb" href="/ui/${esc(set.id)}/${esc(s.id)}" aria-current="${s.id === cur.id}">` +
      `<img src="${esc(rel(s.image.url_480))}" alt="${esc(s.image.alt)}" width="480" height="270" loading="lazy">` +
      `<span><small>${esc(s.type_label)}</small>${esc(s.label)}</span></a>`,
    ).join("") +
    `</nav>` +
    `<div class="actions">` +
    `<button class="btn primary" type="button" id="ui-brief">Use in my game</button>` +
    `<button class="btn" type="button" id="ui-pin">Pin to board</button>` +
    `<button class="btn" type="button" id="ui-save" aria-pressed="${saved}">${saved ? "Saved" : "Save"}</button>` +
    `<button class="btn" type="button" id="ui-copy-prompt">Copy agent prompt</button>` +
    `<a class="btn" href="${esc(rel(cur.image.url))}?download=1" download>Download 1920 WebP</a>` +
    `<a class="btn ghost" href="/v1/ui/sets/${esc(set.id)}/${esc(cur.id)}">Screen JSON</a>` +
    `<a class="btn ghost" href="/v1/ui/sets/${esc(set.id)}?format=markdown">Set Markdown</a>` +
    `</div>` +
    `<div class="ui-spec-grid">` +
    `<section class="sec"><h2>UI anatomy</h2><ol class="ui-anatomy">${cur.elements.map((e: string) => `<li>${esc(e)}</li>`).join("")}</ol>` +
    `<h3>Interaction &amp; readability notes</h3><ul>${cur.ux_notes.map((n: string) => `<li>${esc(n)}</li>`).join("")}</ul>` +
    `<h3>Set layout discipline</h3><ul>${set.layout_notes.map((n: string) => `<li>${esc(n)}</li>`).join("")}</ul></section>` +
    `<section class="sec"><h2>Design tokens</h2><p class="note">Click any swatch to copy its hex value.</p>` +
    `<div class="ui-swatches">${swatches.map(([name, hex]) => `<button class="ui-swatch" type="button" data-hex="${esc(hex)}"><i style="background:${esc(hex)}"></i><span><b>${esc(name)}</b><code>${esc(hex)}</code></span></button>`).join("")}</div>` +
    `<h3>Typography</h3><dl class="rd-dl"><dt>Display</dt><dd>${esc(set.typography.display)}</dd><dt>Body</dt><dd>${esc(set.typography.body)}</dd><dt>Numeric</dt><dd>${esc(set.typography.numeric)}</dd></dl>` +
    `<h3>Provenance</h3><p class="note">Created ${esc(set.provenance.created)} by ${esc(set.provenance.author)} (${esc(set.provenance.generator)}). ${esc(set.provenance.notes ?? "")} Licence: ${esc(set.licence)}.</p></section>` +
    `</div>` +
    (allCards.length ? `<section class="sec"><h2>Related subsystem cards</h2><p class="note">Engineering techniques in this registry that implement the widgets and behaviours shown on this screen.</p><div class="actions">${allCards.map((c) => `<a class="btn" href="/cards/${esc(c.id)}">${esc(c.title)}</a>`).join("")}</div></section>` : "") +
    `<section class="prompts"><h2>Prompt for your coding agent</h2><label class="ptarget">Your engine or stack<input id="ui-target" type="text" placeholder="e.g. Godot 4.8, three.js, Bevy" autocomplete="off"></label>` +
    `<div class="actions"><button class="btn" type="button" id="ui-refresh-prompt">Update prompt</button><button class="btn primary" type="button" id="ui-copy-prompt2">Copy prompt</button></div>` +
    `<pre id="ui-prompt-text">${esc(screenDetail.prompt)}</pre></section>` +
    `</article>`;

  const promptEl = main.querySelector<HTMLElement>("#ui-prompt-text")!;
  const targetInput = main.querySelector<HTMLInputElement>("#ui-target")!;
  let activePrompt = screenDetail.prompt as string;

  const refreshPrompt = async () => {
    const t = targetInput.value.trim();
    const res = await api("/v1/ui/sets/" + encodeURIComponent(set.id) + "/" + encodeURIComponent(cur.id) + (t ? "?target=" + encodeURIComponent(t) : ""));
    activePrompt = res.prompt;
    promptEl.textContent = activePrompt;
  };
  main.querySelector("#ui-refresh-prompt")!.addEventListener("click", refreshPrompt);
  const copyPrompt = async () => {
    try { await navigator.clipboard.writeText(activePrompt); toast("Agent prompt copied"); } catch { toast("Copy failed"); }
  };
  main.querySelector("#ui-copy-prompt")!.addEventListener("click", copyPrompt);
  main.querySelector("#ui-copy-prompt2")!.addEventListener("click", copyPrompt);

  main.querySelectorAll<HTMLButtonElement>("[data-hex]").forEach((b) =>
    b.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(b.dataset.hex!); toast("Copied " + b.dataset.hex); } catch { toast("Copy failed"); }
    }),
  );

  main.querySelector<HTMLButtonElement>("#ui-save")!.addEventListener("click", (e) => {
    const b = e.currentTarget as HTMLButtonElement;
    const added = toggleSaved("screen", savedKey);
    b.setAttribute("aria-pressed", String(added));
    b.textContent = added ? "Saved" : "Save";
    toast(added ? "Saved to your local UI library" : "Removed from saved UI library");
  });

  main.querySelector("#ui-pin")!.addEventListener("click", () => {
    const items: any[] = [
      {
        kind: "note",
        name: `UI ref: ${set.title} — ${cur.label}`,
        note: `${set.style_label} ${cur.type_label}. Palette ${set.palette.bg}/${set.palette.surface}/${set.palette.accent}. Ref: /ui/${set.id}/${cur.id}`,
        locked: false,
      },
      ...allCards.slice(0, 4).map((c) => ({ kind: "card", ref: c.id, name: c.title, locked: false })),
    ];
    const added = pin(items);
    toast(added ? `Pinned ${added} ${added === 1 ? "item" : "items"} to your design board` : "Already on your design board");
  });

  main.querySelector("#ui-brief")!.addEventListener("click", () => {
    openBrief({
      title: `${set.title} — ${cur.label}`,
      intent: `Design and implement a ${cur.type_label.toLowerCase()} (${cur.label}) matching the visual direction and layout discipline of ${set.title}`,
      cards: allCards.slice(0, 8).map((c) => c.id),
      concepts: (set.concepts ?? []).slice(0, 5).map((k: any) => k.id),
      values: swatches.map(([name, hex]) => ({
        name: "UI " + name.toLowerCase() + " colour",
        value: hex,
        unit: "hex",
        origin: "user-choice",
        source: `ui ref ${set.id}/${cur.id}`,
      })),
    });
  });

  const onKey = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); nav(`/ui/${set.id}/${prev.id}`); }
    else if (e.key === "ArrowRight") { e.preventDefault(); nav(`/ui/${set.id}/${next.id}`); }
  };
  addEventListener("keydown", onKey);
  window.scrollTo(0, 0);
  return () => removeEventListener("keydown", onKey);
}
