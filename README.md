# Subsystem Registry

Plain-language notes ("cards") on how game and engine subsystems work. Each card points at the exact lines of open-source code it describes, pinned to a commit, and a checker fails the build if any cited line is missing or changed.

Private preview. Nothing is deployed.

## What is here

- `content/cards/<domain>/<slug>.md`: 45 seed cards (Markdown with YAML front matter).
- `content/packs/*.yaml`: groups of cards with an order of work.
- `content/sources/orvydra-research-2026-12-13.yaml`: public sources from Ordicta's engine research register.
- `packages/core`: card schema (Zod, exported as JSON Schema in `schemas/`), parsing, validation.
- `packages/checker`: pinned-citation checker, link checker, freshness check, `pin` helper.
- `apps/api`: Cloudflare Worker (Hono) with D1 full-text search, R2 snapshots, a Durable Object rate limiter, the JSON API, MCP endpoint, llms.txt and OpenAPI.
- `apps/web`: small gallery (Vite, no framework) that reads only the public API.
- `apps/cli`: `subreg`, an agent-first CLI.
- `evals/`: retrieval eval.

## Run it locally

Needs Node 24 and pnpm.

```sh
pnpm install
cp .dev.vars.example apps/api/.dev.vars   # local admin token for minting test tokens
pnpm dev                                  # builds, seeds local D1 and R2, serves http://127.0.0.1:8787
```

In another terminal:

```sh
pnpm test            # unit tests: schema, checker, freshness, deterministic build
pnpm check           # validates cards and re-checks every cited line on GitHub
pnpm check --links   # also checks paper and doc links
pnpm test:e2e        # API, MCP, tokens, votes, proposals, packs, CLI (needs pnpm dev running)
pnpm eval            # retrieval eval
pnpm screens         # phone and desktop screenshots with layout checks (needs Chrome)
pnpm subreg search "voxel traversal"
```

## Adding a card

1. Find the code. Pin it: `pnpm pin owner/repo <full-commit-sha> path/to/file "<start regex>" "+40" MIT`.
2. Copy an existing card, paste the reference block, write the eight sections in plain English.
3. Run `pnpm check`. CI runs the same check.

See `docs/card-guide.md` and `AGENTS.md`.

## Visuals

- **Diagrams.** Every card has an SVG diagram built as code in `packages/diagrams` (`d1.ts` to `d4.ts`), written next to the card as `<slug>.svg` by `node scripts/diagrams.ts` and referenced from front matter (`diagram: {file, alt}`). Diagrams are themed through CSS variables (`--d-bg`, `--d-ink`, `--d-accent` and so on). The checker fails a card with no diagram (`E_DIAGRAM_MISSING`) or with an unsafe or inaccessible SVG (no script, handlers, external links or images; must have `<title>` and `<desc>`; under 40 KB).
- **Demos.** 13 cards have a small canvas demo in `apps/web/src/demos` (one lazy-loaded chunk each, sharing `kit.ts`). Cards whose technique unfolds over time are marked `demo.animated: true`: they play by default with play/pause and a scrub bar, pause offscreen, and start paused on a still frame under reduced motion. `pnpm check` lists the animated cards.
- **Covers.** Abstract cover art per card, generated at build time from the card id and its domain colour and motif (`packages/diagrams/src/cover.ts`). Covers are decorative; the diagram carries the facts.
- **For agents.** Card JSON has `diagram {url, alt, description}`, `cover`, `demo` and `animated`. SVGs are served at `/diagrams/{id}.svg` and `/covers/{id}.svg`, and over MCP as the resource `diagram://{id}`.
- **Screens.** `node scripts/visual.ts <dir>` (with `pnpm dev` running) takes screenshots at 390, 430 and 1440 wide, checks for overflow and small touch targets, records demo clips and prints a performance read.
