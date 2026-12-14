# Subsystem Registry

Plain-language notes ("cards") on how game and engine subsystems work. Each card points at the exact lines of open-source code it describes, pinned to a commit, and a checker fails the build if any cited line is missing or changed.

Private preview. Nothing is deployed.

## What is here

- `content/cards/<domain>/<slug>.md`: 129 cards (Markdown with YAML front matter): 45 seed cards plus 5 added on 13 Dec 2026 and 79 on 14 Dec 2026 (65 from the open-source survey and 14 written from the Blueprintbin pointer queue).
- `content/packs/*.yaml`: groups of cards with an order of work.
- `content/sources/orvydra-research-2026-12-13.yaml`: public sources from Ordicta's engine research register.
- `content/sources/card-additions-2026-12-13.yaml`: sources for the five cards added on 13 Dec 2026 (fixed timestep, behaviour trees, XPBD, Poisson disk sampling, CCD IK).
- `content/sources/card-additions-2026-12-14.yaml`: sources for the sixty-five open-source-survey cards added on 14 Dec 2026 (cascaded shadow maps, linear blend skinning, boids, Morton codes, octahedral normal encoding, marching cubes, frustum culling, ACES filmic tone mapping, screen-space ambient occlusion, mip-chain bloom, snapshot interpolation, critically damped springs, stable fluids, goal-oriented action planning, Worley noise, FABRIK inverse kinematics, dual contouring, utility AI, flow field pathfinding, spatial hash grids, dual quaternion skinning, motion matching, geometry clipmaps, client-side prediction, visibility buffer, HTN planning, parallax occlusion mapping, dual Kawase blur, ReSTIR, GPU-driven indirect draws, screen-space reflections, sweep and prune, octahedral impostors, Gerstner waves, L-systems, jump point search, triplanar mapping, cellular automata caves, Delaunay triangulation, sphere tracing, ORCA reciprocal collision avoidance, signed distance field text, recursive shadowcasting, FXAA, centripetal Catmull-Rom splines, separating axis test, quaternion slerp, two-bone IK, marching squares, flood-fill lighting, inertialization blending, Quickhull convex hulls, Monte Carlo tree search, palette-compressed voxel chunks, continuous collision time of impact, ear clipping triangulation, simulation islands and sleeping, vertex cache optimisation, spherical-harmonics irradiance, percentage-closer soft shadows, generational slot map, Möller–Trumbore ray-triangle intersection, PCG32 random numbers, Oklab colour space, SPSC ring buffer).
- `packages/core`: card schema (Zod, exported as JSON Schema in `schemas/`), parsing, validation.
- `packages/checker`: pinned-citation checker, link checker, freshness check, `pin` helper.
- `content/cards/*/*.visual.ts`: technique visual generators, rendered to stills by `node scripts/visuals.ts` (see docs/card-guide.md).
- `apps/api`: Cloudflare Worker (Hono) with D1 full-text search, a Durable Object rate limiter, the JSON API, MCP endpoint, llms.txt and OpenAPI.
- `apps/web`: small gallery (Vite, no framework) that reads only the public API.
- `apps/cli`: `subreg`, an agent-first CLI.
- `evals/`: retrieval eval.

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

- **Diagrams.** Every card has an SVG diagram built as code in `packages/diagrams` (`d1.ts` to `d19.ts`), written next to the card as `<slug>.svg` by `node scripts/diagrams.ts` and referenced from front matter (`diagram: {file, alt}`). Diagrams are themed through CSS variables (`--d-bg`, `--d-ink`, `--d-accent` and so on). The checker fails a card with no diagram (`E_DIAGRAM_MISSING`) or with an unsafe or inaccessible SVG (no script, handlers, external links or images; must have `<title>` and `<desc>`; under 40 KB).
- **Demos.** 83 cards have a small canvas demo in `apps/web/src/demos` (one lazy-loaded chunk each, sharing `kit.ts`). Cards whose technique unfolds over time are marked `demo.animated: true`: they play by default with play/pause and a scrub bar, pause offscreen, and start paused on a still frame under reduced motion. `pnpm check` lists the animated cards.
- **Covers.** Abstract cover art per card, generated at build time from the card id and its domain colour and motif (`packages/diagrams/src/cover.ts`). Covers are decorative; the diagram carries the facts.
- **For agents.** Card JSON has `diagram {url, alt, description}`, `cover`, `demo` and `animated`. SVGs are served at `/diagrams/{id}.svg` and `/covers/{id}.svg`, and over MCP as the resource `diagram://{id}`.
- **Screens.** `node scripts/visual.ts <dir>` (with `pnpm dev` running) takes screenshots at 390, 430 and 1440 wide, checks for overflow and small touch targets, records demo clips and prints a performance read.

## Shaders

- **Source.** Each shader is one Slang file in `content/shaders/<slug>.slang` with a YAML header (title, techniques, related cards, licence, credit, plain-English note). Shared helpers in `content/shaders/lib/common.slang` are copied in only when used.
- **Five languages from real compilers.** `node scripts/shaders.ts` (needs slangc, naga, dxc and glslang; paths via SLANGC, NAGA, DXC, GLSLANG) compiles the Slang to SPIR-V, WGSL, HLSL, Metal and GLSL with slangc, then checks each output with its own compiler: naga for WGSL, dxc (ps_6_0) for HLSL, glslang for GLSL 450 and the GLSL ES 3.00 copy used by WebGL. `node scripts/shaders-metal.ts` compiles the Metal on macOS with Apple's compiler. Results go to `content/shaders/out/report.json`; the checker fails any shader whose outputs are missing, stale or not compiled.
- **Previews.** The entry page uses WebGPU with the WGSL output, else WebGL2 with GLSL ES. Gallery tiles share one offscreen WebGL2 context, render only visible tiles, cap resolution and show one still frame under reduced motion.
- **API.** `GET /v1/shaders?q=&technique=`, `GET /v1/shaders/{id}`, `GET /v1/shaders/{id}/source/{slang|wgsl|hlsl|msl|glsl|glsl-es}`; MCP tools `search_shaders` and `get_shader`; listed in llms.txt.

## Agent skills

Vetted third-party skills are in `content/skills/skills.yaml` and appear on cards under "Agent skills", in card JSON (`agent_skills`) and over MCP. See [docs/skills.md](docs/skills.md) for the review rules.
