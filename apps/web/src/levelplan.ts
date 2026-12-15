// Plan a level in space: paint floor heights, walls and pits on a grid, place start, goal, checkpoints and landmarks,
// and see at once whether the player capsule gets through, where it squeezes and where it loses sight of landmarks.
// The check runs in this browser with the same code as POST /v1/level-plan/check. The plan is kept in this browser.
import { esc, head, status, copyText, download, readText, errText, type Toast } from "./toolkit.ts";
import { checkLevel, levelText, sampleLevel, LEVEL_PLAN_FORMAT, LevelPlan } from "../../../packages/core/src/levelplan.ts";

const KEY = "subreg.levelplan.v1";
const zmsg = (e: unknown) => { const i = (e as any)?.issues?.[0]; return i ? (i.path.join(".") || "plan") + ": " + i.message : errText(e); };
type Tool = "floor" | "raise" | "lower" | "wall" | "pit" | "start" | "goal" | "checkpoint" | "landmark";
const TOOLS: [Tool, string][] = [["floor", "Floor"], ["raise", "Raise"], ["lower", "Lower"], ["wall", "Wall"], ["pit", "Pit"], ["start", "Start"], ["goal", "Goal"], ["checkpoint", "Checkpoint"], ["landmark", "Landmark"]];
const SIZES: [number, number][] = [[16, 12], [24, 18], [32, 24], [48, 36]];
const blank = (w: number, h: number, base: LevelPlan): LevelPlan => ({ ...base, name: "Untitled", heights: Array.from({ length: h }, () => Array(w).fill(0)), ceilings: undefined, start: [1, h - 2], goal: [w - 2, 1], checkpoints: [], landmarks: [] });

export function levelPlanPage(main: HTMLElement, toast: Toast) {
  let plan: LevelPlan = (() => { try { const s = JSON.parse(localStorage.getItem(KEY) ?? "null"); if (s) return LevelPlan.parse(s); } catch {} return sampleLevel(); })();
  let tool: Tool = "wall"; let last: any = null;
  main.innerHTML = '<article class="detail">' + head("Level plan", "Plan a level in space", "Paint floor heights, walls and pits, place the start, goal, checkpoints and landmarks, and check the layout against your player's capsule before building it: can the player get through, where is the tightest squeeze, and how long do they walk without a landmark in view.") +
    '<div class="tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,520px),1fr))"><section class="tool-box"><div class="lvl-tools" role="toolbar" aria-label="Paint tool">' + TOOLS.map(([t, l]) => '<button class="btn" type="button" data-tool="' + t + '" aria-pressed="false">' + l + '</button>').join("") + '</div>' +
    '<div class="lvl-wrap"><svg class="lvl-svg" role="img" aria-label="Level grid"></svg></div><p class="note legend"></p>' +
    '<div class="actions"><button class="btn" type="button" data-sample>Sample</button><button class="btn" type="button" data-new>New</button><label class="btn" style="cursor:pointer">Import<input type="file" accept=".json,application/json" hidden data-import></label><button class="btn" type="button" data-export>Export JSON</button><button class="btn primary" type="button" data-copy>Copy for my AI</button></div></section>' +
    '<section><form class="tool-box tool-form" novalidate><div class="row"><label>Name<input name="name" maxlength="80" autocomplete="off"></label><label>Grid<select name="size">' + SIZES.map(([w, h]) => '<option value="' + w + 'x' + h + '">' + w + ' x ' + h + '</option>').join("") + '</select></label><label>Cell <span class="hint">metres</span><input name="cell_m" type="number" min="0.1" max="20" step="0.1" inputmode="decimal"></label></div>' +
    '<div class="row"><label>Paint height <span class="hint">metres</span><input name="paint" type="number" step="0.05" value="1" inputmode="decimal"></label><label>Landmark height <span class="hint">metres</span><input name="lm_h" type="number" min="0" step="0.5" value="10" inputmode="decimal"></label></div>' +
    '<fieldset><legend>Player capsule <span class="hint">metres</span></legend><div class="row"><label>Radius<input name="radius" type="number" min="0.05" step="0.05" inputmode="decimal"></label><label>Height<input name="height" type="number" min="0.1" step="0.1" inputmode="decimal"></label><label>Eye height<input name="eye_height" type="number" min="0.05" step="0.1" inputmode="decimal"></label></div><div class="row"><label>Max step<input name="max_step" type="number" min="0" step="0.05" inputmode="decimal"></label><label>Jump height<input name="jump_height" type="number" min="0" step="0.1" inputmode="decimal"></label><label>Max drop<input name="max_drop" type="number" min="0" step="0.5" inputmode="decimal"></label></div></fieldset>' +
    '<div class="row"><label>Longest walk with no landmark <span class="hint">metres, blank for no limit</span><input name="max_blind_m" type="number" min="0" step="1" inputmode="decimal"></label><label>Spare room in squeezes <span class="hint">metres</span><input name="min_margin_m" type="number" min="0" step="0.05" inputmode="decimal"></label></div></form>' +
    '<div class="stat-row verdict"></div><ul class="res-list results"></ul></section></div>' +
    '<section class="tool-box"><h2>How it checks</h2><p>The route is the shortest walk in eight directions without cutting corners. A neighbour is walkable when its rise is a step (or a jump, if you set a jump height), its drop is within the limit, and the capsule fits: the distance from the cell\'s centre to the nearest rise taller than a step, or the map edge, must be at least the radius. Sightlines go from eye height to the top of each landmark and are blocked by any floor that pokes above the line. It is a 2.5D plan: bridges and overhangs are not modelled.</p><p class="note">Over the API: <code>POST /v1/level-plan/check</code> and <code>GET /v1/level-plan/sample</code>. MCP: <code>check_level_plan</code>. CLI: <code>subreg level-plan check plan.json --text</code>.</p></section></article>';
  const svg = main.querySelector<SVGSVGElement>(".lvl-svg")!; const f = main.querySelector("form")!; const el = (n: string) => f.elements.namedItem(n) as HTMLInputElement;
  const W = () => plan.heights[0].length, H = () => plan.heights.length;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(plan)); } catch {} };
  const toForm = () => { el("name").value = plan.name ?? ""; el("size").value = W() + "x" + H(); if (el("size").value !== W() + "x" + H()) { const o = document.createElement("option"); o.value = o.textContent = W() + "x" + H(); el("size").append(o); el("size").value = o.value; } el("cell_m").value = String(plan.cell_m);
    for (const k of ["radius", "height", "eye_height", "max_step", "jump_height", "max_drop"] as const) el(k).value = String(plan.capsule[k]); el("max_blind_m").value = plan.requirements.max_blind_m === undefined ? "" : String(plan.requirements.max_blind_m); el("min_margin_m").value = String(plan.requirements.min_margin_m ?? 0); };
  const fromForm = () => { const n = (k: string, d: number) => { const v = Number(el(k).value); return el(k).value.trim() !== "" && Number.isFinite(v) ? v : d; };
    plan.name = el("name").value.trim() || undefined; plan.cell_m = Math.min(20, Math.max(0.1, n("cell_m", plan.cell_m)));
    plan.capsule = { radius: Math.max(0.05, n("radius", 0.4)), height: Math.max(0.1, n("height", 1.8)), eye_height: Math.max(0.05, n("eye_height", 1.6)), max_step: Math.max(0, n("max_step", 0.45)), jump_height: Math.max(0, n("jump_height", 0)), max_drop: Math.max(0, n("max_drop", 2)) };
    plan.requirements = { ...(el("max_blind_m").value.trim() !== "" && { max_blind_m: Math.max(0, n("max_blind_m", 0)) }), min_margin_m: Math.max(0, n("min_margin_m", 0)) }; };
  const maxH = () => Math.max(1, ...plan.heights.flat().map((h) => h ?? 0)), minH = () => Math.min(0, ...plan.heights.flat().map((h) => h ?? 0));
  const colour = (h: number | null) => { if (h === null) return "#05070a"; const t = (h - minH()) / (maxH() - minH() || 1); const l = 16 + t * 52; return "hsl(205 " + (30 + t * 25) + "% " + l + "%)"; };
  const draw = () => {
    const w = W(), h = H(), s = 10; svg.setAttribute("viewBox", "0 0 " + w * s + " " + h * s); svg.style.aspectRatio = w + " / " + h;
    let o = ""; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = plan.heights[y][x]; o += '<rect x="' + x * s + '" y="' + y * s + '" width="' + s + '" height="' + s + '" fill="' + colour(v) + '" stroke="#0a1016" stroke-width="0.4"/>' + (v === null ? '<path d="M' + (x * s + 2) + ' ' + (y * s + 2) + 'l6 6m0 -6l-6 6" stroke="#3a4450" stroke-width="0.8"/>' : ""); }
    const ctr = (c: number[]) => [c[0] * s + s / 2, c[1] * s + s / 2];
    const blind = last?.checks.find((c: any) => c.id === "blind"); if (blind?.at?.length > 1) o += '<polyline points="' + blind.at.map((c: number[]) => ctr(c).join(",")).join(" ") + '" fill="none" stroke="#ff8a7a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>';
    if (last?.route) o += '<polyline points="' + last.route.map((c: number[]) => ctr(c).join(",")).join(" ") + '" fill="none" stroke="#7cc4ff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';
    const sq = last?.checks.find((c: any) => c.id === "squeeze"); if (sq?.at?.[0]) { const [cx, cy] = ctr(sq.at[0]); o += '<circle cx="' + cx + '" cy="' + cy + '" r="4.2" fill="none" stroke="' + (sq.status === "pass" ? "#f0d38a" : "#ff9c9c") + '" stroke-width="1.2"/>'; }
    const bad = last?.checks.find((c: any) => c.id === "reachable" && c.status === "fail"); for (const c of bad?.at ?? []) { const [cx, cy] = ctr(c); o += '<circle cx="' + cx + '" cy="' + cy + '" r="4.5" fill="none" stroke="#ff9c9c" stroke-width="1.4" stroke-dasharray="2 1.5"/>'; }
    const label = (c: number[], t: string, fill: string) => { const [cx, cy] = ctr(c); return '<circle cx="' + cx + '" cy="' + cy + '" r="3.6" fill="' + fill + '"/><text x="' + cx + '" y="' + (cy + 1.6) + '" font-size="4.6" text-anchor="middle" fill="#04111d" font-weight="700">' + esc(t) + '</text>'; };
    plan.checkpoints.forEach((c, i) => (o += label(c, String(i + 1), "#f0d38a"))); o += label(plan.start, "S", "#8fe0b0") + label(plan.goal, "G", "#9cc3ff");
    for (const l of plan.landmarks) { const [cx, cy] = ctr(l.at); o += '<path d="M' + cx + ' ' + (cy - 4.5) + 'L' + (cx + 4) + ' ' + (cy + 3.5) + 'L' + (cx - 4) + ' ' + (cy + 3.5) + 'Z" fill="#d7a6ff" stroke="#04111d" stroke-width=".6"><title>' + esc(l.name) + ' (' + l.height + ' m)</title></path>'; }
    svg.innerHTML = o;
    main.querySelector(".legend")!.textContent = "Floor " + r1(minH()) + " m (dark) to " + r1(maxH()) + " m (light); crossed cells are pits. Blue line: route. Ring: narrowest squeeze. Red band: longest walk with no landmark in view.";
  };
  const r1 = (n: number) => Math.round(n * 100) / 100;
  const check = () => {
    try { last = checkLevel(plan); } catch (e) { last = null; main.querySelector(".verdict")!.innerHTML = '<p class="tool-box">' + esc(zmsg(e)) + '</p>'; main.querySelector(".results")!.innerHTML = ""; draw(); return; }
    const cls: Record<string, string> = { pass: "fits", fail: "over", info: "info" }; const lab: Record<string, string> = { pass: "Pass", fail: "Fix", info: "Note" };
    main.querySelector(".verdict")!.innerHTML = '<div class="stat"><b>' + esc(last.verdict) + '</b><span>' + last.size.metres[0] + ' x ' + last.size.metres[1] + ' m</span></div><div class="stat"><b>' + last.counts.pass + ' / ' + last.counts.fail + '</b><span>pass / fix</span></div>';
    main.querySelector(".results")!.innerHTML = last.checks.map((c: any) => '<li>' + status(cls[c.status], lab[c.status]) + '<div><b>' + esc(c.label) + '</b><p>' + esc(c.found) + '. Needed: ' + esc(c.expected) + '.</p>' + (c.note ? '<p>' + esc(c.note) + '</p>' : '') + '</div></li>').join("");
    draw(); save();
  };
  const setTool = (t: Tool) => { tool = t; for (const b of main.querySelectorAll<HTMLButtonElement>("[data-tool]")) b.setAttribute("aria-pressed", String(b.dataset.tool === t)); };
  main.querySelectorAll<HTMLButtonElement>("[data-tool]").forEach((b) => b.addEventListener("click", () => setTool(b.dataset.tool as Tool)));
  const cellAt = (e: PointerEvent): [number, number] | null => { const b = svg.getBoundingClientRect(); const x = Math.floor(((e.clientX - b.left) / b.width) * W()), y = Math.floor(((e.clientY - b.top) / b.height) * H()); return x >= 0 && y >= 0 && x < W() && y < H() ? [x, y] : null; };
  const same = (a: number[], b: number[]) => a[0] === b[0] && a[1] === b[1];
  let painting = false; let touched = new Set<string>();
  const apply = (c: [number, number], first: boolean) => { const [x, y] = c; const k = x + "," + y; if (touched.has(k)) return; touched.add(k); const cur = plan.heights[y][x]; const paint = Number(el("paint").value) || 0;
    if (tool === "floor") plan.heights[y][x] = paint; else if (tool === "raise") plan.heights[y][x] = r1((cur ?? 0) + plan.capsule.max_step); else if (tool === "lower") plan.heights[y][x] = r1((cur ?? 0) - plan.capsule.max_step);
    else if (tool === "wall") plan.heights[y][x] = r1(Math.max(4, (cur ?? 0) + 3)); else if (tool === "pit") plan.heights[y][x] = cur === null ? 0 : null;
    else if (!first) return; else if (tool === "start") plan.start = c; else if (tool === "goal") plan.goal = c;
    else if (tool === "checkpoint") { const i = plan.checkpoints.findIndex((p) => same(p, c)); if (i >= 0) plan.checkpoints.splice(i, 1); else if (plan.checkpoints.length < 16) plan.checkpoints.push(c); }
    else if (tool === "landmark") { const i = plan.landmarks.findIndex((l) => same(l.at, c)); if (i >= 0) plan.landmarks.splice(i, 1); else if (plan.landmarks.length < 16) plan.landmarks.push({ name: "Landmark " + (plan.landmarks.length + 1), at: c, height: Math.max(0, Number(el("lm_h").value) || 10) }); }
    check(); };
  svg.addEventListener("pointerdown", (e) => { const c = cellAt(e); if (!c) return; painting = true; touched = new Set(); try { svg.setPointerCapture(e.pointerId); } catch {} apply(c, true); e.preventDefault(); });
  svg.addEventListener("pointermove", (e) => { if (!painting || ["start", "goal", "checkpoint", "landmark"].includes(tool)) return; const c = cellAt(e); if (c) apply(c, false); });
  svg.addEventListener("pointerup", () => { painting = false; }); svg.addEventListener("pointercancel", () => { painting = false; });
  f.addEventListener("change", (e) => { const t = e.target as HTMLInputElement; if (t.name === "size") { const [w, h] = t.value.split("x").map(Number); if (w !== W() || h !== H()) { const old = plan.heights; plan.heights = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => old[y]?.[x] ?? 0)); const clamp = (c: [number, number]): [number, number] => [Math.min(c[0], w - 1), Math.min(c[1], h - 1)]; plan.start = clamp(plan.start); plan.goal = clamp(plan.goal); plan.checkpoints = plan.checkpoints.filter((c) => c[0] < w && c[1] < h); plan.landmarks = plan.landmarks.filter((l) => l.at[0] < w && l.at[1] < h); plan.ceilings = undefined; } }
    if (!["paint", "lm_h"].includes(t.name)) { fromForm(); check(); } });
  f.addEventListener("submit", (e) => e.preventDefault());
  main.querySelector("[data-sample]")!.addEventListener("click", () => { plan = sampleLevel(); toForm(); check(); });
  main.querySelector("[data-new]")!.addEventListener("click", () => { plan = blank(W(), H(), plan); toForm(); check(); });
  main.querySelector("[data-export]")!.addEventListener("click", () => download((plan.name ?? "level").replace(/[^\w-]+/g, "-").toLowerCase() + ".level-plan.json", JSON.stringify({ ...plan, format: LEVEL_PLAN_FORMAT }, null, 1) + "\n"));
  main.querySelector<HTMLInputElement>("[data-import]")!.addEventListener("change", async (e) => { const file = (e.target as HTMLInputElement).files?.[0]; if (!file) return; try { plan = LevelPlan.parse(JSON.parse(await readText(file))); toForm(); check(); toast("Imported " + file.name); } catch (err) { toast("Not a valid level plan: " + zmsg(err)); } });
  main.querySelector("[data-copy]")!.addEventListener("click", () => last && copyText(levelText(last) + "\n\nPlan JSON:\n" + JSON.stringify({ ...plan, format: LEVEL_PLAN_FORMAT }), toast, "Copied the check and the plan"));
  setTool("wall"); toForm(); check();
}
