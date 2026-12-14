import { run, C, text, slider, type Demo } from "./kit.ts";
// A guard driven by a finite state machine shaped like Yuka's StateMachine (MIT): states with enter, execute and exit,
// changeTo (remember previous, exit old, enter new), revert, and a global state that runs before the current one.
// Idle waits, Patrol walks between waypoints, Chase follows the intruder while it is in sight. Every few seconds the
// intruder throws a stone: the global state catches the "hit" message and changes to Flinch, which reverts after a
// moment to whatever the guard was doing. The log on the right lists the hook calls in order.
type Guard = { x: number; y: number; wp: number; t: number; sight: number; log: string[] };
type State = { name: string; enter(g: Guard): void; execute(g: Guard, w: World): void; exit(g: Guard): void };
type World = { ix: number; iy: number; m: Machine; hit: boolean };
export class Machine { current: State | null = null; previous: State | null = null; global: State | null = null; states = new Map<string, State>();
  constructor(public owner: Guard) {}
  add(s: State) { this.states.set(s.name, s); return this; }
  update(w: World) { this.global?.execute(this.owner, w); this.current?.execute(this.owner, w); }
  changeTo(id: string) { this.change(this.states.get(id)!); }
  revert() { if (this.previous) this.change(this.previous); }
  in(id: string) { return this.states.get(id) === this.current; }
  private change(s: State) { this.previous = this.current; this.current?.exit(this.owner); this.current = s; s.enter(this.owner); } }
const WP: [number, number][] = [[0.15, 0.2], [0.85, 0.25], [0.8, 0.8], [0.2, 0.75]];
const DT = 1 / 30, SPEED = 0.22;
const log = (g: Guard, s: string) => { g.log.push(s); if (g.log.length > 9) g.log.shift(); };
const move = (g: Guard, tx: number, ty: number, sp: number) => { const dx = tx - g.x, dy = ty - g.y, d = Math.hypot(dx, dy); if (d > 1e-6) { const s = Math.min(d, sp * DT); g.x += (dx / d) * s; g.y += (dy / d) * s; } return d; };
const STATES: State[] = [
  { name: "Idle", enter: (g) => { g.t = 0; log(g, "Idle.enter"); }, execute: (g, w) => { g.t += DT; if (Math.hypot(w.ix - g.x, w.iy - g.y) < g.sight) w.m.changeTo("Chase"); else if (g.t > 1.2) w.m.changeTo("Patrol"); }, exit: (g) => log(g, "Idle.exit") },
  { name: "Patrol", enter: (g) => { g.t = 0; log(g, "Patrol.enter"); }, execute: (g, w) => { g.t += DT; if (Math.hypot(w.ix - g.x, w.iy - g.y) < g.sight) { w.m.changeTo("Chase"); return; } if (move(g, WP[g.wp][0], WP[g.wp][1], SPEED) < 0.01) { g.wp = (g.wp + 1) % WP.length; if (g.wp === 0) w.m.changeTo("Idle"); } }, exit: (g) => log(g, "Patrol.exit") },
  { name: "Chase", enter: (g) => log(g, "Chase.enter"), execute: (g, w) => { const d = move(g, w.ix, w.iy, SPEED * 1.4); if (d > g.sight * 1.5) w.m.changeTo("Patrol"); }, exit: (g) => log(g, "Chase.exit") },
  { name: "Flinch", enter: (g) => { g.t = 0; log(g, "Flinch.enter"); }, execute: (g, w) => { g.t += DT; if (g.t > 0.6) { log(g, "revert()"); w.m.revert(); } }, exit: (g) => log(g, "Flinch.exit") },
];
const GLOBAL: State = { name: "Global", enter() {}, exit() {}, execute: (g, w) => { if (w.hit && !w.m.in("Flinch")) { log(g, "Global: hit"); w.m.changeTo("Flinch"); } } };
export const intruder = (k: number): [number, number] => { const a = k * DT * 0.35; return [0.5 + 0.42 * Math.cos(a) * Math.sin(a * 0.7 + 1), 0.5 + 0.36 * Math.sin(a * 1.3)]; };
export function simulate(frames: number, sight: number) { const g: Guard = { x: WP[0][0], y: WP[0][1], wp: 1, t: 0, sight, log: [] }; const m = new Machine(g); STATES.forEach((s) => m.add(s)); m.global = GLOBAL; m.changeTo("Idle");
  const trail: { x: number; y: number; s: string }[] = [];
  for (let k = 0; k <= frames; k++) { const [ix, iy] = intruder(k); m.update({ ix, iy, m, hit: k > 0 && k % 170 === 0 }); trail.push({ x: g.x, y: g.y, s: m.current!.name }); }
  return { g, m, trail }; }
export default (el: HTMLElement, animated: boolean) => {
  const F = 900; let sight = 0.22; let cache: ReturnType<typeof simulate> | null = null, ck = -1;
  const d: Demo = { frames: F, fps: 30, aspect: 0.72, caption: "A guard run by a finite state machine. It idles, patrols four waypoints, chases the intruder while it is within its sight circle and gives up when the intruder gets away. Every few seconds a stone hits it: the global state catches the message, changes to Flinch, and Flinch reverts to whatever the guard was doing. The log lists the enter and exit calls in order", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h);
      if (!cache || k < ck || ck < 0) { cache = simulate(k, sight); ck = k; } else if (k > ck) { cache = simulate(k, sight); ck = k; }
      const { g, m, trail } = cache; const lw = w * 0.36, fw = w - lw - 12, fh = h - 30, X = (x: number) => 8 + x * fw, Y = (y: number) => 22 + y * fh;
      const col: Record<string, string> = { Idle: c.mut, Patrol: c.a1, Chase: c.a2, Flinch: c.a3 };
      ctx.strokeStyle = c.line; ctx.strokeRect(8.5, 22.5, fw, fh);
      ctx.setLineDash([3, 4]); ctx.strokeStyle = c.line; ctx.beginPath(); WP.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)))); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
      const from = Math.max(1, trail.length - 240); for (let i = from; i < trail.length; i++) { const a = trail[i - 1], b = trail[i]; ctx.strokeStyle = col[b.s]; ctx.globalAlpha = 0.25 + 0.75 * ((i - from) / (trail.length - from)); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(a.x), Y(a.y)); ctx.lineTo(X(b.x), Y(b.y)); ctx.stroke(); } ctx.globalAlpha = 1;
      const [ix, iy] = intruder(k); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(X(ix), Y(iy), 4, 0, 6.283); ctx.fill(); text(ctx, "intruder", X(ix) + 6, Y(iy) - 6, c.mut, 10);
      const cur = m.current!.name; ctx.strokeStyle = col[cur]; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(X(g.x), Y(g.y), g.sight * fw, g.sight * fh, 0, 0, 6.283); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.fillStyle = col[cur]; ctx.beginPath(); ctx.arc(X(g.x), Y(g.y), 6, 0, 6.283); ctx.fill();
      text(ctx, "state: " + cur + "   previous: " + (m.previous?.name ?? "none"), 8, 14, c.ink, 11);
      const lx = 8 + fw + 10; let y = 40; ["Idle", "Patrol", "Chase", "Flinch"].forEach((s) => { ctx.fillStyle = col[s]; ctx.fillRect(lx, y - 8, 10, 10); text(ctx, s + (s === cur ? "  <" : ""), lx + 14, y, s === cur ? c.ink : c.mut, 11); y += 16; });
      y += 8; text(ctx, "hook calls (newest last):", lx, y, c.mut, 10); y += 15; g.log.forEach((s) => { text(ctx, s, lx, y, c.ink, 10); y += 14; });
    }, extra(bar, refresh) { slider(bar, "sight", 0.1, 0.4, 0.02, sight, (v) => { sight = v; cache = null; refresh(); }); } };
  return run(el, d, animated);
};
