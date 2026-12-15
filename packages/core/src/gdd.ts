// Game design document generator: the guided questions, the Markdown output, and the links between
// the GDD and the industry pipeline. Pure functions with no DOM or network use, shared by the page and the tests.
import pipeline from "../../../content/pipeline/pipeline.json" with { type: "json" };

export interface GddField { id: string; label: string; help: string; kind: "text" | "long" | "choice" | "multi"; options?: string[]; placeholder?: string }
export interface GddSection { id: string; title: string; intro: string; fields: GddField[]; phases: string[]; terms: string[]; cards: string[] }

const t = (id: string, label: string, help: string, placeholder = ""): GddField => ({ id, label, help, kind: "text", placeholder });
const l = (id: string, label: string, help: string, placeholder = ""): GddField => ({ id, label, help, kind: "long", placeholder });
const c = (id: string, label: string, help: string, options: string[]): GddField => ({ id, label, help, kind: "choice", options });
const m = (id: string, label: string, help: string, options: string[]): GddField => ({ id, label, help, kind: "multi", options });

export const GENRES = ["Platformer", "Puzzle", "Shooter", "Action adventure", "Role-playing", "Strategy", "Simulation", "Racing", "Fighting", "Roguelike", "Survival crafting", "Horror", "Rhythm", "Sports", "Visual novel", "Tower defence", "Sandbox", "Idle"];

export const GDD_SECTIONS: GddSection[] = [
  { id: "pitch", title: "Pitch and overview", intro: "What the game is, in a few sentences.", phases: ["concept"], terms: ["pitch", "vision", "player-fantasy"], cards: [], fields: [
    t("title", "Game title", "A working title is fine.", "Working title"),
    l("pitch", "One-sentence pitch", "The hook: what the player does and what makes it interesting.", "A short puzzle platformer where ..."),
    l("summary", "Short summary", "A paragraph on the experience, setting and what makes it different."),
    t("audience", "Target audience", "Who it is for, and comparable games.", "Players who enjoy ..."),
    t("usp", "What makes it different", "The one or two things players cannot get elsewhere.")] },
  { id: "genre", title: "Genre and player experience", intro: "The genre, camera and the feelings the game aims for.", phases: ["concept"], terms: ["MDA-framework", "aesthetics", "camera-system"], cards: ["camera.virtual-camera-rigs"], fields: [
    c("genre", "Main genre", "Pick the closest genre.", GENRES),
    t("subgenre", "Sub-genre or mix", "For example, Metroidvania with crafting."),
    c("camera", "Camera and view", "How the player sees the game.", ["2D side view", "2D top-down", "Isometric", "3D first person", "3D third person", "Fixed camera", "Other"]),
    m("feelings", "Intended feelings", "What players should feel.", ["Challenge", "Discovery", "Relaxation", "Tension", "Mastery", "Story", "Creativity", "Fellowship", "Competition"]),
    c("players", "Players", "How many people play together.", ["Single player", "Local multiplayer", "Online co-op", "Online competitive", "Asynchronous multiplayer"])] },
  { id: "pillars", title: "Design pillars", intro: "Three to five short statements that guide decisions.", phases: ["concept"], terms: ["design-pillar", "vision"], cards: [], fields: [
    l("pillars", "Pillars", "One pillar per line, for example: Every jump is readable.", "Pillar 1\nPillar 2\nPillar 3")] },
  { id: "core-loop", title: "Core loop", intro: "The repeated cycle of actions.", phases: ["pre-production", "prototype", "vertical-slice"], terms: ["core-loop", "moment-to-moment-gameplay", "reward-schedule"], cards: ["gameplay.horde-survival-auto-weapons"], fields: [
    l("loop", "Core loop steps", "One step per line, in order, for example: Explore, Fight, Loot, Upgrade.", "Explore\nFight\nLoot\nUpgrade"),
    l("moment", "Moment-to-moment play", "What the player does in any few seconds."),
    l("session", "Session shape", "How long a session lasts and what a session includes.")] },
  { id: "mechanics", title: "Mechanics and systems", intro: "The rules and systems the player interacts with.", phases: ["pre-production", "prototype", "production", "alpha"], terms: ["mechanics", "verb", "game-systems", "systemic-design"], cards: ["gameplay.effects-and-attributes"], fields: [
    l("verbs", "Player verbs", "Actions the player can take, one per line.", "Move\nJump\nDash"),
    l("mechanics", "Main mechanics", "Describe each main mechanic and how it works."),
    l("systems", "Supporting systems", "Combat, crafting, inventory, AI and other systems.")] },
  { id: "controls", title: "Controls and interface", intro: "Inputs, devices and on-screen information.", phases: ["prototype"], terms: ["input-rebinding", "HUD", "game-feel", "accessibility"], cards: ["gameplay.input-rebinding", "gameplay.stick-dead-zones"], fields: [
    m("devices", "Input devices", "Which inputs the game supports.", ["Keyboard and mouse", "Gamepad", "Touch", "Motion"]),
    l("controls", "Control scheme", "Which input does what."),
    l("ui", "HUD and menus", "What information is shown and how menus are organised.")] },
  { id: "progression", title: "Progression", intro: "How the player grows and unlocks content.", phases: ["production", "alpha", "beta"], terms: ["progression", "progression-curve", "unlock", "skill-tree"], cards: ["gameplay.level-up-stat-growth", "gameplay.meta-progression-unlock-tree"], fields: [
    l("progression", "Player progression", "Levels, skills, equipment or abilities, and how they are earned."),
    l("unlocks", "Unlocks and pacing", "What unlocks when, and how long it takes.")] },
  { id: "economy", title: "Economy and balance", intro: "Resources, rewards and how they stay balanced.", phases: ["production", "beta"], terms: ["game-economy", "sources-and-sinks", "balancing", "loot-table"], cards: ["gameplay.shop-and-stacked-bag", "gameplay.loot-drops-with-rarity-beams", "tooling.headless-balance-bots"], fields: [
    l("resources", "Resources and currencies", "What resources exist and what they are used for."),
    l("sources", "Sources and sinks", "Where resources come from and where they are spent or lost."),
    l("balance", "Balance goals", "What fair and interesting looks like for this game.")] },
  { id: "levels", title: "Levels and world", intro: "The structure of levels and the world.", phases: ["vertical-slice", "production"], terms: ["level-design", "greyboxing", "level-flow", "procedural-level"], cards: ["geometry.convex-brush-subtraction", "procedural.dungeon-architect"], fields: [
    c("structure", "World structure", "How levels are organised.", ["Linear levels", "Hub and levels", "Open world", "Procedural runs", "Single arena or board"]),
    l("levels", "Level list or world description", "Planned areas, their themes and what they teach or test."),
    l("guidance", "Guidance and difficulty", "How players find their way, and how difficulty changes.")] },
  { id: "narrative", title: "Narrative", intro: "Story, characters and how story is delivered.", phases: ["production"], terms: ["narrative-design", "worldbuilding", "branching-narrative", "environmental-storytelling"], cards: ["gameplay.dialogue-scripting", "gameplay.quest-log-and-objectives"], fields: [
    l("story", "Story summary", "The premise and main events, if the game has a story."),
    l("characters", "Characters", "Main characters and their roles."),
    l("delivery", "How story is told", "Cutscenes, dialogue, environmental storytelling, choices.")] },
  { id: "art", title: "Art direction", intro: "The visual style.", phases: ["vertical-slice", "production"], terms: ["art-direction", "style-guide", "silhouette"], cards: ["rendering.toon-shading-outlines", "rendering.pbr-brdf"], fields: [
    t("style", "Visual style", "For example, low-poly, pixel art, stylised or realistic."),
    l("artrefs", "Look and references", "Colours, shapes, lighting and comparable looks."),
    l("artneeds", "Art needs", "Main asset types and rough amounts.")] },
  { id: "audio", title: "Audio", intro: "Music and sound.", phases: ["vertical-slice", "production"], terms: ["audio-direction", "adaptive-music", "sfx"], cards: ["audio.adaptive-music-as-code", "audio.procedural-sfx-synthesis"], fields: [
    l("music", "Music", "Style, and whether music adapts to gameplay."),
    l("sound", "Sound effects and voice", "Key sounds, and whether there is voice acting.")] },
  { id: "tech", title: "Technology and engine", intro: "Engine, tools and technical needs.", phases: ["pre-production", "vertical-slice"], terms: ["game-engine", "version-control", "continuous-integration", "frame-budget"], cards: ["tooling.fixed-timestep", "engine.hot-reload"], fields: [
    t("engine", "Engine or framework", "For example, a commercial engine, an open-source engine or a custom one."),
    l("techneeds", "Technical needs and risks", "Features that are technically hard, performance targets, online features."),
    l("tools", "Tools and pipeline", "Editors, version control, build automation.")] },
  { id: "platforms", title: "Platforms", intro: "Where the game will run.", phases: ["concept", "beta", "release-candidate", "launch"], terms: ["platform", "certification", "porting", "accessibility"], cards: [], fields: [
    m("platforms", "Target platforms", "Pick all that apply.", ["PC", "Console", "Mobile", "Web", "VR"]),
    l("platformnotes", "Platform notes", "Performance targets, certification needs, input differences."),
    l("accessibility", "Accessibility", "Planned accessibility options.")] },
  { id: "monetisation", title: "Business and monetisation", intro: "How the game earns money, if it does.", phases: ["release-candidate", "launch", "live-ops"], terms: ["monetisation", "premium-game", "free-to-play", "live-ops"], cards: [], fields: [
    c("model", "Business model", "How the game makes money.", ["Premium (paid upfront)", "Free-to-play", "Free", "Subscription", "Ads", "Not decided"]),
    l("monetisation", "Monetisation details", "Prices, purchases, DLC or passes, and any limits you set.")] },
  { id: "scope", title: "Scope and milestones", intro: "How big the game is and how production is planned. The milestones follow the industry pipeline phases.", phases: ["pre-production", "production", "alpha"], terms: ["scope", "milestone", "exit-criteria", "sustainable-planning"], cards: [], fields: [
    t("team", "Team", "Who is making it.", "For example: solo, or 4 people"),
    t("timeline", "Overall timeline", "Rough total time.", "For example: 9 months"),
    c("teamsize", "Team type", "Used to tailor the milestone notes.", ["Solo or small team", "Mid-size studio", "Large studio"]),
    l("scope", "Scope", "Content amounts: levels, characters, hours of play, and what is out of scope.")] },
  { id: "risks", title: "Risks", intro: "What could go wrong and how to handle it.", phases: ["pre-production", "live-ops"], terms: ["risk-register", "scope-creep", "kill-criteria"], cards: [], fields: [
    l("risks", "Risks and responses", "One risk per line, with its response.", "Risk: ... Response: ...")] },
];

export interface Phase { id: string; name: string; short: string; purpose: string; outputs: string[]; exit: string[]; roles: string[]; gdd: string[]; terms: string[]; cards: string[] }
export const PHASES = (pipeline as any).phases as Phase[];
export const PIPELINE = pipeline as any;

export interface Milestone { phase: string; deliverables: string; exit: string; timing: string }
export interface GddDraft { answers: Record<string, string | string[]>; milestones: Milestone[]; suggestions?: boolean }

export function defaultMilestones(): Milestone[] {
  return PHASES.map((p) => ({ phase: p.id, deliverables: p.outputs.join("\n"), exit: p.exit.join("\n"), timing: "" }));
}
export function emptyDraft(): GddDraft { return { answers: {}, milestones: defaultMilestones(), suggestions: true }; }

const val = (d: GddDraft, id: string): string => { const v = d.answers[id]; return Array.isArray(v) ? v.join(", ") : (v ?? "").trim(); };
const lines = (s: string) => s.split(/\n+/).map((x) => x.replace(/^\s*([-*]|\d+[.)])\s*/, "").trim()).filter(Boolean);
const bullets = (s: string) => lines(s).map((x) => "- " + x).join("\n");

/** Which GDD sections each pipeline phase needs, taken from the phase data. */
export function sectionsForPhase(phaseId: string): string[] { return PHASES.find((p) => p.id === phaseId)?.gdd ?? []; }

export function completion(d: GddDraft) {
  const fields = GDD_SECTIONS.flatMap((s) => s.fields);
  const filled = fields.filter((f) => val(d, f.id)).length;
  return { filled, total: fields.length, percent: Math.round((filled / fields.length) * 100) };
}

export interface Suggest { terms: string[]; cards: string[] }
const GENRE_HINTS: Record<string, Suggest> = {
  "Platformer": { terms: ["coyote-time", "jump-timing", "game-feel"], cards: ["gameplay.platformer-game-feel", "camera.platformer-camera", "physics.character-controller"] },
  "Puzzle": { terms: ["puzzle-design", "teachability"], cards: ["gameplay.crate-push-puzzle-rules", "gameplay.pull-the-pin-rescue-puzzle"] },
  "Shooter": { terms: ["aim-assist", "hitscan"], cards: ["rendering.particle-system-emitters", "gameplay.bullet-pattern-emitter"] },
  "Role-playing": { terms: ["quest", "stats", "inventory"], cards: ["gameplay.quest-log-and-objectives", "gameplay.dialogue-choices-with-flags", "gameplay.grid-inventory"] },
  "Strategy": { terms: ["turn-based", "fog-of-war"], cards: ["gameplay.grid-movement-and-attack-range", "gameplay.fog-of-war-explored-tiles"] },
  "Roguelike": { terms: ["roguelike", "permadeath", "meta-progression", "procedural-level"], cards: ["procedural.branching-run-map", "gameplay.upgrade-draft", "gameplay.meta-progression-unlock-tree"] },
  "Survival crafting": { terms: ["crafting", "sandbox"], cards: ["gameplay.crafting-recipes-and-discovery", "gameplay.grid-inventory"] },
  "Racing": { terms: ["vehicle-physics", "replay"], cards: ["physics.vehicle-suspension", "physics.kart-drift-charge-boost", "gameplay.seeded-replay-and-ghost"] },
  "Rhythm": { terms: ["rhythm-game", "beat-synchronisation"], cards: ["gameplay.rhythm-beat-judging", "audio.lookahead-scheduling"] },
  "Tower defence": { terms: ["tower-defence", "wave"], cards: ["gameplay.tower-defense-waves-and-placement", "ai.flow-field-pathfinding"] },
  "Sandbox": { terms: ["sandbox", "emergent-gameplay", "voxel"], cards: ["voxels.binary-greedy-meshing", "terrain.blast-carved-destructible-ground"] },
  "Simulation": { terms: ["simulation", "game-economy"], cards: ["gameplay.farming-plots-and-seasons"] },
  "Horror": { terms: ["lighting-design", "adaptive-music"], cards: ["gameplay.torchlight-risk-tiers", "audio.freeverb-reverb"] },
  "Fighting": { terms: ["combo", "rollback-netcode", "input-buffering"], cards: ["gameplay.motion-input-recognition", "networking.rollback"] },
  "Visual novel": { terms: ["dialogue-tree", "branching-narrative"], cards: ["gameplay.dialogue-scripting", "ui.typewriter-dialogue-box"] },
  "Action adventure": { terms: ["combat-design", "exploration"], cards: ["gameplay.sword-swing-arc-combos", "camera.third-person-camera"] },
  "Sports": { terms: ["game-ai", "local-multiplayer"], cards: ["ai.steering-behaviours"] },
  "Idle": { terms: ["idle-game", "incremental-game"], cards: ["gameplay.level-up-stat-growth"] },
};
const KEYWORD_HINTS: [RegExp, Suggest][] = [
  [/voxel/i, { terms: ["voxel", "greedy-meshing", "chunk"], cards: ["voxels.binary-greedy-meshing", "voxels.voxel-aabb-sweep"] }],
  [/craft/i, { terms: ["crafting"], cards: ["gameplay.crafting-recipes-and-discovery"] }],
  [/stealth/i, { terms: ["AI-perception", "line-of-sight"], cards: ["ai.stealth-vision-cones", "ai.monster-senses"] }],
  [/procedural|generat/i, { terms: ["procedural-generation", "seed"], cards: ["procedural.pcg-random", "procedural.dungeon-architect"] }],
  [/online|multiplayer|co-?op|pvp/i, { terms: ["multiplayer", "client-side-prediction", "latency"], cards: ["networking.client-side-prediction", "networking.snapshot-interpolation"] }],
  [/deck|card/i, { terms: ["deck-building"], cards: ["gameplay.deck-building-card-battle"] },],
  [/inventor/i, { terms: ["inventory"], cards: ["gameplay.grid-inventory"] }],
  [/turn[- ]based/i, { terms: ["turn-based"], cards: ["ui.turn-order-bar", "gameplay.energy-turn-system"] }],
  [/destruct/i, { terms: ["destruction"], cards: ["physics.breakable-props-and-debris", "terrain.blast-carved-destructible-ground"] }],
  [/dialogue|conversation/i, { terms: ["dialogue-system"], cards: ["gameplay.dialogue-choices-with-flags"] }],
  [/water|ocean|swim/i, { terms: ["water-rendering", "buoyancy"], cards: ["water.gerstner-waves", "physics.wave-probe-buoyancy"] }],
  [/terrain|planet|open world/i, { terms: ["terrain-generation", "level-streaming"], cards: ["terrain.world-map-generation", "terrain.cdlod-quadtree"] }],
];

/** Suggests vocabulary terms and registry cards for the chosen genre, mechanics and answers. Unknown ids are dropped by `known`. */
export function suggest(d: GddDraft, known?: { terms: Set<string>; cards: Set<string> }): Suggest {
  const terms: string[] = [], cards: string[] = [];
  const add = (s?: Suggest) => { if (!s) return; terms.push(...s.terms); cards.push(...s.cards); };
  add(GENRE_HINTS[val(d, "genre")]);
  const text = ["subgenre", "mechanics", "verbs", "systems", "structure", "summary", "pitch", "techneeds"].map((k) => val(d, k)).join(" ");
  for (const [re, s] of KEYWORD_HINTS) if (re.test(text)) add(s);
  const players = val(d, "players"); if (/Online/.test(players)) add({ terms: ["multiplayer", "latency"], cards: ["networking.client-side-prediction"] });
  if (/Asynchronous/.test(players)) add({ terms: ["asynchronous-multiplayer"], cards: ["gameplay.seeded-replay-and-ghost"] });
  const plats = d.answers.platforms; if (Array.isArray(plats) && plats.includes("Console")) add({ terms: ["certification", "technical-requirements"], cards: [] });
  if (Array.isArray(plats) && plats.includes("Web")) add({ terms: ["progressive-web-app", "webgpu"], cards: [] });
  const fix = (xs: string[], set?: Set<string>) => [...new Set(xs.map((x) => x.toLowerCase()))].filter((x) => !set || set.has(x));
  const fixCards = (xs: string[]) => [...new Set(xs)].filter((x) => !known || known.cards.has(x));
  return { terms: fix(terms, known?.terms), cards: fixCards(cards) };
}

const mdEscape = (s: string) => s.replace(/\r/g, "");

/** The GDD as Markdown. `names` maps ids to display names for suggested terms and cards. */
export function toMarkdown(d: GddDraft, names?: { term?: (id: string) => string; card?: (id: string) => string }, known?: { terms: Set<string>; cards: Set<string> }): string {
  const title = val(d, "title") || "Untitled game";
  const out: string[] = [`# ${title}: game design document`, ""];
  const pitch = val(d, "pitch"); if (pitch) out.push("> " + pitch.replace(/\n+/g, " "), "");
  out.push("## Contents", "");
  GDD_SECTIONS.forEach((s, i) => out.push(`${i + 1}. ${s.title}`));
  if (d.suggestions !== false) out.push(`${GDD_SECTIONS.length + 1}. Suggested vocabulary and registry cards`);
  out.push("");
  GDD_SECTIONS.forEach((s, i) => {
    out.push(`## ${i + 1}. ${s.title}`, "");
    const phases = s.phases.map((p) => PHASES.find((x) => x.id === p)?.name ?? p);
    out.push(`*Most relevant pipeline phases: ${phases.join(", ")}.*`, "");
    for (const f of s.fields) {
      const v = val(d, f.id);
      if (f.id === "title") { out.push(`**${f.label}:** ${v || "Untitled game"}`, ""); continue; }
      if (!v) { out.push(`**${f.label}:** _To be decided._`, ""); continue; }
      if (f.kind === "long" && lines(v).length > 1) out.push(`**${f.label}:**`, "", f.id === "loop" ? lines(v).map((x, k) => `${k + 1}. ${x}`).join("\n") : bullets(v), "");
      else out.push(`**${f.label}:** ${mdEscape(v)}`, "");
    }
    if (s.id === "scope") {
      out.push("### Milestones by pipeline phase", "");
      out.push("| Phase | Target timing | Deliverables | Exit criteria |", "| --- | --- | --- | --- |");
      const cell = (x: string) => lines(x).join("; ").replace(/\|/g, "\\|") || "To be decided.";
      for (const ms of d.milestones) { const p = PHASES.find((x) => x.id === ms.phase); out.push(`| ${p?.name ?? ms.phase} | ${ms.timing.trim() || "To be decided."} | ${cell(ms.deliverables)} | ${cell(ms.exit)} |`); }
      out.push("");
    }
  });
  if (d.suggestions !== false) {
    const s = suggest(d, known);
    out.push(`## ${GDD_SECTIONS.length + 1}. Suggested vocabulary and registry cards`, "");
    out.push(s.terms.length ? "**Vocabulary:** " + s.terms.map((x) => names?.term?.(x) ?? x).join(", ") : "**Vocabulary:** Choose a genre to get suggestions.", "");
    if (s.cards.length) out.push("**Registry cards:**", "", ...s.cards.map((x) => `- ${names?.card?.(x) ?? x} (${x})`), "");
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

export function fileName(d: GddDraft) { const s = (val(d, "title") || "game-design-document").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); return (s || "game-design-document") + "-gdd.md"; }
