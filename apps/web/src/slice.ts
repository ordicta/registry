// Playable slice: a small hillside delivery game made from several cards' ideas (noise terrain, the platformer jump,
// a smooth-chase camera) plus page code for pickup, delivery, scoring, sound and restart, which no card covers yet.
// The page lists every piece with the cards that cover it, builds a brief from what you tuned, and says what is missing.
import { SLICES, buildOrder, type SlicePiece } from "../../../packages/core/src/slice.ts";
import { JUMP_DEFAULTS, JUMP_PRESETS, STEP_HZ, stepBody, jumpMetrics, type JumpParams, type Body } from "../../../packages/core/src/feel.ts";
import { openBrief } from "./brief.ts";
import { carryBrief } from "./handoff.ts";
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const WORLD = 1600, VIEW_W = 240, VIEW_H = 80, PW = 8, PH = 11, TIME_LIMIT = 45, CRATE_X = 300, DOOR_X = 1540;
// Terrain: a rising slope, three octaves of value noise with a fixed seed, and three ledges that need a held jump.
const hash = (i: number) => { let h = Math.imul(i + 1013904223, 374761393); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x: number) => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return hash(i) + (hash(i + 1) - hash(i)) * s; };
const LEDGES = [420, 800, 1180];
const ground = (x: number) => { const t = Math.max(0, Math.min(WORLD, x)); let y = 4 + (t / WORLD) * 110 + 12 * (vnoise(t / 160) * 0.6 + vnoise(t / 70 + 9) * 0.3 + vnoise(t / 30 + 21) * 0.1); for (const l of LEDGES) y += t >= l ? 18 : 0; return y; };

export function slicePage(main: HTMLElement, toast: (t: string) => void) {
  const def = SLICES[0]; const order = buildOrder(def);
  let p: JumpParams = { ...JUMP_DEFAULTS }, lag = def.camera_lag.default, sound = false, ac: AudioContext | null = null;
  main.innerHTML = '<article class="detail slice"><header class="page-head"><p class="eyebrow">Playable slice</p><h1>' + esc(def.title) + '</h1><p class="lede">' + esc(def.goal) + ' Several cards are combined here: noise terrain, the platformer jump and a smooth-chase camera. Pickup, delivery, scoring, sound and restart have no card yet, so they are page code and are marked as gaps below.</p></header>' +
    '<section class="sec"><div class="slice-host"></div></section><section class="sec"><h2>Pieces, in the order to build them</h2><ol class="slice-pieces">' + order.map((x: SlicePiece, i) => '<li class="slice-piece cov-' + x.coverage + '"><div class="sp-head"><strong>' + (i + 1) + '. ' + esc(x.label) + '</strong><span class="badge"><span>' + (x.coverage === "covered" ? "covered by a card" : x.coverage === "partial" ? "partly covered" : "no card yet") + '</span></span></div>' +
      '<p class="note">' + (x.needs.length ? "Needs " + esc(x.needs.join(", ")) + ". " : "Needs nothing else. ") + (x.cards.length ? "Cards: " + x.cards.map((c) => '<a href="/cards/' + esc(c) + '">' + esc(c) + '</a>').join(", ") + ". " : "") + esc(x.note) + '</p><p class="note sp-play">In the playable: ' + esc(x.in_playable) + '</p></li>').join("") + '</ol></section>' +
    '<div class="actions"><button class="btn primary" type="button" data-act="brief">Use in my game</button><a class="btn" href="/handoff" data-act="handoff">Hand off</a></div><p class="note">The brief carries the jump numbers and camera lag you tuned, your last run if you finished one, the build order, and the pieces no card covers as unknowns. The terrain and numbers come from a simplified browser version, not an engine.</p></article>';
  const host = main.querySelector<HTMLElement>(".slice-host")!;
  const cv = document.createElement("canvas"); cv.className = "demo-canvas jump-canvas"; cv.tabIndex = 0; cv.setAttribute("role", "application"); cv.setAttribute("aria-label", "Hillside delivery game. Focus here, then run with the arrow keys or A and D, jump with Space, W or the up arrow, and press R to restart.");
  const keys = { left: false, right: false, jump: false }; let pressed = false;
  const pad = document.createElement("div"); pad.className = "jump-pad";
  const mkKey = (label: string, k: keyof typeof keys) => { const x = document.createElement("button"); x.type = "button"; x.className = "btn jump-key"; x.textContent = label; x.setAttribute("aria-label", label === "Jump" ? "Jump (hold for higher)" : "Run " + label.toLowerCase()); const on = (e: Event) => { e.preventDefault(); if (k === "jump" && !keys.jump) pressed = true; keys[k] = true; }; const off = () => { keys[k] = false; }; x.addEventListener("pointerdown", on); x.addEventListener("pointerup", off); x.addEventListener("pointercancel", off); x.addEventListener("pointerleave", off); x.style.touchAction = "none"; pad.append(x); };
  mkKey("Left", "left"); mkKey("Right", "right"); mkKey("Jump", "jump");
  const bar = document.createElement("div"); bar.className = "demo-bar slice-bar"; const read = document.createElement("div"); read.className = "jump-read"; read.setAttribute("aria-live", "polite");
  host.append(cv, pad, bar, read);
  const mkBtn = (label: string, fn: () => void) => { const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.textContent = label; b.onclick = fn; bar.append(b); return b; };
  const lab = document.createElement("span"); lab.className = "note"; lab.textContent = "Jump:"; bar.append(lab);
  for (const pr of Object.values(JUMP_PRESETS)) mkBtn(pr.label, () => { p = { ...pr.params }; info(); cv.focus(); });
  const lagLab = document.createElement("label"); lagLab.className = "demo-slider"; const lagTxt = document.createElement("span"); const lagIn = document.createElement("input"); lagIn.type = "range"; lagIn.min = String(def.camera_lag.min); lagIn.max = String(def.camera_lag.max); lagIn.step = "0.05"; lagIn.value = String(lag);
  lagIn.oninput = () => { lag = Number(lagIn.value); lagTxt.textContent = "camera lag " + lag + " s"; }; lagTxt.textContent = "camera lag " + lag + " s"; lagLab.append(lagTxt, lagIn); bar.append(lagLab);
  mkBtn("Restart (R)", () => { reset(); cv.focus(); });
  const sndBtn = mkBtn("Sound: off", () => { sound = !sound; if (sound && !ac) { try { ac = new AudioContext(); } catch { sound = false; toast("Sound is not available here"); } } sndBtn.textContent = "Sound: " + (sound ? "on" : "off"); sndBtn.setAttribute("aria-pressed", String(sound)); });
  const tone = (f: number, d = 0.08, at = 0) => { if (!sound || !ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.type = "square"; g.gain.setValueAtTime(0.04, ac.currentTime + at); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + d); o.connect(g).connect(ac.destination); o.start(ac.currentTime + at); o.stop(ac.currentTime + at + d + 0.02); };
  type Phase = "ready" | "run" | "won" | "lost";
  let b: Body, cam = { x: 0, y: 0 }, carrying = false, phase: Phase = "ready", clock = 0, points = 0, lastRun: { seconds: number; points: number } | null = null, face = 1, msg = "";
  const fresh = (): Body => ({ x: 24, y: ground(24), vx: 0, vy: 0, grounded: true, hold: 0, sinceGround: 0, sincePress: Infinity, jumped: false });
  const reset = () => { b = fresh(); carrying = false; phase = "ready"; clock = 0; points = 0; msg = ""; cam = { x: b.x - VIEW_W / 3, y: b.y - 24 }; };
  reset();
  const info = () => { const m = jumpMetrics(p); read.innerHTML = ""; const row = (a: string, v: string) => { const d = document.createElement("div"); const s = document.createElement("span"); s.textContent = a; const x = document.createElement("strong"); x.textContent = v; d.append(s, x); read.append(d); };
    row("Tap / full hold", m.tap_height.toFixed(1) + " / " + m.hold_height.toFixed(1) + " px"); row("Ledges", "18 px: a tap is not enough, a held jump clears them"); if (lastRun) row("Last delivery", lastRun.seconds.toFixed(1) + " s, " + lastRun.points + " points"); };
  info();
  const onKey = (e: KeyboardEvent, v: boolean) => { const k = e.key.toLowerCase(); let hit = true;
    if (k === "arrowleft" || k === "a") keys.left = v; else if (k === "arrowright" || k === "d") keys.right = v; else if (k === " " || k === "arrowup" || k === "w" || k === "z") { if (v && !keys.jump) pressed = true; keys.jump = v; } else if (k === "r" && v) reset(); else hit = false;
    if (hit) e.preventDefault(); };
  cv.addEventListener("keydown", (e) => { if (!e.repeat) onKey(e, true); else if (/^(arrow| |w|a|d|z)/i.test(e.key)) e.preventDefault(); }); cv.addEventListener("keyup", (e) => onKey(e, false)); cv.addEventListener("blur", () => { keys.left = keys.right = keys.jump = false; }); cv.addEventListener("pointerdown", () => cv.focus());
  const dt = 1 / STEP_HZ;
  const step = () => {
    if (phase === "won" || phase === "lost") return;
    if (phase === "ready" && (keys.left || keys.right || keys.jump)) phase = "run";
    const px = b.x, py = b.y, was = b.grounded;
    const ev = stepBody(b, { ...keys, pressed }, p, dt); pressed = false; if (ev?.kind === "jump") tone(440);
    if (b.vx) face = b.vx > 0 ? 1 : -1;
    const g = Math.max(ground(b.x), ground(b.x + PW));
    if (g - py > 5.5) { b.x = px; b.vx = 0; }
    const g2 = Math.max(ground(b.x), ground(b.x + PW));
    if (b.vy <= 0 && b.y <= g2) { b.y = g2; b.vy = 0; b.grounded = true; b.jumped = false; } else if (was && b.vy <= 0 && b.y - g2 < 2.5) { b.y = g2; b.vy = 0; b.grounded = true; } else b.grounded = false;
    b.x = Math.max(0, Math.min(WORLD - PW, b.x));
    if (phase === "run") { clock += dt; if (clock >= TIME_LIMIT) { phase = "lost"; msg = "Time is up. Press R to try again."; } }
    if (!carrying && Math.abs(b.x - CRATE_X) < 10 && Math.abs(b.y - ground(CRATE_X)) < 12) { carrying = true; tone(660); }
    if (carrying && phase === "run" && b.x + PW >= DOOR_X) { phase = "won"; points = 100 + Math.round((TIME_LIMIT - clock) * 10); lastRun = { seconds: Math.round(clock * 10) / 10, points }; msg = "Delivered in " + lastRun.seconds + " s for " + points + " points. Press R to play again."; tone(523, 0.1); tone(659, 0.1, 0.1); tone(784, 0.18, 0.2); info(); }
    const k = 1 - Math.exp(-dt / lag); cam.x += (b.x + face * 24 - VIEW_W / 2 - cam.x) * k; cam.y += (b.y - 24 - cam.y) * k; cam.x = Math.max(0, Math.min(WORLD - VIEW_W, cam.x));
  };
  const draw = () => {
    const css = getComputedStyle(document.documentElement); const col = (n: string, fb: string) => css.getPropertyValue(n).trim() || fb;
    const bg = col("--panel", "#121820"), ink = col("--text", "#eaf0f6"), line = col("--line", "#243040"), a1 = col("--d-accent", "#5cc8ff"), a2 = col("--d-accent2", "#ffb454"), a3 = col("--d-accent3", "#9a7cff");
    const w = cv.clientWidth, h = cv.clientHeight, s = w / VIEW_W, X = (x: number) => (x - cam.x) * s, Y = (y: number) => h - (y - cam.y) * s;
    const ctx = cv.getContext("2d")!; const dpr = Math.min(devicePixelRatio || 1, 2); if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 0.45; ctx.fillStyle = line; ctx.beginPath(); ctx.moveTo(0, h + 20); for (let sx = 0; sx <= w + 4; sx += 6) ctx.lineTo(sx, h * 0.5 - (vnoise((cam.x * 0.3 + sx / s * 0.3) / 40) * 22 + (cam.y * 0.2)) * s * 0.5); ctx.lineTo(w + 4, h + 20); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = line; ctx.beginPath(); ctx.moveTo(0, h + 20); for (let sx = 0; sx <= w + 4; sx += 4) ctx.lineTo(sx, Y(ground(cam.x + sx / s))); ctx.lineTo(w + 4, h + 20); ctx.fill(); ctx.strokeStyle = a1; ctx.globalAlpha = 0.5; ctx.lineWidth = 2; ctx.beginPath(); for (let sx = 0; sx <= w + 4; sx += 4) { const yy = Y(ground(cam.x + sx / s)); sx ? ctx.lineTo(sx, yy) : ctx.moveTo(sx, yy); } ctx.stroke(); ctx.globalAlpha = 1;
    ctx.fillStyle = a3; ctx.fillRect(X(DOOR_X), Y(ground(DOOR_X) + 22), 12 * s, 22 * s); ctx.fillStyle = bg; ctx.fillRect(X(DOOR_X) + 3 * s, Y(ground(DOOR_X) + 16), 6 * s, 16 * s);
    if (!carrying) { ctx.fillStyle = a2; ctx.fillRect(X(CRATE_X), Y(ground(CRATE_X) + 8), 8 * s, 8 * s); }
    ctx.fillStyle = a1; ctx.fillRect(X(b.x), Y(b.y + PH), PW * s, PH * s); if (carrying) { ctx.fillStyle = a2; ctx.fillRect(X(b.x), Y(b.y + PH + 7), 8 * s, 7 * s); }
    ctx.font = "12px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "left"; ctx.fillStyle = ink;
    ctx.fillText((carrying ? "Crate: carrying" : "Crate: not picked up") + "   Time: " + Math.max(0, TIME_LIMIT - clock).toFixed(1) + " s" + (phase === "won" ? "   Points: " + points : ""), 8, 16);
    ctx.textAlign = "center"; const hint = msg || (document.activeElement !== cv ? (w < 500 ? "Tap the buttons below to play" : "Click here, then run with the arrows or A/D, jump with Space, restart with R") : phase === "ready" ? "Grab the crate, then carry it up the hill to the door" : "");
    if (hint) ctx.fillText(hint, w / 2, h - 10);
  };
  const size = () => { cv.style.height = Math.round(cv.clientWidth * (VIEW_H / VIEW_W)) + "px"; draw(); };
  let acc = 0, prev = 0, raf = 0, visible = true; const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; }); io.observe(host);
  const tick = (tm: number) => { if (visible) { acc += Math.min(100, tm - prev) / 1000; while (acc >= dt) { acc -= dt; step(); } draw(); } prev = tm; raf = requestAnimationFrame(tick); };
  const ro = new ResizeObserver(size); ro.observe(host); size(); raf = requestAnimationFrame((tm) => { prev = tm; tick(tm); });
  const choice = () => ({ slice: def.id, jump: { ...p }, camera_lag: lag, ...(lastRun ? { last_run: lastRun } : {}) });
  const intent = () => "Build the " + def.title.toLowerCase() + " slice in my game with the jump and camera I tuned";
  main.querySelector("[data-act=brief]")!.addEventListener("click", () => openBrief({ title: def.title, intent: intent(), cards: [], concepts: [], slice: choice() }));
  main.querySelector("[data-act=handoff]")!.addEventListener("click", () => carryBrief({ intent: intent(), cards: [], concepts: [], slice: choice() }));
  return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); try { ac?.close(); } catch {} };
}
