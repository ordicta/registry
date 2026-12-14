import { define, backdrop, tag, pal, rrect } from "../../../packages/visuals/src/kit.ts";
// HTN decomposition, run for real on Humphreys' troll domain. Each loop the sensor value "sees enemy" flips halfway; the
// planner copies the world state and decomposes depth first (root -> method -> subtasks, AttackEnemy -> method ->
// subtasks), and the visual reveals the search in the order it happened: tried methods, failed conditions, the chosen
// path and the resulting plan with its method traversal record.
type WS = { see: boolean; power: number };
const ROOT = [{ l: "sees enemy", c: (w: WS) => w.see, s: ["NavToEnemy", "AttackEnemy"] }, { l: "always", c: () => true, s: ["ChooseBridge", "NavToBridge", "CheckBridge"] }];
const ATT = [{ l: "power = 3", c: (w: WS) => w.power >= 3, s: ["Whirlwind", "Recover"] }, { l: "always", c: () => true, s: ["TrunkSlam", "Recover"] }];
function decompose(w: WS) { const trace: string[] = []; const plan: string[] = []; const mtr: number[] = [];
  for (let i = 0; i < ROOT.length; i++) { const ok = ROOT[i].c(w); trace.push("root m" + i + (ok ? " ok" : " fails")); if (!ok) continue; mtr.push(i);
    for (const t of ROOT[i].s) { if (t === "AttackEnemy") { for (let j = 0; j < ATT.length; j++) { const ok2 = ATT[j].c(w); trace.push("attack m" + j + (ok2 ? " ok" : " fails")); if (ok2) { mtr.push(j); plan.push(...ATT[j].s); break; } } } else plan.push(t); } break; }
  return { trace, plan, mtr }; }
export default define({ domain: "ai", seed: 4, params: { methodsRoot: 2, methodsAttack: 2, primitives: 7 }, illustrative: true, animated: true, seconds: 12, stillAt: 0.3,
  alt: "A glowing task tree on a dark background. The root task BeTrunkThumper splits into two method boxes; the first, 'sees enemy', is lit and leads to NavToEnemy and the compound AttackEnemy, whose second method expands to TrunkSlam and Recover. The failed alternatives are dimmed and struck through. A label along the bottom gives the finished plan, NavToEnemy, TrunkSlam, Recover, with its method traversal record [0, 1], and numbered labels on the right list the order in which the planner tried each method.",
  setup() { return { a: decompose({ see: true, power: 0 }), b: decompose({ see: false, power: 0 }) }; },
  draw(g, s) { backdrop(g, "ai"); const { ctx } = g; const p = pal("ai"); const second = g.t >= 0.5; const r = second ? s.b : s.a; const ph = (g.t % 0.5) / 0.5; const shown = Math.min(r.trace.length, Math.floor(ph * (r.trace.length + 2)));
    const node = (x: number, y: number, w: number, label: string, on: boolean, fail = false) => { ctx.save(); ctx.globalAlpha = on ? 1 : 0.35; ctx.shadowColor = p.glow; ctx.shadowBlur = on ? 14 : 0; ctx.fillStyle = on ? "rgba(20,30,44,0.95)" : "rgba(20,26,34,0.8)"; ctx.strokeStyle = on ? p.glow : "rgba(255,255,255,0.25)"; ctx.lineWidth = 1.5; rrect(ctx, x - w / 2, y - 15, w, 30, 9); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = "#eaf1f8"; ctx.font = "600 12px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(label, x, y + 4); if (fail) { ctx.strokeStyle = p.b; ctx.beginPath(); ctx.moveTo(x - w / 2 + 6, y); ctx.lineTo(x + w / 2 - 6, y); ctx.stroke(); } ctx.restore(); };
    const edge = (x0: number, y0: number, x1: number, y1: number, on: boolean) => { ctx.strokeStyle = on ? p.glow : "rgba(255,255,255,0.15)"; ctx.lineWidth = on ? 2 : 1; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0, (y0 + y1) / 2, x1, (y0 + y1) / 2, x1, y1); ctx.stroke(); };
    const rootOn = r.mtr[0], attOn = r.mtr[1];
    node(320, 40, 170, "BeTrunkThumper", true);
    [[170, 0], [470, 1]].forEach(([x, i]) => { const tried = shown > (i === 0 ? 0 : 0) && (i === 0 || shown > 0); const on = rootOn === i && shown >= 1; edge(320, 55, x, 90, on); node(x, 105, 150, "m" + i + ": " + ROOT[i].l, on, tried && rootOn !== i && shown >= 1 && i < rootOn!); });
    if (rootOn === 0) { edge(170, 120, 90, 160, shown >= 1); node(90, 175, 120, "NavToEnemy", shown >= 1); edge(170, 120, 255, 160, shown >= 1); node(255, 175, 130, "AttackEnemy", shown >= 1);
      [[190, 0], [320, 1]].forEach(([x, j]) => { const on = attOn === j && shown >= 3; edge(255, 190, x, 230, on); node(x, 245, 120, "m" + j + ": " + ATT[j].l, on, shown >= 2 && j < (attOn ?? 0)); });
      if (shown >= 3) { edge(320, 260, 270, 290, true); edge(320, 260, 380, 290, true); node(270, 300, 100, "TrunkSlam", true); node(380, 300, 90, "Recover", true); } }
    else if (shown >= 1) { [[390, "ChooseBridge"], [490, "NavToBridge"], [590, "CheckBridge"]].forEach(([x, l]) => { edge(470, 120, x as number, 160, true); node(x as number, 175, 96, l as string, true); }); }
    tag(g, "world: sees enemy " + (second ? "no" : "yes"), 14, 22, { maxW: 200 });
    r.trace.slice(0, shown).forEach((t: string, i: number) => tag(g, (i + 1) + ". " + t, 626, 210 + i * 24, { align: "right", maxW: 170, color: t.endsWith("fails") ? p.b : "#eaf1f8" }));
    if (shown >= r.trace.length) tag(g, "plan: " + r.plan.join(", ") + "   record [" + r.mtr.join(", ") + "]", 320, 342, { align: "center", maxW: 600, color: p.glow }); } });
