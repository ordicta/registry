// Diagnosis packets: image and frame measurements are plain arithmetic, observations only name real concepts, the
// packet carries the competing explanation and next test, and the PNG reader decodes what zlib encodes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { deflateSync, inflateSync } from "node:zlib";
import { parse as parseYaml } from "yaml";
import { measureImage, measureFrames, observations, diagnose, diagnosisText, decodePng, DiagnoseInput, type Rgba } from "../packages/core/src/diagnose.ts";
import { VocabularyFile } from "../packages/core/src/vocabulary.ts";

const concepts = VocabularyFile.parse(parseYaml(readFileSync("content/vocabulary/concepts.yaml", "utf8"))).concepts;
const img = (w: number, h: number, px: (x: number, y: number) => [number, number, number]): Rgba => { const d = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [r, g, b] = px(x, y); d.set([r, g, b, 255], (y * w + x) * 4); } return { width: w, height: h, data: d }; };

test("region measurements are exact on simple pictures", () => {
  const half = img(40, 20, (x) => (x < 20 ? [255, 255, 255] : [0, 0, 0]));
  const m = measureImage(half); assert.equal(m.pixels, 800); assert.equal(m.clipped_white, 0.5); assert.equal(m.crushed_black, 0.5); assert.equal(m.mean_luminance, 0.5); assert.equal(m.surround_luminance, null);
  const grey = img(30, 30, (x, y) => (x >= 10 && x < 20 && y >= 10 && y < 20 ? [130, 130, 130] : [120, 120, 120]));
  const r = measureImage(grey, { x: 10, y: 10, w: 10, h: 10 }); assert.equal(r.mean_saturation, 0); assert.ok(r.contrast_with_surround! < 0.05); assert.equal(r.edge_density, 0);
  assert.deepEqual(measureImage(grey, { x: 25, y: 25, w: 100, h: 100 }).region, { x: 25, y: 25, w: 5, h: 5 }, "regions are clamped to the picture");
});
test("frame strips count repeats, jumps and flicker", () => {
  const frame = (shift: number, v = 200) => img(64, 8, (x) => (Math.abs(x - shift) < 4 ? [v, v, v] : [20, 20, 20]));
  const smooth = measureFrames([0, 4, 8, 12, 16, 20].map((s) => frame(s))); assert.equal(smooth.repeated_frames, 0); assert.equal(smooth.jumps, 0);
  const wave = (s: number) => img(64, 8, (x) => { const v = Math.round(128 + 100 * Math.sin((2 * Math.PI * (x + s)) / 32)); return [v, v, v]; });
  const hitch = measureFrames([0, 1, 2, 2, 2, 8].map(wave)); assert.equal(hitch.repeated_frames, 2); assert.equal(hitch.jumps, 1);
  const flicker = measureFrames([0, 1, 2, 3, 4].map((i) => frame(20, i % 2 ? 250 : 120))); assert.ok(flicker.brightness_flips >= 2);
  assert.throws(() => measureFrames([frame(0)])); assert.throws(() => measureFrames([frame(0), img(32, 8, () => [0, 0, 0])]));
});
test("every observation names concepts that exist", () => {
  const ids = new Set(concepts.map((c) => c.id));
  const all = observations({ image: { ...measureImage(img(10, 10, () => [255, 255, 255])), clipped_white: 0.5, crushed_black: 0.5, mean_saturation: 0, contrast_with_surround: 0, luminance_spread: 0, edge_density: 0.5, surround_luminance: 0 }, frames: { frames: 5, size: "64x8", change_per_step: [0, 0.5, 0, 0.01], repeated_frames: 2, jumps: 1, median_change: 0.01, brightness_flips: 3, mean_luminance: [0, 1, 0, 1, 0] } });
  assert.equal(all.length, 9); for (const o of all) for (const id of o.bears_on) assert.ok(ids.has(id), id);
});
test("a packet carries the reading, the measured support, the competing explanation and the next test", () => {
  const m = measureImage(img(30, 30, (x, y) => (x >= 10 && x < 20 && y >= 10 && y < 20 ? [128, 126, 125] : [120, 120, 120])), { x: 10, y: 10, w: 10, h: 10 });
  const d = diagnose(DiagnoseInput.parse({ description: "characters blend into the background", image: m }), concepts);
  const sil = d.readings.find((r) => r.concept.id === "look.silhouette")!; assert.ok(sil, "silhouette reading");
  assert.ok(sil.measured_support.some((s) => /surroundings/.test(s))); assert.ok(sil.competing_explanation.length > 10); assert.ok(sil.next_test.length > 10); assert.ok(sil.smallest_change);
  assert.match(diagnosisText(d), /Next test:/);
  const chosen = diagnose(DiagnoseInput.parse({ description: "something is off here", concept: "motion.stutter" }), concepts); assert.equal(chosen.readings[0].concept.id, "motion.stutter");
  const none = diagnose(DiagnoseInput.parse({ description: "qqq zzz vvv" }), concepts); assert.equal(none.abstained, true); assert.equal(none.readings.length, 0);
  assert.throws(() => diagnose(DiagnoseInput.parse({ description: "abc def", concept: "look.nope" }), concepts));
  assert.equal(DiagnoseInput.safeParse({ description: "x" }).success, false); assert.equal(DiagnoseInput.safeParse({ description: "abc", image: { pixels: 3 } }).success, false);
});
test("the PNG reader decodes every filter and colour type the CLI meets", () => {
  const crc = (b: Buffer) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; } return ~c >>> 0; };
  const chunk = (t: string, d: Buffer) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const enc = (w: number, h: number, ct: number, ch: number, px: (x: number, y: number) => number[]) => {
    const rows: Buffer[] = []; let prev = Buffer.alloc(w * ch);
    for (let y = 0; y < h; y++) { const cur = Buffer.from(Array.from({ length: w }, (_, x) => px(x, y)).flat()); const f = y % 5; const o = Buffer.alloc(w * ch);
      for (let i = 0; i < cur.length; i++) { const a = i >= ch ? cur[i - ch] : 0, b = prev[i], c = i >= ch ? prev[i - ch] : 0; const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); const pr = f === 0 ? 0 : f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : pa <= pb && pa <= pc ? a : pb <= pc ? b : c; o[i] = (cur[i] - pr) & 255; }
      rows.push(Buffer.concat([Buffer.from([f]), o])); prev = cur; }
    const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = ct;
    return new Uint8Array(Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ih), chunk("IDAT", deflateSync(Buffer.concat(rows))), chunk("IEND", Buffer.alloc(0))]));
  };
  const inf = (b: Uint8Array) => new Uint8Array(inflateSync(b));
  const rgb = decodePng(enc(7, 6, 2, 3, (x, y) => [x * 30, y * 40, (x * y) % 256]), inf); assert.deepEqual([...rgb.data.subarray((5 * 7 + 6) * 4, (5 * 7 + 6) * 4 + 4)], [180, 200, 30, 255]);
  const rgba = decodePng(enc(5, 5, 6, 4, (x, y) => [x, y, 9, 100]), inf); assert.deepEqual([...rgba.data.subarray(24 * 4)], [4, 4, 9, 100]);
  const grey = decodePng(enc(3, 6, 0, 1, (x, y) => [x * 10 + y]), inf); assert.deepEqual([...grey.data.subarray(17 * 4)], [25, 25, 25, 255]);
  assert.throws(() => decodePng(new Uint8Array(40), inf), /not a PNG/);
});
