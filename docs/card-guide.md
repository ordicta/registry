# Card guide

A card explains one subsystem well enough that an agent can build its own version after reading the cited code.

Front matter fields: `id`, `title`, `summary` (one sentence), `domain`, `tags`, `status` (draft, reviewed, verified-by-use), `references`, `related`, `provenance`, `updated`. The JSON Schema is in `schemas/card.v1.json`.

References:

- `kind: code` needs `repo`, `commit` (full SHA), `path`, `lines` [start, end], `sha256` of those lines joined with newlines, `licence` and a one-line `note`.
- `kind: doc` needs `title` and `url` for papers, talks and docs. `pnpm check --links` fetches them.

Review states: agents may only write `draft`. A human sets `reviewed`. `verified-by-use` needs at least one "worked" outcome report from a real build.

Seed provenance: `engine-research-2026-12-13` cards come from sources in Ordicta's engine research notes; `open-source-survey-2026-12-13` cards come from a survey of well-known open-source engines and libraries. All 45 seed cards, the 5 cards added on 13 Dec 2026 (seed `open-source-survey-2026-12-13`, sources in `content/sources/card-additions-2026-12-13.yaml`) the 80 added on 14 Dec 2026 (same seed, sources in `content/sources/card-additions-2026-12-14.yaml`) and the 40 added on 15 Dec 2026 (same seed, sources in `content/sources/card-additions-2026-12-15.yaml`) are `draft` and `unreviewed`.

## Technique visual (required)

Every card has a picture made by running its technique, not an icon. The checker fails a card without one.

1. Write `content/cards/<domain>/<slug>.visual.ts` next to the card. It default-exports `define({...})` from `packages/visuals/src/kit.ts` with `domain`, `seed`, `params`, `illustrative` (true when the code is a simplified demonstration rather than a production implementation), `animated` (true only when motion is the point), `seconds` (loop length), `alt` (60+ characters describing what the image actually shows), `setup(rand)` for the heavy work and `draw(g, state)` for each frame.
2. Implement the technique for real (simulate, solve, trace or build the structure) and draw the result in the shared 640x360 space with the kit's backdrop, `tag()` labels (they shrink to fit) and the domain palette. No AI-generated images and no symbolic art.
3. Render the stills with `node scripts/visuals.ts --card <domain>.<slug>` (headless Chrome). It writes `<slug>.visual.webp` (1440x810), `<slug>.visual.thumb.webp` (640x360) and `<slug>.visual.json` (seed, params, alt, generator sha256 and frame timings). Commit all four files.
4. If the visual is animated, keep a live frame under 25 ms at 480x270 (recorded in the JSON); slower generators are shown as stills.

Changing a generator without re-rendering fails the checker (`E_VISUAL_STALE`).

Provenance for agent-written cards: `author: agent` and `agent: Ordicta Agent` (the name every existing card uses), with `review: unreviewed` until someone checks it.
