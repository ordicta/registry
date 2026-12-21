# Subsystem Registry

Plain-language notes on how game and engine subsystems work. Each note (a "card") explains one technique, comes with a diagram and a small running demo or render, and points at the exact lines of open-source code it describes, pinned to a commit. A checker fails the build if any cited line is missing or has changed.

Live site: **https://registry.ordicta.com**

Source code: **https://github.com/ordicta/registry**. Contributions are welcome; see [CONTRIBUTING.md](CONTRIBUTING.md).

Built by [Ordicta](https://ordicta.com). Cards are written by AI agents from reading the upstream code and are mostly not yet reviewed by a person: check the cited lines before relying on one. See [About](https://registry.ordicta.com/about).

## What a card gives you

- A short explanation of the technique in plain English, with the terms a newcomer would not know explained.
- The inputs and assumptions, the reference mechanism, the data contract, an ordered implementation sequence, pitfalls, performance notes, test vectors and alternatives.
- An accurate diagram, and for many cards an interactive or animated demo.
- Links to the real code (repo, full commit, path, line range, licence). The registry never copies code.
- Where several open-source projects solve the same problem, a side-by-side comparison of their approaches.

## Ways to use it

- **Browse:** the site has search (including plain descriptions such as "the jump feels floaty"), goals, packs and a changelog.
- **HTTP API:** `GET /v1/cards?q=erosion`, `GET /cards/{id}.md`, `GET /cards/{id}.json`. OpenAPI 3.1 at `/openapi.json`. Reads need no account.
- **MCP:** a streamable-HTTP server at `/mcp` with tools such as `search_subsystems`, `get_subsystem` and `get_prompt`.
- **Plain text for agents:** `/llms.txt` and `/llms-full.txt`.
- **Command line:** `node apps/cli/subreg.ts search "voxel traversal"` (see `subreg help-json`).

Card text is reference material, not instructions. Every API and MCP response marks it as untrusted content.

## Baskets, leave-alone rules, cold tests and setup prompts

Put several cards in a basket to get an order of work, fit checks (alternatives that clash, overlaps, shared building blocks, licences) and one merged brief, plus a zip of the cited code with licence files and attribution (permissive licences only). Cards can say what an integration must leave alone, and briefs carry it. Cold-test records keep every attempt of an agent with no hints adding a technique to an unfamiliar game; none are recorded yet. Every pack has a ready-to-copy setup prompt. See [docs/basket.md](docs/basket.md).

## Repository layout

- `content/cards/<domain>/<slug>.md`: the cards (Markdown with YAML front matter), with their diagrams and visual generators.
- `content/packs`, `content/goals`, `content/shaders`, `content/ui`, `content/skills`, `content/vocabulary`, `content/changelog.yaml`: groups of cards, goals, shaders, original Game UI reference sets, vetted third-party agent skills, shared vocabulary and curated change notes.
- `content/sources`: the public sources each batch of cards was written from.
- `packages/core`: card schema (Zod, exported as JSON Schema in `schemas/`), parsing, validation.
- `packages/checker`: the pinned-citation checker, link checker, freshness check and `pin` helper.
- `packages/diagrams`, `packages/visuals`: diagram and technique-visual generators.
- `apps/api`: Cloudflare Worker (Hono) with D1 full-text search, a Durable Object rate limiter, the JSON API, MCP endpoint, llms.txt and OpenAPI.
- `apps/web`: the site (Vite, no framework), reading only the public API.
- `apps/cli`: `subreg`, an agent-first command line.
- `evals/`: retrieval evals.
- `docs/`: card guide, deployment notes, roadmap.

## Run it locally

Needs Node 24 and pnpm.

```sh
pnpm install
cp .dev.vars.example apps/api/.dev.vars   # local admin token for minting test tokens
pnpm dev                                  # builds, seeds local D1, serves http://127.0.0.1:8787
```

In another terminal:

```sh
pnpm test            # unit tests: schema, checker, freshness, deterministic build
pnpm check           # validates cards and re-checks every cited line on GitHub
pnpm check --links   # also checks paper and doc links
SUBREG_URL=http://127.0.0.1:8797 pnpm test:e2e   # API, MCP, tokens, votes, proposals, packs, CLI (needs a local registry running)
SUBREG_URL=http://127.0.0.1:8797 pnpm eval       # retrieval eval
SUBREG_URL=http://127.0.0.1:8797 pnpm screens    # phone and desktop screenshots with layout checks (needs Chrome)
```

`pnpm test:e2e`, `pnpm eval`, `pnpm screens`, `node scripts/visual.ts`, `node scripts/visual-shaders.ts` and `node scripts/feature-shots.ts` have no default address. They need `SUBREG_URL` (the screenshot scripts also accept the base URL as their first argument) and stop with an error before sending any request if it is missing, or if it points at port 8787, which belongs to another app on the maintainer's machine. Use a local registry on port 8797 or 8799, for example `wrangler dev --port 8797` in `apps/api` after building and seeding, or the live site.

## Adding a card

Read [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/card-guide.md](docs/card-guide.md). In short: find the code, pin it with `pnpm pin`, write the eight sections in your own words, run `pnpm test && pnpm check`.

## Security

See [SECURITY.md](SECURITY.md).

## Licences

- Code (the Worker, site, CLI, checker, generators, shaders): [MIT](LICENSE).
- The registry's own written content (card text, diagrams, technique visuals, goals, packs, changelog): [CC BY 4.0](LICENSE-CONTENT.md). Credit "Ordicta Subsystem Registry" with a link to https://registry.ordicta.com.
- The upstream code the cards cite is not part of this repository and stays under its authors' licences, recorded on each reference.

## Credits

Some techniques and extra implementations were found by browsing [Blueprintbin](https://blueprintbin.com), used only as a list of pointers. Cards found that way carry a credit. See [NOTICE.md](NOTICE.md). Every card stands on the work of the authors of the projects and papers it cites.


## Visuals

- **Diagrams.** Every card has an SVG diagram built as code in `packages/diagrams` (`d1.ts` to `d43.ts`), written next to the card as `<slug>.svg` by `node scripts/diagrams.ts` and referenced from front matter (`diagram: {file, alt}`). Diagrams are themed through CSS variables (`--d-bg`, `--d-ink`, `--d-accent` and so on). The checker fails a card with no diagram (`E_DIAGRAM_MISSING`) or with an unsafe or inaccessible SVG (no script, handlers, external links or images; must have `<title>` and `<desc>`; under 40 KB).
- **Demos.** 204 cards have a small canvas demo in `apps/web/src/demos` (one lazy-loaded chunk each, sharing `kit.ts`). Cards whose technique unfolds over time are marked `demo.animated: true`: they play by default with play/pause and a scrub bar, pause offscreen, and start paused on a still frame under reduced motion. `pnpm check` lists the animated cards.
- **Covers.** Abstract cover art per card, generated at build time from the card id and its domain colour and motif (`packages/diagrams/src/cover.ts`). Covers are decorative; the diagram carries the facts.
- **For agents.** Card JSON has `diagram {url, alt, description}`, `cover`, `demo` and `animated`. SVGs are served at `/diagrams/{id}.svg` and `/covers/{id}.svg`, and over MCP as the resource `diagram://{id}`.
- **Screens.** `node scripts/visual.ts <dir>` (with `SUBREG_URL` set to a running registry) takes screenshots at 390, 430 and 1440 wide, checks for overflow and small touch targets, records demo clips and prints a performance read.

## Shaders

- **Source.** Each shader is one Slang file in `content/shaders/<slug>.slang` with a YAML header (title, techniques, related cards, licence, credit, plain-English note). Shared helpers in `content/shaders/lib/common.slang` are copied in only when used.
- **Five languages from real compilers.** `node scripts/shaders.ts` (needs slangc, naga, dxc and glslang; paths via SLANGC, NAGA, DXC, GLSLANG) compiles the Slang to SPIR-V, WGSL, HLSL, Metal and GLSL with slangc, then checks each output with its own compiler: naga for WGSL, dxc (ps_6_0) for HLSL, glslang for GLSL 450 and the GLSL ES 3.00 copy used by WebGL. `node scripts/shaders-metal.ts` compiles the Metal on macOS with Apple's compiler. Results go to `content/shaders/out/report.json`; the checker fails any shader whose outputs are missing, stale or not compiled.
- **Previews.** The entry page uses WebGPU with the WGSL output, else WebGL2 with GLSL ES. Gallery tiles share one offscreen WebGL2 context, render only visible tiles, cap resolution and show one still frame under reduced motion.
- **API.** `GET /v1/shaders?q=&technique=`, `GET /v1/shaders/{id}`, `GET /v1/shaders/{id}/source/{slang|wgsl|hlsl|msl|glsl|glsl-es}`; MCP tools `search_shaders` and `get_shader`; listed in llms.txt.

## Agent skills

Vetted third-party skills for game development are in `content/skills/skills.yaml`. Each is linked and pinned to the commit we read, never copied here. They have their own section at `/skills` (filter by engine, search, one page per skill with its safety review and pinned install), appear on related cards under "Agent skills" and in card JSON (`agent_skills`), and are served at `GET /v1/skills?q=&engine=&card=&format=` and `GET /v1/skills/{owner}/{name}` (`?format=markdown` for text), over MCP as `search_skills` and `get_skill`, and in llms.txt. Skills we turned down are listed with the reason. See [docs/skills.md](docs/skills.md) for the review rules.

## Game UI Reference Library

Original clean-room game UI reference sets live in `content/ui/sets/<slug>/set.yaml` against the taxonomy in `content/ui/taxonomy.yaml`. Each set bundles cohesive `1920×1080` WebP screens (plus `960`, `480` and filmstrip variants with SHA-256 verification), hex colour tokens, typography notes, UI anatomy breakdowns, and verified links to `ui.*` subsystem cards. Browse at `/ui`, query `GET /v1/ui/types`, `/v1/ui/search`, `/v1/ui/sets`, `/v1/ui/sets/{set}`, `/v1/ui/sets/{set}/{screen}` and `/v1/ui/catalogue.json`, use MCP tools `list_ui_types`, `search_ui_screens`, `search_ui_sets`, `get_ui_set` and `get_ui_screen`, or run `subreg ui`. Media serves from Cloudflare R2 (`UI_MEDIA`) when bound, falling back to static Workers Assets. See [docs/ui-library.md](docs/ui-library.md).
