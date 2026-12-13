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
