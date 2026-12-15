// Check an asset before import. The model and the validator report are read in this browser; only the fields the
// check reads (names, counts, bounds, transforms) are sent, never the geometry or textures, and nothing is stored.
import { esc, postJson, head, status, copyText, download, errText, readText, readBytes, type Toast } from "./toolkit.ts";
import { glbJson, slimGltf } from "../../../packages/core/src/assetcheck.ts";

const KEY = "subreg.assetcheck.req.v1";
const list = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);
const num = (v: string) => (v.trim() === "" ? undefined : Number(v));

export function assetCheckPage(main: HTMLElement, toast: Toast) {
  main.innerHTML = '<article class="detail">' + head("Asset check", "Check an asset before you import it", "Scale, pivot, material slots, geometry budget, collision names and animation clips, each checked on its own against what your project needs. Anything that cannot be worked out from what you give it is marked unknown, never passed.") +
    '<form class="tool-box tool-form" novalidate><fieldset><legend>Files <span class="hint">read here; only names, counts and bounds are sent</span></legend><div class="row"><label>Model <span class="hint">.glb or .gltf</span><input type="file" name="model" accept=".glb,.gltf,model/gltf-binary,model/gltf+json"></label><label>Validator report <span class="hint">optional JSON from the Khronos glTF Validator</span><input type="file" name="report" accept=".json,application/json"></label></div></fieldset>' +
    '<fieldset><legend>What your project needs <span class="hint">leave blank to skip</span></legend><div class="row"><label>Height from <span class="hint">metres</span><input name="hmin" type="number" step="0.01" min="0" inputmode="decimal"></label><label>Height up to <span class="hint">metres</span><input name="hmax" type="number" step="0.01" min="0" inputmode="decimal"></label><label>Pivot<select name="pivot"><option value="any">Any</option><option value="bottom-centre">Bottom centre</option><option value="centre">Centre</option></select></label></div>' +
    '<div class="row"><label>Most material slots<input name="mmax" type="number" min="0" step="1" inputmode="numeric"></label><label>Material names that must exist <span class="hint">comma separated</span><input name="mnames" autocomplete="off"></label></div>' +
    '<div class="row"><label>Most triangles<input name="tri" type="number" min="0" step="1" inputmode="numeric"></label><label>Most draw calls<input name="draws" type="number" min="0" step="1" inputmode="numeric"></label><label>Largest texture <span class="hint">pixels</span><input name="tex" type="number" min="0" step="1" inputmode="numeric"></label></div>' +
    '<div class="row"><label>Collision<select name="col"><option value="">Do not check</option><option value="named-meshes">Named collision meshes in the file</option><option value="engine-generated">The engine will generate it</option><option value="none">No collision</option></select></label><label>Naming convention<select name="conv"><option value="any">Godot or Unreal</option><option value="godot">Godot (-col, -convcol)</option><option value="unreal">Unreal (UCX_, UBX_)</option></select></label></div>' +
    '<div class="row"><label>Animation clips that must exist <span class="hint">comma separated</span><input name="anims" autocomplete="off"></label><label>Skinned<select name="skin"><option value="">Either</option><option value="yes">Must be skinned</option><option value="no">Must not be skinned</option></select></label></div></fieldset>' +
    '<div class="actions"><button class="btn primary" type="submit">Check</button><button class="btn" type="button" data-copy disabled>Copy for my AI</button><button class="btn" type="button" data-req>Download requirements</button></div></form><div class="out" aria-live="polite"></div>' +
    '<section class="tool-box"><h2>Where the answers come from</h2><p>Validity, triangle and draw-call counts, texture sizes and skinning come from the validator report when you give one. Bounds, pivot, names and collision come from the model\'s glTF data. Bounds use the accessor limits through the node transforms; for skinned meshes this is the bind pose, which can differ from how the model stands when animated. Whether a clip looks right, or a material reads well, needs a person to look.</p><p class="note">Get a report with <code>npx gltf-validator model.glb -o</code> or the Khronos web validator. Over the API: <code>POST /v1/asset-check</code>. MCP: <code>check_asset</code>. CLI: <code>subreg asset-check --model hero.glb --report hero.report.json --req needs.json</code>.</p></section></article>';
  const f = main.querySelector("form")!; const out = main.querySelector<HTMLElement>(".out")!; const el = (n: string) => f.elements.namedItem(n) as HTMLInputElement;
  let last: any = null;
  const requirements = () => {
    const r: any = {}; const hmin = num(el("hmin").value), hmax = num(el("hmax").value); if (hmin !== undefined || hmax !== undefined) r.height_m = { ...(hmin !== undefined && { min: hmin }), ...(hmax !== undefined && { max: hmax }) };
    if (el("pivot").value !== "any") r.pivot = el("pivot").value;
    const mmax = num(el("mmax").value), mn = list(el("mnames").value); if (mmax !== undefined || mn.length) r.materials = { ...(mmax !== undefined && { max: mmax }), ...(mn.length && { required_names: mn }) };
    const b: any = {}; for (const [k, n] of [["max_triangles", "tri"], ["max_draw_calls", "draws"], ["max_texture_px", "tex"]]) { const v = num(el(n).value); if (v !== undefined) b[k] = v; } if (Object.keys(b).length) r.budget = b;
    if (el("col").value) { r.collision = el("col").value; r.collision_convention = el("conv").value; }
    const an = list(el("anims").value); if (an.length || el("skin").value) r.animations = { ...(an.length && { required: an }), ...(el("skin").value && { skinned: el("skin").value === "yes" }) };
    return r;
  };
  try { const saved = JSON.parse(localStorage.getItem(KEY) ?? "null"); if (saved) for (const [k, v] of Object.entries(saved)) if (el(k)) el(k).value = String(v); } catch {}
  const remember = () => { try { const v: Record<string, string> = {}; for (const n of ["hmin", "hmax", "pivot", "mmax", "mnames", "tri", "draws", "tex", "col", "conv", "anims", "skin"]) v[n] = el(n).value; localStorage.setItem(KEY, JSON.stringify(v)); } catch {} };
  f.addEventListener("submit", async (e) => {
    e.preventDefault(); remember(); const model = el("model").files?.[0], rep = el("report").files?.[0];
    if (!model && !rep) { out.innerHTML = '<p class="tool-box">Choose a model, a validator report, or both.</p>'; return; }
    const body: any = { requirements: requirements() };
    try {
      if (model) { const g = model.name.toLowerCase().endsWith(".glb") ? glbJson(new Uint8Array(await readBytes(model))) : JSON.parse(await readText(model)); if (!g) throw new Error("That file does not look like a glTF model."); body.gltf = slimGltf(g); }
      if (rep) { try { body.report = JSON.parse(await readText(rep)); } catch { throw new Error("The report is not JSON."); } }
      out.innerHTML = '<p class="note">Checking...</p>'; last = await postJson("/v1/asset-check", body); render(model?.name ?? rep!.name);
    } catch (err) { out.innerHTML = '<p class="tool-box">' + esc(errText(err)) + '</p>'; last = null; }
    (main.querySelector("[data-copy]") as HTMLButtonElement).disabled = !last;
  });
  const label: Record<string, string> = { pass: "Pass", fail: "Fix", unknown: "Unknown", info: "Note" };
  const cls: Record<string, string> = { pass: "fits", fail: "over", unknown: "unknown", info: "info" };
  const render = (name: string) => {
    const r = last; out.innerHTML = '<div class="stat-row"><div class="stat"><b>' + esc(r.verdict) + '</b><span>' + esc(name) + '</span></div><div class="stat"><b>' + r.counts.pass + ' / ' + r.counts.fail + ' / ' + r.counts.unknown + '</b><span>pass / fix / unknown</span></div></div>' +
      '<ul class="res-list">' + r.checks.map((c: any) => '<li>' + status(cls[c.status], label[c.status]) + '<div><b>' + esc(c.label) + '</b> <span class="hint">from ' + esc(c.from) + '</span><p>Found: ' + esc(c.found || "nothing") + (c.expected ? '. Needed: ' + esc(c.expected) : '') + '</p>' + (c.note ? '<p>' + esc(c.note) + '</p>' : '') + '</div></li>').join("") + '</ul>';
  };
  main.querySelector("[data-copy]")!.addEventListener("click", () => last && copyText("Asset check before import (" + last.verdict + "):\n" + last.checks.map((c: any) => "- " + c.label + ": " + c.status.toUpperCase() + (c.found ? " (found " + c.found + (c.expected ? ", needed " + c.expected : "") + ")" : "") + (c.note ? ". " + c.note : "")).join("\n") + "\nUnknown means the check could not be made from the files given; do not treat it as a pass.", toast, "Copied the check"));
  main.querySelector("[data-req]")!.addEventListener("click", () => download("asset-requirements.json", JSON.stringify(requirements(), null, 2) + "\n"));
}
