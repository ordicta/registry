// Tune game feel by playing: a small playable level with the platformer card's jump. Change the numbers while you
// play, compare against presets, then copy the exact values or carry them into a brief.
import { C, text, slider, btn, stateBar } from "./kit.ts";
import { JUMP_PARAM_SPECS, JUMP_PRESETS, JUMP_DEFAULTS, STEP_HZ, stepBody, jumpMetrics, jumpNotes, type JumpParams, type Body } from "../../../../packages/core/src/feel.ts";

const W = 240, H = 90, FLOOR = 18, PW = 8, PH = 11;
// Platforms as [left, right, top] in world pixels (y up). All can be landed on from above.
const PLATFORMS: [number, number, number][] = [[0, 90, 0], [120, 240, 0], [140, 180, 24], [196, 236, 46], [40, 76, 22]];
const START = { x: 20, y: 0 };

export default (el: HTMLElement) => {
  let p: JumpParams = { ...JUMP_DEFAULTS };
  const fresh = (): Body => ({ x: START.x, y: START.y, vx: 0, vy: 0, grounded: true, hold: 0, sinceGround: 0, sincePress: Infinity, jumped: false });
  let b = fresh(); const keys = { left: false, right: false, jump: false }; let pressed = false;
  let trail: [number, number][] = [], last: [number, number][] = [], takeoff = 0, peak = 0, apexT = 0, airT = 0, flash = "", flashT = 0, measured = "";
  el.innerHTML = "";
  const cv = document.createElement("canvas"); cv.className = "demo-canvas jump-canvas"; cv.tabIndex = 0;
  cv.setAttribute("role", "application"); cv.setAttribute("aria-label", "Playable jump. Focus here, then use the arrow keys or A and D to run and Space, W or the up arrow to jump.");
  const pad = document.createElement("div"); pad.className = "jump-pad";
  const mk = (label: string, k: keyof typeof keys) => { const x = document.createElement("button"); x.type = "button"; x.className = "btn jump-key"; x.textContent = label; x.setAttribute("aria-label", label === "Jump" ? "Jump (hold for higher)" : "Run " + label.toLowerCase());
    const on = (e: Event) => { e.preventDefault(); if (k === "jump" && !keys.jump) pressed = true; keys[k] = true; }; const off = () => { keys[k] = false; };
    x.addEventListener("pointerdown", on); x.addEventListener("pointerup", off); x.addEventListener("pointercancel", off); x.addEventListener("pointerleave", off); x.style.touchAction = "none"; pad.append(x); };
  mk("Left", "left"); mk("Right", "right"); mk("Jump", "jump");
  const read = document.createElement("div"); read.className = "jump-read"; read.setAttribute("aria-live", "polite");
  const tune = document.createElement("div"); tune.className = "demo-bar jump-tune";
  const presets = document.createElement("div"); presets.className = "demo-bar jump-presets";
  el.append(cv, pad, presets, tune, read);
  const sliders: Partial<Record<keyof JumpParams, HTMLInputElement>> = {};
  for (const [k, s] of Object.entries(JUMP_PARAM_SPECS) as [keyof JumpParams, (typeof JUMP_PARAM_SPECS)[keyof JumpParams]][])
    sliders[k] = slider(tune, s.label + " (" + s.unit + ")", s.min, s.max, s.step, p[k], (v) => { p = { ...p, [k]: v }; info(); });
  const setAll = (q: Record<string, number>) => { p = { ...p, ...q } as JumpParams; for (const [k, i] of Object.entries(sliders)) { i!.value = String(p[k as keyof JumpParams]); i!.dispatchEvent(new Event("input")); } info(); };
  const t = document.createElement("span"); t.className = "note"; t.textContent = "Presets:"; presets.append(t);
  for (const pr of Object.values(JUMP_PRESETS)) btn(presets, pr.label, () => { setAll(pr.params); cv.focus(); });
  btn(presets, "Restart", () => { b = fresh(); trail = []; last = []; cv.focus(); });
  let mk2 = "", mc = jumpMetrics(p); const metrics = () => { const k = JSON.stringify(p); if (k !== mk2) { mk2 = k; mc = jumpMetrics(p); } return mc; };
  const info = () => {
    const m = metrics(), n = jumpNotes(p);
    read.innerHTML = "";
    const row = (a: string, v: string) => { const d = document.createElement("div"); const s = document.createElement("span"); s.textContent = a; const x = document.createElement("strong"); x.textContent = v; d.append(s, x); read.append(d); };
    row("Tap", m.tap_height.toFixed(1) + " px in " + m.tap_time_to_apex.toFixed(2) + " s");
    row("Full hold", m.hold_height.toFixed(1) + " px in " + m.hold_time_to_apex.toFixed(2) + " s");
    row("Air time (held)", m.hold_airtime.toFixed(2) + " s, " + Math.round(m.reach) + " px at full run");
    if (measured) row("Your last jump", measured);
    const ul = document.createElement("ul"); ul.className = "jump-notes"; for (const x of n) { const li = document.createElement("li"); li.textContent = x; ul.append(li); }
    if (n.length) read.append(ul);
  };
  stateBar(el, { demo: "jump", get: () => ({ ...p }), set: (q) => setAll(q), intent: "Make my platformer jump feel like these tuned values", concepts: ["motion.jump-timing"] }, () => 0, () => {}, () => {});
  const down = (e: KeyboardEvent, v: boolean) => {
    const k = e.key.toLowerCase(); let hit = true;
    if (k === "arrowleft" || k === "a") keys.left = v; else if (k === "arrowright" || k === "d") keys.right = v;
    else if (k === " " || k === "arrowup" || k === "w" || k === "z") { if (v && !keys.jump) pressed = true; keys.jump = v; } else hit = false;
    if (hit) e.preventDefault();
  };
  cv.addEventListener("keydown", (e) => { if (!e.repeat) down(e, true); else if (/^(arrow| |w|a|d|z)/i.test(e.key)) e.preventDefault(); });
  cv.addEventListener("keyup", (e) => down(e, false));
  cv.addEventListener("blur", () => { keys.left = keys.right = keys.jump = false; });
  cv.addEventListener("pointerdown", () => cv.focus());
  const collide = (prevY: number) => {
    b.grounded = false;
    if (b.vy <= 0) for (const [l, r, top] of PLATFORMS) if (b.x + PW > l && b.x < r && prevY >= top - 0.001 && b.y <= top) { b.y = top; b.vy = 0; b.grounded = true; b.jumped = false; break; }
    b.x = Math.max(0, Math.min(W - PW, b.x)); if (b.x === 0 || b.x === W - PW) b.vx = 0;
    if (b.y < -FLOOR - 20) { b = fresh(); flash = "Fell in the gap. Back to the start."; flashT = 1.5; }
  };
  const dt = 1 / STEP_HZ; let acc = 0, prev = 0, raf = 0, visible = true;
  const step = () => {
    const was = b.grounded, prevY = b.y;
    const ev = stepBody(b, { ...keys, pressed }, p, dt); pressed = false;
    if (ev?.kind === "jump") { if (trail.length) last = trail; trail = []; takeoff = b.y - b.vy * dt; peak = takeoff; apexT = 0; airT = 0;
      flash = ev.late > 0 ? "Coyote jump: pressed " + ev.late.toFixed(2) + " s after leaving the ledge" : ev.early > dt ? "Buffered jump: pressed " + ev.early.toFixed(2) + " s before landing" : ""; flashT = flash ? 1.6 : 0; }
    collide(prevY);
    if (!b.grounded) { airT += dt; trail.push([b.x + PW / 2, b.y]); if (b.y > peak) { peak = b.y; apexT = airT; } if (trail.length > 600) trail.shift(); }
    else if (!was && trail.length) { measured = (peak - takeoff).toFixed(1) + " px high, top at " + apexT.toFixed(2) + " s, " + airT.toFixed(2) + " s in the air"; info(); }
    if (flashT > 0) flashT -= dt;
  };
  const draw = () => {
    const c = C(), w = cv.clientWidth, h = cv.clientHeight, s = w / W, X = (x: number) => x * s, Y = (y: number) => h - (y + FLOOR) * s;
    const ctx = cv.getContext("2d")!; const dpr = Math.min(devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h);
    const m = metrics();
    ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
    for (const [hh, col, lab] of [[m.tap_height, c.a3, "tap"], [m.hold_height, c.a2, "full hold"]] as [number, string, string][]) { ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(X(2), Y(hh)); ctx.lineTo(X(36), Y(hh)); ctx.stroke(); text(ctx, lab + " " + hh.toFixed(1) + " px", X(2), Y(hh) - 4, col, 11); }
    ctx.setLineDash([]);
    ctx.fillStyle = c.line; for (const [l, r, top] of PLATFORMS) ctx.fillRect(X(l), Y(top), X(r - l), top === 0 ? FLOOR * s : 5 * s);
    const path = (pts: [number, number][], col: string, a: number) => { if (pts.length < 2) return; ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))); ctx.stroke(); ctx.globalAlpha = 1; };
    path(last, c.mut, 0.5); path(trail, c.a1, 0.9);
    ctx.fillStyle = c.a1; ctx.fillRect(X(b.x), Y(b.y + PH), PW * s, PH * s);
    if (flashT > 0 && flash) text(ctx, flash, w / 2, 16, c.ink, 12, "center");
    if (document.activeElement !== cv) text(ctx, w < 500 ? "Tap the buttons below to play" : "Click here, then run with the arrows or A/D and jump with Space", w / 2, 16, c.ink, 12, "center");
  };
  const tick = (tm: number) => { if (visible) { acc += Math.min(100, tm - prev) / 1000; while (acc >= dt) { acc -= dt; step(); } draw(); } prev = tm; raf = requestAnimationFrame(tick); };
  const size = () => { cv.style.height = Math.round(cv.clientWidth * (H / W)) + "px"; draw(); };
  const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; }); io.observe(el);
  const ro = new ResizeObserver(size); ro.observe(el); size(); info();
  raf = requestAnimationFrame((tm) => { prev = tm; tick(tm); });
  return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
};
