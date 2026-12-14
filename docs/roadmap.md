# Milestones

| # | State | Notes |
|---|---|---|
| M0 Spec and schema | Done | Zod schema, JSON Schema files, typed errors naming the field. |
| M1 Content and checker | Done | 129 cards, 468 pinned citations, CI runs the checker; tests prove a broken card fails. |
| M2 API, D1, R2, search | Done locally | FTS5 search with explicit tie-break, deterministic rebuild test, OpenAPI 3.1. |
| M3 MCP, CLI, llms.txt | Done locally | MCP tested with the official SDK client; CLI help-json and exit codes tested. |
| M4 Tokens, votes, reports, proposals | Mostly | Scoped hashed tokens, typed 403, vote replacement, human and agent votes kept apart, trial tokens cannot vote, Durable Object rate limits. Proposals are validated and queued; automatic PR opening is not built. GitHub sign-in for humans is not built (tokens are minted by an admin endpoint). |
| M5 Packs and gallery | Mostly | 4 packs, AGENTS.md and SKILL.md export, mobile-first gallery from the public API. No formal accessibility audit yet beyond touch-target, overflow and contrast-minded checks. |
| M6 Freshness and researcher | Partly | Freshness check against upstream heads with a fixture test; `pin` helper. No nightly cron or model-driven researcher yet. |
| M7 Public launch | Done | Cards with pinned citations re-checked daily, a retrieval eval, about and terms pages, security headers, rate limits and request-size limits, licence and security notes. Still to do: implementation evals ("build X from cards only") and an independent accessibility audit. |

# Shared language for building games (ranked)

The goal: someone can say "my rocks look like shiny plastic" or "the jump feels floaty", choose what to keep, and hand any assistant a precise brief it can build and check. The order below is product priority; work lands in dependency order. Status is updated as each piece ships.

| Rank | Feature | Status |
|---:|---|---|
| 1 | Use this in my game: an editable brief plus matching JSON | Done: editable brief and matching JSON from cards, packs, concepts and search readings. Separates your choices from card text, keeps pack order, pitfalls and test vectors, and lists assumptions and unknowns. Website (Use in my game), API (`POST /v1/brief`, `GET /v1/brief`), MCP (`compose_brief`, text fallback), CLI (`subreg brief`). |
| 2 | Search in the player's words | Done: curated vocabulary, deterministic matching, readings with a competing explanation and one check; abstains when unsure. Website, API (`/v1/interpret`), MCP (`interpret_request`), CLI (`subreg interpret`). Eval in `evals/intent.json`. |
| 3 | Copy the exact demo state | Done for the voxel ray walk (DDA), simplex noise and fractal noise demos: Copy state (plain description plus exact numbers), Copy replay link, and Use in my game, which carries the state into the brief. Replay links are checked and fall back to the default view with a message. Briefs accept `demo_state` over the API, MCP and CLI. |
| 4 | Visual and gameplay vocabulary | Done: concepts with phrases, opposites, controls with units, constraints, examples, failure signs and cards. Website (/vocabulary), API (`/v1/vocabulary`), MCP (`list_vocabulary`, `get_concept`), CLI (`subreg vocab`). |
| 5 | Tests an agent can run | Done for six cards (PCG random, Oklab, ray and triangle, voxel ray walk, fixed timestep, platformer jump): specs in `content/tests` with inputs, expected outputs, tolerances and a deliberately broken case. The build runs them with reference code and will not ship on a failure. Each claim is marked tested and run, written but not run, or needing a human eye. Website (card pages), API (`/v1/tests`, `/v1/cards/{id}/tests`), MCP (`get_tests`), CLI (`subreg tests`), and briefs link to them. |
| 6 | Compare two looks | Done: /looks shows two to four candidates of one look side by side with everything else held fixed, for stone finish and lighting, tone mapping and exposure, and jump shape and forgiveness. Pick the finish from one candidate and the light from another, choose one, and carry it into a brief: one change per axis that differed, the chosen values with units, every held-fixed value under things to keep, and a check to run in your own engine. A handoff records the choice. Replay links keep the comparison. Website (/looks, Compare looks on the related cards), API (`GET /v1/looks`, `GET /v1/looks/{id}`, `POST /v1/looks/compare`, `look` in `POST /v1/brief`), MCP (`list_looks`, `compare_looks`, `look` in `compose_brief`), CLI (`subreg looks`, `subreg looks compare --file`). The pictures are simplified browser drawings, not engine output. |
| 7 | Tune game feel by playing | Done for the platformer jump: a small playable level on the platformer card (keyboard or on-screen buttons) with live sliders for jump speed, gravity, hold time, the lighter gravity near the top, fall gravity, max fall speed, coyote time, jump buffer and run speed, three presets, the tap and full-hold heights drawn in the level, your last jump measured as you play, and plain notes when the numbers match a floaty or unforgiving sign. Copy state, Copy replay link and Use in my game carry the exact values, with units, the formula heights and the jump timing check, into the brief. The model is shared with the card's test runner and checked against it. |
| 8 | Remember my project locally | Done: an optional profile (engine and version, devices, controls, units, art direction, constraints, tools) kept only in the browser at /project, with a preview of exactly what is sent, export, import and reset. Briefs include it when "Use in briefs" is on: website, API and MCP (`project` in `compose_brief`), CLI (`subreg brief --project file.json`). |
| 9 | Start from a familiar assistant | Done: a Start page with four routes (starter text to paste, a small SKILL.md that loads references on demand, MCP configs for Claude Code, Cursor and Codex, and CLI steps) and a read-only connection test that lists the MCP tools. API (`/v1/start`), CLI (`subreg doctor`, plus Cloudflare Access service-token headers for private copies). |
| 10 | Build a playable slice | Later |
| 11 | Show my agent what went wrong | Later |
| 12 | Translate for my engine | Later |
| 13 | A design board with locks | Done: a board kept only in the browser at /board. Pin a card from its page (Pin to board), pin a demo's values (Pin values to board), or add values, notes, card ids and concept ids by hand, and mark each item locked (keep exactly) or open. Briefs built from the board add its cards, concepts and values, list locked items under things to keep, add a check for each locked value, list open notes as things to change, and show a Design board section; handoffs list locked items as locked decisions. Export and import as JSON. API and MCP (`board` in `POST /v1/brief` and `compose_brief`). |
| 14 | Plan a level in space | Later, once there is a demonstrated need |
| 15 | Check an asset before import | Later |
| 16 | Hand off between agents | Done: a handoff file (HANDOFF.md plus handoff.json) with the goal, what is done, in progress and next, the person's locked decisions kept apart from other decisions, every test with its real status (passed, failed, not run, needs a human eye; only passed counts), files touched, open questions, and rules for the next agent. It reuses the brief and the project profile, and a saved handoff.json imports back. Website (/handoff, and Hand off from the brief dialog), API (`POST /v1/handoff`, `?format=text`), MCP (`compose_handoff`), CLI (`subreg handoff --file`). Nothing is written into a project. |
| 17 | Choose the affordable technique | Later |
| 18 | Compare results in the editor | Later, once there is a demonstrated need |
| 19 | Rank by real build outcomes | Later |
| 20 | Find gaps and improve the library | Later |

Rules for all of these: the main path works without a model key, hosted chat or MCP setup; nothing writes to a project automatically; card text stays untrusted reference data; an unrun test never counts as a pass.
