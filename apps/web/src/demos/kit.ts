// Shared demo harness: retina canvas, play/pause, scrubbing, offscreen pause, reduced motion, and optional state
// capture and restore (Copy state, replay links, Use in my game).
import { makeDemoState, decodeReplay, type DemoState } from "../../../../packages/core/src/demostate.ts";
import { openBrief } from "../brief.ts";
import { pin } from "../board.ts";
import { DEMO_SPECS } from "../../../../packages/core/src/demostate.ts";
export interface DemoStateHooks { demo: string; get(): Record<string, number>; set(p: Record<string, number>): void; intent?: string; concepts?: string[]; }
export interface Demo { frames: number; fps?: number; aspect?: number; loop?: boolean; caption?: string; render(ctx: CanvasRenderingContext2D, w: number, h: number, k: number): void; pointer?(x: number, y: number, kind: "down" | "move" | "up"): boolean; extra?(bar: HTMLElement, refresh: () => void): void; state?: DemoStateHooks; }
export const css = (n: string, fb: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || fb;
export const C = () => ({ bg: css("--panel", "#121820"), ink: css("--text", "#e8eef4"), mut: css("--muted", "#93a1b0"), line: css("--line", "#2a3440"), a1: css("--d-accent", "#5cc8ff"), a2: css("--d-accent2", "#ffb454"), a3: css("--d-accent3", "#9a7cff") });
export function run(el: HTMLElement, d: Demo, animated: boolean) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.innerHTML = ""; const cv = document.createElement("canvas"); cv.className = "demo-canvas"; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", d.caption ?? "Interactive demo");
  const bar = document.createElement("div"); bar.className = "demo-bar";
  const play = document.createElement("button"); play.className = "btn demo-play"; play.type = "button";
  const scrub = document.createElement("input"); scrub.type = "range"; scrub.min = "0"; scrub.max = String(d.frames - 1); scrub.value = "0"; scrub.className = "demo-scrub"; scrub.setAttribute("aria-label", "Scrub");
  bar.append(play, scrub); el.append(cv, bar);
  const ctx = cv.getContext("2d")!; let w = 0, h = 0, k = 0, playing = animated && !reduced, visible = true, last = 0, acc = 0;
  const size = () => { w = el.clientWidth; h = Math.round(w * (d.aspect ?? 0.62)); const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + "px"; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw(); };
  const draw = () => { ctx.clearRect(0, 0, w, h); d.render(ctx, w, h, k); scrub.max = String(d.frames - 1); scrub.value = String(k); };
  const label = () => { play.textContent = playing ? "Pause" : "Play"; play.setAttribute("aria-pressed", String(playing)); };
  const tick = (t: number) => { if (playing && visible) { acc += Math.min(100, t - last); const dt = 1000 / (d.fps ?? 30); while (acc >= dt) { acc -= dt; k++; if (k >= d.frames) { if (d.loop === false) { k = d.frames - 1; playing = false; label(); } else k = 0; } } draw(); } last = t; raf = requestAnimationFrame(tick); };
  let raf = requestAnimationFrame((t) => { last = t; tick(t); });
  play.onclick = () => { if (!playing && k >= d.frames - 1) k = 0; playing = !playing; label(); };
  scrub.oninput = () => { k = Number(scrub.value); playing = false; label(); draw(); };
  const pt = (e: PointerEvent, kind: "down" | "move" | "up") => { if (!d.pointer) return; const r = cv.getBoundingClientRect(); if (d.pointer(e.clientX - r.left, e.clientY - r.top, kind)) { draw(); e.preventDefault(); } };
  cv.addEventListener("pointerdown", (e) => { cv.setPointerCapture(e.pointerId); pt(e, "down"); }); cv.addEventListener("pointermove", (e) => { if (e.buttons || e.pointerType === "touch") pt(e, "move"); }); cv.addEventListener("pointerup", (e) => pt(e, "up"));
  if (d.pointer) cv.style.touchAction = "none";
  d.extra?.(bar, draw);
  if (d.state) stateBar(el, d.state, () => k, (n) => { k = Math.min(Math.max(0, n), d.frames - 1); playing = false; label(); draw(); }, () => { playing = false; label(); });
  const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; }); io.observe(el);
  const ro = new ResizeObserver(size); ro.observe(el); label(); size();
  if (!animated) { play.hidden = true; scrub.hidden = d.frames <= 1; }
  return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
}
export function btn(bar: HTMLElement, label: string, fn: () => void) { const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.textContent = label; b.onclick = fn; bar.append(b); return b; }
export function slider(bar: HTMLElement, label: string, min: number, max: number, step: number, val: number, fn: (v: number) => void) { const l = document.createElement("label"); l.className = "demo-slider"; const s = document.createElement("span"); const i = document.createElement("input"); i.type = "range"; i.min = String(min); i.max = String(max); i.step = String(step); i.value = String(val); const upd = () => { s.textContent = label + " " + i.value; fn(Number(i.value)); }; i.oninput = upd; l.append(s, i); bar.append(l); s.textContent = label + " " + val; return i; }
export function rng(seed: number) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function text(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, col: string, size = 12, align: CanvasTextAlign = "left") { ctx.fillStyle = col; ctx.font = size + "px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = align; ctx.fillText(s, x, y); }

function note(el: HTMLElement, t: string) { const d = document.createElement("div"); d.className = "toast"; d.setAttribute("role", "status"); d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 2600); void el; }
export function stateBar(el: HTMLElement, st: DemoStateHooks, getK: () => number, setK: (n: number) => void, pause: () => void) {
  const row = document.createElement("div"); row.className = "demo-state";
  const msg = document.createElement("p"); msg.className = "note demo-state-note"; msg.setAttribute("aria-live", "polite");
  const cur = (): DemoState => { pause(); return makeDemoState(st.demo, st.get(), getK(), location.origin); };
  const copy = async (text: string, ok: string) => {
    try { await navigator.clipboard.writeText(text); note(el, ok); }
    catch { msg.textContent = "Copy failed. Select the text below and copy it yourself."; const ta = document.createElement("textarea"); ta.className = "demo-state-text"; ta.readOnly = true; ta.value = text; ta.rows = 4; msg.append(ta); ta.focus(); ta.select(); }
  };
  btn(row, "Copy state", () => copy(JSON.stringify(cur(), null, 2), "Demo state copied"));
  btn(row, "Copy replay link", () => copy(cur().replay!, "Replay link copied"));
  btn(row, "Pin values to board", () => { const s = cur(); const spec = DEMO_SPECS[s.demo]; const n = Object.keys(s.params).length; if (!n) { note(el, "This demo has no values to pin"); return; } pin(Object.entries(s.params).map(([k, v]) => ({ kind: "value" as const, name: spec?.params[k]?.label ?? k, value: v, unit: spec?.params[k]?.unit ?? "", note: "From the " + s.card + " demo", locked: false }))); note(el, n + " values pinned to your design board"); });
  const use = btn(row, "Use in my game", () => { const s = cur(); openBrief({ title: s.card, intent: st.intent ?? "Match this demo state in my game", cards: [s.card], concepts: st.concepts ?? [], demo_state: s }); }); use.classList.add("primary");
  el.append(row, msg);
  const tok = new URLSearchParams(location.search).get("demo");
  if (!tok) return;
  const r = decodeReplay(tok);
  if (!r.ok) { msg.textContent = "This replay link could not be used (" + r.error + "), so the demo shows its default state."; return; }
  if (r.state.demo !== st.demo) return;
  st.set(r.state.params); setK(r.state.frame);
  msg.textContent = "Showing a saved demo state: frame " + r.state.frame + (Object.keys(r.state.params).length ? ", " + Object.entries(r.state.params).map(([k, v]) => k + " " + v).join(", ") : "") + ".";
  requestAnimationFrame(() => el.scrollIntoView({ block: "center" }));
}
