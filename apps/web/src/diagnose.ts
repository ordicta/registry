// Show my agent what went wrong. The screenshot and frames stay in this browser: they are measured here and only the
// numbers are sent. Drag on the screenshot to mark the part that looks wrong.
import { esc, getJson, postJson, head, copyText, download, errText, type Toast } from "./toolkit.ts";
import { measureImage, measureFrames, type Region, type Rgba } from "../../../packages/core/src/diagnose.ts";

const MAX_SIDE = 1600; // larger screenshots are scaled down before measuring; the packet reports the measured size

async function load(file: File): Promise<{ rgba: Rgba; canvas: HTMLCanvasElement }> {
  const bmp = await createImageBitmap(file); const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
  const g = c.getContext("2d", { willReadFrequently: true })!; g.drawImage(bmp, 0, 0, c.width, c.height); bmp.close?.();
  const d = g.getImageData(0, 0, c.width, c.height); return { rgba: { width: c.width, height: c.height, data: d.data }, canvas: c };
}

export async function diagnosePage(main: HTMLElement, toast: Toast) {
  const vocab = await getJson("/v1/vocabulary").catch(() => ({ items: [] }));
  main.innerHTML = '<article class="detail">' + head("Diagnose", "Show your agent what went wrong", "Describe the problem, mark it on a screenshot and add a few frames if it moves. You get a packet your agent can act on: what was measured, the likely reading, what else it could be, the next test that tells them apart and the smallest change to try.") +
    '<form class="tool-box tool-form" novalidate><label>What looks or feels wrong<textarea name="desc" rows="2" maxlength="300" placeholder="The rocks look like shiny plastic"></textarea></label>' +
    '<div class="row"><label>What you expected <span class="hint">optional</span><input name="expected" maxlength="300" autocomplete="off"></label><label>Reading<select name="concept"><option value="">Work it out from the description</option>' + (vocab.items ?? []).map((c: any) => '<option value="' + esc(c.id) + '">' + esc(c.label) + '</option>').join("") + '</select></label></div>' +
    '<fieldset><legend>Pictures <span class="hint">measured here, never uploaded</span></legend><div class="row"><label>Screenshot<input type="file" name="shot" accept="image/*"></label><label>Frame strip <span class="hint">2 or more frames in order</span><input type="file" name="frames" accept="image/*" multiple></label></div>' +
    '<div class="shot-wrap" hidden><p class="note">Drag on the picture to mark the part that looks wrong. <button class="btn" type="button" data-clear>Use the whole picture</button></p><div class="lvl-wrap"><canvas class="shot-canvas" style="display:block;width:100%;height:auto;border-radius:12px;border:1px solid var(--line);touch-action:none;cursor:crosshair"></canvas></div></div><p class="note frame-note"></p></fieldset>' +
    '<div class="actions"><button class="btn primary" type="submit">Diagnose</button><button class="btn" type="button" data-copy disabled>Copy for my AI</button><button class="btn" type="button" data-json disabled>Download packet</button><button class="btn" type="button" data-crop disabled>Download marked region</button></div></form><div class="out" aria-live="polite"></div>' +
    '<section class="tool-box"><h2>What the numbers mean</h2><dl class="kv"><dt>Brightness and spread</dt><dd>Average luminance of the marked region and how much it varies, from 0 (black) to 1 (white).</dd><dt>Pure white, near black</dt><dd>Share of pixels with every channel at 250 or more, or luminance at 2% or less: detail there is gone.</dd><dt>Difference from surroundings</dt><dd>How far the region\'s average brightness is from a band around it. Small values mean the shape only stands out by colour, if at all.</dd><dt>Sharp-step share</dt><dd>Share of pixels next to a large brightness step; high on thin, distant detail often means shimmer.</dd><dt>Frame strip</dt><dd>Repeated frames (no change between steps), jumps (a step much larger than usual) and brightness reversals (flicker).</dd></dl><p class="note">The numbers describe the pixels, not the cause. Over the API: <code>POST /v1/diagnose</code>. MCP: <code>diagnose_problem</code>. CLI: <code>subreg diagnose "the stone looks like plastic" --image shot.png --region 400,220,300,200</code>.</p></section></article>';
  const f = main.querySelector("form")!; const out = main.querySelector<HTMLElement>(".out")!; const el = (n: string) => f.elements.namedItem(n) as HTMLInputElement;
  const cv = main.querySelector<HTMLCanvasElement>(".shot-canvas")!; const wrap = main.querySelector<HTMLElement>(".shot-wrap")!;
  let shot: { rgba: Rgba; canvas: HTMLCanvasElement } | null = null, region: Region | null = null, frames: Rgba[] = [], last: any = null;
  const draw = () => { if (!shot) return; cv.width = shot.canvas.width; cv.height = shot.canvas.height; const g = cv.getContext("2d")!; g.drawImage(shot.canvas, 0, 0);
    if (region) { g.save(); g.fillStyle = "rgba(0,0,0,.45)"; g.beginPath(); g.rect(0, 0, cv.width, cv.height); g.rect(region.x, region.y, region.w, region.h); g.fill("evenodd"); g.strokeStyle = "#7cc4ff"; g.lineWidth = Math.max(2, cv.width / 400); g.strokeRect(region.x, region.y, region.w, region.h); g.restore(); } };
  el("shot").addEventListener("change", async () => { const file = el("shot").files?.[0]; region = null; if (!file) { shot = null; wrap.hidden = true; return; } try { shot = await load(file); wrap.hidden = false; draw(); } catch { toast("Could not open that picture."); } });
  el("frames").addEventListener("change", async () => { const fs = [...(el("frames").files ?? [])].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })); frames = []; try { for (const x of fs) frames.push((await load(x)).rgba); main.querySelector(".frame-note")!.textContent = frames.length ? frames.length + " frames, in file name order." : ""; } catch { toast("Could not open one of the frames."); frames = []; } });
  let start: [number, number] | null = null;
  const at = (e: PointerEvent): [number, number] => { const b = cv.getBoundingClientRect(); return [Math.max(0, Math.min(cv.width, ((e.clientX - b.left) / b.width) * cv.width)), Math.max(0, Math.min(cv.height, ((e.clientY - b.top) / b.height) * cv.height))]; };
  cv.addEventListener("pointerdown", (e) => { start = at(e); try { cv.setPointerCapture(e.pointerId); } catch {} });
  cv.addEventListener("pointermove", (e) => { if (!start) return; const p = at(e); region = { x: Math.round(Math.min(start[0], p[0])), y: Math.round(Math.min(start[1], p[1])), w: Math.max(1, Math.round(Math.abs(p[0] - start[0]))), h: Math.max(1, Math.round(Math.abs(p[1] - start[1]))) }; draw(); });
  cv.addEventListener("pointerup", () => { start = null; if (region && (region.w < 4 || region.h < 4)) { region = null; draw(); } });
  main.querySelector("[data-clear]")!.addEventListener("click", () => { region = null; draw(); });
  const btn = (s: string) => main.querySelector<HTMLButtonElement>(s)!;
  f.addEventListener("submit", async (e) => {
    e.preventDefault(); const body: any = { description: el("desc").value.trim() }; if (el("expected").value.trim()) body.expected = el("expected").value.trim(); if (el("concept").value) body.concept = el("concept").value;
    if (body.description.length < 3) { out.innerHTML = '<p class="tool-box">Describe what looks or feels wrong first.</p>'; return; }
    try { if (shot) body.image = measureImage(shot.rgba, region); if (frames.length === 1) throw new Error("A frame strip needs at least two frames."); if (frames.length > 1) body.frames = measureFrames(frames); last = await postJson("/v1/diagnose", body); render(); }
    catch (err) { out.innerHTML = '<p class="tool-box">' + esc(errText(err)) + '</p>'; last = null; }
    for (const s of ["[data-copy]", "[data-json]"]) btn(s).disabled = !last; btn("[data-crop]").disabled = !last || !shot;
  });
  const pct = (x: number) => Math.round(x * 1000) / 10 + "%";
  const render = () => {
    const d = last; const i = d.measurements.image, fr = d.measurements.frames;
    out.innerHTML = (i ? '<section class="tool-box"><h2>Measured</h2><div class="stat-row"><div class="stat"><b>' + i.mean_luminance + '</b><span>brightness</span></div><div class="stat"><b>' + i.luminance_spread + '</b><span>spread</span></div><div class="stat"><b>' + pct(i.clipped_white) + '</b><span>pure white</span></div><div class="stat"><b>' + pct(i.crushed_black) + '</b><span>near black</span></div><div class="stat"><b>' + pct(i.mean_saturation) + '</b><span>saturation</span></div>' + '<div class="stat"><b>' + pct(i.edge_density) + '</b><span>sharp steps</span></div>' + (i.contrast_with_surround !== null ? '<div class="stat"><b>' + pct(i.contrast_with_surround) + '</b><span>vs surroundings</span></div>' : '') + '</div><p class="note">Region ' + i.region.w + ' x ' + i.region.h + ' px of ' + i.image.width + ' x ' + i.image.height + '.</p></section>' : '') +
      (fr ? '<section class="tool-box"><h2>Frame strip</h2><div class="stat-row"><div class="stat"><b>' + fr.frames + '</b><span>frames</span></div><div class="stat"><b>' + fr.repeated_frames + '</b><span>repeated</span></div><div class="stat"><b>' + fr.jumps + '</b><span>jumps</span></div><div class="stat"><b>' + fr.brightness_flips + '</b><span>brightness reversals</span></div></div></section>' : '') +
      (d.abstained ? '<p class="tool-box">' + esc(d.reason) + ' Pick a reading from the list, or describe what you see in other words.</p>' : '') +
      d.readings.map((r: any) => '<section class="tool-box"><h2>' + esc(r.concept.label) + '</h2><p class="note">' + esc(r.why) + '</p>' + (r.measured_support.length ? '<h3>Measured support</h3><ul>' + r.measured_support.map((s: string) => '<li>' + esc(s) + '</li>').join("") + '</ul>' : '<p class="note">Nothing measured points at this reading either way.</p>') +
        '<dl class="kv"><dt>Could instead be</dt><dd>' + esc(r.competing_explanation) + '</dd><dt>Next test</dt><dd>' + esc(r.next_test) + '</dd>' + (r.smallest_change ? '<dt>Smallest change</dt><dd>' + esc(r.smallest_change.control) + (r.smallest_change.range ? ' (' + esc(r.smallest_change.range) + ')' : '') + '. ' + esc(r.smallest_change.effect) + '</dd>' : '') + '</dl>' +
        (r.cards.length ? '<p>Background: ' + r.cards.map((c: string) => '<a href="/cards/' + esc(c) + '">' + esc(c) + '</a>').join(", ") + '</p>' : '') + '</section>').join("") +
      (d.other_observations.length ? '<section class="tool-box"><h2>Also measured</h2><ul>' + d.other_observations.map((s: string) => '<li>' + esc(s) + '</li>').join("") + '</ul></section>' : '');
  };
  btn("[data-copy]").addEventListener("click", () => last && copyText(last.text, toast, "Copied the packet"));
  btn("[data-json]").addEventListener("click", () => { if (!last) return; const { text, untrusted_content, ...p } = last; download("diagnosis.json", JSON.stringify(p, null, 2) + "\n"); });
  btn("[data-crop]").addEventListener("click", () => { if (!shot) return; const r = region ?? { x: 0, y: 0, w: shot.canvas.width, h: shot.canvas.height }; const c = document.createElement("canvas"); c.width = r.w; c.height = r.h; c.getContext("2d")!.drawImage(shot.canvas, r.x, r.y, r.w, r.h, 0, 0, r.w, r.h); c.toBlob((b) => { if (!b) return; const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "marked-region.png"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }, "image/png"); });
}
