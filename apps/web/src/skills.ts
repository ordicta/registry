// Agent skills section: a filterable list and one page per skill. Data comes from /v1/skills.
import { ENGINE_LABELS, searchSkills, type SkillView } from "../../../packages/core/src/skills-view.ts";

type Deps = { api: (p: string) => Promise<any>; esc: (s: unknown) => string; toast: (t: string) => void };
const engineLabel = (e: string) => (ENGINE_LABELS as Record<string, string>)[e] ?? e;
const FORMAT_LABEL: Record<string, string> = { skill: "Skill", pack: "Skill pack", "mcp-server": "MCP server" };
let cache: { list: any; full: SkillView[] } | null = null;
async function load(api: Deps["api"]) {
  if (cache) return cache;
  const list = await api("/v1/skills?limit=200&full=1");
  return (cache = { list, full: list.items as SkillView[] });
}

export async function skillsPage(main: HTMLElement, { api, esc }: Deps) {
  document.title = "Agent skills - Subsystem Registry";
  const { list, full } = await load(api);
  const params = new URLSearchParams(location.search);
  let engine = params.get("engine") ?? "", q = params.get("q") ?? "";
  main.innerHTML = '<header class="page-head"><p class="eyebrow">Agent skills</p><h1>Game-dev skills for your coding agent</h1><p class="lede">' + full.length + ' skills and skill packs for Claude Code, Codex, Cursor and other agents. We read every file of each one at a fixed commit before listing it, and every install command below gets exactly the version we read.</p></header>' +
    '<form class="search" role="search" id="skq"><label for="sq" class="skip">Search skills</label><input id="sq" type="search" placeholder="Search skills: godot camera, game feel, shaders" autocomplete="off" enterkeyhint="search" value="' + esc(q) + '"></form>' +
    '<div class="chips" role="group" aria-label="Filter by engine"><button class="chip" type="button" data-e="" aria-pressed="' + !engine + '">All engines</button>' + list.engines.map((e: any) => '<button class="chip" type="button" data-e="' + esc(e.id) + '" aria-pressed="' + (e.id === engine) + '">' + esc(e.label) + " <b>" + e.skills + "</b></button>").join("") + "</div>" +
    '<ul class="skgrid" aria-live="polite"></ul>' +
    '<section class="sec skrej"><h2>Skills we turned down</h2><p class="note">Popular skills that failed our review. We keep the reason so they are not reviewed again by accident. <a href="https://github.com/ordicta/registry/blob/main/docs/skills.md" rel="noopener">How we review skills</a>.</p><ul class="refs">' + list.rejected.map((r: any) => '<li><a href="' + esc(r.url) + '" rel="noopener" target="_blank"><b>' + esc(r.name) + "</b></a><p>" + esc(r.reason) + '</p><p class="src">Reviewed ' + esc(r.reviewed) + "</p></li>").join("") + "</ul></section>";
  const render = () => {
    const items = searchSkills(full, { q, engine, limit: 200 });
    main.querySelector(".skgrid")!.innerHTML = items.length ? items.map((s) => '<li><a class="skcard" href="/skills/' + esc(s.id) + '"><span class="skhead"><b>' + esc(s.name) + '</b><span class="badge"><span>' + esc(FORMAT_LABEL[s.format] ?? s.format) + "</span></span></span><span class=\"sksum\">" + esc(s.summary) + '</span><span class="meta">' + s.engines.slice(0, 6).map((e) => "<span>" + esc(engineLabel(e)) + "</span>").join("") + (s.engines.length > 6 ? "<span>+" + (s.engines.length - 6) + "</span>" : "") + '</span><span class="src">' + esc(s.maintainer) + (s.stars ? " &middot; " + s.stars.toLocaleString("en-GB") + " stars" : "") + " &middot; " + esc(s.licence) + " &middot; pinned " + esc(s.source.commit.slice(0, 7)) + "</span></a></li>").join("") : '<li class="note">No skill matches that. Try another engine or fewer words.</li>';
  };
  const sync = () => { const p = new URLSearchParams(); if (engine) p.set("engine", engine); if (q) p.set("q", q); history.replaceState(null, "", "/skills" + (p.size ? "?" + p : "")); render(); };
  main.querySelectorAll<HTMLButtonElement>(".chip").forEach((b) => b.addEventListener("click", () => { main.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", "false")); b.setAttribute("aria-pressed", "true"); engine = b.dataset.e ?? ""; sync(); }));
  const input = main.querySelector<HTMLInputElement>("#sq")!;
  input.addEventListener("input", () => { q = input.value.trim(); sync(); });
  main.querySelector("#skq")!.addEventListener("submit", (e) => { e.preventDefault(); q = input.value.trim(); sync(); });
  render();
}

export async function skillPage(main: HTMLElement, id: string, { api, esc, toast }: Deps) {
  const s: SkillView = await api("/v1/skills/" + id);
  document.title = s.name + " - Agent skills - Subsystem Registry";
  const a = s.audit;
  main.innerHTML = '<article class="detail skill-page"><a class="back" href="/skills">&larr; All agent skills</a><p class="eyebrow">' + esc(FORMAT_LABEL[s.format] ?? s.format) + '</p><h1>' + esc(s.name) + '</h1><p class="lede">' + esc(s.summary) + "</p>" +
    '<div class="meta">' + s.engines.map((e) => '<a class="chip-link" href="/skills?engine=' + esc(e) + '">' + esc(engineLabel(e)) + "</a>").join("") + "</div>" +
    (s.description ? "<p>" + esc(s.description) + "</p>" : "") +
    '<dl class="skfacts"><div><dt>Source</dt><dd><a href="' + esc(s.source.url) + '" rel="noopener" target="_blank">' + esc(s.source.repo) + (s.source.path !== "." ? "/" + esc(s.source.path) : "") + '</a></dd></div><div><dt>Made by</dt><dd>' + esc(s.maintainer) + '</dd></div><div><dt>Licence</dt><dd>' + esc(s.licence) + "</dd></div>" + (s.stars ? "<div><dt>GitHub stars</dt><dd>" + s.stars.toLocaleString("en-GB") + "</dd></div>" : "") + (s.last_push ? "<div><dt>Last push</dt><dd>" + esc(s.last_push) + "</dd></div>" : "") + '<div><dt>Pinned commit</dt><dd><code>' + esc(s.source.commit.slice(0, 12)) + "</code></dd></div></dl>" +
    '<section class="sec"><h2>Safety review</h2><p class="note">Checked ' + esc(s.reviewed) + (a.files ? " &middot; " + a.files + (a.files === 1 ? " file read" : " files read") : "") + "</p><p><b>Scripts it runs:</b> " + esc(a.scripts) + "</p><p><b>Permissions it needs:</b> " + esc(a.permissions) + "</p><p>" + esc(s.safety) + "</p></section>" +
    '<section class="sec"><h2>Install</h2>' + s.install.map((i, n) => '<p class="note">' + esc(i.label) + '</p><div class="code-bar"><button class="btn" type="button" data-cp="' + n + '">Copy</button></div><pre>' + esc(i.command) + "</pre>").join("") + '<p class="note">Commands that say they follow the latest version may pull changes we have not reviewed. The pinned copy is the version we read.</p></section>' +
    (s.cards.length ? '<h2>Related cards</h2><div class="actions">' + s.cards.map((c) => '<a class="btn" href="/cards/' + esc(c.id) + '">' + esc(c.title) + "</a>").join("") + "</div>" : "") +
    '<p class="note">The skill text lives in its own repository and is not copied here. Credit goes to ' + esc(s.maintainer) + '. Agents can read this entry at <a href="/v1/skills/' + esc(s.id) + '?format=markdown">/v1/skills/' + esc(s.id) + "?format=markdown</a>.</p></article>";
  main.querySelectorAll<HTMLButtonElement>("button[data-cp]").forEach((b) => b.addEventListener("click", async () => { try { await navigator.clipboard.writeText(s.install[Number(b.dataset.cp)].command); toast("Copied"); } catch { toast("Copy failed. Select the text and copy it yourself."); } }));
}
