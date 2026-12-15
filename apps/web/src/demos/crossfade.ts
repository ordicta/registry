import { run, C, text, btn, type Demo } from "./kit.ts";
// Crossfade the way three.js does it (AnimationAction.js and PropertyMixer.js, MIT): two-key linear fade interpolants, effective
// weight = weight x fade, and per property a running weighted average (copy the first value, then mix with weight / total); if
// the total is under 1 the rest pose fills the rest. A two-bone leg switches between a walk and a run clip; warp is optional.
type Pose = [number, number];
const walk = (t: number): Pose => [0.45 * Math.sin(t * Math.PI * 2), 0.35 + 0.35 * Math.max(0, Math.sin(t * Math.PI * 2 + 1.2))];
const runc = (t: number): Pose => [0.8 * Math.sin(t * Math.PI * 2), 0.5 + 0.9 * Math.max(0, Math.sin(t * Math.PI * 2 + 1.4))];
const REST: Pose = [0, 0.1];
export function mix(vals: [Pose, number][]): Pose { let acc: Pose = [0, 0], tot = 0; for (const [v, w] of vals) { if (w <= 0) continue; if (tot === 0) { acc = [v[0], v[1]]; tot = w; } else { tot += w; const m = w / tot; acc = [acc[0] + (v[0] - acc[0]) * m, acc[1] + (v[1] - acc[1]) * m]; } }
  if (tot < 1) { const m = 1 - tot; acc = tot === 0 ? [REST[0], REST[1]] : [acc[0] + (REST[0] - acc[0]) * m, acc[1] + (REST[1] - acc[1]) * m]; } return acc; }
export default (el: HTMLElement, animated: boolean) => {
  let warp = true, dur = 0.8; const LW = 1.0, LR = 0.6, N = 360, FPS = 30;
  const d: Demo = { frames: N, fps: FPS, aspect: 0.6, caption: "A leg driven by two clips: a 1 second walk and a 0.6 second run. Every 6 seconds the leg crossfades between them over 0.8 seconds: one weight ramps down while the other ramps up, and each joint angle is the weight-normalised average. With warp on, clip speeds are ramped by the ratio of their lengths during the fade so the cycles stay in step; with it off, the two cycles fight and the foot stutters.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h);
      // replay the timeline up to frame k with a fixed step so scrubbing is deterministic
      let tw = 0, tr = 0, wW = 1, wR = 0; const dt = 1 / FPS; for (let i = 0; i <= k; i++) { const time = i * dt, cyc = time % 6, toRun = Math.floor(time / 6) % 2 === 0; const f = Math.min(1, Math.max(0, (cyc - 2) / dur));
        wR = toRun ? f : 1 - f; wW = 1 - wR; let sW = 1, sR = 1; if (warp && f > 0 && f < 1) { if (toRun) { sW = 1 + (LW / LR - 1) * f; sR = LR / LW + (1 - LR / LW) * f; } else { sR = 1 + (LR / LW - 1) * f; sW = LW / LR + (1 - LW / LR) * f; } }
        tw += (dt * sW) / LW; tr += (dt * sR) / LR; }
      const pose = mix([[walk(tw % 1), wW], [runc(tr % 1), wR]]); const hip: [number, number] = [w * 0.36, h * 0.3], L = h * 0.26;
      const knee: [number, number] = [hip[0] + Math.sin(pose[0]) * L, hip[1] + Math.cos(pose[0]) * L]; const a2 = pose[0] - pose[1]; const foot: [number, number] = [knee[0] + Math.sin(a2) * L, knee[1] + Math.cos(a2) * L];
      ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(w * 0.1, hip[1] + 2 * L + 6); ctx.lineTo(w * 0.62, hip[1] + 2 * L + 6); ctx.stroke();
      ctx.strokeStyle = c.a1; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(hip[0], hip[1]); ctx.lineTo(knee[0], knee[1]); ctx.lineTo(foot[0], foot[1]); ctx.stroke(); ctx.lineCap = "butt";
      for (const p of [hip, knee, foot]) { ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(p[0], p[1], 4, 0, Math.PI * 2); ctx.fill(); }
      const bx = w * 0.68, bw = w * 0.26; [["walk", wW, c.a1], ["run", wR, c.a2]].forEach(([n, v, col], i) => { const y = h * 0.3 + i * 34; text(ctx, n + " " + (v as number).toFixed(2), bx, y - 6, c.ink, 11); ctx.fillStyle = c.line; ctx.fillRect(bx, y, bw, 10); ctx.fillStyle = col as string; ctx.fillRect(bx, y, bw * (v as number), 10); });
      text(ctx, "sum " + (wW + wR).toFixed(2) + (warp ? "   warp on" : "   warp off"), bx, h * 0.3 + 86, c.mut, 11); },
    extra(bar, refresh) { const b = btn(bar, "Warp: on", () => { warp = !warp; b.textContent = "Warp: " + (warp ? "on" : "off"); refresh(); }); } };
  return run(el, d, animated);
};
