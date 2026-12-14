import { define, backdrop, tag, pal, rrect, clamp } from "../../../packages/visuals/src/kit.ts";
// A strict share-code codec written for this card after tailfin's flight codes: prefix and version, key=value pairs joined by
// semicolons from a safe alphabet, at most 512 characters, no duplicate keys, a decimal pattern plus a range for every number,
// all-or-nothing groups, unknown keys ignored. The ten inputs below are run through the real parser and the verdict and the
// first rule that fired are drawn. The encoder writes fixed field order and rounding, so decode then encode is stable.
type Rule = [string, string, number, number]; // key, group, min, max
const NUM: Rule[] = [["lat", "place", -85, 85], ["lon", "place", -180, 180], ["alt", "camera", 100, 14000], ["hdg", "camera", 0, 360], ["shot", "camera", 1, 99], ["cloud", "weather", 0.05, 0.95], ["sunEl", "weather", -20, 90], ["sunAz", "weather", 0, 360]];
const WORDS: [string, string, string[]][] = [["aircraft", "camera", ["a350-1000", "sr22t"]], ["weather", "weather", ["golden-cumulus", "storm", "clear"]]];
const GROUP_COL: Record<string, string> = { place: "#6fd3ff", camera: "#ffd36b", weather: "#c8a8ff" };
const PAIR = /^([a-z][a-zA-Z0-9]*)=([a-zA-Z0-9._-]+(?:,[a-zA-Z0-9._-]+)*)$/, DEC = /^-?\d{1,9}(?:\.\d{1,8})?$/;
const VIEW = ["alt", "hdg", "aircraft", "shot", "weather", "cloud", "sunEl", "sunAz"];
function decode(code: string): { ok: true; f: Map<string, string> } | { ok: false; why: string } {
  if (!code.startsWith("tf:")) return { ok: false, why: "missing tf: prefix" }; if (code.length > 512) return { ok: false, why: "longer than 512" };
  const f = new Map<string, string>();
  for (const t of code.slice(3).split(";")) { const m = PAIR.exec(t); if (!m) return { ok: false, why: "token outside the alphabet" }; if (f.has(m[1])) return { ok: false, why: "duplicate key " + m[1] }; f.set(m[1], m[2]); }
  if (f.get("version") !== "1") return { ok: false, why: "unknown version" };
  const hasView = VIEW.some((k) => f.has(k));
  if (f.has("landmark")) { if (hasView || f.has("lat") || f.has("lon")) return { ok: false, why: "landmark mixed with coordinates" }; return ["petra", "lofoten-islands"].includes(f.get("landmark")!) ? { ok: true, f } : { ok: false, why: "unknown landmark" }; }
  for (const [k, , lo, hi] of NUM) { if (!hasView && k !== "lat" && k !== "lon") continue; const v = f.get(k); if (v === undefined) return { ok: false, why: hasView ? "incomplete view: no " + k : "no " + k }; if (!DEC.test(v)) return { ok: false, why: k + " is not a plain decimal" }; if (Number(v) < lo || Number(v) > hi) return { ok: false, why: k + " out of range, not clamped" }; }
  if (hasView) for (const [k, , opts] of WORDS) { const v = f.get(k); if (!v) return { ok: false, why: "incomplete view: no " + k }; if (!opts.includes(v)) return { ok: false, why: "unknown " + k }; }
  return { ok: true, f };
}
const ORDER = ["version", "lat", "lon", "alt", "hdg", "aircraft", "shot", "weather", "cloud", "sunEl", "sunAz"];
const encode = (f: Map<string, string>) => "tf:" + ORDER.filter((k) => f.has(k)).map((k) => k + "=" + f.get(k)).join(";");
const CODE = "tf:version=1;lat=68.10643;lon=13.24512;alt=6100;hdg=199.98;aircraft=a350-1000;shot=7;weather=golden-cumulus;cloud=0.73;sunEl=-2.5;sunAz=245";
const swap = (a: string, b: string) => CODE.replace(a, b);
const CASES: [string, string][] = [
  ["the code as encoded", CODE],
  ["reordered, plus an unknown key", "tf:" + CODE.slice(3).split(";").reverse().concat(["windKts=15"]).join(";")],
  ["version=2", swap("version=1", "version=2")],
  ["lat given twice", CODE + ";lat=1"],
  ["lat=91", swap("lat=68.10643", "lat=91")],
  ["view without a weather field", swap(";weather=golden-cumulus", "")],
  ["landmark plus coordinates", CODE + ";landmark=petra"],
  ["a space inside a value", swap("golden-cumulus", "golden cumulus")],
  ["alt with ten decimals", swap("alt=6100", "alt=6100.1234567891")],
  ["pasted past 512 characters", CODE + ";x=" + "a".repeat(520)],
];
interface S { rows: { label: string; ok: boolean; why: string }[]; stable: boolean; reorderStable: boolean }
export default define<S>({ domain: "engine", seed: 2, params: { maxLength: 512, cases: CASES.length }, illustrative: true, animated: false, seconds: 8, stillAt: 0.5,
  alt: "A share code split into coloured chips by group: place, camera and weather fields joined by semicolons. Below, a table of ten inputs run through the parser. The code as encoded and a reordered copy with an unknown key are accepted. Eight others are rejected with the rule that fired: wrong version, a duplicated key, a latitude out of range, a view missing a field, a landmark mixed with coordinates, a space in a value, a number with too many decimals and a code over 512 characters. Two tags confirm that decoding then encoding returns the original code.",
  setup() {
    const rows = CASES.map(([label, code]) => { const r = decode(code); return { label, ok: r.ok, why: r.ok ? "accepted" : r.why }; });
    const a = decode(CODE); const b = decode(CASES[1][1]);
    return { rows, stable: a.ok && encode(a.f) === CODE, reorderStable: b.ok && encode(b.f) === CODE };
  },
  draw(g, S) {
    backdrop(g, "engine", false); const { ctx } = g; const p = pal("engine");
    // chips
    const toks = CODE.slice(3).split(";"); let x = 16, y = 28; ctx.font = "600 9.5px ui-monospace, Menlo, monospace";
    const grp = (k: string) => NUM.find((n) => n[0] === k)?.[1] ?? WORDS.find((w) => w[0] === k)?.[1] ?? "place";
    for (const t of ["tf:", ...toks]) { const k = t.split("=")[0]; const col = t === "tf:" || k === "version" ? "#9cf0a8" : GROUP_COL[grp(k)]; const w = ctx.measureText(t).width + 12; if (x + w > 624) { x = 16; y += 22; } ctx.fillStyle = "rgba(6,9,14,0.7)"; rrect(ctx, x, y - 9, w, 18, 9); ctx.fill(); ctx.strokeStyle = col; ctx.globalAlpha = 0.8; ctx.lineWidth = 1; ctx.stroke(); ctx.globalAlpha = 1; ctx.fillStyle = col; ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.fillText(t, x + 6, y + 0.5); ctx.textBaseline = "alphabetic"; x += w + 4; }
    tag(g, "place", 16, 76, { size: 8.5, color: GROUP_COL.place, maxW: 60 }); tag(g, "camera", 64, 76, { size: 8.5, color: GROUP_COL.camera, maxW: 60 }); tag(g, "weather", 118, 76, { size: 8.5, color: GROUP_COL.weather, maxW: 70 }); tag(g, "version", 176, 76, { size: 8.5, color: "#9cf0a8", maxW: 70 });
    // table
    const RY = 100, RH = 20; S.rows.forEach((r, i) => { const yy = RY + i * RH; ctx.fillStyle = i % 2 ? "#ffffff08" : "#ffffff04"; ctx.fillRect(16, yy, 608, RH - 1); ctx.fillStyle = r.ok ? "#9cf0a8" : "#ff8b8b"; ctx.font = "700 12px ui-sans-serif, system-ui"; ctx.textAlign = "left"; ctx.fillText(r.ok ? "OK" : "NO", 24, yy + 14); ctx.fillStyle = "#e6edf3"; ctx.font = "600 11px ui-sans-serif, system-ui"; ctx.fillText(r.label, 56, yy + 14); ctx.fillStyle = r.ok ? "#9cf0a8" : "#ffb4a8"; ctx.font = "500 11px ui-sans-serif, system-ui"; ctx.fillText(r.why, 330, yy + 14); });
    tag(g, "decode, then encode, returns the original: " + (S.stable ? "yes" : "no"), 16, 328, { size: 10, maxW: 300, color: S.stable ? "#9cf0a8" : "#ff8b8b" }); tag(g, "reordered copy with an unknown key re-encodes to it: " + (S.reorderStable ? "yes" : "no"), 624, 328, { size: 10, align: "right", maxW: 310, color: S.reorderStable ? "#9cf0a8" : "#ff8b8b" });
  } });
