// Compare results in the editor. Load two captures written by an engine adapter, or make two here with a small three.js
// scene and the same adapter, and see whether they are like for like, what changed and what it cost. Pictures are
// measured and compared in this browser; only the numbers are sent.
import { esc, postJson, head, copyText, download, readText, errText, type Toast } from "./toolkit.ts";
import { measureImage, type Rgba } from "../../../packages/core/src/diagnose.ts";
import { Capture, diffImages, slimCapture } from "../../../packages/core/src/captures.ts";

const ADAPTER = "/adapters/three-capture.js";
const loadPicture = (url: string) => new Promise<{ rgba: Rgba; canvas: HTMLCanvasElement }>((ok, no) => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext("2d", { willReadFrequently: true })!; g.drawImage(im, 0, 0); ok({ rgba: { width: c.width, height: c.height, data: g.getImageData(0, 0, c.width, c.height).data }, canvas: c }); }; im.onerror = () => no(new Error("could not read the picture in a capture")); im.src = url; });

export async function capturesPage(main: HTMLElement, toast: Toast) {
  const origin = location.origin;
  main.innerHTML = '<article class="detail">' + head("Captures", "Compare results in the editor", "Change one thing, capture before and after, and see what really changed: settings, draw calls, frame time and the picture. Captures say whether the camera, viewport and scene matched, so a framing change is not mistaken for a lighting one.") +
    '<section class="tool-box"><h2>Try it on a small scene</h2><p class="note">A three.js scene captured with the same adapter you would use in your own project. Set up variant A, capture, change one thing, capture B.</p>' +
    '<div class="tool-grid"><div><canvas class="cap-demo" width="480" height="270" style="display:block;width:100%;height:auto;border-radius:12px;border:1px solid var(--line);background:#0a1016"></canvas><p class="note demo-note" aria-live="polite"></p></div>' +
    '<form class="tool-form demo-form" novalidate><div class="row"><label>Tone mapping<select name="tm"><option value="0">None</option><option value="4">ACES filmic</option><option value="6">AgX</option><option value="7">Neutral</option></select></label><label>Exposure<input name="exp" type="number" min="0.1" max="4" step="0.1" value="1" inputmode="decimal"></label></div>' +
    '<div class="row"><label>Fog density<input name="fog" type="number" min="0" max="0.5" step="0.01" value="0.04" inputmode="decimal"></label><label>Shadows<select name="sh"><option value="1">On</option><option value="0">Off</option></select></label><label>Spheres<input name="n" type="number" min="1" max="400" step="1" value="12" inputmode="numeric"></label></div>' +
    '<div class="actions"><button class="btn" type="button" data-cap="a">Capture A</button><button class="btn" type="button" data-cap="b">Capture B</button><button class="btn" type="button" data-dl disabled>Download both</button></div></form></div></section>' +
    '<section class="tool-box tool-form"><h2>Or load your own</h2><div class="row"><label>Capture A<input type="file" name="fa" accept=".json,application/json"></label><label>Capture B<input type="file" name="fb" accept=".json,application/json"></label></div><div class="actions"><button class="btn primary" type="button" data-compare>Compare</button><button class="btn" type="button" data-copy disabled>Copy for my AI</button></div></section>' +
    '<div class="out" aria-live="polite"></div>' +
    '<section class="tool-box"><h2>Use it in your editor</h2><p>Add the adapter to a three.js project, capture before and after a change, and load both files here or run <code>subreg capture compare a.capture.json b.capture.json</code>.</p><pre style="overflow:auto;white-space:pre"><code>' + esc('import { captureThree, downloadCapture } from "' + origin + ADAPTER + '";\nconst a = await captureThree({ renderer, scene, camera, label: "before" });\n// change one thing; keep the camera still\nconst b = await captureThree({ renderer, scene, camera, label: "after" });\ndownloadCapture(a, "before.capture.json");\ndownloadCapture(b, "after.capture.json");') + '</code></pre>' +
    '<p class="note">Timing is requestAnimationFrame intervals, capped by your display, plus the CPU time of each render call; GPU time is not measured. There is no Godot or Unity adapter yet: a capture is plain JSON (format <code>subsystem-registry.capture.v1</code>), so you can write one from any engine. Over the API: <code>POST /v1/captures/compare</code>. MCP: <code>compare_captures</code>.</p></section></article>';
  const out = main.querySelector<HTMLElement>(".out")!; const caps: { a: any; b: any } = { a: null, b: null }; let last: any = null;
  const btn = (s: string) => main.querySelector<HTMLButtonElement>(s)!;
  // ----- demo scene -----
  let demo: any = null;
  const setupDemo = async () => {
    if (demo) return demo; const THREE = await import("three"); const canvas = main.querySelector<HTMLCanvasElement>("canvas.cap-demo")!;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.setPixelRatio(1); renderer.setSize(480, 270, false); renderer.shadowMap.enabled = true;
    const scene = new THREE.Scene(); scene.name = "registry demo"; scene.background = new THREE.Color(0x9fb8cc);
    const camera = new THREE.PerspectiveCamera(50, 480 / 270, 0.1, 200); camera.position.set(6, 4.5, 9); camera.lookAt(0, 0.6, 0);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x6d7f5b, roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    scene.add(new THREE.HemisphereLight(0xdfefff, 0x3a3020, 0.8)); const sun = new THREE.DirectionalLight(0xfff1d6, 3); sun.position.set(5, 8, 3); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 }); scene.add(sun);
    const group = new THREE.Group(); scene.add(group);
    const apply = () => { const f = main.querySelector<HTMLFormElement>(".demo-form")!; const v = (n: string) => (f.elements.namedItem(n) as HTMLInputElement).value;
      renderer.toneMapping = Number(v("tm")) as any; renderer.toneMappingExposure = Math.max(0.1, Number(v("exp")) || 1); const fd = Math.max(0, Number(v("fog")) || 0); scene.fog = fd ? new THREE.FogExp2(0x9fb8cc, fd) : null;
      renderer.shadowMap.enabled = v("sh") === "1"; sun.castShadow = renderer.shadowMap.enabled; scene.traverse((o: any) => { if (o.material) o.material.needsUpdate = true; });
      const n = Math.min(400, Math.max(1, Math.round(Number(v("n")) || 12))); group.clear();
      for (let i = 0; i < n; i++) { const a = i * 2.39996, r = 0.8 + Math.sqrt(i) * 0.9; const m = new THREE.Mesh(new THREE.SphereGeometry(0.45, 32, 16), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL((i * 0.13) % 1, 0.55, 0.55), roughness: 0.25 + (i % 4) * 0.2, metalness: i % 5 === 0 ? 1 : 0 })); m.position.set(Math.cos(a) * r, 0.45, Math.sin(a) * r); m.castShadow = true; group.add(m); }
      renderer.render(scene, camera); };
    const adapter = await import(/* @vite-ignore */ ADAPTER);
    demo = { THREE, renderer, scene, camera, apply, adapter }; apply(); return demo;
  };
  const note = (t: string) => { main.querySelector(".demo-note")!.textContent = t; };
  main.querySelector(".demo-form")!.addEventListener("change", async () => { try { (await setupDemo()).apply(); } catch {} });
  for (const b of main.querySelectorAll<HTMLButtonElement>("[data-cap]")) b.addEventListener("click", async () => {
    const which = b.dataset.cap as "a" | "b"; b.disabled = true; note("Capturing " + which.toUpperCase() + "...");
    try { const d = await setupDemo(); d.apply(); const f = main.querySelector<HTMLFormElement>(".demo-form")!; const spheres = Number((f.elements.namedItem("n") as HTMLInputElement).value);
      caps[which] = await d.adapter.captureThree({ renderer: d.renderer, scene: d.scene, camera: d.camera, label: "Variant " + which.toUpperCase(), frames: 60, settings: { "demo.spheres": spheres } });
      document.dispatchEvent(new CustomEvent("subreg:capture", { detail: caps[which] }));
      note("Captured " + which.toUpperCase() + ": " + caps[which].scene.draw_calls + " draw calls, " + caps[which].scene.triangles + " triangles."); btn("[data-dl]").disabled = !(caps.a && caps.b); if (caps.a && caps.b) await compare(); }
    catch (e) { note("Could not capture: " + errText(e) + ". This needs WebGL."); } finally { b.disabled = false; } });
  btn("[data-dl]").addEventListener("click", () => { if (caps.a) download("a.capture.json", JSON.stringify(caps.a)); if (caps.b) setTimeout(() => download("b.capture.json", JSON.stringify(caps.b)), 300); });
  // ----- files -----
  const fileInput = (n: string) => main.querySelector<HTMLInputElement>('input[name="' + n + '"]')!;
  btn("[data-compare]").addEventListener("click", async () => { const fa = fileInput("fa").files?.[0], fb = fileInput("fb").files?.[0]; if (!fa || !fb) { out.innerHTML = '<p class="tool-box">Choose two capture files, or make two with the scene above.</p>'; return; }
    try { caps.a = JSON.parse(await readText(fa)); caps.b = JSON.parse(await readText(fb)); await compare(); } catch (e) { out.innerHTML = '<p class="tool-box">' + esc(errText(e)) + '</p>'; } });
  const compare = async () => {
    const pa = Capture.safeParse(caps.a), pb = Capture.safeParse(caps.b); if (!pa.success || !pb.success) { const i = (pa.success ? pb : pa).error!.issues[0]; out.innerHTML = '<p class="tool-box">Capture ' + (pa.success ? "B" : "A") + ' is not valid: ' + esc(i.path.join(".") + " " + i.message) + '</p>'; return; }
    const picA = pa.data.image ? await loadPicture(pa.data.image.data_url).catch(() => null) : null, picB = pb.data.image ? await loadPicture(pb.data.image.data_url).catch(() => null) : null;
    try { last = await postJson("/v1/captures/compare", { a: slimCapture(pa.data, picA ? measureImage(picA.rgba) : undefined), b: slimCapture(pb.data, picB ? measureImage(picB.rgba) : undefined) }); } catch (e) { out.innerHTML = '<p class="tool-box">' + esc(errText(e)) + '</p>'; return; }
    let pix: any = null; if (picA && picB) { try { pix = diffImages(picA.rgba, picB.rgba); } catch (e) { pix = { error: (e as Error).message }; } }
    render(last, picA, picB, pix); btn("[data-copy]").disabled = false;
  };
  const sgn = (n: number | null) => (n === null ? "" : (n >= 0 ? "+" : "") + n + "%");
  const render = (r: any, picA: any, picB: any, pix: any) => {
    const kv = (rows: [string, string][]) => '<dl class="kv">' + rows.map(([k, v]) => '<dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd>').join("") + '</dl>';
    out.innerHTML = '<section class="tool-box"><h2>' + (r.comparable ? "Like for like" : "Not like for like") + '</h2>' + (r.warnings.length ? '<ul>' + r.warnings.map((w: string) => '<li>' + esc(w) + '</li>').join("") + '</ul>' : '<p class="note">Same engine, camera, viewport and scene.</p>') + '<p>' + r.summary.map(esc).join(" ") + '</p></section>' +
      '<section class="tool-box"><h2>Settings</h2>' + (r.settings.changed.length ? kv(r.settings.changed.map((c: any) => [c.key, JSON.stringify(c.a) + " to " + JSON.stringify(c.b)])) : '<p class="note">No shared setting changed.</p>') + (r.settings.only_in_a.length || r.settings.only_in_b.length ? '<p class="note">Only in A: ' + esc(r.settings.only_in_a.join(", ") || "none") + '. Only in B: ' + esc(r.settings.only_in_b.join(", ") || "none") + '.</p>' : '') +
      (r.scene.length ? '<h3>Scene</h3>' + kv(r.scene.map((s: any) => [s.key.replace("_", " "), s.a + " to " + s.b + " (" + sgn(s.change_pct) + ")"])) : '') + '</section>' +
      (r.timing ? '<section class="tool-box"><h2>Timing</h2><div class="stat-row">' + (r.timing.frame ? '<div class="stat"><b>' + r.timing.frame.a.median + ' to ' + r.timing.frame.b.median + ' ms</b><span>median frame (' + sgn(r.timing.frame.median_change_pct) + ')</span></div><div class="stat"><b>' + r.timing.frame.a.p95 + ' to ' + r.timing.frame.b.p95 + ' ms</b><span>95th percentile</span></div>' : '') + (r.timing.cpu ? '<div class="stat"><b>' + r.timing.cpu.a.median + ' to ' + r.timing.cpu.b.median + ' ms</b><span>render call, CPU</span></div>' : '') + '</div>' + r.timing.notes.map((n: string) => '<p class="note">' + esc(n) + '</p>').join("") + '</section>' : '') +
      (picA && picB ? '<section class="tool-box"><h2>Picture</h2>' + (pix?.error ? '<p class="note">' + esc(pix.error) + '</p>' : '<div class="stat-row"><div class="stat"><b>' + Math.round(pix.changed_share * 1000) / 10 + '%</b><span>pixels changed</span></div><div class="stat"><b>' + pix.mean + '</b><span>mean change</span></div><div class="stat"><b>' + pix.max + '</b><span>largest change</span></div></div>') +
        '<div class="img-pair"><figure><canvas data-pa></canvas><figcaption>A: ' + esc(r.a.label) + '</figcaption></figure><figure><canvas data-pb></canvas><figcaption>B: ' + esc(r.b.label) + '</figcaption></figure>' + (pix && !pix.error ? '<figure><canvas data-heat></canvas><figcaption>Where they differ (brighter is more)</figcaption></figure>' : '') + '</div>' +
        (r.picture ? kv(Object.entries(r.picture).map(([k, v]: [string, any]) => [k.replace(/_/g, " "), v.a + " to " + v.b])) : '') + '</section>' : '');
    const put = (sel: string, src: HTMLCanvasElement) => { const c = out.querySelector<HTMLCanvasElement>(sel); if (!c) return; c.width = src.width; c.height = src.height; c.getContext("2d")!.drawImage(src, 0, 0); };
    if (picA && picB) { put("[data-pa]", picA.canvas); put("[data-pb]", picB.canvas);
      const hc = out.querySelector<HTMLCanvasElement>("[data-heat]"); if (hc && pix && !pix.error) { hc.width = picA.rgba.width; hc.height = picA.rgba.height; const g = hc.getContext("2d")!; const im = g.createImageData(hc.width, hc.height); const peak = Math.max(pix.max, 1e-6);
        for (let i = 0; i < pix.heat.length; i++) { const k = i * 4; const base = (picA.rgba.data[k] * 0.2126 + picA.rgba.data[k + 1] * 0.7152 + picA.rgba.data[k + 2] * 0.0722) * 0.25; const t = Math.sqrt(pix.heat[i] / peak); im.data[k] = Math.min(255, base + t * 255); im.data[k + 1] = Math.min(255, base + t * 90); im.data[k + 2] = base; im.data[k + 3] = 255; }
        g.putImageData(im, 0, 0); } }
  };
  btn("[data-copy]").addEventListener("click", () => last && copyText(last.text, toast, "Copied the comparison"));
  setupDemo().catch(() => note("This browser could not start WebGL, so the demo scene is off. Loading capture files still works."));
}
