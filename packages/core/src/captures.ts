// Compare results in the editor. A capture records what an engine rendered and under which conditions: camera,
// viewport, settings, scene counts, frame timings and (kept locally) the picture. Comparing two captures first checks
// they are comparable, then reports what changed in settings, cost and the picture. Pictures never reach the API:
// tools measure them where they are opened and send the numbers.
import { z } from "zod";
import { ImageMeasureSchema, type Rgba } from "./diagnose.ts";

export const CAPTURE_FORMAT = "subsystem-registry.capture.v1";
export const CAPTURE_COMPARE_FORMAT = "subsystem-registry.capture-compare.v1";
const V3 = z.tuple([z.number(), z.number(), z.number()]);
const Setting = z.union([z.string().max(200), z.number(), z.boolean(), z.null()]);
export const Capture = z.object({
  format: z.literal(CAPTURE_FORMAT),
  label: z.string().max(120).default(""),
  engine: z.object({ name: z.string().max(40), version: z.string().max(40) }).strict(),
  captured_at: z.string().max(40).optional(),
  scene: z.object({ name: z.string().max(120).optional(), objects: z.number().int().min(0).optional(), meshes: z.number().int().min(0).optional(), lights: z.number().int().min(0).optional(), draw_calls: z.number().int().min(0).optional(), triangles: z.number().int().min(0).optional() }).strict().default({}),
  camera: z.object({ position: V3, quaternion: z.tuple([z.number(), z.number(), z.number(), z.number()]), fov: z.number().min(0).max(180).nullable().optional(), near: z.number().nullable().optional(), far: z.number().nullable().optional(), zoom: z.number().nullable().optional() }).strict(),
  viewport: z.object({ width: z.number().int().positive(), height: z.number().int().positive(), pixel_ratio: z.number().positive().nullable() }).strict(),
  settings: z.record(z.string().max(80), Setting).refine((s) => Object.keys(s).length <= 200, "at most 200 settings"),
  timing: z.object({ method: z.string().max(80), frame_ms: z.array(z.number().min(0).max(10000)).max(1000), cpu_ms: z.array(z.number().min(0).max(10000)).max(1000).optional() }).strict().optional(),
  image_measure: ImageMeasureSchema.optional(),
  /** a PNG data URL kept with the capture file for local comparison; stripped before anything is sent */
  image: z.object({ width: z.number().int().positive(), height: z.number().int().positive(), data_url: z.string().startsWith("data:image/") }).strict().optional(),
}).strict();
export type Capture = z.infer<typeof Capture>;

const r3 = (n: number) => Math.round(n * 1000) / 1000;
const pct = (a: number, b: number) => (a ? Math.round(((b - a) / a) * 1000) / 10 : null);
export function stats(ms: number[]) { if (!ms.length) return null; const s = [...ms].sort((a, b) => a - b); const q = (p: number) => s[Math.min(s.length - 1, Math.floor(p * (s.length - 1) + 0.5))]; return { n: s.length, median: r3(q(0.5)), p95: r3(q(0.95)), max: r3(s[s.length - 1]) }; }

/** Angle in degrees between two unit quaternions. */
export function quatAngle(a: number[], b: number[]) { const d = Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]) / (Math.hypot(...a) * Math.hypot(...b) || 1); return (2 * Math.acos(Math.min(1, d)) * 180) / Math.PI; }

/** Compares two captures. Differences in camera, viewport, scene or engine are reported first, because they make the
 * picture and timing differences mean something else. */
export function compareCaptures(rawA: unknown, rawB: unknown) {
  const a = Capture.parse(rawA), b = Capture.parse(rawB); const warnings: string[] = [];
  if (a.engine.name !== b.engine.name || a.engine.version !== b.engine.version) warnings.push("Different engines or versions (" + a.engine.name + " " + a.engine.version + " vs " + b.engine.name + " " + b.engine.version + ").");
  const moved = Math.hypot(a.camera.position[0] - b.camera.position[0], a.camera.position[1] - b.camera.position[1], a.camera.position[2] - b.camera.position[2]); const turned = quatAngle(a.camera.quaternion, b.camera.quaternion);
  if (moved > 1e-3 || turned > 0.05 || a.camera.fov !== b.camera.fov || a.camera.zoom !== b.camera.zoom) warnings.push("The camera differs (moved " + r3(moved) + " units, turned " + r3(turned) + " degrees" + (a.camera.fov !== b.camera.fov ? ", field of view " + a.camera.fov + " vs " + b.camera.fov : "") + "): picture differences include framing.");
  if (a.viewport.width !== b.viewport.width || a.viewport.height !== b.viewport.height || a.viewport.pixel_ratio !== b.viewport.pixel_ratio) warnings.push("Different viewport (" + a.viewport.width + "x" + a.viewport.height + "@" + a.viewport.pixel_ratio + " vs " + b.viewport.width + "x" + b.viewport.height + "@" + b.viewport.pixel_ratio + "): timings and pictures are not like for like.");
  if ((a.scene.name ?? "") !== (b.scene.name ?? "")) warnings.push("Different scene names (" + (a.scene.name ?? "none") + " vs " + (b.scene.name ?? "none") + ").");
  const keys = [...new Set([...Object.keys(a.settings), ...Object.keys(b.settings)])].sort();
  const changed = keys.filter((k) => k in a.settings && k in b.settings && a.settings[k] !== b.settings[k]).map((k) => ({ key: k, a: a.settings[k], b: b.settings[k] }));
  const onlyA = keys.filter((k) => !(k in b.settings)), onlyB = keys.filter((k) => !(k in a.settings));
  const sceneDiff = (["objects", "meshes", "lights", "draw_calls", "triangles"] as const).filter((k) => a.scene[k] !== undefined && b.scene[k] !== undefined && a.scene[k] !== b.scene[k]).map((k) => ({ key: k, a: a.scene[k]!, b: b.scene[k]!, change_pct: pct(a.scene[k]!, b.scene[k]!) }));
  let timing: any = null;
  if (a.timing && b.timing) {
    const fa = stats(a.timing.frame_ms), fb = stats(b.timing.frame_ms), ca = stats(a.timing.cpu_ms ?? []), cb = stats(b.timing.cpu_ms ?? []);
    const notes: string[] = []; if (a.timing.method !== b.timing.method) notes.push("Timed differently (" + a.timing.method + " vs " + b.timing.method + "); compare with care.");
    if ((fa?.n ?? 0) < 30 || (fb?.n ?? 0) < 30) notes.push("Fewer than 30 frames in a capture: the 95th percentile is rough.");
    if (fa && fb && [fa.median, fb.median].every((m) => Math.abs(m - 1000 / 60) < 0.6 || Math.abs(m - 1000 / 120) < 0.4 || Math.abs(m - 1000 / 144) < 0.3)) notes.push("Both medians sit on a display refresh interval, so frame intervals are capped by vsync and a real cost difference can be hidden; compare cpu_ms or time without vsync.");
    timing = { frame: fa && fb ? { a: fa, b: fb, median_change_pct: pct(fa.median, fb.median), p95_change_pct: pct(fa.p95, fb.p95) } : null, cpu: ca && cb ? { a: ca, b: cb, median_change_pct: pct(ca.median, cb.median) } : null, notes };
  }
  let picture: any = null;
  if (a.image_measure && b.image_measure) { const fields = ["mean_luminance", "luminance_spread", "clipped_white", "crushed_black", "mean_saturation", "edge_density"] as const; picture = Object.fromEntries(fields.map((f) => [f, { a: a.image_measure![f], b: b.image_measure![f], change: r3(b.image_measure![f] - a.image_measure![f]) }])); }
  const summary: string[] = [];
  summary.push(changed.length ? changed.length + " setting" + (changed.length > 1 ? "s" : "") + " changed: " + changed.slice(0, 6).map((c) => c.key + " " + JSON.stringify(c.a) + " to " + JSON.stringify(c.b)).join(", ") + (changed.length > 6 ? ", ..." : "") + "." : "No shared setting changed.");
  if (warnings.length) summary.push("Not like for like: " + warnings.length + " difference" + (warnings.length > 1 ? "s" : "") + " in conditions.");
  if (timing?.frame) summary.push("Median frame " + timing.frame.a.median + " ms to " + timing.frame.b.median + " ms (" + (timing.frame.median_change_pct >= 0 ? "+" : "") + timing.frame.median_change_pct + "%).");
  if (timing?.cpu) summary.push("Median render call " + timing.cpu.a.median + " ms to " + timing.cpu.b.median + " ms.");
  if (picture) summary.push("Mean brightness " + picture.mean_luminance.a + " to " + picture.mean_luminance.b + ", pure white " + picture.clipped_white.a + " to " + picture.clipped_white.b + ".");
  return { format: CAPTURE_COMPARE_FORMAT, a: { label: a.label, engine: a.engine, captured_at: a.captured_at ?? null }, b: { label: b.label, engine: b.engine, captured_at: b.captured_at ?? null }, comparable: !warnings.length, warnings, settings: { changed, only_in_a: onlyA, only_in_b: onlyB }, scene: sceneDiff, timing, picture, summary };
}
export type CaptureComparison = ReturnType<typeof compareCaptures>;

export const comparisonText = (c: CaptureComparison) => ["Compared " + (c.a.label || "A") + " with " + (c.b.label || "B") + ".", ...c.summary, ...c.warnings.map((w) => "Warning: " + w), ...(c.timing?.notes ?? []).map((n: string) => "Note: " + n)].join("\n");

/** Per-pixel difference of two same-sized pictures: mean and largest change (0 to 1), share of pixels that changed by
 * more than threshold, and the box around them. */
export function diffImages(a: Rgba, b: Rgba, threshold = 8 / 255) {
  if (a.width !== b.width || a.height !== b.height) throw new Error("pictures must be the same size to compare pixel by pixel (" + a.width + "x" + a.height + " vs " + b.width + "x" + b.height + ")");
  const n = a.width * a.height; let sum = 0, max = 0, changed = 0, x0 = a.width, y0 = a.height, x1 = -1, y1 = -1; const heat = new Float32Array(n);
  for (let i = 0; i < n; i++) { const k = i * 4; const d = Math.max(Math.abs(a.data[k] - b.data[k]), Math.abs(a.data[k + 1] - b.data[k + 1]), Math.abs(a.data[k + 2] - b.data[k + 2])) / 255; heat[i] = d; sum += d; if (d > max) max = d;
    if (d > threshold) { changed++; const x = i % a.width, y = (i / a.width) | 0; if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; } }
  return { mean: r3(sum / n), max: r3(max), changed_share: r3(changed / n), threshold: r3(threshold), box: changed ? { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 } : null, heat };
}

/** A capture ready to send: the picture is replaced by its measurements. */
export function slimCapture(c: Capture, measure?: unknown) { const { image, ...rest } = c; return measure ? { ...rest, image_measure: measure } : rest; }
