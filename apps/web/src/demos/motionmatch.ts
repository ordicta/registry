import { run, C, text, slider, type Demo } from "./kit.ts";
// Motion matching in miniature. The "capture database" is a set of recorded clips (runs, turns, stops, starts), each a list of frames with a speed and a turn rate. Every frame gets a feature vector: its current speed and where the clip goes 10, 20 and 30 frames later, relative to the character. A scripted stick changes the desired direction and speed. Every few frames (0.1 s) the query (current speed + the path the stick asks for) is compared with every database frame by summed squared differences; frames next to the one playing are skipped. If another frame wins, playback jumps there. Top: the character, its desired path (orange) and the matched clip's path (blue). Bottom: every database frame coloured by its cost at the last search, the playing frame ringed.
type F = { v: number; w: number }; type Clip = { name: string; f: F[] };
export default (el: HTMLElement, animated: boolean) => {
  let interval = 3;
  const clips: Clip[] = []; const mk = (name: string, n: number, fn: (i: number) => F) => clips.push({ name, f: Array.from({ length: n }, (_, i) => fn(i / (n - 1))) });
  mk("run", 70, () => ({ v: 3, w: 0 })); mk("walk", 70, () => ({ v: 1.4, w: 0 })); mk("turn L", 60, () => ({ v: 2.6, w: 1.6 })); mk("turn R", 60, () => ({ v: 2.6, w: -1.6 }));
  mk("wide L", 60, () => ({ v: 3, w: 0.7 })); mk("wide R", 60, () => ({ v: 3, w: -0.7 })); mk("stop", 50, (u) => ({ v: 3 * Math.max(0, 1 - u * 1.6), w: 0 })); mk("start", 50, (u) => ({ v: 3 * Math.min(1, u * 1.6), w: 0 })); mk("idle", 50, () => ({ v: 0, w: 0 }));
  mk("pivot L", 50, (u) => ({ v: 1 + 1.5 * Math.abs(u - 0.5), w: 3 * Math.sin(u * Math.PI) })); mk("pivot R", 50, (u) => ({ v: 1 + 1.5 * Math.abs(u - 0.5), w: -3 * Math.sin(u * Math.PI) }));
  const DT = 1 / 30, AH = [10, 20, 30];
  const future = (clip: Clip, i: number) => { const out: number[] = []; let x = 0, y = 0, a = 0; for (let s = 1; s <= 30; s++) { const f = clip.f[Math.min(clip.f.length - 1, i + s)]; a += f.w * DT; x += Math.cos(a) * f.v * DT; y += Math.sin(a) * f.v * DT; if (AH.includes(s)) out.push(x, y); } return out; };
  const db: { c: number; i: number; feat: number[] }[] = []; clips.forEach((cl, c) => cl.f.forEach((f, i) => { if (i < cl.f.length - 30) db.push({ c, i, feat: [f.v * 0.5, ...future(cl, i)] }); }));
  const stick = (t: number) => { const seg = Math.floor(t / 2.2), r = Math.sin(seg * 12.9898) * 43758.5453; const fr = r - Math.floor(r); const dir = fr * 6.283; const spd = seg % 5 === 3 ? 0 : seg % 3 === 1 ? 1.4 : 3; return { dir, spd }; };
  type S = { k: number; x: number; y: number; a: number; c: number; i: number; trail: [number, number][]; costs: Float32Array; jumps: number; flash: number; desired: number[] };
  const init = (): S => ({ k: 0, x: 0, y: 0, a: 0, c: 8, i: 0, trail: [], costs: new Float32Array(db.length).fill(-1), jumps: 0, flash: -99, desired: [] });
  let st = init();
  const query = (s: S) => { const { dir, spd } = stick(s.k * DT); const out: number[] = []; let x = 0, y = 0, a = 0, v = clips[s.c].f[s.i].v; let rel = dir - s.a; rel = Math.atan2(Math.sin(rel), Math.cos(rel)); for (let k = 1; k <= 30; k++) { const turn = Math.max(-2.2, Math.min(2.2, (rel - a) * 3)); a += turn * DT; v += (spd - v) * 0.08; x += Math.cos(a) * v * DT; y += Math.sin(a) * v * DT; if (AH.includes(k)) out.push(x, y); } return [clips[s.c].f[s.i].v * 0.5, ...out]; };
  const step = (s: S) => { if (s.k % interval === 0) { const q = query(s); s.desired = q; let best = -1, bc = Infinity; const cur = db.findIndex((e) => e.c === s.c && e.i === s.i); if (cur >= 0) { bc = 0; for (let j = 0; j < q.length; j++) bc += (q[j] - db[cur].feat[j]) ** 2; best = cur; }
      for (let e = 0; e < db.length; e++) { const E = db[e]; let cost = 0; for (let j = 0; j < q.length; j++) cost += (q[j] - E.feat[j]) ** 2; s.costs[e] = cost; if (E.c === s.c && Math.abs(E.i - s.i) < 8) continue; if (cost < bc) { bc = cost; best = e; } }
      if (best >= 0 && (db[best].c !== s.c || db[best].i !== s.i)) { s.c = db[best].c; s.i = db[best].i; s.jumps++; s.flash = s.k; } }
    const f = clips[s.c].f[s.i]; s.a += f.w * DT; s.x += Math.cos(s.a) * f.v * DT; s.y += Math.sin(s.a) * f.v * DT; s.trail.push([s.x, s.y]); if (s.trail.length > 150) s.trail.shift();
    s.i++; if (s.i >= clips[s.c].f.length - 30) { s.i = 0; s.c = 8; } s.k++; };
  const goto = (k: number) => { if (k < st.k) st = init(); while (st.k < k) step(st); };
  const d: Demo = { frames: 900, fps: 30, aspect: 1.05, caption: "A character steered by a scripted stick: every 0.1 s the whole clip library is searched for the frame whose future path best matches the stick, and playback jumps there", render(ctx, w, h, k) {
    goto(k + 1); const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const topH = h * 0.6, S = Math.min(w, topH) / 9;
    const cx = w / 2, cy = topH / 2; const P = (x: number, y: number): [number, number] => [cx + (x - st.x) * S, cy - (y - st.y) * S];
    ctx.strokeStyle = c.line; ctx.lineWidth = 1; const gx = ((-st.x * S) % S + S) % S, gy = ((st.y * S) % S + S) % S; ctx.beginPath(); for (let x = gx; x < w; x += S) { ctx.moveTo(x, 0); ctx.lineTo(x, topH); } for (let y = gy; y < topH; y += S) { ctx.moveTo(0, y); ctx.lineTo(w, y); } ctx.stroke();
    ctx.strokeStyle = c.mut; ctx.lineWidth = 2; ctx.beginPath(); st.trail.forEach((p, i) => { const q = P(p[0], p[1]); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke();
    const local = (v: number[], col: string, dash: number[]) => { ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); let p = P(st.x, st.y); ctx.moveTo(p[0], p[1]); for (let j = 1; j < v.length; j += 2) { const lx = v[j], ly = v[j + 1]; const wx = st.x + Math.cos(st.a) * lx - Math.sin(st.a) * ly, wy = st.y + Math.sin(st.a) * lx + Math.cos(st.a) * ly; p = P(wx, wy); ctx.lineTo(p[0], p[1]); } ctx.stroke(); ctx.setLineDash([]); };
    if (st.desired.length) local(st.desired, c.a2, [6, 5]); const ci = Math.min(st.i, clips[st.c].f.length - 31); local([0, ...future(clips[st.c], ci)], c.a1, []);
    const me = P(st.x, st.y); ctx.fillStyle = k - st.flash < 6 ? c.a2 : c.a1; ctx.beginPath(); ctx.arc(me[0], me[1], 7, 0, 6.283); ctx.fill(); ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(me[0], me[1]); ctx.lineTo(me[0] + Math.cos(st.a) * 14, me[1] - Math.sin(st.a) * 14); ctx.stroke();
    const sk = stick(k * DT); ctx.strokeStyle = c.a3; ctx.lineWidth = 2; const sx = w - 34, sy = 34; ctx.beginPath(); ctx.arc(sx, sy, 20, 0, 6.283); ctx.stroke(); ctx.fillStyle = c.a3; ctx.beginPath(); ctx.arc(sx + Math.cos(sk.dir) * 16 * (sk.spd / 3), sy - Math.sin(sk.dir) * 16 * (sk.spd / 3), 5, 0, 6.283); ctx.fill(); text(ctx, "stick", sx, sy + 34, c.mut, 11, "center");
    text(ctx, "playing: " + clips[st.c].name + " frame " + st.i, 8, 18, c.ink, 12); text(ctx, "jumps so far: " + st.jumps, 8, 34, c.mut, 12);
    const y0 = topH + 8, rowH = (h - y0 - 22) / clips.length; let maxC = 0; for (const v of st.costs) if (v > maxC) maxC = v;
    db.forEach((E, e) => { const L = clips[E.c].f.length - 30, x = 70 + (E.i / L) * (w - 78), y = y0 + E.c * rowH; const v = st.costs[e] < 0 ? 1 : Math.sqrt(st.costs[e] / (maxC || 1)); ctx.fillStyle = c.a1; ctx.globalAlpha = 0.12 + 0.88 * (1 - v) ** 3; ctx.fillRect(x, y + 1, (w - 78) / L + 0.6, rowH - 2); }); ctx.globalAlpha = 1;
    clips.forEach((cl, i) => text(ctx, cl.name, 6, y0 + i * rowH + rowH * 0.75, c.mut, Math.min(11, rowH * 0.9)));
    { const L = clips[st.c].f.length - 30, x = 70 + (Math.min(st.i, L) / L) * (w - 78), y = y0 + st.c * rowH; ctx.strokeStyle = c.a2; ctx.lineWidth = 2; ctx.strokeRect(x - 3, y - 1, 6, rowH + 2); }
    text(ctx, "brighter = closer match at the last search", 8, h - 6, c.mut, 11); },
    extra(bar, refresh) { slider(bar, "search gap", 1, 15, 1, interval, (v) => { interval = v; st = init(); refresh(); }); } };
  return run(el, d, animated);
};
