import { define, backdrop, tag, pal, dot, glowLine, rrect, pixels, noise2, fbm, clamp, mix, rng, ease, smooth, camera, project, camRay, hitSphere, v3 } from "../../../packages/visuals/src/kit.ts";
import type { V3 } from "../../../packages/visuals/src/kit.ts";
// Duplicate frame suppression, run for real on a 120-frame stream with static and moving stretches. Each check compares
// the frame with the previous one block by block (any differing block flags the frame). A duplicate skips the effect chain
// and resets the counters. While content keeps changing the source stops checking for a number of frames that grows by
// one after every check that still sees change, up to a cap.
const N = 120, INIT_CHECKS = 3, INIT_SKIP = 1, MAX_SKIP = 6;
const changes = (f: number) => f === 0 || (f >= 20 && f < 64) || (f >= 92 && f < 120 && f % 2 === 0);
type Row = { changed: boolean; compared: boolean; ran: boolean };
function run() { const rows: Row[] = []; let mode = "check", left = INIT_CHECKS, skip = INIT_SKIP; for (let f = 0; f < N; f++) { const ch = changes(f); if (mode === "check") { if (!ch && f > 0) { rows.push({ changed: ch, compared: true, ran: false }); left = INIT_CHECKS; skip = INIT_SKIP; } else { rows.push({ changed: ch, compared: f > 0, ran: true }); left--; if (left <= 0) { mode = "skip"; left = skip; skip = Math.min(MAX_SKIP, skip + 1); } } } else { rows.push({ changed: ch, compared: false, ran: true }); left--; if (left <= 0) { mode = "check"; left = 1; } } } return rows; }
export default define<{ rows: Row[] }>({ domain: "tooling", seed: 5, params: { frames: N, initialChecks: INIT_CHECKS, maxSkip: MAX_SKIP }, illustrative: false, animated: true, seconds: 12, stillAt: 0.99,
  alt: "Three rows of small cells across 120 frames. The top row marks frames whose content changed. The middle row marks frames that were compared with the previous one, dense during static stretches and thinning out during long runs of change. The bottom row marks frames where the expensive effects ran; it has gaps exactly where an unchanged frame was caught. A counter shows comparisons made and effect runs saved, and a pair of small block grids lights up the block that differs.",
  setup() { return { rows: run() }; },
  draw(g, S) { backdrop(g, "tooling", false); const { ctx } = g; const p = pal("tooling"); const upto = Math.floor(g.t * N); const cw = 4.6, x0 = 40;
    const lab = ["content changed", "compared", "effects ran"]; const col = ["#ffd36b", "#7fd1ff", p.glow];
    lab.forEach((l, r) => { tag(g, l, x0, 66 + r * 52, { size: 9, color: col[r], maxW: 140 }); for (let f = 0; f < N; f++) { const R = S.rows[f]; const on = r === 0 ? R.changed : r === 1 ? R.compared : R.ran; ctx.fillStyle = f > upto ? "#ffffff08" : on ? col[r] : "#ffffff18"; ctx.fillRect(x0 + f * cw, 82 + r * 52, cw - 1, 18); } });
    ctx.fillStyle = "#ffffff"; ctx.fillRect(x0 + upto * cw + 1, 76, 1.5, 132);
    let cmp = 0, saved = 0; for (let f = 0; f <= Math.min(upto, N - 1); f++) { if (S.rows[f].compared) cmp++; if (!S.rows[f].ran) saved++; }
    const R = S.rows[Math.min(upto, N - 1)]; const bx = 60, by = 236; const diff = (upto * 7) % 16;
    for (let k = 0; k < 2; k++) for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const idx = j * 4 + i; const hot = k === 1 && R.changed && idx === diff; ctx.fillStyle = hot ? "#ff6b6b" : "rgba(127,209,255," + (0.15 + 0.08 * ((idx * 5) % 4)) + ")"; ctx.fillRect(bx + k * 110 + i * 20, by + j * 20, 18, 18); }
    tag(g, "previous", bx + 40, by + 92, { align: "center", size: 9 }); tag(g, "current", bx + 150, by + 92, { align: "center", size: 9 });
    tag(g, R.compared ? (R.changed ? "differs: run effects" : "identical: skip effects") : "not compared this frame", 300, by + 30, { size: 10, maxW: 220 });
    tag(g, "comparisons " + cmp + ", effect runs saved " + saved, 300, by + 60, { size: 10, maxW: 300 });
    tag(g, "frame " + Math.min(upto, N - 1) + " of " + N, 18, 22, { maxW: 200 }); tag(g, "checks back off while content keeps changing", 622, 22, { align: "right", size: 10, maxW: 300 }); } });
