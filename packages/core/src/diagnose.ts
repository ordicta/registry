// Show my agent what went wrong. Measures a screenshot region and a strip of frames with plain arithmetic (no model),
// reads the description against the vocabulary, and assembles a diagnosis packet: what was measured, which reading it
// supports, the competing explanation, the next test that tells them apart and the smallest reversible change.
// Images are measured where they are opened (browser or CLI); only the numbers reach the API.
import { z } from "zod";
import { interpret, words, type Concept } from "./vocabulary.ts";

export const DIAGNOSE_FORMAT = "subsystem-registry.diagnosis.v1";
export interface Rgba { width: number; height: number; data: Uint8Array | Uint8ClampedArray; }
export interface Region { x: number; y: number; w: number; h: number; }

const r4 = (n: number) => Math.round(n * 10000) / 10000;
const luma = (d: ArrayLike<number>, i: number) => (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;

/** Clamps a region to the image; a missing region means the whole image. */
export function clampRegion(img: Rgba, r?: Partial<Region> | null): Region {
  const x = Math.max(0, Math.min(img.width - 1, Math.floor(r?.x ?? 0))), y = Math.max(0, Math.min(img.height - 1, Math.floor(r?.y ?? 0)));
  const w = Math.max(1, Math.min(img.width - x, Math.floor(r?.w ?? img.width))), h = Math.max(1, Math.min(img.height - y, Math.floor(r?.h ?? img.height)));
  return { x, y, w, h };
}

/** Plain image statistics for a region and the band of pixels around it. All values are 0 to 1 except counts. */
export function measureImage(img: Rgba, region?: Partial<Region> | null) {
  const R = clampRegion(img, region); const d = img.data; const W = img.width;
  let n = 0, sum = 0, sq = 0, white = 0, black = 0, sat = 0, edges = 0;
  for (let y = R.y; y < R.y + R.h; y++) for (let x = R.x; x < R.x + R.w; x++) {
    const i = (y * W + x) * 4; const L = luma(d, i); n++; sum += L; sq += L * L;
    if (d[i] >= 250 && d[i + 1] >= 250 && d[i + 2] >= 250) white++; if (L <= 0.02) black++;
    const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]); sat += mx ? (mx - mn) / mx : 0;
    if (x + 1 < R.x + R.w && y + 1 < R.y + R.h) { const gx = luma(d, i + 4) - L, gy = luma(d, i + W * 4) - L; if (Math.hypot(gx, gy) > 0.1) edges++; }
  }
  const mean = sum / n; const std = Math.sqrt(Math.max(0, sq / n - mean * mean));
  // the surround: a band as wide as a quarter of the region's shorter side, clipped to the image
  const band = Math.max(2, Math.round(Math.min(R.w, R.h) / 4)); let sn = 0, ss = 0;
  const x0 = Math.max(0, R.x - band), x1 = Math.min(img.width, R.x + R.w + band), y0 = Math.max(0, R.y - band), y1 = Math.min(img.height, R.y + R.h + band);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { if (x >= R.x && x < R.x + R.w && y >= R.y && y < R.y + R.h) continue; sn++; ss += luma(d, (y * W + x) * 4); }
  const whole = R.w === img.width && R.h === img.height;
  return { image: { width: img.width, height: img.height }, region: R, pixels: n, mean_luminance: r4(mean), luminance_spread: r4(std), clipped_white: r4(white / n), crushed_black: r4(black / n), mean_saturation: r4(sat / n), edge_density: r4(edges / n),
    surround_luminance: sn && !whole ? r4(ss / sn) : null, contrast_with_surround: sn && !whole ? r4(Math.abs(mean - ss / sn)) : null };
}
export type ImageMeasure = ReturnType<typeof measureImage>;

/** Frame-to-frame change on a 64-pixel-wide luminance thumbnail: repeated frames, jumps and brightness flicker. */
export function measureFrames(frames: Rgba[]) {
  if (frames.length < 2) throw new Error("a frame strip needs at least two frames");
  const thumb = (f: Rgba) => { const tw = Math.min(64, f.width), th = Math.max(1, Math.round((f.height * tw) / f.width)); const t = new Float32Array(tw * th); for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) { const sx = Math.floor(((x + 0.5) * f.width) / tw), sy = Math.floor(((y + 0.5) * f.height) / th); t[y * tw + x] = luma(f.data, (sy * f.width + sx) * 4); } return { t, tw, th }; };
  const ts = frames.map(thumb); const sizes = new Set(ts.map((x) => x.tw + "x" + x.th)); if (sizes.size > 1) throw new Error("all frames must be the same size");
  const diffs: number[] = []; const means = ts.map((x) => x.t.reduce((a, b) => a + b, 0) / x.t.length);
  for (let i = 1; i < ts.length; i++) { let s = 0; for (let k = 0; k < ts[i].t.length; k++) s += Math.abs(ts[i].t[k] - ts[i - 1].t[k]); diffs.push(r4(s / ts[i].t.length)); }
  const moving = diffs.filter((x) => x >= 0.002); const med = moving.length ? [...moving].sort((a, b) => a - b)[Math.floor(moving.length / 2)] : 0;
  let flips = 0; for (let i = 2; i < means.length; i++) { const a = means[i - 1] - means[i - 2], b = means[i] - means[i - 1]; if (Math.abs(a) > 0.01 && Math.abs(b) > 0.01 && Math.sign(a) !== Math.sign(b)) flips++; }
  return { frames: frames.length, size: [...sizes][0], change_per_step: diffs, repeated_frames: diffs.filter((x) => x < 0.002).length, jumps: med ? diffs.filter((x) => x > med * 2.5).length : 0, median_change: r4(med), brightness_flips: flips, mean_luminance: means.map(r4) };
}
export type FrameMeasure = ReturnType<typeof measureFrames>;

const n01 = z.number().min(0).max(1);
export const ImageMeasureSchema = z.object({ image: z.object({ width: z.number().int().positive(), height: z.number().int().positive() }), region: z.object({ x: z.number().int().min(0), y: z.number().int().min(0), w: z.number().int().positive(), h: z.number().int().positive() }), pixels: z.number().int().positive(), mean_luminance: n01, luminance_spread: n01, clipped_white: n01, crushed_black: n01, mean_saturation: n01, edge_density: n01, surround_luminance: n01.nullable(), contrast_with_surround: n01.nullable() }).strict();
export const FrameMeasureSchema = z.object({ frames: z.number().int().min(2).max(240), size: z.string().max(20), change_per_step: z.array(n01).max(239), repeated_frames: z.number().int().min(0), jumps: z.number().int().min(0), median_change: n01, brightness_flips: z.number().int().min(0), mean_luminance: z.array(n01).max(240) }).strict();
export const DiagnoseInput = z.object({
  description: z.string().trim().min(3).max(300),
  concept: z.string().max(80).optional(),
  expected: z.string().trim().max(300).optional(),
  image: ImageMeasureSchema.optional(),
  frames: FrameMeasureSchema.optional(),
}).strict();
export type DiagnoseInput = z.infer<typeof DiagnoseInput>;

export interface Observation { fact: string; bears_on: string[]; }
/** Facts read off the numbers, each naming the concepts it is relevant to. Thresholds are rules of thumb, stated in the text. */
export function observations(m: { image?: ImageMeasure | null; frames?: FrameMeasure | null }): Observation[] {
  const o: Observation[] = []; const pc = (x: number) => Math.round(x * 1000) / 10 + "%"; const i = m.image, f = m.frames;
  if (i) {
    if (i.clipped_white >= 0.05) o.push({ fact: pc(i.clipped_white) + " of the region is pure white (all channels 250 or more), so detail there is lost; above 5% is worth checking exposure and tone mapping.", bears_on: ["look.washed-out-colour", "look.surface-finish"] });
    if (i.crushed_black >= 0.2) o.push({ fact: pc(i.crushed_black) + " of the region is near black (luminance 2% or less); above 20% usually hides shape and detail.", bears_on: ["look.depth", "look.silhouette", "look.washed-out-colour"] });
    if (i.mean_saturation < 0.15) o.push({ fact: "Mean saturation in the region is " + pc(i.mean_saturation) + "; under 15% reads as close to grey.", bears_on: ["look.washed-out-colour"] });
    if (i.contrast_with_surround !== null && i.contrast_with_surround < 0.08) o.push({ fact: "The region's average brightness differs from its surroundings by only " + pc(i.contrast_with_surround) + " of the full range; under 8% makes a shape hard to pick out without colour.", bears_on: ["look.silhouette", "look.depth"] });
    if (i.luminance_spread < 0.05) o.push({ fact: "Brightness inside the region barely varies (spread " + pc(i.luminance_spread) + "), so it reads as flat.", bears_on: ["look.depth", "look.surface-finish", "look.distant-detail"] });
    if (i.edge_density >= 0.25) o.push({ fact: pc(i.edge_density) + " of the region's pixels sit on a sharp brightness step; a high share on thin or distant detail often shows as shimmer or jagged edges.", bears_on: ["look.jagged-edges", "look.distant-detail"] });
  }
  if (f) {
    if (f.repeated_frames > 0) o.push({ fact: f.repeated_frames + " of " + (f.frames - 1) + " frame steps show no change, so the same image was shown twice; when the camera or scene is moving this is a hitch.", bears_on: ["motion.stutter", "behaviour.network-lag"] });
    if (f.jumps > 0) o.push({ fact: f.jumps + " frame step" + (f.jumps > 1 ? "s change" : " changes") + " more than 2.5 times the typical step, which looks like a skip forward after a hitch.", bears_on: ["motion.stutter", "behaviour.network-lag", "motion.camera-lag"] });
    if (f.brightness_flips >= 2) o.push({ fact: "Overall brightness reverses direction " + f.brightness_flips + " times across the strip; repeated reversals are flicker rather than motion.", bears_on: ["look.jagged-edges", "look.washed-out-colour"] });
  }
  return o;
}

/** Builds the packet. The description picks readings through the vocabulary; a named concept overrides it. */
export function diagnose(input: DiagnoseInput, concepts: Concept[]) {
  const named = input.concept ? concepts.find((c) => c.id === input.concept) : null;
  if (input.concept && !named) throw new Error("unknown concept " + input.concept);
  const reading = interpret(input.description, concepts);
  const raw = input.description.toLowerCase().match(/[a-z0-9]+/g) ?? []; const original = (stemmed: string) => raw.find((w) => words(w)[0] === stemmed) ?? stemmed;
  const obs = observations({ image: input.image as ImageMeasure | undefined, frames: input.frames as FrameMeasure | undefined });
  const chosen: { concept: Concept; why: string }[] = named ? [{ concept: named, why: "Chosen by the person reporting the problem." }] : reading.matches.map((m) => ({ concept: m.concept, why: "The description matched " + m.matched.map((w) => '"' + original(w) + '"').join(", ") + "." }));
  const readings = chosen.map(({ concept: c, why }) => {
    const support = obs.filter((x) => x.bears_on.includes(c.id)).map((x) => x.fact);
    const ctl = c.controls[0];
    return { concept: { id: c.id, label: c.label, kind: c.kind, meaning: c.meaning }, why, measured_support: support, failure_signs: c.failure_signs, competing_explanation: c.competing, next_test: c.check,
      smallest_change: ctl ? { control: ctl.name, unit: ctl.unit, range: ctl.range ?? null, effect: ctl.effect, how: "Change only " + ctl.name + " by one small step, keep camera, lights and seed the same, capture the same view again and compare. Undo it if the problem does not move." } : null,
      constraints: c.constraints, cards: c.cards };
  });
  const unplaced = obs.filter((x) => !readings.some((r) => x.bears_on.includes(r.concept.id))).map((x) => x.fact);
  return { format: DIAGNOSE_FORMAT, problem: input.description, expected: input.expected ?? null, abstained: !readings.length, reason: readings.length ? null : reading.reason ?? "No vocabulary concept matched the description.", ambiguous: !named && reading.ambiguous,
    measurements: { image: input.image ?? null, frames: input.frames ?? null }, readings, other_observations: unplaced,
    rules: ["Run the next test before changing anything: it tells the reading apart from its competing explanation.", "Make one reversible change at a time and capture the same view after each.", "Numbers describe the pixels given; they cannot say why the engine produced them."] };
}
export type Diagnosis = ReturnType<typeof diagnose>;

/** The packet as plain text to paste into an agent. */
export function diagnosisText(d: Diagnosis) {
  const L: string[] = ["What went wrong: " + d.problem]; if (d.expected) L.push("What I expected: " + d.expected);
  const i = d.measurements.image; if (i) L.push("Measured region " + i.region.w + "x" + i.region.h + " at " + i.region.x + "," + i.region.y + " of a " + i.image.width + "x" + i.image.height + " screenshot: mean brightness " + i.mean_luminance + ", spread " + i.luminance_spread + ", pure white " + i.clipped_white + ", near black " + i.crushed_black + ", saturation " + i.mean_saturation + ", sharp-step share " + i.edge_density + (i.contrast_with_surround !== null ? ", difference from surroundings " + i.contrast_with_surround : "") + ".");
  const f = d.measurements.frames; if (f) L.push("Frame strip of " + f.frames + " frames: repeated " + f.repeated_frames + ", jumps " + f.jumps + ", brightness reversals " + f.brightness_flips + ".");
  if (d.abstained) L.push("No reading: " + d.reason);
  for (const r of d.readings) {
    L.push("", "Reading: " + r.concept.label + " (" + r.concept.id + "). " + r.why);
    for (const s of r.measured_support) L.push("- Measured: " + s);
    L.push("- Could instead be: " + r.competing_explanation, "- Next test: " + r.next_test);
    if (r.smallest_change) L.push("- Smallest reversible change: " + r.smallest_change.control + (r.smallest_change.range ? " (" + r.smallest_change.range + ")" : "") + ". " + r.smallest_change.effect);
    if (r.cards.length) L.push("- Background: " + r.cards.join(", "));
  }
  for (const s of d.other_observations) L.push("Also measured: " + s);
  L.push("", ...d.rules.map((x) => "Rule: " + x));
  return L.join("\n");
}

/** Decodes an 8-bit, non-interlaced PNG to RGBA. inflate is the zlib inflate of the caller's platform. */
export function decodePng(bytes: Uint8Array, inflate: (b: Uint8Array) => Uint8Array): Rgba {
  const sig = [137, 80, 78, 71, 13, 10, 26, 10]; if (bytes.length < 33 || sig.some((v, k) => bytes[k] !== v)) throw new Error("not a PNG file");
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength); let p = 8, w = 0, h = 0, depth = 0, ct = 0, il = 0; const idat: Uint8Array[] = []; let pal: Uint8Array | null = null, trns: Uint8Array | null = null;
  while (p + 8 <= bytes.length) { const len = dv.getUint32(p); const type = String.fromCharCode(...bytes.subarray(p + 4, p + 8)); const body = bytes.subarray(p + 8, p + 8 + len);
    if (type === "IHDR") { w = dv.getUint32(p + 8); h = dv.getUint32(p + 12); depth = body[8]; ct = body[9]; il = body[12]; } else if (type === "PLTE") pal = body; else if (type === "tRNS") trns = body; else if (type === "IDAT") idat.push(body); else if (type === "IEND") break; p += 12 + len; }
  if (depth !== 8 || il !== 0) throw new Error("only 8-bit, non-interlaced PNGs are supported; re-save the screenshot as a standard PNG");
  const ch = ({ 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 } as Record<number, number>)[ct]; if (!ch) throw new Error("unsupported PNG colour type " + ct);
  if (w * h > 16_000_000) throw new Error("image too large");
  const all = new Uint8Array(idat.reduce((a, b) => a + b.length, 0)); let o = 0; for (const b of idat) { all.set(b, o); o += b.length; }
  const raw = inflate(all); const stride = w * ch; const cur = new Uint8Array(stride), prev = new Uint8Array(stride); const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) { const f = raw[y * (stride + 1)]; const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) { const a = x >= ch ? cur[x - ch] : 0, b = prev[x], c = x >= ch ? prev[x - ch] : 0; let v = line[x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1; else if (f === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; } cur[x] = v & 255; }
    for (let x = 0; x < w; x++) { const k = (y * w + x) * 4, s = x * ch;
      if (ct === 6) { out[k] = cur[s]; out[k + 1] = cur[s + 1]; out[k + 2] = cur[s + 2]; out[k + 3] = cur[s + 3]; } else if (ct === 2) { out[k] = cur[s]; out[k + 1] = cur[s + 1]; out[k + 2] = cur[s + 2]; out[k + 3] = 255; }
      else if (ct === 0 || ct === 4) { out[k] = out[k + 1] = out[k + 2] = cur[s]; out[k + 3] = ct === 4 ? cur[s + 1] : 255; } else { const i = cur[s]; if (!pal || i * 3 + 2 >= pal.length) throw new Error("bad PNG palette"); out[k] = pal[i * 3]; out[k + 1] = pal[i * 3 + 1]; out[k + 2] = pal[i * 3 + 2]; out[k + 3] = trns && i < trns.length ? trns[i] : 255; } }
    prev.set(cur); }
  return { width: w, height: h, data: out };
}
