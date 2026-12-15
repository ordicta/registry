import { run, C, text, type Demo } from "./kit.ts";
// Deferred command queues in the shape of Bevy's CommandQueue (MIT OR Apache-2.0): two systems iterate the world in
// parallel and append commands to their own queue as packed [function pointer | command bytes] entries (8-byte header on
// a 64-bit target); spawn reserves the entity id at once. At the sync point the queues are applied in order (A, then B):
// a cursor reads each header, applies the command and jumps by its size. The world only changes during that apply.
type Cmd = { kind: "spawn" | "despawn" | "insert"; ent: number; size: number; at: number; sys: 0 | 1 };
const PLAN: Omit<Cmd, "at">[][] = [[{ kind: "spawn", ent: 9, size: 16, sys: 0 }, { kind: "despawn", ent: 2, size: 8, sys: 1 }, { kind: "insert", ent: 5, size: 12, sys: 1 }, { kind: "spawn", ent: 10, size: 16, sys: 0 }],
  [{ kind: "despawn", ent: 9, size: 8, sys: 1 }, { kind: "spawn", ent: 11, size: 16, sys: 0 }, { kind: "insert", ent: 11, size: 12, sys: 0 }]];
export default (el: HTMLElement, animated: boolean) => {
  const per = 120, N = per * PLAN.length; const sched = PLAN.map((cmds) => cmds.map((cmd, i) => ({ ...cmd, at: 10 + i * 18 } as Cmd)));
  const world = (k: number) => { let alive = new Set([1, 2, 3, 4, 5, 6, 7, 8]); const hp = new Set<number>(); for (let r = 0; r < PLAN.length; r++) { const t = k - r * per; const order = [...sched[r].filter((c) => c.sys === 0), ...sched[r].filter((c) => c.sys === 1)];
      order.forEach((cmd, i) => { if (t >= 86 + i * 6) { if (cmd.kind === "spawn") alive.add(cmd.ent); else if (cmd.kind === "despawn") alive.delete(cmd.ent); else if (alive.has(cmd.ent)) hp.add(cmd.ent); } }); }
    alive = new Set([...alive].sort((a, b) => a - b)); return { alive, hp }; };
  const d: Demo = { frames: N, fps: 30, aspect: 0.8, caption: "Deferred command queues. Two systems run at the same time over the world's entities. When a system asks to spawn, despawn or insert a component, nothing in the world changes yet: the request is appended to that system's own queue as a small header (a function pointer) followed by the command's bytes. A spawn gets its entity id immediately. At the sync point the queues are applied in order, system A's then system B's; the cursor reads each header, applies the command and jumps ahead by the command's size. Only then do entities appear or disappear. The second frame shows a command that despawns an entity spawned in the first.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const r = Math.floor(k / per), t = k % per, cmds = sched[r];
      text(ctx, "frame " + (r + 1) + (t < 80 ? ": systems running in parallel" : ": sync point, applying queues"), 10, 18, c.ink, 12);
      const W0 = world(r * per + Math.min(t, 85)), Wn = world(k); const ws = Wn.alive; let i = 0; const cell = Math.min(34, (w - 20) / 12);
      text(ctx, "world entities", 10, 40, c.mut, 11); for (const e of ws) { const x = 10 + i * (cell + 4); ctx.fillStyle = Wn.hp.has(e) ? c.a3 : c.a1; ctx.fillRect(x, 48, cell, cell); text(ctx, String(e), x + cell / 2, 48 + cell / 2 + 4, c.bg, 11, "center"); i++; }
      void W0; const qy = [h * 0.42, h * 0.62], bw = (w - 20) / 72; const order = [...cmds.filter((x) => x.sys === 0), ...cmds.filter((x) => x.sys === 1)];
      [0, 1].forEach((s) => { text(ctx, (s ? "system B" : "system A") + " queue", 10, qy[s] - 8, c.mut, 11); let x = 10;
        cmds.filter((cmd) => cmd.sys === s && t >= cmd.at).forEach((cmd) => { const idx = order.indexOf(cmd), applied = t >= 86 + idx * 6;
          ctx.globalAlpha = applied ? 0.35 : 1; ctx.fillStyle = c.line; ctx.fillRect(x, qy[s], 8 * bw, 26); ctx.fillStyle = cmd.kind === "spawn" ? c.a1 : cmd.kind === "despawn" ? c.a2 : c.a3; ctx.fillRect(x + 8 * bw, qy[s], cmd.size * bw, 26);
          ctx.globalAlpha = 1; text(ctx, "fn", x + 4 * bw, qy[s] + 17, c.ink, 10, "center"); text(ctx, cmd.kind + " " + cmd.ent, x + 8 * bw + (cmd.size * bw) / 2, qy[s] + 17, c.bg, 10, "center"); x += (8 + cmd.size) * bw + 1; }); });
      if (t >= 80) { const idx = Math.min(order.length - 1, Math.floor((t - 86) / 6)); if (idx >= 0) text(ctx, "applying: " + order[idx].kind + " " + order[idx].ent + " (cursor += 8 + " + order[idx].size + " bytes)", 10, h * 0.85, c.ink, 12); }
      text(ctx, "header 8 bytes (fn pointer), then the command's bytes; packed", 10, h - 8, c.mut, 11); } };
  return run(el, d, animated);
};
