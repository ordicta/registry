// Capture comparison: conditions are checked before results, settings and scene counts are diffed by key, timing is
// summarised with its caveats, and pixel differences are exact.
import { test } from "node:test";
import assert from "node:assert/strict";
import { compareCaptures, comparisonText, diffImages, stats, quatAngle, slimCapture, Capture, CAPTURE_FORMAT } from "../packages/core/src/captures.ts";
import { measureImage } from "../packages/core/src/diagnose.ts";

const base = () => ({ format: CAPTURE_FORMAT, label: "A", engine: { name: "three.js", version: "187" }, scene: { name: "demo", objects: 10, meshes: 6, draw_calls: 8, triangles: 1000 }, camera: { position: [0, 2, 5], quaternion: [0, 0, 0, 1], fov: 50 }, viewport: { width: 480, height: 270, pixel_ratio: 1 },
  settings: { "renderer.toneMapping": 0, "scene.fog": "FogExp2", "scene.fog.density": 0.04 } as Record<string, any>, timing: { method: "requestAnimationFrame interval", frame_ms: Array(60).fill(10), cpu_ms: Array(60).fill(1) } });
const img = (w: number, h: number, v: (x: number, y: number) => number) => { const d = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = (y * w + x) * 4; d[k] = d[k + 1] = d[k + 2] = v(x, y); d[k + 3] = 255; } return { width: w, height: h, data: d }; };

test("like-for-like captures report the setting, scene and timing changes", () => {
  const a = base(), b = base(); b.label = "B"; b.settings["renderer.toneMapping"] = 4; delete b.settings["scene.fog.density"]; b.settings["scene.fog"] = null; b.settings["extra"] = true; b.scene.draw_calls = 12; b.timing.frame_ms = Array(60).fill(12); b.timing.cpu_ms = Array(60).fill(1.5);
  const r = compareCaptures(a, b); assert.equal(r.comparable, true); assert.deepEqual(r.warnings, []);
  assert.deepEqual(r.settings.changed, [{ key: "renderer.toneMapping", a: 0, b: 4 }, { key: "scene.fog", a: "FogExp2", b: null }]); assert.deepEqual(r.settings.only_in_a, ["scene.fog.density"]); assert.deepEqual(r.settings.only_in_b, ["extra"]);
  assert.deepEqual(r.scene, [{ key: "draw_calls", a: 8, b: 12, change_pct: 50 }]); assert.equal(r.timing.frame.median_change_pct, 20); assert.equal(r.timing.cpu.b.median, 1.5);
  assert.match(comparisonText(r), /2 settings changed: renderer.toneMapping 0 to 4/);
});
test("differences in camera, viewport, engine and scene are warned about first", () => {
  const b = base(); b.camera.position = [0, 2, 5.5]; b.camera.quaternion = [0, Math.sin(0.05), 0, Math.cos(0.05)]; b.viewport.width = 960; b.engine.version = "186"; b.scene.name = "other";
  const r = compareCaptures(base(), b); assert.equal(r.comparable, false); assert.equal(r.warnings.length, 4); assert.match(r.warnings[1], /turned 5\.73 degrees/);
  assert.ok(Math.abs(quatAngle([0, 0, 0, 1], [0, Math.sin(Math.PI / 4), 0, Math.cos(Math.PI / 4)]) - 90) < 1e-9);
});
test("timing caveats: vsync-capped medians, few frames and different methods", () => {
  const a = base(), b = base(); a.timing.frame_ms = Array(20).fill(16.67); b.timing.frame_ms = Array(20).fill(16.66); b.timing.method = "manual";
  const notes = compareCaptures(a, b).timing.notes.join(" "); assert.match(notes, /vsync/); assert.match(notes, /Fewer than 30/); assert.match(notes, /Timed differently/);
  assert.deepEqual(stats([5, 1, 3, 2, 4]), { n: 5, median: 3, p95: 5, max: 5 }); assert.equal(stats([]), null);
  const nt = base(); delete (nt as any).timing; assert.equal(compareCaptures(nt, base()).timing, null);
});
test("pixel differences are exact and sizes must match", () => {
  const a = img(10, 10, () => 100), b = img(10, 10, (x, y) => (x >= 2 && x < 5 && y === 7 ? 151 : 100));
  const d = diffImages(a, b); assert.equal(d.changed_share, 0.03); assert.equal(d.max, 0.2); assert.deepEqual(d.box, { x: 2, y: 7, w: 3, h: 1 }); assert.equal(diffImages(a, a).box, null);
  assert.throws(() => diffImages(a, img(5, 5, () => 0)), /same size/);
  const c = Capture.parse({ ...base(), image: { width: 10, height: 10, data_url: "data:image/png;base64,AAAA" } }); const slim: any = slimCapture(c, measureImage(a)); assert.equal(slim.image, undefined); assert.equal(slim.image_measure.mean_luminance, 0.3922);
  const withPic = compareCaptures(slim, { ...slim, image_measure: measureImage(b) }); assert.ok(withPic.picture.mean_luminance.change > 0);
});
test("invalid captures are refused", () => {
  assert.equal(Capture.safeParse({ ...base(), format: "other" }).success, false); assert.equal(Capture.safeParse({ ...base(), camera: { position: [0, 0], quaternion: [0, 0, 0, 1] } }).success, false);
  assert.equal(Capture.safeParse({ ...base(), image: { width: 1, height: 1, data_url: "javascript:alert(1)" } }).success, false); assert.throws(() => compareCaptures(base(), {}));
});
