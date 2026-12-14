import { svg, rect, line, circle, text, title, path } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
const steps = (head: string, rows: string[]) => { let o = rect(398, 70, 218, 270, "fl", 10) + text(410, 92, head, "ink"); rows.forEach((t, i) => { o += text(410, 116 + i * 19, t, "mut s"); }); return o; };
const poly2 = (x: number, y: number, label: string) => path("M" + (x - 12) + " " + (y + 12) + " L" + x + " " + (y - 12) + " L" + (x + 12) + " " + (y + 12) + "Z", "sk", 1.5) + text(x, y + 30, label, "mut s", "middle");

D["engine.floating-origin-rebasing"] = { alt: "Left, two top-down views. Before: a dashed circle of thirty kilometres around the local origin, with the aircraft just outside it. After: the origin has moved to the aircraft, the old origin sits behind it, and the circle is drawn around the aircraft. Below, four boxes receive the same shift: the player, the terrain windows, the camera, and weather with its saved history. A note says other actors are converted through latitude and longitude because the metre scale changes. Right, the tailfin steps for checking, shifting and cancelling stale work.", svg: () => {
  let o = title("Floating origin rebasing", "Move the origin to the player past a set distance, then shift every system by the same amount");
  o += rect(24, 70, 360, 270, "fl", 10);
  o += text(40, 92, "BEFORE", "mut s") + text(228, 92, "AFTER", "mut s");
  o += '<circle cx="112" cy="162" r="58" class="a1" stroke-width="1.5" stroke-dasharray="5 4"/>' + line(104, 162, 120, 162, "sk", 1.5) + line(112, 154, 112, 170, "sk", 1.5) + text(112, 238, "origin, limit 30 km", "mut s", "middle");
  o += circle(168, 122, 5, "fa2") + text(176, 118, "aircraft", "ink s") + line(120, 158, 162, 125, "a2", 1.5, "ah2");
  o += line(190, 162, 222, 162, "sk", 2, "ah") + text(206, 152, "shift", "mut s", "middle");
  o += '<circle cx="300" cy="162" r="58" class="a1" stroke-width="1.5" stroke-dasharray="5 4"/>' + circle(300, 162, 5, "fa2") + text(300, 238, "origin is now here", "mut s", "middle");
  o += line(290, 190, 262, 206, "a3", 1, "", "3 3") + line(256, 202, 268, 210, "sk", 1.2) + line(256, 210, 268, 202, "sk", 1.2) + text(252, 214, "old origin", "mut s", "end");
  [["player", "subtract"], ["terrain", "windows"], ["camera", "subtract"], ["weather", "+ history"]].forEach(([a, b], i) => { const x = 36 + i * 86; o += rect(x, 258, 76, 40, i % 2 ? "sl" : "sl3", 8) + rect(x, 258, 76, 40, "ln", 8, ' stroke-width="1"') + text(x + 38, 275, a, "ink s", "middle") + text(x + 38, 289, b, "mut s", "middle"); o += line(x + 38, 246, x + 38, 256, "sk", 1.2, "ah"); });
  o += text(40, 322, "other actors go through latitude and longitude", "mut s");
  o += steps("felixpy/tailfin", ["1 each frame: is the player more", "   than 30 000 m from the origin?", "2 no: do nothing", "3 yes: new transform at the", "   player's latitude and longitude", "4 shift the terrain windows;", "   cancel any half-built window", "5 translate the player, camera", "6 convert other actors by lat/lon", "7 shift wind, lightning, cloud", "   history; wrap rain by period", "8 all before the sim step"]);
  return svg("Floating origin rebasing", "Before and after views of an origin move, and the systems that take the same shift.", o, 352);
} };

D["atmosphere.temporal-cloud-reprojection"] = { alt: "Left, a side view of two camera positions, last frame and this frame, both looking at the same patch of cloud. A ray from each camera meets the cloud at the hit distance, which is how the world point is rebuilt and projected back into last frame's image. Below, three boxes: gather a three by three neighbourhood and its colour statistics, clip the history sample into the mean plus or minus a multiple of the spread, and blend with a weight near 0.86 to 0.93 that drops during camera motion. Right, the tailfin steps from jittered march to history reset.", svg: () => {
  let o = title("Cloud history from the ray's hit distance", "Clouds have no depth, so the distance the ray travelled places the cloud for reprojection");
  o += rect(24, 70, 360, 270, "fl", 10);
  o += '<path d="M120 118 Q150 92 182 110 Q210 94 236 116 Q262 126 244 144 Q200 156 150 150 Q108 146 120 118Z" class="sl"/>' + path("M120 118 Q150 92 182 110 Q210 94 236 116 Q262 126 244 144 Q200 156 150 150 Q108 146 120 118Z", "a1", 1.5) + text(180, 130, "cloud", "ink s", "middle");
  o += poly2(80, 226, "last frame") + poly2(268, 226, "this frame");
  o += line(80, 212, 160, 150, "a3", 1.5, "", "4 3") + line(268, 212, 190, 150, "a2", 1.5, "ah2") + circle(176, 148, 4, "fa2") + text(238, 174, "hit point", "ink s");
  o += text(36, 262, "", "mut s");
  [["gather 3x3", "mean, spread"], ["clip history", "to the box"], ["blend", "0.72 to 0.93"]].forEach(([a, b], i) => { const x = 36 + i * 116; o += rect(x, 270, 106, 44, i % 2 ? "sl" : "sl3", 8) + rect(x, 270, 106, 44, "ln", 8, ' stroke-width="1"') + text(x + 53, 289, a, "ink s", "middle") + text(x + 53, 304, b, "mut s", "middle"); if (i < 2) o += line(x + 107, 292, x + 115, 292, "sk", 1.2, "ah"); });
  o += text(40, 331, "history is dropped after a 120 m jump or a 0.45 rad turn", "mut s");
  o += steps("felixpy/tailfin", ["1 march at 0.74 scale, with a new", "   sub-pixel offset each frame", "2 gather 3x3 by depth similarity;", "   keep stats and hit distance", "3 world point = camera + ray x", "   hit distance + wind drift", "4 project with last frame matrix", "5 clip history: mean +/- k x spread", "6 blend; less on motion, none <23 m", "7 reset history on a cut"]);
  return svg("Cloud history from the ray's hit distance", "Two camera positions, the cloud hit point rebuilt from ray distance, and the gather, clip and blend stages.", o, 352);
} };

D["engine.shareable-state-codes"] = { alt: "Left, a share code drawn as chips: prefix, version, place, camera, weather and view. Below it, five gates the decoder applies in order: prefix and length of at most 512, key=value token shape with no repeated key, version, plain decimal and range for every number, and all-or-nothing groups. Each gate has an arrow to the side for reject, and the last gate leads to a complete state. A note says out-of-range values are rejected, never clamped. Right, the tailfin steps for encoding a whitelist and decoding strictly.", svg: () => {
  let o = title("Strict share codes", "A whitelist encoder and a validating decoder: a code is either a complete state or nothing");
  o += rect(24, 70, 360, 270, "fl", 10);
  const chips: [string, string, number][] = [["tf:", "sl", 32], ["version=1", "sl", 62], ["place", "sl3", 46], ["camera", "sl2", 52], ["weather", "sl", 56], ["subject", "sl3", 54]]; let cx = 36;
  chips.forEach(([t, c, w]) => { o += rect(cx, 82, w, 22, c, 11) + rect(cx, 82, w, 22, "ln", 11, ' stroke-width="1"') + text(cx + w / 2, 97, t, "ink s", "middle"); cx += w + 6; });
  const gates = ["prefix, at most 512 characters", "key=value tokens, no repeated key", "version equals 1", "decimal pattern and range, per number", "groups are all or nothing"];
  gates.forEach((t, i) => { const y = 120 + i * 40; o += rect(36, y, 236, 28, i % 2 ? "sl" : "sl3", 8) + rect(36, y, 236, 28, "ln", 8, ' stroke-width="1"') + text(46, y + 18, t, "ink s");
    o += line(272, y + 14, 318, y + 14, "a2", 1.5, "ah2") + text(326, y + 18, "reject", "mut s"); if (i < gates.length - 1) o += line(154, y + 28, 154, y + 40, "sk", 1.3, "ah"); });
  o += line(154, 316, 154, 326, "a1", 1.5, "ah1") + text(166, 334, "complete state", "ink s") + text(270, 334, "never clamped", "mut s");
  o += steps("felixpy/tailfin", ["1 list the public fields only", "2 fixed order, fixed rounding", "3 version first, then fields", "4 values from a safe alphabet", "5 decode: prefix, length,", "   tokens, duplicates, version", "6 numbers: pattern and range,", "   reject rather than clamp", "7 all-or-nothing field groups", "8 ignore unknown keys", "9 link: absent differs from", "   invalid; pasted text is data"]);
  return svg("Strict share codes", "A share code as chips, the five decoder gates in order with reject exits, and the encoding steps.", o, 352);
} };

D["terrain.map-tile-streaming"] = { alt: "A six-stage pipeline from top to bottom: solve the tile zoom from window span and latitude; build a want list that skips cached and known-missing tiles and de-duplicates; sort by view-weighted distance and cut to forty-four; a scheduler with twenty-four requests in flight, timeouts and abort; decode into a bounded cache; mark only overlapping windows dirty. Side notes give the rule at each stage, including that a stale epoch result is dropped. On the right are the nine implementation steps.", svg: () => {
  let o = title("Tile streaming", "Zoom from latitude, nearest-first queue, cancel on jump, bounded caches");
  o += rect(24, 70, 360, 270, "fl", 10);
  const rows: [string, string][] = [["zoom from span and latitude", "ceiling per layer"], ["want list: skip cached and missing", "one key per tile"], ["sort by view-weighted distance", "first 44 only"], ["scheduler: 24 requests in flight", "timeout and abort"], ["decode into bounded LRU caches", "bounded misses"], ["mark overlapping windows dirty", "stale epoch: dropped"]];
  rows.forEach(([t, n], i) => { const y = 82 + i * 42; o += rect(36, y, 196, 30, i % 2 ? "sl" : "sl3", 8) + rect(36, y, 196, 30, "ln", 8, ' stroke-width="1"') + text(46, y + 19, t, "ink s");
    o += line(232, y + 15, 256, y + 15, "a2", 1.5, "ah2") + text(262, y + 19, n, "mut s"); if (i < rows.length - 1) o += line(134, y + 30, 134, y + 42, "sk", 1.3, "ah"); });
  o += steps("felixpy/tailfin", ["1 one tile scheme: zoom, x, y", "2 zoom from span and latitude", "3 want list, de-duplicated", "4 weighted sort, batch cap", "5 request cap, queue, timeouts", "6 epoch on every request", "7 decode off the hot path,", "   bounded LRU, bounded misses", "8 dirty only overlapping windows", "9 fallbacks: other host, coarse,", "   synthetic, never cached as real"]);
  return svg("Tile streaming", "Six pipeline stages for streaming map tiles, with the rule beside each, and the implementation steps.", o, 352);
} };

D["terrain.nested-window-cascades"] = { alt: "Left, three nested squares seen from above: a large far window, a medium mid window and a small detail window, each pushed a little ahead of the aircraft in its flight direction. Labels give each window's size and metres per cell. An aircraft dot with an arrow shows the forward bias to the detail window centre. Below the squares, a strip shows the four staged phases of a rebuild: sample, shelf sweeps, pack and swap, with a note that a stale generation stops the task. Right, the tailfin steps.", svg: () => {
  let o = title("Nested terrain windows", "Three fixed-size data windows that jump, snap and rebuild in slices");
  o += rect(24, 70, 360, 270, "fl", 10);
  o += rect(40, 82, 190, 190, "sl", 6) + rect(40, 82, 190, 190, "ln", 6, ' stroke-width="1"');
  o += rect(86, 112, 110, 110, "sl3", 6) + rect(86, 112, 110, 110, "ln", 6, ' stroke-width="1"');
  o += rect(128, 148, 48, 48, "sl2", 4) + rect(128, 148, 48, 48, "ln", 4, ' stroke-width="1.5"');
  o += circle(118, 192, 5, "fa2") + line(122, 188, 150, 164, "a2", 1.5, "ah2") + text(112, 208, "aircraft", "ink s", "middle");
  o += text(240, 100, "far 220 km", "ink s") + text(240, 116, "215 m cells", "mut s") + text(240, 150, "mid 64 km", "ink s") + text(240, 166, "62 m cells", "mut s") + text(240, 200, "detail 28 km", "ink s") + text(240, 216, "18 m cells", "mut s");
  o += line(230, 98, 220, 98, "sk", 1, "ah") + line(236, 148, 200, 148, "sk", 1, "ah") + line(236, 198, 180, 190, "sk", 1, "ah");
  const ph = ["sample", "sweep", "sweep", "pack", "swap"]; ph.forEach((t, i) => { const x = 36 + i * 68; o += rect(x, 290, 62, 26, i % 2 ? "sl" : "sl3", 6) + rect(x, 290, 62, 26, "ln", 6, ' stroke-width="1"') + text(x + 31, 307, t, "ink s", "middle"); });
  o += text(36, 284, "one rebuild, a few milliseconds per call", "mut s") + text(36, 332, "generation or epoch changed: stop", "mut s");
  o += steps("felixpy/tailfin", ["1 fixed window size per layer", "2 focus = viewer + forward bias", "3 recentre only past a threshold", "4 snap the centre to a step", "5 bump generation, cancel staging", "6 stage rows in 5 ms slices", "7 swap data and bounds together", "8 hide a window that is too far", "9 sample detail, then mid, far,", "   then the raw tile cache", "10 shift all centres on rebase"]);
  return svg("Nested terrain windows", "Three nested windows ahead of an aircraft, the staged rebuild phases and the steps.", o, 352);
} };

D["terrain.coastal-shelf-distance-sweep"] = { alt: "Left, two small grids of cells. In the first, a forward sweep arrow runs from top-left to bottom-right and each water cell takes the smallest of its already-visited neighbours plus one cell, or plus 1.41 cells on the diagonal. In the second, a backward sweep arrow runs the other way. Below them, a side view: land on the left, then a sea floor that falls away from the shore as a straight ramp and levels off at minus 46 metres, labelled with the depth formula. Right, the tailfin steps.", svg: () => {
  let o = title("Coastal shelf from shore distance", "Two chamfer passes over a grid give a plausible sea floor where the data says zero");
  o += rect(24, 70, 360, 270, "fl", 10);
  const grid = (x0: number, y0: number, label: string, fwd: boolean) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const land = c === 0 || (c === 1 && r === 3); o += rect(x0 + c * 28, y0 + r * 28, 26, 26, land ? "sl3" : "sl", 3) + (land ? text(x0 + c * 28 + 13, y0 + r * 28 + 18, "0", "mut s", "middle") : ""); }
    o += fwd ? line(x0 + 30, y0 + 20, x0 + 100, y0 + 92, "a2", 2, "ah2") : line(x0 + 100, y0 + 92, x0 + 30, y0 + 20, "a2", 2, "ah2"); o += text(x0 + 56, y0 + 128, label, "ink s", "middle"); };
  grid(44, 84, "pass 1, forward", true); grid(222, 84, "pass 2, backward", false);
  o += text(204, 232, "each water cell: nearest neighbour + 1 cell, or + 1.41 on a diagonal", "mut s", "middle");
  o += text(36, 254, "side view, depth from shore distance d", "ink s");
  o += path("M36 276 L100 276 L270 308 L372 308", "a1", 2.5);
  o += text(60, 270, "land", "mut s", "middle") + text(224, 280, "depth = (d - cell/2) x 0.046", "mut s", "middle") + text(372, 324, "-46 m floor", "mut s", "end") + text(104, 292, "shore", "mut s");
  o += steps("felixpy/tailfin", ["1 mark water: height of 0 or less", "2 land cells start at distance 0", "3 forward pass, cap at 1200 m", "4 backward pass, same weights", "5 depth = (d - half a cell) x 0.046", "6 at least 0.25 m deep", "7 water stored as 0 ends at -46 m", "   deeper source values: ramp only", "8 run in row slices, in the", "   same staged task as the height", "   samples, only if there is water"]);
  return svg("Coastal shelf from shore distance", "Two sweep grids, a side view of the depth ramp and the implementation steps.", o, 352);
} };

D["physics.banked-turn-flight-control"] = { alt: "Six stages from top to bottom: a roll command becomes a target bank, either the limit or the captured hold bank; the bank error times a gain gives a roll rate limited by a ramped maximum; a lag and an acceleration limit give the actual roll rate; the rate is integrated into bank at 120 hertz; the turn rate is gravity times tangent of bank over speed; the track is advanced. Side notes give each rule. Right, the steps.", svg: () => {
  let o = title("Banked turns that feel like a plane", "Roll rate and acceleration limits, a held bank, and a turn rate from physics");
  o += rect(24, 70, 360, 270, "fl", 10);
  const rows: [string, string][] = [["roll key or release", "hold = bank + p|p|/2a"], ["bank error x gain", "ramped rate limit"], ["lag and acceleration limit", "actual roll rate"], ["integrate bank at 120 Hz", "substeps, any fps"], ["turn = g tan(bank) / max(45, v)", "slow turns tighter"], ["advance track, return mean", "mean for the frame"]];
  rows.forEach(([t, n], i) => { const y = 82 + i * 42; o += rect(36, y, 190, 30, i % 2 ? "sl" : "sl3", 8) + rect(36, y, 190, 30, "ln", 8, ' stroke-width="1"') + text(46, y + 19, t, "ink s");
    o += line(226, y + 15, 244, y + 15, "a2", 1.5, "ah2") + text(250, y + 19, n, "mut s"); if (i < rows.length - 1) o += line(131, y + 30, 131, y + 42, "sk", 1.3, "ah"); });
  o += steps("felixpy/tailfin", ["1 command sets a target bank", "2 limit bank, rate, acceleration", "3 rate limit ramps with hold time", "4 release: capture the bank where", "   the roll will have stopped", "5 reverse input acts at once", "6 substeps of at most 1/120 s", "7 turn rate from true speed", "8 floor speed in the formula", "9 test across frame rates"]);
  return svg("Banked-turn flight control", "Six control stages with the rule beside each, and the implementation steps.", o, 352);
} };
