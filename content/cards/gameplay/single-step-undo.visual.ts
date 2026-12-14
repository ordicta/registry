import { define, backdrop, tag, pal, dot, glowLine, rrect, clamp, mix, rng } from "../../../packages/visuals/src/kit.ts";
// One-step undo, run for real on a tiny turn-based state: a scripted sequence of actions is applied through wrapped action
// functions. Build and move store a record of only the fields they change; every other action clears the record first.
// Undo restores funds, unit ids and positions exactly. The panel shows the board, funds, the current undo record and a log.
type U = { id: number; x: number; y: number; acted: boolean; owner: number };
type S0 = { units: U[]; funds: number; nextId: number };
type Snap = { st: S0; rec: string; log: string; canUndo: boolean };
function run() { const s: S0 = { units: [{ id: 1, x: 1, y: 2, acted: false, owner: 0 }, { id: 2, x: 6, y: 2, acted: false, owner: 1 }], funds: 9000, nextId: 3 }; let rec: any = null; const out: Snap[] = [];
  const snap = (log: string) => out.push({ st: structuredClone(s), rec: rec ? (rec.kind === "build" ? "build: unit " + rec.unit.id + ", funds " + rec.funds + ", next id " + rec.nextId : "move: unit " + rec.unit.id + " from " + rec.from.join(",") + " to " + rec.to.join(",")) : "none", log, canUndo: !!rec });
  const wrap = (f: () => void) => () => { rec = null; f(); };
  const build = () => { rec = null; const u = { id: s.nextId, x: 0, y: 0, acted: true, owner: 0 }; rec = { kind: "build", unit: u, funds: s.funds, nextId: s.nextId }; s.funds -= 1000; s.nextId++; s.units.push(u); };
  const move = (u: U, x: number, y: number) => { rec = null; rec = { kind: "move", unit: u, from: [u.x, u.y], to: [x, y], keep: u.acted }; u.x = x; u.y = y; u.acted = true; };
  const undo = () => { if (!rec) return; if (rec.kind === "build") { s.units.splice(s.units.indexOf(s.units.find((q) => q.id === rec.unit.id)!), 1); s.funds = rec.funds; s.nextId = rec.nextId; } else { const u = s.units.find((q) => q.id === rec.unit.id)!; u.x = rec.from[0]; u.y = rec.from[1]; u.acted = rec.keep; } rec = null; };
  const attack = wrap(() => { s.units[1].x += 0; });
  snap("start of turn");
  build(); snap("build a unit for 1000"); undo(); snap("undo build: refund, id back");
  const u = s.units[0]; move(u, 4, 2); snap("move unit 1 to 4,2"); undo(); snap("undo move: back to 1,2");
  move(u, 5, 2); snap("move unit 1 to 5,2"); attack(); snap("attack: record cleared, move now final");
  build(); snap("build again"); return out; }
export default define<{ snaps: Snap[] }>({ domain: "gameplay", seed: 2, params: { actions: 8, unitCost: 1000 }, illustrative: false, animated: true, seconds: 12, stillAt: 0.82,
  alt: "A small grid board with a blue unit, a red enemy and a factory square, beside a panel showing funds, the next unit id and the current undo record. Step by step a unit is built and undone (funds go back to 9000), the blue unit moves and is moved back, moves again, then attacks, after which the undo record reads none and the move stays. A log lists each action.",
  setup() { return { snaps: run() }; },
  draw(g, S) { backdrop(g, "gameplay", false); const { ctx } = g; const p = pal("gameplay"); const i = Math.min(S.snaps.length - 1, Math.floor(g.t * S.snaps.length)); const sn = S.snaps[i]; const gx = 30, gy = 80, c = 36;
    for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) { ctx.fillStyle = x === 0 && y === 0 ? "#ffd36b40" : "#ffffff10"; ctx.fillRect(gx + x * c, gy + y * c, c - 2, c - 2); }
    for (const u of sn.st.units) { ctx.fillStyle = u.owner ? "#ff6b6b" : p.glow; rrect(ctx, gx + u.x * c + 6, gy + u.y * c + 6, c - 14, c - 14, 5); ctx.fill(); tag(g, String(u.id), gx + u.x * c + c / 2 - 1, gy + u.y * c + c / 2 + 3, { size: 9, align: "center", color: "#000" }); }
    tag(g, "factory", gx + 2, gy - 8, { size: 8 }); const px = 340; tag(g, "funds " + sn.st.funds + "   next id " + sn.st.nextId, px, 92, { size: 11, maxW: 280 }); tag(g, "undo record: " + sn.rec, px, 120, { size: 10, maxW: 280, color: sn.canUndo ? "#9cf0a8" : "#8b9bb0" });
    for (let k = 0; k <= i; k++) tag(g, (k === i ? "> " : "  ") + S.snaps[k].log, px, 160 + k * 20, { size: 10, maxW: 280, color: k === i ? "#ffffff" : "#8b9bb0" });
    tag(g, "only a fresh build or a plain move can be taken back", 18, 22, { maxW: 500 }); } });
