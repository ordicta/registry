// "My project": an optional profile kept only in this browser (localStorage). It is sent nowhere on its own; when the
// person leaves "Use in briefs" on, it travels with brief requests so the brief can name their engine, devices and limits.
const KEY = "subreg.project.v1";
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
export interface Project { format: "subsystem-registry.project.v1"; name: string; engine: string; engine_version: string; devices: string[]; controls: string[]; units: string; art_direction: string; constraints: string[]; tools: string[]; }
const LISTS = ["devices", "controls", "constraints", "tools"] as const;
const TEXTS = ["name", "engine", "engine_version", "units", "art_direction"] as const;
const empty = (): Project => ({ format: "subsystem-registry.project.v1", name: "", engine: "", engine_version: "", devices: [], controls: [], units: "", art_direction: "", constraints: [], tools: [] });
const clean = (x: any): Project => { const p = empty(); for (const k of TEXTS) if (typeof x?.[k] === "string") p[k] = x[k].trim(); for (const k of LISTS) if (Array.isArray(x?.[k])) p[k] = x[k].filter((s: unknown) => typeof s === "string" && s.trim()).map((s: string) => s.trim()); return p; };
const hasAny = (p: Project) => TEXTS.some((k) => p[k]) || LISTS.some((k) => p[k].length);
export function loadProject(): { project: Project; use: boolean } | null {
  try { const raw = JSON.parse(localStorage.getItem(KEY) ?? "null"); if (!raw) return null; const project = clean(raw.project); return hasAny(project) ? { project, use: raw.use !== false } : null; } catch { return null; }
}
function store(project: Project, use: boolean) { try { localStorage.setItem(KEY, JSON.stringify({ project, use })); } catch {} }
export const projectLabel = (p: Project) => p.name || [p.engine, p.engine_version].filter(Boolean).join(" ") || "my project";

const FIELDS: { k: keyof Project; label: string; hint?: string; ph: string; list?: boolean; long?: boolean; max: number }[] = [
  { k: "name", label: "Project name", ph: "e.g. Hillside Delivery", max: 80 },
  { k: "engine", label: "Engine", ph: "e.g. Godot, Unity, Bevy, my own", max: 80 },
  { k: "engine_version", label: "Engine version", ph: "e.g. 4.3", max: 40 },
  { k: "devices", label: "Target devices", hint: "one per line", ph: "e.g. iPhone 13 and newer\nmid-range laptop", list: true, max: 80 },
  { k: "controls", label: "Controls", hint: "one per line", ph: "e.g. touch, one thumb\ngamepad", list: true, max: 120 },
  { k: "units", label: "Units", ph: "e.g. 1 unit = 1 metre", max: 60 },
  { k: "art_direction", label: "Art direction", ph: "e.g. soft low-poly, warm evening light, no outlines", long: true, max: 400 },
  { k: "constraints", label: "Constraints", hint: "one per line", ph: "e.g. 60 fps on target devices\nunder 50 MB download", list: true, max: 240 },
  { k: "tools", label: "Tools your assistant can use", hint: "one per line", ph: "e.g. Claude Code\nthe registry MCP", list: true, max: 80 },
];

export function projectPage(main: HTMLElement, toast: (t: string) => void) {
  const saved = loadProject(); let p = saved?.project ?? empty(); let use = saved?.use ?? true;
  const val = (k: keyof Project) => { const v = p[k]; return Array.isArray(v) ? v.join("\n") : String(v); };
  main.innerHTML = '<article class="detail project"><header class="page-head"><p class="eyebrow">My project</p><h1>Tell briefs about your game</h1><p class="lede">Optional. Saved only in this browser. When "Use in briefs" is on, these details are added to the briefs you build, so your assistant knows your engine, devices and limits. Nothing is sent anywhere else, and nothing is stored on the server.</p></header>' +
    '<div class="proj-grid"><form class="sec proj-form" novalidate>' + FIELDS.map((f) => '<label>' + esc(f.label) + (f.hint ? ' <span class="hint">' + esc(f.hint) + '</span>' : '') + (f.list || f.long ? '<textarea name="' + f.k + '" rows="' + (f.long ? 3 : 2) + '" placeholder="' + esc(f.ph) + '">' + esc(val(f.k)) + '</textarea>' : '<input name="' + f.k + '" maxlength="' + f.max + '" placeholder="' + esc(f.ph) + '" value="' + esc(val(f.k)) + '" autocomplete="off">') + '</label>').join("") +
    '<label class="proj-use"><input type="checkbox" name="use"' + (use ? " checked" : "") + '> Use in briefs</label>' +
    '<div class="actions"><button class="btn" type="button" data-act="export">Export JSON</button><label class="btn">Import JSON<input type="file" accept="application/json,.json" data-act="import" hidden></label><button class="btn ghost" type="button" data-act="reset">Reset</button></div></form>' +
    '<section class="sec proj-preview" aria-labelledby="pp"><h2 id="pp">What leaves this browser</h2><p class="note proj-state" aria-live="polite"></p><pre class="start-text proj-json"></pre></section></div></article>';
  const f = main.querySelector<HTMLFormElement>(".proj-form")!, pre = main.querySelector<HTMLElement>(".proj-json")!, state = main.querySelector<HTMLElement>(".proj-state")!;
  const show = () => {
    const on = use && hasAny(p);
    state.textContent = on ? "Sent with each brief you build, exactly as below, and nothing else." : hasAny(p) ? "Nothing. Use in briefs is off." : "Nothing yet. Fill in any field you like; empty ones are left out.";
    pre.textContent = on ? JSON.stringify(Object.fromEntries(Object.entries(p).filter(([, v]) => Array.isArray(v) ? v.length : v)), null, 2) : "";
    pre.hidden = !on;
  };
  const readForm = () => { const x: any = {}; for (const fd of FIELDS) { const v = (f.elements.namedItem(fd.k) as HTMLInputElement).value.slice(0, fd.list ? 2000 : fd.max); x[fd.k] = fd.list ? v.split("\n").map((s) => s.trim().slice(0, fd.max)).filter(Boolean).slice(0, 10) : v; } p = clean(x); use = (f.elements.namedItem("use") as HTMLInputElement).checked; if (hasAny(p)) store(p, use); else { try { localStorage.removeItem(KEY); } catch {} } show(); };
  f.addEventListener("input", readForm); f.addEventListener("change", (e) => { if ((e.target as HTMLElement).dataset.act !== "import") readForm(); });
  f.querySelector<HTMLButtonElement>("[data-act=export]")!.addEventListener("click", () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(p, null, 2)], { type: "application/json" })); a.download = "project-profile.json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
  f.querySelector<HTMLInputElement>("[data-act=import]")!.addEventListener("change", async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0]; if (!file) return;
    try { const x = JSON.parse(await file.text()); if (x?.format && x.format !== "subsystem-registry.project.v1") throw new Error("not a project profile"); p = clean(x); store(p, use); projectPage(main, toast); toast("Project imported"); } catch (err) { toast("Could not import: " + (err as Error).message); }
  });
  f.querySelector<HTMLButtonElement>("[data-act=reset]")!.addEventListener("click", () => { if (!confirm("Clear your project details from this browser?")) return; try { localStorage.removeItem(KEY); } catch {} projectPage(main, toast); toast("Project cleared"); });
  show();
}
