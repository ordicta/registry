import { define, backdrop, tag, pal, glowLine, dot, clamp } from "../../../packages/visuals/src/kit.ts";
// A reduced port of tailfin's lateral control for a light aircraft: manual roll axis, bank hold with a captured stopping distance, level command, 120 Hz substeps,
// rate and acceleration limits, coordinated turn rate g * tan(bank) / max(45, speed). Rudder, gusts and autopilot are left out. Tuning values are the light-aircraft
// profile (bank 30 deg, rate 22 deg/s, acceleration 88 deg/s^2, ramp 0.52 s, gain 3.2, lag 0.068 s). Left: bank angle against time for one command script at 15, 60
// and 240 frames per second. Right: the ground track of the same steady 30 degree bank at 100 and 200 m/s.
const D = Math.PI / 180, G0 = 9.81, T = { bank: 30, rate: 22, acc: 88, ramp: 0.52, gain: 3.2, lag: 0.068 };
const damp = (a: number, b: number, l: number, dt: number) => a + (b - a) * (1 - Math.exp(-l * dt));
class Lat { bank = 0; p = 0; yaw = 0; held = 0; last = 0; hold: number | null = null;
  step(dt: number, speed: number, axis: number, level: boolean, autoLevel: boolean) {
    const rate = T.rate * D, acc = T.acc * D, limit = T.bank * D;
    if (axis !== this.last) this.held = 0; this.last = axis;
    if (axis || autoLevel) this.hold = null; else if (level) this.hold = 0; else if (this.hold === null) { const p = this.p; this.hold = clamp(this.bank + (p * Math.abs(p)) / (2 * acc), -limit, limit); }
    const count = Math.ceil(dt * 120), h = dt / count; let turn = 0;
    for (let i = 0; i < count; i++) { const bank = this.bank; let target = this.hold ?? 0; let maxRate = rate * 0.78;
      if (axis) { target = axis * limit; const t = Math.min(1, (this.held + 0.5 * h) / T.ramp); const authority = 0.38 + 0.62 * t * t * (3 - 2 * t); const recovery = clamp((-axis * bank) / (8 * D), 0, 1); maxRate = rate * Math.max(authority, recovery); this.held += h; }
      const error = clamp(target, -limit, limit) - bank; const want = clamp(error * T.gain, -maxRate, maxRate); const p = this.p; const delta = clamp(damp(p, want, 1 / T.lag, h) - p, -acc * h, acc * h);
      this.p += delta; this.bank += (p + this.p) * 0.5 * h; turn += (G0 * Math.tan((bank + this.bank) * 0.5) * h) / Math.max(45, speed); }
    this.yaw -= turn; } }
const SCRIPT: [number, number, boolean, boolean][] = [[0.4, 1, false, false], [1.6, 0, false, false], [3, 1, false, false], [3, 0, false, false], [3, -1, false, false], [3, 0, false, false], [4, 0, true, false]];
const TOTAL = SCRIPT.reduce((s, r) => s + r[0], 0);
function run(fps: number) { const c = new Lat(), out: [number, number][] = []; let t = 0; for (const [dur, axis, level, auto] of SCRIPT) { const n = Math.round(dur * fps); for (let i = 0; i < n; i++) { c.step(1 / fps, 100, axis, level, auto); t += 1 / fps; out.push([t, c.bank / D]); } } return out; }
function track(speed: number) { const c = new Lat(); const pts: [number, number][] = [[0, 0]]; let x = 0, y = 0; for (let i = 0; i < 60 * 60; i++) { const seconds = i / 60; const axis = seconds < 3 ? 1 : 0; c.step(1 / 60, speed, axis, false, false); const hd = -c.yaw; x += Math.sin(hd) * speed / 60; y += Math.cos(hd) * speed / 60; if (i % 20 === 0) pts.push([x, y]); } return { pts, headingDeg: (-c.yaw) / D }; }
interface R { runs: { fps: number; pts: [number, number][] }[]; maxDiff: number; peak: number; tracks: { speed: number; pts: [number, number][]; headingDeg: number }[] }
export default define<R>({ domain: "physics", seed: 4, params: { bankLimitDeg: 30, rollRateDegS: 22, rollAccelDegS2: 88, substepHz: 120, speedsMs: "100 / 200" }, illustrative: true, animated: false, seconds: 8, stillAt: 0.5,
  alt: "Left, a line chart of bank angle against time over twenty seconds for one script of roll commands: a short tap that settles at a small held bank, a three second hold to plus thirty degrees, a hold, a reversal to minus thirty, a hold and a level command back to zero. Three curves for fifteen, sixty and two hundred and forty frames per second lie on top of each other, with the largest difference printed. Right, two ground tracks from above for the same thirty degree bank: a wide arc at two hundred metres per second and a tighter arc at one hundred, with the heading change after sixty seconds labelled for each.",
  setup() { const runs = [15, 60, 240].map(fps => ({ fps, pts: run(fps) })); const ref = runs[1].pts; let maxDiff = 0; for (const r of runs) for (let k = 3; k < ref.length; k += 4) { const t = ref[k][0]; const q = r.pts[Math.max(0, Math.min(r.pts.length - 1, Math.round(t * r.fps) - 1))]; maxDiff = Math.max(maxDiff, Math.abs(q[1] - ref[k][1])); } const peak = Math.max(...ref.map(p => Math.abs(p[1]))); return { runs, maxDiff, peak, tracks: [100, 200].map(s => ({ speed: s, ...track(s) })) }; },
  draw(g, S) {
    backdrop(g, "physics", false); const { ctx } = g; const p = pal("physics"); const CX = 40, CY = 52, CW = 340, CH = 250; ctx.fillStyle = "#ffffff0a"; ctx.fillRect(CX, CY, CW, CH);
    const X = (t: number) => CX + (t / TOTAL) * CW, Y = (b: number) => CY + CH / 2 - (b / 38) * (CH / 2); ctx.strokeStyle = "#ffffff22"; ctx.lineWidth = 1; for (const b of [-30, 0, 30]) { ctx.beginPath(); ctx.moveTo(CX, Y(b)); ctx.lineTo(CX + CW, Y(b)); ctx.stroke(); tag(g, b + "\u00b0", CX - 4, Y(b), { size: 8.5, align: "right", maxW: 30 }); }
    let acc = 0; const marks: [number, string][] = []; for (const [dur, axis, level] of SCRIPT) { marks.push([acc, level ? "level" : axis > 0 ? "roll right" : axis < 0 ? "roll left" : "release"]); acc += dur; }
    const cols = ["#8b9bb0", p.glow, "#ffd36b"]; [0, 2, 1].forEach(k => { const r = S.runs[k]; glowLine(ctx, [[X(0), Y(0)], ...r.pts.map(q => [X(q[0]), Y(q[1])] as [number, number])], cols[k], k === 1 ? 2.2 : 1.2, k === 1 ? 6 : 0); });
    tag(g, "bank angle, same command script at 15, 60 and 240 fps", CX, CY - 14, { size: 9.5, maxW: 340 }); tag(g, "tap, held bank | hold right | release | hold left | release | level", CX, CY + CH + 14, { size: 8.5, maxW: 340 });
    tag(g, "largest gap at shared times: " + S.maxDiff.toFixed(2) + "\u00b0, peak " + S.peak.toFixed(1) + "\u00b0", CX + CW, CY + 16, { size: 9, align: "right", maxW: 260, color: "#9cf0a8" });
    const TX = 410, TY = 52, TW = 214, TH = 250; ctx.fillStyle = "#ffffff0a"; ctx.fillRect(TX, TY, TW, TH); const sc = 0.017; const ox = TX + TW * 0.12, oy = TY + TH * 0.94; ctx.save(); ctx.beginPath(); ctx.rect(TX, TY, TW, TH); ctx.clip();
    S.tracks.forEach((t, k) => { glowLine(ctx, t.pts.map(([x, y]) => [ox + x * sc * (k ? 1 : 1), oy - y * sc] as [number, number]), k ? "#ffd36b" : p.glow, 2, 5); const e = t.pts[t.pts.length - 1]; dot(ctx, ox + e[0] * sc, oy - e[1] * sc, 3, k ? "#ffd36b" : p.glow, 4); }); ctx.restore(); dot(ctx, ox, oy, 3, "#9cf0a8", 4);
    tag(g, "ground track, 30\u00b0 bank, 60 s", TX, TY - 14, { size: 9.5, maxW: 214 });
    tag(g, "100 m/s: " + Math.round(S.tracks[0].headingDeg) + "\u00b0 turned", TX + TW - 6, TY + TH - 40, { size: 9, align: "right", maxW: 200, color: p.glow }); tag(g, "200 m/s: " + Math.round(S.tracks[1].headingDeg) + "\u00b0 turned", TX + TW - 6, TY + TH - 16, { size: 9, align: "right", maxW: 200, color: "#ffd36b" });
  } });
